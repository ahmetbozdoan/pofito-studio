import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import QRCode from 'qrcode';
import {createServer, defineConfig, type Plugin} from 'vite';
import {apps, brand, links, type App} from './src/content';

const SITE = 'https://pofitostudio.com';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Her uygulamaya kendi adresi: dist/<slug>/index.html. Sayfa aynı uygulamadır; yalnız başlık,
 * açıklama ve paylaşım görseli uygulamaya göre yazılır (arama ve bağlantı önizlemeleri için).
 * Ayrıca bilgisayardan gelenler için public/qr/<slug>.svg: uygulama sayfasının #indir bölümü.
 */
function appPages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'pofito-app-pages',
    configResolved(c) {
      outDir = c.build.outDir;
    },
    async buildStart() {
      mkdirSync('public/qr', {recursive: true});
      for (const app of apps) {
        const svg = await QRCode.toString(`${SITE}/${app.slug}/#indir`, {type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: {dark: '#0c0a17', light: '#ffffff'}});
        writeFileSync(`public/qr/${app.slug}.svg`, svg);
      }
    },
    async closeBundle() {
      // Sayfaların gövdesini sunucuda çiz: içerik JavaScript'siz de (arama ve yapay zekâ tarayıcıları) okunur.
      const vite = await createServer({configFile: false, appType: 'custom', logLevel: 'error', server: {middlewareMode: true}, esbuild: {jsx: 'automatic'}});
      const {render} = (await vite.ssrLoadModule('/src/prerender.tsx')) as {render: (slug: string | null) => string};
      const base = readFileSync(join(outDir, 'index.html'), 'utf8');
      const inject = (html: string, body: string, ld: object) =>
        html
          .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
          .replace('</head>', `    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n  </head>`);

      writeFileSync(
        join(outDir, 'index.html'),
        inject(base.replace(/<title>[^<]*<\/title>/, (t) => `${t}\n    <link rel="canonical" href="${SITE}/" />`), render(null), homeLd()),
      );
      for (const app of apps) {
        const url = `${SITE}/${app.slug}/`;
        const title = `${app.name} · Pofito Studio`;
        const html = base
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>\n    <link rel="canonical" href="${url}" />`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(clip(`${app.tagline} ${app.body}`))}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(app.tagline)}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:image" content=")[^"]*/, `$1${SITE}${app.poster}`)
          // Uygulama sayfasında ay doğuşu yok: sahne görsellerini önceden yükleme.
          .replace(/\s*<link rel="preload" as="image" href="\/layers\/[^>]*>/g, '');
        mkdirSync(join(outDir, app.slug), {recursive: true});
        writeFileSync(join(outDir, app.slug, 'index.html'), inject(html, render(app.slug), appLd(app)));
      }
      await vite.close();

      const today = new Date().toISOString().slice(0, 10);
      const urls = [`${SITE}/`, ...apps.map((a) => `${SITE}/${a.slug}/`)];
      writeFileSync(
        join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
      );
      writeFileSync(join(outDir, 'llms.txt'), llmsTxt());
    },
  };
}

/** Meta açıklama: en çok 155 karakter, kelime ortasında kesmeden. */
function clip(text: string, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…';
}

const ORG = `${SITE}/#org`;
const organization = {
  '@type': 'Organization',
  '@id': ORG,
  name: brand.name,
  url: `${SITE}/`,
  logo: {'@type': 'ImageObject', url: `${SITE}/brand/icon-512.png`, width: 512, height: 512},
  description: 'Pofito Studio, Türkiye’de Android için oyunlar ve uygulamalar geliştiren küçük bir stüdyo.',
  knowsAbout: ['Mobil oyun geliştirme', 'Bulmaca oyunları', 'Çocuklar için eğitici oyunlar', 'Sınav hazırlık uygulamaları'],
  sameAs: [links.youtube, links.play],
};
const website = {'@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: brand.name, inLanguage: 'tr', publisher: {'@id': ORG}};

function appNode(app: App) {
  const url = `${SITE}/${app.slug}/`;
  return {
    '@type': app.category.schema === 'GameApplication' ? ['MobileApplication', 'VideoGame'] : 'MobileApplication',
    '@id': `${url}#app`,
    name: app.name,
    url,
    description: app.body,
    applicationCategory: app.category.schema,
    operatingSystem: 'Android',
    inLanguage: 'tr',
    image: `${SITE}${app.icon}`,
    screenshot: app.stills.map((s) => `${SITE}${s.image}`),
    featureList: app.facts,
    publisher: {'@id': ORG},
    author: {'@id': ORG},
    ...(app.play.status === 'live' ? {installUrl: app.play.url, sameAs: [app.play.url]} : {}),
    ...(app.play.status !== 'soon' ? {offers: {'@type': 'Offer', price: '0', priceCurrency: 'TRY', availability: 'https://schema.org/InStock'}} : {}),
    ...(!app.video && app.clip ? {video: {'@type': 'VideoObject', name: app.videoTitle, description: app.tagline, contentUrl: `${SITE}${app.clip.src}.mp4`, thumbnailUrl: `${SITE}${app.clip.src}.jpg`, uploadDate: app.clip.date}} : {}),
    ...(app.video ? {video: {'@type': 'VideoObject', name: app.videoTitle, embedUrl: `https://www.youtube.com/embed/${app.video}`, contentUrl: `https://www.youtube.com/watch?v=${app.video}`, thumbnailUrl: `${SITE}${app.poster}`, description: app.tagline}} : {}),
  };
}

function homeLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      website,
      {'@type': 'ItemList', name: 'Pofito Studio uygulamaları', itemListElement: apps.map((a, i) => ({'@type': 'ListItem', position: i + 1, url: `${SITE}/${a.slug}/`, name: a.name}))},
    ],
  };
}

function appLd(app: App) {
  const url = `${SITE}/${app.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      website,
      appNode(app),
      {'@type': 'WebPage', '@id': url, url, name: `${app.name} · Pofito Studio`, inLanguage: 'tr', isPartOf: {'@id': `${SITE}/#website`}, about: {'@id': `${url}#app`}, breadcrumb: {'@id': `${url}#breadcrumb`}},
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: brand.name, item: `${SITE}/`},
          {'@type': 'ListItem', position: 2, name: app.name, item: url},
        ],
      },
    ],
  };
}

/** Yapay zekâ yanıt motorları için düz metin özet (llmstxt.org biçimi). */
function llmsTxt() {
  const status = {live: 'Google Play’de yayında', testing: 'Google Play’de kapalı testte', soon: 'yakında Google Play’de'} as const;
  return `# ${brand.name}

> ${brand.name}, Türkiye'de Android için oyunlar ve uygulamalar geliştiren küçük bir stüdyo. Site: ${SITE}/

## Uygulamalar ve oyunlar
${apps.map((a) => `- [${a.name}](${SITE}/${a.slug}/): ${a.category.label}; ${status[a.play.status]}. ${a.tagline} ${a.facts.join('; ')}.`).join('\n')}

## Kısa bilgiler
- Geliştirici: ${brand.name}
- Platform: Android (Google Play)
- Uygulama sayısı: ${apps.length}
- Dil: Türkçe (Pofito: İngilizce Oyunlar çocuklara İngilizce kelimeler öğretir)

## Bağlantılar
- Google Play geliştirici sayfası: ${links.play}
- YouTube kanalı: ${links.youtube}
`;
}

export default defineConfig({
  plugins: [react(), tailwindcss(), appPages()],
  build: {
    // Frame sequence and loop video live in public/ and are served as-is.
    target: 'es2020',
  },
});
