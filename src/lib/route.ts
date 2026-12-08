import {tr} from '../content';
import {appPath} from '../i18n';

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
  const app = tr.apps.find((a) => a.id === id);
  if (!app) return false;
  location.replace(appPath(app, 'tr') + (test ? '#indir' : ''));
  return true;
}
