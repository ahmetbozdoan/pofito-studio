import {renderToString} from 'react-dom/server';
import App from './App';
import {apps} from './content';

/** Derlemede çağrılır: ana sayfanın (slug null) ya da bir uygulama sayfasının gövde HTML'i. */
export function render(slug: string | null): string {
  const page = slug ? apps.find((a) => a.slug === slug) ?? null : null;
  return renderToString(<App page={page} />);
}
