import {apps, info, type App, type Info} from '../content';

/** Uygulama sayfasının adresi. Sondaki eğik çizgi: sunucuda <slug>/index.html olarak durur. */
export const appPath = (app: App) => `/${app.slug}/`;

/** Açık adres bir uygulama sayfasıysa o uygulama, ana sayfaysa null. */
export function currentApp(): App | null {
  const slug = location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
  return apps.find((a) => a.slug === slug) ?? null;
}

/** Açık adres Hakkımızda, İletişim ya da Gizlilik sayfasıysa o sayfa. */
export function currentInfo(): Info | null {
  const slug = location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
  return info.find((i) => i.slug === slug) ?? null;
}

/**
 * Eskiden paylaşılan ana sayfa bağlantıları (`/#bocukroll`, `/#bocukroll-test`, `/#test`)
 * artık uygulamanın kendi sayfasına gider. Yönlendirme yapıldıysa true döner.
 */
const LEGACY: Record<string, string> = {bocuk: 'bocukroll', 'bocuk-test': 'bocukroll-test', test: 'bocukroll-test'};

export function redirectLegacyHash(): boolean {
  if (location.pathname !== '/' || location.hash.length < 2) return false;
  let key = decodeURIComponent(location.hash.slice(1)).toLowerCase();
  key = LEGACY[key] ?? key;
  const test = key.endsWith('-test');
  const id = test ? key.slice(0, -5) : key;
  const app = apps.find((a) => a.id === id);
  if (!app) return false;
  location.replace(appPath(app) + (test ? '#indir' : ''));
  return true;
}
