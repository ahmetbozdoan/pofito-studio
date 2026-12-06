import {useEffect} from 'react';
import {AppPage} from './components/AppPage';
import {Footer, Header} from './components/Chrome';
import {Moonrise} from './components/Moonrise';
import {Next} from './components/Next';
import {Rack} from './components/Rack';
import {Reel} from './components/Reel';
import {useReducedMotion} from './hooks/useReducedMotion';
import {currentApp} from './lib/route';
import {followLocationHash, startScroll} from './lib/scroll';

/** Ana sayfa ya da /<slug>/ ile açılan bir uygulamanın sayfası. */
const page = currentApp();
// Derlemede her sayfanın kendi HTML'i var; geliştirirken başlık burada yazılır.
if (page) document.title = `${page.name} · Pofito Studio`;

export default function App() {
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
