import {useRef, useState} from 'react';
import {type App, type Audience} from '../content';
import {appPath, useContent, useLang} from '../i18n';
import {useReveals} from '../hooks/useReveals';
import {device} from '../lib/device';

/**
 * Kartın üstüne fareyle gelince oynayan döngü videosu. Yalnız fareli cihazda ve "hareketi azalt"
 * kapalıyken; video ilk gelişte yüklenir. Dikey video kapağın ortasında telefon boyutunda açılır.
 */
function useHoverClip(app: App) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const can = () => !!app.clip && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enter = () => {
    const v = ref.current;
    if (!v || !can()) return;
    if (!v.getAttribute('src')) v.src = `${app.clip!.src}.mp4`;
    v.play().catch(() => {});
  };
  const leave = () => {
    setOn(false);
    const v = ref.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
  };
  const video = app.clip && (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'} ${app.clip.tall ? 'bg-void/55 backdrop-blur-md' : ''}`}>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        onPlaying={() => setOn(true)}
        className={`absolute object-cover ${
          app.clip.tall ? 'top-1/2 left-1/2 aspect-[9/16] h-[90%] -translate-x-1/2 -translate-y-1/2 rounded-[14px] shadow-2xl ring-1 ring-white/20' : 'inset-0 size-full'
        }`}
      />
    </div>
  );
  return {enter, leave, video, on};
}

/** Rafta bir uygulama: kapak, simge, tek cümle. Bütün kart uygulamanın sayfasına gider. */
export function AppCard({app, compact = false}: {app: App; compact?: boolean}) {
  const direct = device === 'android' && app.play.status === 'live' ? app.play.url : null;
  const lang = useLang();
  const {download, shelf} = useContent();
  const clip = useHoverClip(app);
  return (
    <article onMouseEnter={compact ? undefined : clip.enter} onMouseLeave={compact ? undefined : clip.leave} className="group relative flex flex-col overflow-hidden rounded-[28px] bg-void-2 ring-1 ring-white/10 transition-[box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:ring-moon/50">
      {!compact && (
        <div className="relative aspect-video overflow-hidden">
          <img src={app.poster} alt="" width={1280} height={720} loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]" />
          {clip.video}
          <span className="absolute top-3 left-3 rounded-full bg-void/80 px-3 py-1.5 font-mono text-label text-white uppercase backdrop-blur">
            {shelf.status[app.play.status]}
          </span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="flex items-center gap-3.5">
          <img src={app.icon} alt="" width={256} height={256} loading="lazy" decoding="async" className="size-12 shrink-0 rounded-[12px] ring-1 ring-white/10" />
          <div className="min-w-0">
            <h3 className="font-display text-[1.0625rem] leading-[1.2] font-medium tracking-[-0.01em] text-white">
              {/* Kartın tamamı tıklanır: bağlantının görünmez katmanı bütün kartı kaplar. */}
              <a href={appPath(app, lang)} className="after:absolute after:inset-0 after:content-['']">
                {app.name}
              </a>
            </h3>
            <p className="mt-1 font-mono text-label text-moon uppercase">{app.kind}</p>
          </div>
        </div>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-mist/75">{app.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="font-mono text-label text-white/70 uppercase transition-colors duration-200 group-hover:text-moon">
            {shelf.open} <span aria-hidden="true">→</span>
          </span>
          {direct && (
            <a href={direct} target="_blank" rel="noopener" className="relative z-10 rounded-full bg-moon px-4 py-2.5 font-mono text-label text-void uppercase transition-colors duration-200 hover:bg-white">
              {download.play}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** Ana sayfanın uygulama rafı: "Kim için?" seçicisi ve uygulama kartları. */
export function Rack() {
  const ref = useReveals<HTMLElement>();
  const [who, setWho] = useState<'hepsi' | Audience>('hepsi');
  const {apps, audiences, shelf} = useContent();
  const shown = apps.filter((a) => who === 'hepsi' || a.for.includes(who));
  return (
    <section ref={ref} id="uygulamalar" aria-labelledby="uygulamalar-title" className="relative bg-void px-4 pt-24 pb-28 sm:px-6 md:px-[6vw] md:pt-32 md:pb-40">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between" data-reveal>
        <div>
          <p className="font-mono text-label text-moon uppercase">{shelf.eyebrow}</p>
          <h2 id="uygulamalar-title" className="mt-4 font-display text-display font-medium text-white">
            {shelf.heading}
          </h2>
          <p className="mt-5 max-w-[34rem] text-body text-mist/70">{shelf.body}</p>
        </div>
        <p className="font-mono text-label text-mist/65 uppercase" aria-live="polite">
          {shelf.count(shown.length)}
        </p>
      </div>

      <div className="mt-10 md:mt-14" data-reveal>
        <p id="kim-icin" className="font-mono text-label text-mist/60 uppercase">
          {shelf.filter}
        </p>
        <div role="group" aria-labelledby="kim-icin" className="mt-3 flex flex-wrap gap-2">
          {audiences.map((a) => {
            const on = who === a.id;
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={on}
                onClick={() => setWho(a.id)}
                className={`rounded-full px-4 py-2.5 text-[0.9375rem] font-semibold transition-colors duration-200 ${
                  on ? 'bg-moon text-void' : 'text-white ring-1 ring-white/20 hover:bg-white/10'
                }`}
              >
                {a.label}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 md:mt-10 md:gap-6">
        {shown.map((app) => (
          <li key={app.id} className="flex">
            <div className="flex w-full flex-col [&>article]:flex-1">
              <AppCard app={app} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
