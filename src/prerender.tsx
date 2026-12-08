import {renderToString} from 'react-dom/server';
import App from './App';
import {LangContext, parsePath} from './i18n';

/** Derlemede çağrılır: verilen adresin (ör. /, /pofito/, /en/about/) gövde HTML'i. */
export function render(path: string): string {
  const {lang, app, info} = parsePath(path);
  return renderToString(
    <LangContext.Provider value={lang}>
      <App page={app} info={info} />
    </LangContext.Provider>,
  );
}
