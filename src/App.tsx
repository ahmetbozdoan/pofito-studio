import {useEffect} from 'react';
import {AppPage} from './components/AppPage';
import {Ask} from './components/Ask';
import {InfoPage} from './components/InfoPage';
import {Footer, Header} from './components/Chrome';
import {Moonrise} from './components/Moonrise';
import {Next} from './components/Next';
import {Rack} from './components/Rack';
import {Reel} from './components/Reel';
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
  useEffect(() => {
    const stop = startScroll(reduced);
    const unfollow = followLocationHash();
    return () => {
      unfollow();
      stop();
    };
  }, [reduced]);

  const ref: PageRef = info ? {kind: 'info', key: info.key} : page ? {kind: 'app', slug: page.slug} : {kind: 'home'};
  return (
    <>
      <Header home={!page && !info} page={ref} />
      <main>
        {info ? (
          <InfoPage info={info} />
        ) : page ? (
          <AppPage app={page} />
        ) : (
          <>
            <Moonrise />
            <Rack />
            <Reel />
            <Ask />
          </>
        )}
        {!info && <Next />}
      </main>
      <Footer />
    </>
  );
}
