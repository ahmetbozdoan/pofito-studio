import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import QRCode from 'qrcode';
import {defineConfig, type Plugin} from 'vite';
import {apps} from './src/content';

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
    closeBundle() {
      const base = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const app of apps) {
        const url = `${SITE}/${app.slug}/`;
        const title = `${app.name} · Pofito Studio`;
        const html = base
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>\n    <link rel="canonical" href="${url}" />`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(app.body)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(app.tagline)}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:image" content=")[^"]*/, `$1${SITE}${app.poster}`)
          // Uygulama sayfasında ay doğuşu yok: sahne görsellerini önceden yükleme.
          .replace(/\s*<link rel="preload" as="image" href="\/layers\/[^>]*>/g, '');
        mkdirSync(join(outDir, app.slug), {recursive: true});
        writeFileSync(join(outDir, app.slug, 'index.html'), html);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), appPages()],
  build: {
    // Frame sequence and loop video live in public/ and are served as-is.
    target: 'es2020',
  },
});
