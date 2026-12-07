import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import {infoTitle, pageTitle} from './content';
import './index.css';
import {currentApp, currentInfo, redirectLegacyHash} from './lib/route';

// The pinned stages depend on scroll position; always start at the top.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

if (!redirectLegacyHash()) {
  const page = currentApp();
  const about = page ? null : currentInfo();
  // Derlemede her sayfanın kendi HTML'i var; geliştirirken başlık burada yazılır.
  if (page) document.title = pageTitle(page);
  if (about) document.title = infoTitle(about);
  // #root içinde arama motorları için önceden çizilmiş HTML var (tools/prerender);
  // cihaza göre değişen parçalar yüzünden hydrate değil, baştan çizilir.
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App page={page} info={about} />
    </StrictMode>,
  );
}
