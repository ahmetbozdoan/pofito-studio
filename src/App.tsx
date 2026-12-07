import {useEffect} from 'react';
import {AppPage} from './components/AppPage';
import {Footer, Header} from './components/Chrome';
import {Moonrise} from './components/Moonrise';
import {Next} from './components/Next';
import {Rack} from './components/Rack';
import {Reel} from './components/Reel';
import {useReducedMotion} from './hooks/useReducedMotion';
import {followLocationHash, startScroll} from './lib/scroll';

import type {App as AppInfo} from './content';

/**
 * Ana sayfa (page = null) ya da /<slug>/ ile açılan bir uygulamanın sayfası.
 * Derlemede tools/prerender ile sunucuda da çizilir: tarayıcıda/window'a yalnız efektlerde dokun.
 */
export default function App({page}: {page: AppInfo | null}) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const stop = startScroll(reduced);
    const unfollow = followLocationHash();
    return () => {
      unfollow();
      stop();
    };
  }, [reduced]);

  return (
    <>
      <Header home={!page} />
      <main>
        {page ? (
          <AppPage app={page} />
        ) : (
          <>
            <Moonrise />
            <Rack />
            <Reel />
          </>
        )}
        <Next />
      </main>
      <Footer />
    </>
  );
}
