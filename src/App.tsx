import {useEffect} from 'react';
import {AppPage} from './components/AppPage';
import {Ask} from './components/Ask';
import {InfoPage} from './components/InfoPage';
import {Footer, Header, HomeHeader} from './components/Chrome';
import {Next} from './components/Next';
import {Wall} from './components/Wall';
import {useReducedMotion} from './hooks/useReducedMotion';
import {followLocationHash, startScroll} from './lib/scroll';

import type {App as AppInfo, Info} from './content';
import type {PageRef} from './i18n';

/**
 * Ana sayfa (page = null), /<slug>/ ile açılan bir uygulamanın sayfası ya da bilgi sayfası (info).
 * Derlemede tools/prerender ile sunucuda da çizilir: tarayıcıda/window'a yalnız efektlerde dokun.
 */
export default function App({page, info = null}: {page: AppInfo | null; info?: Info | null}) {
  const reduced = useReducedMotion();
  const home = !page && !info;
  useEffect(() => {
    // Ana sayfa bir liste: tarayıcının kendi kaydırması, yumuşatma yok.
    const stop = startScroll(reduced || home);
    const unfollow = followLocationHash();
    return () => {
      unfollow();
      stop();
    };
  }, [reduced, home]);

  const ref: PageRef = info ? {kind: 'info', key: info.key} : page ? {kind: 'app', slug: page.slug} : {kind: 'home'};
  return (
    <>
      {home ? <HomeHeader /> : <Header page={ref} />}
      <main>
        {info ? (
          <InfoPage info={info} />
        ) : page ? (
          <AppPage app={page} />
        ) : (
          <>
            <Wall />
            <Ask />
          </>
        )}
        {!info && <Next home={home} />}
      </main>
      <Footer home={home} />
    </>
  );
}
