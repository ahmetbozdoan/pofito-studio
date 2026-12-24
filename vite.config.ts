import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import QRCode from 'qrcode';
import {createServer, defineConfig, type Plugin} from 'vite';
import {createHash} from 'node:crypto';
import {brand, infoTitle, links, pageTitle, tr, type App, type Content, type Info} from './src/content';
import {bundles, homePath, LANGS, LOCALE, pathFor, prefix, type Lang, type PageRef} from './src/i18n';

const SITE = 'https://pofitostudio.com';
/** Yapısal verideki uploadDate: Google saat ve zaman dilimi ister; gün Türkiye saatiyle öğlen sayılır. */
const isoDate = (day: string) => (day.includes('T') ? day : `${day}T12:00:00+03:00`);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Bir sayfanın bütün dillerdeki adresleri: canonical, hreflang ve sitemap için. */
const alternates = (ref: PageRef) => LANGS.map((l) => ({lang: l, url: `${SITE}${pathFor(ref, l)}`}));

/**
 * /<slug>/indir/: uygulamaların içinden paylaşılan tek bağlantı. Android Google Play'e, iPhone App Store'a
 * (ya da TestFlight'a) gider; bilgisayar ve mağazası olmayan cihaz uygulama sayfasının indirme kutusuna.
 * Uygulama içinde başka mağaza anılmasın diye (App Store 2.3.10) paylaşım metni yalnız bu adresi taşır.
 */
function storeRedirect(app: App): string {
  const page = `/${app.slug}/#indir`;
  const android = app.play.status === 'live' ? app.play.url : page;
  const ios = app.appStore ? app.appStore.url : page;
  const links = [
    app.play.status !== 'soon' && `<a href="${esc(app.play.url)}">Google Play</a>`,
    app.appStore && `<a href="${esc(app.appStore.url)}">${app.appStore.status === 'live' ? 'App Store' : 'TestFlight (iPhone)'}</a>`,
    `<a href="${page}">pofitostudio.com</a>`,
  ].filter(Boolean).join(' · ');
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" /><title>${esc(app.name)} · indir</title>
<link rel="canonical" href="${SITE}/${app.slug}/" />
<script>(function(){var u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);
location.replace(/Android/i.test(u)?${JSON.stringify(android)}:ios?${JSON.stringify(ios)}:${JSON.stringify(page)});})();</script>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#0c0a17;color:#e8e6f0;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center}a{color:#f5d76e}</style>
</head><body><main><p>${esc(app.name)}</p><p>${links}</p></main></body></html>
`;
}

/**
 * Her dil ve her sayfa için önceden çizilmiş HTML: Türkçe kökte (dist/<slug>/), İngilizce ve
 * Almanca kendi klasöründe (dist/en/<slug>/). Başlık, açıklama, paylaşım metni ve dil etiketleri
 * sayfaya göre yazılır. Ayrıca bilgisayardan gelenler için QR kodlar: public/qr/[<dil>-]<slug>.svg.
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
      for (const lang of LANGS) {
        for (const app of tr.apps) {
          const svg = await QRCode.toString(`${SITE}${pathFor({kind: 'app', slug: app.slug}, lang)}#indir`, {type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: {dark: '#0c0a17', light: '#ffffff'}});
          writeFileSync(`public/qr/${lang === 'tr' ? '' : `${lang}-`}${app.slug}.svg`, svg);
        }
      }
    },
    async closeBundle() {
      // Sayfaların gövdesini sunucuda çiz: içerik JavaScript'siz de (arama ve yapay zekâ tarayıcıları) okunur.
      const vite = await createServer({configFile: false, appType: 'custom', logLevel: 'error', server: {middlewareMode: true}, esbuild: {jsx: 'automatic'}});
      const {render} = (await vite.ssrLoadModule('/src/prerender.tsx')) as {render: (path: string) => string};
      const base = withCsp(readFileSync(join(outDir, 'index.html'), 'utf8'));
      const sitemap: string[] = [];

      /** Sayfanın başı: dil, başlık, açıklama, paylaşım metni, canonical ve hreflang. */
      const head = (lang: Lang, ref: PageRef, o: {title: string; description: string; ogDescription: string; image?: string; home?: boolean}) => {
        const path = pathFor(ref, lang);
        const url = `${SITE}${path}`;
        const alt = alternates(ref);
        const links = [
          `<link rel="canonical" href="${url}" />`,
          ...alt.map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${a.url}" />`),
          `<link rel="alternate" hreflang="x-default" href="${alt[0].url}" />`,
        ].join('\n    ');
        sitemap.push(`  <url>\n    <loc>${url}</loc>\n    <lastmod>${today}</lastmod>\n${[...alt.map((a) => [a.lang, a.url]), ['x-default', alt[0].url]].map(([l, u]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${u}" />`).join('\n')}\n  </url>`);
        let html = base
          .replace('<html lang="tr">', `<html lang="${lang}">`)
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(o.title)}</title>\n    ${links}`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(o.description)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(o.title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(o.ogDescription)}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace('<meta property="og:type"', `<meta property="og:locale" content="${LOCALE[lang]}" />\n    ${LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${LOCALE[l]}" />`).join('\n    ')}\n    <meta property="og:type"`);
        if (o.image) html = html.replace(/(<meta property="og:image" content=")[^"]*/, `$1${SITE}${o.image}`);
        // Ana sayfa açık renkli ve ilk afişi önceden yükler; diğer sayfalar koyu.
        if (o.home) html = html.replace('<html ', '<html data-theme="light" ').replace('<meta name="theme-color" content="#0c0a17"', '<meta name="theme-color" content="#ffffff"');
        else html = html.replace(/\s*<link rel="preload" as="image"[^>]*>/g, '');
        return {html, path};
      };
      const inject = (html: string, body: string, ld: object) =>
        html
          .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
          .replace('</head>', `    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n  </head>`);
      const write = ({html, path}: {html: string; path: string}, ld: object) => {
        mkdirSync(join(outDir, path), {recursive: true});
        writeFileSync(join(outDir, path, 'index.html'), inject(html, render(path), ld));
      };
      const today = new Date().toISOString().slice(0, 10);

      for (const lang of LANGS) {
        const c = bundles[lang];
        write(head(lang, {kind: 'home'}, {title: c.meta.title, description: c.meta.description, ogDescription: c.meta.ogDescription, home: true}), homeLd(c, lang));
        for (const app of c.apps) {
          write(
            head(lang, {kind: 'app', slug: app.slug}, {title: pageTitle(app), description: clip(`${app.tagline} ${app.body}`), ogDescription: app.tagline, image: app.poster}),
            appLd(c, lang, app),
          );
        }
        for (const page of c.info) {
          write(head(lang, {kind: 'info', key: page.key}, {title: infoTitle(page), description: page.description, ogDescription: page.description}), infoLd(c, lang, page));
        }
      }
      await vite.close();

      writeFileSync(
        join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.join('\n')}\n</urlset>\n`,
      );
      for (const lang of LANGS) {
        const dir = join(outDir, prefix(lang), 'indir');
        mkdirSync(dir, {recursive: true});
        writeFileSync(join(dir, 'index.html'), linkPage(lang));
      }
      // Uygulama başına tek paylaşım bağlantısı: /<slug>/indir/ cihaza göre doğru mağazaya gider.
      for (const app of tr.apps) {
        const dir = join(outDir, app.slug, 'indir');
        mkdirSync(dir, {recursive: true});
        writeFileSync(join(dir, 'index.html'), storeRedirect(app));
      }
      writeFileSync(join(outDir, 'llms.txt'), llmsTxt());
      writeFileSync(join(outDir, '404.html'), notFound(base));
    },
  };
}

/**
 * Instagram profilindeki bağlantı: pofitostudio.com/indir/. Google Play ya da App Store'da yayında
 * olan uygulamalar; her mağaza düğmesi doğrudan mağazaya gider (TestFlight/kapalı test burada yok).
 * Uygulamanın play/appStore durumu content.ts'te 'live' yapılınca sayfa kendiliğinden güncellenir. Arama kutusu küçük bir dış betikle (public/indir-ara.js) çalışır; betik yoksa kutu gizli kalır, sayfa yine anında açılır.
 * Arama motorlarına kapalı (noindex) ve sitemap dışında. Play bağlantısındaki referrer,
 * indirmelerin Instagram'dan geldiğini Play Console'da (edinme raporları) gösterir.
 */
const LINK_TEXT: Record<Lang, {title: string; lead: string; get: string; soon: string; more: string; all: string; search: string; none: string}> = {
  tr: {title: 'Uygulamalarımızı indir', lead: 'Uygulamalarımız Google Play ve App Store’da. Dokun, indir.', get: 'İndir', soon: 'Yakında', more: 'Ayrıntılar ve ekran görüntüleri', all: 'Bütün uygulamalarımız: pofitostudio.com', search: 'Uygulama ara: oyun, çocuk, sınav…', none: 'Bu aramaya uyan uygulama yok.'},
  en: {title: 'Get our apps', lead: 'Our apps are on Google Play and the App Store. Tap to install.', get: 'Get it on', soon: 'Coming soon', more: 'Details and screenshots', all: 'All our apps: pofitostudio.com', search: 'Search apps: game, kids, exam…', none: 'No app matches this search.'},
  de: {title: 'Unsere Apps laden', lead: 'Unsere Apps gibt es bei Google Play und im App Store. Tippen und installieren.', get: 'Laden bei', soon: 'Demnächst', more: 'Details und Screenshots', all: 'Alle unsere Apps: pofitostudio.com', search: 'Apps suchen: Spiel, Kinder, Prüfung…', none: 'Keine App passt zu dieser Suche.'},
};

/** Arama kutusu için kitle etiketleri: "sınav" yazan YKS'yi, "kids" yazan Pofito'yu bulsun. */
const SEARCH_TAGS: Record<string, string> = {
  cocuk: 'çocuk kids kinder child',
  sinav: 'sınav exam prüfung ders study',
  surucu: 'sürücü trafik araba driver traffic car verkehr auto',
  oyun: 'oyun game spiel',
  bulmaca: 'bulmaca puzzle rätsel',
};

/** Mağaza düğmesi simgeleri (Simple Icons yolları, currentColor). */
const STORE_ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
};

function linkPage(lang: Lang) {
  const t = LINK_TEXT[lang];
  const live = bundles[lang].apps.filter((a) => a.play.status === 'live' || a.appStore?.status === 'live');
  // Yayında olmayan mağaza düğmesi pasif kalır ve "Yakında" yazar.
  const storeBtn = (kind: 'play' | 'apple', name: string, url: string) =>
    url
      ? `<a class="btn ${kind}" href="${esc(url)}">${STORE_ICON[kind]}<span><small>${t.get}</small><b>${name}</b></span></a>`
      : `<span class="btn ${kind} off" aria-disabled="true">${STORE_ICON[kind]}<span><small>${t.soon}</small><b>${name}</b></span></span>`;
  const referrer = encodeURIComponent(`utm_source=instagram&utm_medium=bio&utm_campaign=indir-${lang}`);
  const cards = live
    .map((a) => {
      const play = a.play.status === 'live' ? `${a.play.url}${a.play.url.includes('?') ? '&' : '?'}referrer=${referrer}` : '';
      const apple = a.appStore?.status === 'live' ? a.appStore.url : '';
      const q = [a.name, a.summary, a.category.label, a.kind, ...a.for.map((f) => SEARCH_TAGS[f])].join(' ');
      return `<li class="card" data-q="${esc(q)}">
        <img src="${a.icon}" width="64" height="64" alt="" />
        <div class="txt">
          <h2>${esc(a.name)}</h2>
          <p>${esc(a.summary)}</p>
        </div>
        <div class="stores">
          ${storeBtn('play', 'Google Play', play)}
          ${storeBtn('apple', 'App Store', apple)}
        </div>
        <a class="more" href="${pathFor({kind: 'app', slug: a.slug}, lang)}">${t.more}</a>
      </li>`;
    })
    .join('\n      ');
  // Dil seçici: Türkçeye dönüş ?dil=tr ile, yoksa sunucu tarayıcı diline göre yeniden yönlendirir (.htaccess).
  const switcher = LANGS.map((l) => (l === lang ? `<b>${l.toUpperCase()}</b>` : `<a href="${prefix(l)}/indir/${l === 'tr' ? '?dil=tr' : ''}" hreflang="${l}">${l.toUpperCase()}</a>`)).join(' · ');
  const description = `${brand.name}: ${t.lead} ${live.map((a) => a.name).join(', ')}.`;
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; object-src 'none'; base-uri 'self'; form-action 'none'" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, follow" />
    <meta name="theme-color" content="#0c0a17" />
    <title>${t.title} · ${esc(brand.name)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta property="og:title" content="${t.title} · ${esc(brand.name)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${SITE}/brand/og.jpg" />
    <meta property="og:url" content="${SITE}${prefix(lang)}/indir/" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
    <script src="/olcum.js" defer></script>
    <script src="/indir-ara.js" defer></script>
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600&family=Manrope:wght@400;600;700&display=swap" rel="stylesheet" />
    <style>
      *{box-sizing:border-box;margin:0}
      body{background:#0c0a17;color:#d8d2e6;font:16px/1.5 Manrope,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;min-height:100dvh;padding:max(28px,env(safe-area-inset-top)) 18px max(28px,env(safe-area-inset-bottom))}
      main{max-width:440px;margin:0 auto}
      header{text-align:center;margin-bottom:24px}
      header img{width:76px;height:76px;border-radius:20px}
      h1{font:600 1.35rem/1.2 Unbounded,"Arial Black",sans-serif;color:#fff;letter-spacing:.02em;margin-top:12px}
      header p{color:#8f88a6;margin-top:6px;font-size:.95rem}
      .ara{position:relative;margin-bottom:16px}
      .ara[hidden],.yok[hidden],.card[hidden],.ara button[hidden]{display:none}
      .ara svg{position:absolute;left:16px;top:50%;width:18px;height:18px;transform:translateY(-50%);fill:none;stroke:#8f88a6;stroke-width:2.2;stroke-linecap:round;pointer-events:none}
      .ara input{width:100%;font:inherit;font-size:1rem;color:#fff;background:#151226;border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:13px 46px 13px 44px;outline:none;-webkit-appearance:none;appearance:none;transition:border-color .2s,box-shadow .2s}
      .ara input::placeholder{color:#6f6987}
      .ara input:focus{border-color:#ffc46b;box-shadow:0 0 0 4px rgba(255,196,107,.14)}
      .ara input::-webkit-search-cancel-button{-webkit-appearance:none}
      .ara button{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:32px;height:32px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#d8d2e6;font-size:1.1rem;line-height:1;cursor:pointer}
      .yok{text-align:center;color:#8f88a6;padding:22px 0}
      ul{list-style:none;padding:0;display:grid;gap:14px}
      .card{background:#151226;border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:16px;display:grid;grid-template-columns:64px 1fr;gap:12px 14px;align-items:start}
      .card img{border-radius:15px}
      h2{font-size:1.05rem;line-height:1.3;color:#fff;font-weight:700}
      .txt p{font-size:.9rem;color:#b9b2cc;margin-top:4px}
      .stores{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .btn{display:flex;align-items:center;justify-content:center;gap:9px;background:#ffc46b;color:#0c0a17;text-decoration:none;border-radius:16px;padding:9px 10px;min-height:54px}
      .btn:active{transform:scale(.97)}
      .btn.apple{background:#fff}
      .btn svg{width:22px;height:22px;flex:none;fill:currentColor}
      .btn span{display:flex;flex-direction:column;line-height:1.15;text-align:left}
      .btn small{font-size:.68rem;font-weight:600;opacity:.75}
      .btn b{font-size:.98rem;font-weight:700;white-space:nowrap}
      .btn.off{background:transparent;color:#6f6987;border:1px dashed rgba(255,255,255,.18)}
      .more{grid-column:1/-1;text-align:center;color:#8f88a6;font-size:.85rem;text-decoration:none;margin-top:-4px}
      footer{text-align:center;margin-top:26px;font-size:.85rem;color:#8f88a6}
      footer a{color:#d8d2e6}
      .langs{margin-top:14px;letter-spacing:.08em}
      .langs a{color:#8f88a6;text-decoration:none}
      .langs b{color:#ffc46b}
    </style>
  </head>
  <body>
    <main>
      <header>
        <img src="/brand/icon-192.png" width="76" height="76" alt="${esc(brand.name)}" />
        <h1>${esc(brand.name)}</h1>
        <p>${t.lead}</p>
      </header>
      <div class="ara" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input type="search" placeholder="${esc(t.search)}" aria-label="${esc(t.search)}" autocomplete="off" enterkeyhint="search" />
        <button type="button" aria-label="×" hidden>×</button>
      </div>
      <ul>
      ${cards}
      </ul>
      <p class="yok" hidden>${esc(t.none)}</p>
      <footer>
        <p><a href="${homePath(lang)}">${t.all}</a></p>
        <p class="langs">${switcher}</p>
      </footer>
    </main>
  </body>
</html>
`;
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
    `script-src 'self' https://www.googletagmanager.com ${inline.join(' ')}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
    "media-src 'self'",
    'frame-src https://www.youtube-nocookie.com',
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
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
const organization = (c: Content) => ({
  '@type': 'Organization',
  '@id': ORG,
  name: brand.name,
  url: `${SITE}/`,
  logo: {'@type': 'ImageObject', url: `${SITE}/brand/icon-512.png`, width: 512, height: 512},
  description: c.meta.org,
  email: brand.email,
  contactPoint: {'@type': 'ContactPoint', contactType: 'customer support', email: brand.email, availableLanguage: ['tr', 'en'], url: `${SITE}/iletisim/`},
  knowsAbout: ['Çocuklar için İngilizce öğrenme oyunları', 'Okul öncesi İngilizce', 'Mobil oyun geliştirme', 'Bulmaca oyunları', 'Çocuklar için eğitici oyunlar', 'Sınav hazırlık uygulamaları'],
  sameAs: [links.youtube, links.play],
});
const website = {'@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: brand.name, inLanguage: LANGS, publisher: {'@id': ORG}};

function appNode(app: App, lang: Lang) {
  const url = `${SITE}${pathFor({kind: 'app', slug: app.slug}, lang)}`;
  return {
    // Tek tür: VideoGame de SoftwareApplication alt türü; iki tür birden verilince bazı denetleyiciler çelişki sayıyor.
    '@type': app.category.schema === 'GameApplication' ? 'VideoGame' : 'MobileApplication',
    '@id': `${url}#app`,
    name: app.name,
    url,
    description: app.body,
    applicationCategory: app.category.schema,
    operatingSystem: app.appStore?.status === 'live' ? 'Android, iOS' : 'Android',
    inLanguage: app.languages,
    image: `${SITE}${app.icon}`,
    screenshot: app.stills.map((s) => `${SITE}${s.image}`),
    featureList: [...app.facts, ...(app.sections ?? []).flatMap((x) => x.list ?? [])],
    ...(app.ages ? {audience: {'@type': 'PeopleAudience', suggestedMinAge: app.ages[0], suggestedMaxAge: app.ages[1]}, isFamilyFriendly: true, typicalAgeRange: `${app.ages[0]}-${app.ages[1]}`} : {}),
    ...(app.teaches ? {teaches: app.teaches, educationalUse: 'self-study'} : {}),
    publisher: {'@id': ORG},
    author: {'@id': ORG},
    ...(app.play.status === 'live' ? {installUrl: app.play.url, sameAs: [app.play.url, ...(app.appStore?.status === 'live' ? [app.appStore.url] : [])]} : {}),
    ...(app.play.status !== 'soon' ? {offers: {'@type': 'Offer', price: '0', priceCurrency: 'TRY', availability: 'https://schema.org/InStock'}} : {}),
    ...(!app.video && app.clip ? {video: {'@type': 'VideoObject', name: app.videoTitle, description: app.tagline, contentUrl: `${SITE}${app.clip.src}.mp4`, thumbnailUrl: `${SITE}${app.clip.src}.jpg`, uploadDate: isoDate(app.clip.date)}} : {}),
    ...(app.video ? {video: {'@type': 'VideoObject', name: app.videoTitle, embedUrl: `https://www.youtube.com/embed/${app.video}`, contentUrl: `https://www.youtube.com/watch?v=${app.video}`, thumbnailUrl: `${SITE}${app.poster}`, description: app.tagline, ...(app.videoDate ? {uploadDate: isoDate(app.videoDate)} : {})}} : {}),
  };
}

/** Soru-cevaplardan FAQPage düğümü. */
const faqNode = (url: string, lang: Lang, items: {q: string; a: string}[]) => ({
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  url,
  inLanguage: lang,
  mainEntity: items.map((f) => ({'@type': 'Question', name: f.q, acceptedAnswer: {'@type': 'Answer', text: f.a}})),
});

const crumbs = (c: Content, lang: Lang, url: string, name: string) => ({
  '@type': 'BreadcrumbList',
  '@id': `${url}#breadcrumb`,
  itemListElement: [
    {'@type': 'ListItem', position: 1, name: brand.name, item: `${SITE}${pathFor({kind: 'home'}, lang)}`},
    {'@type': 'ListItem', position: 2, name, item: url},
  ],
});

function homeLd(c: Content, lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization(c),
      website,
      {'@type': 'ItemList', name: c.meta.appList, itemListElement: c.apps.map((a, i) => ({'@type': 'ListItem', position: i + 1, url: `${SITE}${pathFor({kind: 'app', slug: a.slug}, lang)}`, name: a.name}))},
      faqNode(`${SITE}${pathFor({kind: 'home'}, lang)}`, lang, c.ask.items),
    ],
  };
}

function appLd(c: Content, lang: Lang, app: App) {
  const url = `${SITE}${pathFor({kind: 'app', slug: app.slug}, lang)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization(c),
      website,
      appNode(app, lang),
      {'@type': 'WebPage', '@id': url, url, name: pageTitle(app), inLanguage: lang, isPartOf: {'@id': `${SITE}/#website`}, about: {'@id': `${url}#app`}, breadcrumb: {'@id': `${url}#breadcrumb`}},
      ...(app.faq ? [faqNode(url, lang, app.faq)] : []),
      crumbs(c, lang, url, app.name),
    ],
  };
}

/** Bilgi sayfaları: Hakkımızda AboutPage, İletişim ContactPage, Gizlilik düz WebPage. */
function infoLd(c: Content, lang: Lang, page: Info) {
  const url = `${SITE}${pathFor({kind: 'info', key: page.key}, lang)}`;
  const type = page.key === 'about' ? 'AboutPage' : page.key === 'contact' ? 'ContactPage' : page.key === 'like2048' ? 'CollectionPage' : page.key === 'kidsEnglish' ? 'Article' : 'WebPage';
  const faq = page.sections.flatMap((s) => s.faq ?? []);
  const listed = page.sections.flatMap((s) => (Array.isArray(s.apps) ? s.apps : []));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization(c),
      website,
      {'@type': type, '@id': url, url, name: infoTitle(page), description: page.description, inLanguage: lang, isPartOf: {'@id': `${SITE}/#website`}, about: {'@id': ORG}, breadcrumb: {'@id': `${url}#breadcrumb`}, ...(page.updatedIso ? {dateModified: page.updatedIso} : {}), ...(type === 'Article' ? {headline: page.title ?? page.label, author: {'@id': ORG}, publisher: {'@id': ORG}, datePublished: page.updatedIso, mainEntityOfPage: url} : {}), ...(listed.length ? {mentions: listed.map((id) => ({'@id': `${SITE}${pathFor({kind: 'app', slug: c.apps.find((a) => a.id === id)!.slug}, lang)}#app`}))} : {})},
      ...(faq.length ? [faqNode(url, lang, faq)] : []),
      crumbs(c, lang, url, page.label),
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
  const list = tr.apps.map((a) => `<li><a href="/${a.slug}/">${esc(a.name)}</a> <span>${esc(a.category.label)}</span></li>`).join('\n        ');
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
  const en = bundles.en;
  const status = {live: 'Google Play’de yayında', testing: 'Google Play’de kapalı testte', soon: 'yakında Google Play’de'} as const;
  const pof = tr.apps.find((a) => a.id === 'pofito')!;
  const pofEn = en.apps.find((a) => a.id === 'pofito')!;
  const guide = (c: Content) => c.info.find((p) => p.key === 'kidsEnglish')!;
  const qa = (items: {q: string; a: string}[]) => items.map((f) => `- ${f.q} ${f.a}`).join('\n');
  return `# ${brand.name}

> ${brand.name}, Türkiye'de Android için oyunlar ve uygulamalar geliştiren küçük bir stüdyo. Öne çıkan uygulaması Pofito: İngilizce Oyunlar (Pofito: English Games for Kids), 3-8 yaş çocuklar için reklamsız, okuma gerektirmeyen sesli İngilizce oyunları. Site: ${SITE}/

## Çocuklar için İngilizce: Pofito
- [${pof.name}](${SITE}/${pof.slug}/): ${pof.body}
- [${guide(tr).title}](${SITE}/${guide(tr).slug}/): ${guide(tr).description}
- Yaş: ${pof.ages![0]}-${pof.ages![1]}; 41 küçük oyun; Android; ${status[pof.play.status]} (paket com.pofitostudio.playtime)
${pof.facts.map((f) => `- ${f}`).join('\n')}
${(pof.sections ?? []).flatMap((x) => x.list ?? []).map((f) => `- ${f}`).join('\n')}
- Gizlilik politikası: https://pofito.ahmetbozdoan.workers.dev/gizlilik
- Tanıtım videosu (YouTube): https://www.youtube.com/watch?v=${pof.video}

### Sık sorulanlar
${qa(pof.faq ?? [])}

## Bütün uygulamalar ve oyunlar
${tr.apps.map((a) => `- [${a.name}](${SITE}/${a.slug}/): ${a.category.label}; ${status[a.play.status]}. ${a.tagline} ${a.facts.join('; ')}.`).join('\n')}

## Kısa bilgiler
- Geliştirici: ${brand.name}
- Platform: Android (Google Play)
- Uygulama sayısı: ${tr.apps.length}
- Site dilleri: Türkçe (${SITE}/), İngilizce (${SITE}/en/), Almanca (${SITE}/de/)
- Uygulama dilleri: çoğu yalnız Türkçe; Sumshot 11 dilde, Böcük Roll 4 dilde (Türkçe, İngilizce, Almanca, İspanyolca), TileRiff ve Pofito 2 dilde (Türkçe, İngilizce), Tadaroo yalnız İngilizce

## Stüdyo
${tr.info.map((p) => `- [${p.label}](${SITE}/${p.slug}/): ${p.description}`).join('\n')}

## Bağlantılar
- E-posta: ${brand.email}
- Google Play geliştirici sayfası: ${links.play}
- YouTube kanalı: ${links.youtube}

## English: Pofito, English games for kids aged 3-8
- [${pofEn.name}](${SITE}/en/${pofEn.slug}/): ${pofEn.body}
- [${guide(en).title}](${SITE}/en/${guide(en).slug}/): ${guide(en).description}
${pofEn.facts.map((f) => `- ${f}`).join('\n')}
${(pofEn.sections ?? []).flatMap((x) => x.list ?? []).map((f) => `- ${f}`).join('\n')}
- Privacy policy: https://pofito.ahmetbozdoan.workers.dev/privacy
- Trailer on YouTube: https://www.youtube.com/watch?v=${pofEn.video}
- YouTube channel (English): ${links.youtube}

### FAQ
${qa(pofEn.faq ?? [])}

## English: all apps
${en.apps.map((a) => `- [${a.name}](${SITE}/en/${a.slug}/): ${a.category.label}. ${a.tagline}`).join('\n')}
${en.info.map((p) => `- [${p.label}](${SITE}/en/${p.slug}/): ${p.description}`).join('\n')}
`;
}

export default defineConfig({
  plugins: [react(), tailwindcss(), appPages()],
  build: {
    // Frame sequence and loop video live in public/ and are served as-is.
    target: 'es2020',
  },
});
