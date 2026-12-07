import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import QRCode from 'qrcode';
import {createServer, defineConfig, type Plugin} from 'vite';
import {createHash} from 'node:crypto';
import {apps, brand, info, infoTitle, links, pageTitle, type App, type Info} from './src/content';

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
      const base = withCsp(readFileSync(join(outDir, 'index.html'), 'utf8'));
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
        const title = pageTitle(app);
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
      for (const page of info) {
        const url = `${SITE}/${page.slug}/`;
        const title = infoTitle(page);
        const html = base
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>\n    <link rel="canonical" href="${url}" />`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(page.description)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(page.description)}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace(/\s*<link rel="preload" as="image" href="\/layers\/[^>]*>/g, '');
        mkdirSync(join(outDir, page.slug), {recursive: true});
        writeFileSync(join(outDir, page.slug, 'index.html'), inject(html, render(page.slug), infoLd(page)));
      }
      await vite.close();

      const today = new Date().toISOString().slice(0, 10);
      const urls = [`${SITE}/`, ...apps.map((a) => `${SITE}/${a.slug}/`), ...info.map((p) => `${SITE}/${p.slug}/`)];
      writeFileSync(
        join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
      );
      writeFileSync(join(outDir, 'llms.txt'), llmsTxt());
      writeFileSync(join(outDir, '404.html'), notFound(base));
    },
  };
}

/**
 * İçerik güvenlik politikası, yalnız bu sitenin sayfalarına <meta> olarak (sunucu başlığı olsaydı
 * /bocukroll/ altındaki tarayıcı oyununa da geçerdi). Satır içi tek betik özetiyle izinli.
 * frame-ancestors <meta>'da çalışmaz; tıklama korumasını .htaccess'teki X-Frame-Options verir.
 */
function withCsp(html: string) {
  // Tarayıcı özeti satır sonları LF'ye çevrilmiş metinden alır; dosya Windows'ta CRLF ile yazılabiliyor.
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1].replace(/\r\n?/g, '\n')).digest('base64')}'`);
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${inline.join(' ')}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "media-src 'self'",
    'frame-src https://www.youtube-nocookie.com',
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${csp}" />`);
}

/**
 * Meta açıklama: en çok 125 karakter, kelime ortasında kesmeden. Türkçe harfler geniş;
 * arama sonucunda kesilmemesi için 155 değil 125 (yaklaşık 900 piksel).
 */
function clip(text: string, max = 125) {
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
  email: brand.email,
  contactPoint: {'@type': 'ContactPoint', contactType: 'customer support', email: brand.email, availableLanguage: ['tr', 'en'], url: `${SITE}/iletisim/`},
  knowsAbout: ['Mobil oyun geliştirme', 'Bulmaca oyunları', 'Çocuklar için eğitici oyunlar', 'Sınav hazırlık uygulamaları'],
  sameAs: [links.youtube, links.play],
};
const website = {'@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: brand.name, inLanguage: 'tr', publisher: {'@id': ORG}};

function appNode(app: App) {
  const url = `${SITE}/${app.slug}/`;
  return {
    // Tek tür: VideoGame de SoftwareApplication alt türü; iki tür birden verilince bazı denetleyiciler çelişki sayıyor.
    '@type': app.category.schema === 'GameApplication' ? 'VideoGame' : 'MobileApplication',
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
    ...(app.video ? {video: {'@type': 'VideoObject', name: app.videoTitle, embedUrl: `https://www.youtube.com/embed/${app.video}`, contentUrl: `https://www.youtube.com/watch?v=${app.video}`, thumbnailUrl: `${SITE}${app.poster}`, description: app.tagline, ...(app.videoDate ? {uploadDate: app.videoDate} : {})}} : {}),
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
      {'@type': 'WebPage', '@id': url, url, name: pageTitle(app), inLanguage: 'tr', isPartOf: {'@id': `${SITE}/#website`}, about: {'@id': `${url}#app`}, breadcrumb: {'@id': `${url}#breadcrumb`}},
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

/** Bilgi sayfaları: Hakkımızda AboutPage, İletişim ContactPage, Gizlilik düz WebPage. */
function infoLd(page: Info) {
  const url = `${SITE}/${page.slug}/`;
  const type = page.slug === 'hakkimizda' ? 'AboutPage' : page.slug === 'iletisim' ? 'ContactPage' : 'WebPage';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      website,
      {'@type': type, '@id': url, url, name: infoTitle(page), description: page.description, inLanguage: 'tr', isPartOf: {'@id': `${SITE}/#website`}, about: {'@id': ORG}, breadcrumb: {'@id': `${url}#breadcrumb`}, ...(page.updated ? {dateModified: page.updatedIso} : {})},
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          {'@type': 'ListItem', position: 1, name: brand.name, item: `${SITE}/`},
          {'@type': 'ListItem', position: 2, name: page.label, item: url},
        ],
      },
    ],
  };
}

/**
 * Bulunamayan adresler için sayfa (.htaccess: ErrorDocument 404). Betik yok: uygulama
 * yüklenirse sayfanın yerine ana sayfayı çizerdi. Biçim satır içi; site CSS'i gerekmez.
 */
function notFound(base: string) {
  const head = base.slice(0, base.indexOf('</head>'))
    .replace(/<title>[^<]*<\/title>/, '<title>Sayfa bulunamadı · Pofito Studio</title>\n    <meta name="robots" content="noindex" />')
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace(/\s*<script type="module"[^>]*><\/script>/g, '')
    .replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
    .replace(/\s*<link rel="preload" as="image"[^>]*>/g, '');
  const list = apps.map((a) => `<li><a href="/${a.slug}/">${esc(a.name)}</a> <span>${esc(a.category.label)}</span></li>`).join('\n        ');
  return `${head}
    <style>
      body{margin:0;min-height:100vh;background:#0c0a17;color:#d8d2e6;font-family:Manrope,system-ui,sans-serif;display:grid;place-items:center}
      main{max-width:36rem;padding:3rem 1.5rem}
      h1{font-family:Unbounded,system-ui,sans-serif;font-size:clamp(1.75rem,5vw,2.5rem);margin:.5rem 0 1rem;color:#fff}
      p{line-height:1.6;color:#c9c4dd}
      .eyebrow{font-family:'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.14em;font-size:.75rem;color:#ffc46b}
      a{color:#fff}
      .home{display:inline-block;margin:1rem 0 2rem;padding:.7rem 1.3rem;border-radius:999px;background:#ffc46b;color:#0c0a17;font-weight:600;text-decoration:none}
      ul{list-style:none;padding:0;margin:0;display:grid;gap:.6rem}
      li span{color:#a39dbb;font-size:.875rem}
    </style>
  </head>
  <body>
    <main>
      <p class="eyebrow">404</p>
      <h1>Bu sayfa burada değil.</h1>
      <p>Adres değişmiş ya da yanlış yazılmış olabilir. Ana sayfaya dön ya da uygulamalardan birini aç:</p>
      <a class="home" href="/">Ana sayfaya dön</a>
      <ul>
        ${list}
      </ul>
    </main>
  </body>
</html>
`;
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

## Stüdyo
${info.map((p) => `- [${p.label}](${SITE}/${p.slug}/): ${p.description}`).join('\n')}

## Bağlantılar
- E-posta: ${brand.email}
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
