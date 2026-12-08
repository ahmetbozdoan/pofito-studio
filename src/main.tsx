import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import {infoTitle, pageTitle} from './content';
import {bundles, LangContext, parsePath} from './i18n';
import './index.css';
import {redirectLegacyHash} from './lib/route';

// The pinned stages depend on scroll position; always start at the top.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

if (!redirectLegacyHash()) {
  const {lang, app: page, info} = parsePath(location.pathname);
  // Derlemede her sayfanın kendi HTML'i var; geliştirirken başlık ve dil burada yazılır.
  document.documentElement.lang = lang;
  document.title = page ? pageTitle(page) : info ? infoTitle(info) : bundles[lang].meta.title;
  // #root içinde arama motorları için önceden çizilmiş HTML var (tools/prerender);
  // cihaza göre değişen parçalar yüzünden hydrate değil, baştan çizilir.
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <LangContext.Provider value={lang}>
        <App page={page} info={info} />
      </LangContext.Provider>
    </StrictMode>,
  );
}
