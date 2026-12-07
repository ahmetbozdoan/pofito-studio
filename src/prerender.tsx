import {renderToString} from 'react-dom/server';
import App from './App';
import {apps, info} from './content';

/** Derlemede çağrılır: ana sayfanın (slug null), bir uygulama sayfasının ya da bilgi sayfasının gövde HTML'i. */
export function render(slug: string | null): string {
  const page = slug ? apps.find((a) => a.slug === slug) ?? null : null;
  const about = slug ? info.find((i) => i.slug === slug) ?? null : null;
  return renderToString(<App page={page} info={about} />);
}
