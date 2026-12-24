import {useEffect, useRef, useState} from 'react';
import {brand, wallOrder, type App, type AudienceId} from '../content';
import {appPath, useContent, useLang} from '../i18n';
import {device} from '../lib/device';
import {useHoverClip} from '../hooks/useHoverClip';

const PLAY_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[1.125rem]">
    <path fill="#00a0d6" d="M3.6 2.2c-.3.3-.5.8-.5 1.4v16.8c0 .6.2 1.1.5 1.4L13 12z" />
    <path fill="#00b35c" d="M16.2 8.8 5.5 2.6c-.7-.4-1.4-.6-1.9-.4L13 12z" />
    <path fill="#f0323d" d="M16.2 15.2 5.5 21.4c-.7.4-1.4.6-1.9.4L13 12z" />
    <path fill="#f5b800" d="m20 10.9-3.8-2.1L13 12l3.2 3.2 3.8-2.1c1.1-.6 1.1-1.6 0-2.2z" />
  </svg>
);
const APPLE_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
    <path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.2 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z" />
  </svg>
);

const PILL = 'inline-flex h-11 items-center justify-center rounded-full text-[0.875rem] font-bold whitespace-nowrap transition-colors duration-200';
const SOLID = `${PILL} bg-lilac text-ink hover:bg-lilac-2`;
const OUTLINE = `${PILL} px-4 text-ink/75 ring-[1.5px] ring-inset ring-ink/40 hover:bg-panel`;

/** Kartta ve raf düzeninde kısa ad: "Sumshot: Sayı Bulmaca Oyunu" → "Sumshot". */
const shortName = (app: App) => app.name.split(':')[0].replace(' Çizelgesi', '');

/**
 * Mağaza düğmeleri. Telefonda yalnız o telefonun mağazası, tek düğme; bilgisayarda yayında olduğu
 * mağazaların simgeleri. Yayında değilse testteki uygulamanın sayfasındaki adımlara gider; Android'de
 * testteyken App Store'da yayındaysa o simge de altında durur, uygulama hiç yayında değil sanılmasın.
 */
function Stores({app}: {app: App}) {
  const {download, shelf} = useContent();
  const lang = useLang();
  const play = app.play.status === 'live' ? app.play.url : null;
  const apple = app.appStore?.status === 'live' ? app.appStore.url : null;
  const own = device === 'android' ? play : device === 'ios' ? apple : null;
  const name = shortName(app);
  const test = (
    <a href={`${appPath(app, lang)}#indir`} aria-label={`${name}: ${shelf.test}`} className={OUTLINE}>
      {shelf.test}
    </a>
  );
  const appleLink = apple && (
    <a href={apple} target="_blank" rel="noopener" title="App Store" aria-label={`${name}: ${download.appStore}`} className={`${SOLID} w-11`}>
      {APPLE_ICON}
    </a>
  );
  if (own) {
    return (
      <a href={own} target="_blank" rel="noopener" aria-label={`${name}: ${device === 'ios' ? download.appStore : download.play}`} className={`${SOLID} px-5`}>
        {download.eyebrow}
      </a>
    );
  }
  if (device === 'android' && app.play.status === 'testing')
    return appleLink ? (
      <span className="flex flex-col items-end gap-2">
        {test}
        {appleLink}
      </span>
    ) : (
      test
    );
  if (device === 'ios' && app.appStore?.status === 'testing') return test;
  if (!play && !apple) return app.play.status === 'testing' && device !== 'ios' ? test : <span className="text-[0.875rem] font-semibold text-ink/70">{shelf.status.soon}</span>;
  return (
    <span className="flex gap-2">
      {play && (
        <a href={play} target="_blank" rel="noopener" title="Google Play" aria-label={`${name}: ${download.play}`} className={`${SOLID} w-11`}>
          {PLAY_ICON}
        </a>
      )}
      {appleLink}
    </span>
  );
}

/** Simge, ad, tek cümle ve mağaza düğmeleri: afişlerin altında ve iç sayfalardaki uygulama listelerinde. */
export function AppRow({app, as: Name = 'h3'}: {app: App; as?: 'h2' | 'h3'}) {
  const lang = useLang();
  return (
    <div className="flex items-start gap-3">
      <img src={app.icon} alt="" width={256} height={256} loading="lazy" decoding="async" className="size-12 shrink-0 rounded-[11px]" />
      <a href={appPath(app, lang)} className="min-w-0 flex-1">
        <Name className="text-[1rem] leading-[1.3] font-bold text-ink">{shortName(app)}</Name>
        <p className="text-[0.84375rem] leading-[1.35] text-ink/75">{app.tagline}</p>
      </a>
      <div className="shrink-0">
        <Stores app={app} />
      </div>
    </div>
  );
}

/** İlk afiş: sessiz dönen oynanış. Kapak hemen görünür; "hareketi azalt" açıksa kapakta kalır. */
function LoopClip({src}: {src: string}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return v.pause();
      if (!v.getAttribute('src')) v.src = `${src}.mp4`;
      v.play().catch(() => {});
    });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  // Hafif büyütme: oyunun sol üstteki çıkış (✕) düğmesi afişte "kapat" gibi okunmasın.
  return <video ref={ref} poster={`${src}.jpg`} muted loop playsInline preload="none" className="absolute inset-0 size-full origin-bottom-right scale-[1.18] object-cover" />;
}

function Poster({app, large, first, eager}: {app: App; large: boolean; first: boolean; eager: boolean}) {
  const lang = useLang();
  const hover = useHoverClip(app);
  const loop = first && app.clip && !app.clip.tall ? app.clip.src : null;
  const href = appPath(app, lang);
  return (
    <li className={large ? 'md:col-span-3' : 'md:col-span-2'}>
      <article onMouseEnter={loop ? undefined : hover.enter} onMouseLeave={loop ? undefined : hover.leave}>
        {/* Alttaki ad da aynı sayfaya gider; klavyeyle iki kez durulmasın. */}
        <a href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-video overflow-hidden rounded-[18px] bg-panel">
          {loop ? (
            <LoopClip src={loop} />
          ) : (
            <>
              <img src={app.poster} alt="" width={1280} height={720} loading={eager ? 'eager' : 'lazy'} decoding="async" className="size-full object-cover" />
              {hover.video}
            </>
          )}
        </a>
        <div className="mt-3">
          <AppRow app={app} as="h2" />
        </div>
      </article>
    </li>
  );
}

/** İlk iki afiş büyük, ortadakiler üçlü; son sıra boşluk kalmayacak biçimde ikili tamamlanır. */
function isLarge(i: number, n: number) {
  if (n === 3) return false;
  if (i < 2) return true;
  const rest = (n - 2) % 3;
  return i >= n - (rest === 2 ? 2 : rest === 1 ? 4 : 0);
}

/** Ana sayfa: kategori düğmeleri ve bütün uygulamaların afişleri. */
export function Wall() {
  const [who, setWho] = useState<AudienceId>('hepsi');
  const {apps, audiences, shelf} = useContent();
  const rank = (a: App) => (wallOrder.includes(a.id) ? wallOrder.indexOf(a.id) : wallOrder.length);
  const shown = [...apps]
    .sort((a, b) => rank(a) - rank(b))
    // Çocuk oyunları kendi kategorisinde durur, "Bulmaca ve oyun" altında tekrarlanmaz.
    .filter((a) => who === 'hepsi' || (a.for.includes(who) && !(who === 'oyun' && a.for.includes('cocuk'))));
  return (
    <section id="uygulamalar" aria-labelledby="uygulamalar-title" className="mx-auto max-w-[75rem] px-[1.125rem] pt-2 pb-16 md:px-8 md:pt-4 md:pb-20">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <h1 id="uygulamalar-title" className="font-display text-[1.3125rem] leading-[1.15] font-semibold tracking-[-0.02em] text-ink md:text-[1.75rem]">
          <span className="sr-only">{brand.name}: </span>
          {shelf.heading}
        </h1>
        <div role="group" aria-label={shelf.filter} className="-mx-[1.125rem] flex gap-2 overflow-x-auto px-[1.125rem] py-1 [scrollbar-width:none] md:mx-0 md:px-1">
          {audiences.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={who === a.id}
              onClick={() => setWho(a.id)}
              className={`${PILL} shrink-0 cursor-pointer px-[1.0625rem] ${who === a.id ? 'bg-ink text-paper' : 'bg-lilac text-ink hover:bg-lilac-2'}`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {shelf.count(shown.length)}
      </p>
      <ul className="mt-4 grid gap-x-[1.375rem] gap-y-[1.625rem] md:mt-5 md:grid-cols-6 md:gap-y-[1.875rem]">
        {shown.map((app, i) => (
          <Poster key={app.id} app={app} large={isLarge(i, shown.length)} first={i === 0 && who === 'hepsi'} eager={i < 2} />
        ))}
      </ul>
    </section>
  );
}
