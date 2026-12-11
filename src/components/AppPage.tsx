import {useState} from 'react';
import {brand, type App} from '../content';
import {homePath, infoPath, useContent, useLang} from '../i18n';
import {useReveals} from '../hooks/useReveals';
import {Download} from './Download';
import {AppCard} from './Rack';

/** Kapak: oynanış döngüsü (varsa) ya da sabit görsel. Dikey döngü, karartılmış kapağın ortasında telefon oranında döner. */
function Preview({app}: {app: App}) {
  if (!app.clip) {
    return <img src={app.poster} alt={app.video ? '' : app.videoTitle} width={1280} height={720} fetchPriority="high" className="size-full object-cover" />;
  }
  const clip = {src: `${app.clip.src}.mp4`, poster: `${app.clip.src}.jpg`, autoPlay: true, muted: true, loop: true, playsInline: true, preload: 'metadata', 'aria-label': app.video ? undefined : app.videoTitle};
  if (!app.clip.tall) return <video {...clip} className="size-full object-cover" />;
  return (
    <>
      <img src={app.poster} alt="" width={1280} height={720} fetchPriority="high" className="size-full scale-110 object-cover opacity-40 blur-md" />
      <video {...clip} className="absolute inset-y-[5%] left-1/2 h-[90%] w-auto -translate-x-1/2 rounded-[18px] shadow-2xl ring-1 ring-white/15" />
    </>
  );
}

/** Kapak; YouTube videosu varsa tıklanınca oynatıcı yüklenir (öncesinde YouTube'a hiçbir istek gitmez). */
function Video({app}: {app: App}) {
  const [playing, setPlaying] = useState(false);
  const {shelf, ui} = useContent();
  return (
    <div className="relative aspect-video overflow-hidden rounded-[28px] bg-void-2 ring-1 ring-white/10">
      {!app.video ? (
        <Preview app={app} />
      ) : playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${app.video}?autoplay=1&rel=0`}
          title={app.videoTitle}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`${app.videoTitle}: ${ui.play}`} className="group absolute inset-0 size-full cursor-pointer">
          <Preview app={app} />
          <span className="absolute inset-0 bg-gradient-to-t from-void/55 via-transparent to-transparent" />
          <span className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-void/80 py-2 pr-5 pl-2 font-mono text-label text-white uppercase backdrop-blur transition-colors duration-200 group-hover:bg-moon group-hover:text-void md:bottom-6 md:left-6">
            <span className="grid size-9 place-items-center rounded-full bg-moon text-void transition-colors duration-200 group-hover:bg-void group-hover:text-moon">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-0.5 size-4">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
            {shelf.play}
          </span>
        </button>
      )}
    </div>
  );
}

/** Bir uygulamanın kendi sayfası: kapak/fragman, tanıtım, cihaza göre indirme, kareler, diğer uygulamalar. */
export function AppPage({app}: {app: App}) {
  const ref = useReveals<HTMLElement>();
  const lang = useLang();
  const {apps, download, shelf, ui, meta, info} = useContent();
  /** Uygulamayı listeleyen tanıtım sayfası (2048 gibi oyunlar): sayfadan geri bağlantı. */
  const related = info.find((p) => p.sections.some((s) => Array.isArray(s.apps) && s.apps.includes(app.id)));
  const others = apps.filter((a) => a.id !== app.id);
  return (
    <section ref={ref} id="top" aria-labelledby={`${app.id}-title`} className="relative bg-void px-4 pt-28 pb-28 sm:px-6 md:px-[6vw] md:pt-36 md:pb-40">
      <a href={`${homePath(lang)}#uygulamalar`} className="font-mono text-label text-mist/60 uppercase transition-colors duration-200 hover:text-white">
        <span aria-hidden="true">←</span> {download.back}
      </a>

      <article id={app.id} className="mt-8 grid items-start gap-8 md:mt-10 md:grid-cols-12 md:gap-12">
        <div data-reveal className="md:sticky md:top-28 md:col-span-7">
          <Video app={app} />
        </div>
        <div data-reveal style={{transitionDelay: '120ms'}} className="md:col-span-5">
          <div className="flex items-center gap-4">
            <img src={app.icon} alt="" width={256} height={256} decoding="async" className="size-14 rounded-[14px] ring-1 ring-white/10 md:size-16" />
            <div>
              <p className="font-mono text-label text-moon uppercase">{app.kind}</p>
              <p className="mt-1.5 font-mono text-label text-mist/65 uppercase">{shelf.status[app.play.status]}</p>
            </div>
          </div>
          <h1 id={`${app.id}-title`} className="mt-6 font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.02em] text-white">
            {app.name}
          </h1>
          <p className="mt-3 text-lead text-cream">{app.tagline}</p>
          <p className="mt-4 max-w-[34rem] text-body text-mist/70">{app.body}</p>
          <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-6">
            {app.facts.map((f) => (
              <li key={f} className="flex gap-3 text-[0.9375rem] text-mist/85">
                <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-moon" />
                {f}
              </li>
            ))}
          </ul>
          {related && (
            <a href={infoPath(related, lang)} className="mt-5 inline-flex font-mono text-label text-moon uppercase underline-offset-4 hover:underline">
              {related.eyebrow}: {related.label} →
            </a>
          )}
          <div className="mt-8">
            <Download app={app} />
          </div>
          {app.actions.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {app.actions.map((a) => (
                <a
                  key={a.href}
                  href={a.href}
                  {...(a.external ? {target: '_blank', rel: 'noopener'} : {})}
                  className="rounded-full px-6 py-3.5 font-mono text-label text-white uppercase ring-1 ring-white/25 transition-colors duration-200 hover:bg-white hover:text-void"
                >
                  {a.label}
                  {a.external && <span aria-hidden="true"> ↗</span>}
                </a>
              ))}
            </div>
          )}
        </div>
      </article>

      {/* Arama motorları ve yapay zekâ yanıtları için tek bakışta okunan künye. */}
      <section aria-labelledby={`${app.id}-kisaca`} className="mt-20 md:mt-28">
        <h2 id={`${app.id}-kisaca`} className="font-display text-[clamp(1.375rem,2.2vw,1.875rem)] font-medium tracking-[-0.01em] text-white">
          {download.facts}
        </h2>
        <dl className="mt-6 grid gap-px overflow-hidden rounded-[20px] bg-white/10 ring-1 ring-white/10 sm:grid-cols-2 lg:grid-cols-5">
          {[
            [download.factRows.maker, brand.name],
            [download.factRows.kind, app.category.label],
            [download.factRows.platform, meta.platform],
            [download.factRows.status, shelf.status[app.play.status]],
            [download.factRows.language, ui.languages(app.languages)],
          ].map(([k, v]) => (
            <div key={k} className="bg-void-2 px-5 py-4">
              <dt className="font-mono text-label text-mist/55 uppercase">{k}</dt>
              <dd className="mt-1.5 text-[0.9375rem] text-white">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {app.sections && (
        <div className="mt-16 grid gap-x-12 gap-y-12 md:mt-20 lg:grid-cols-2">
          {app.sections.map((s) => (
            <section key={s.heading} data-reveal className="border-t border-white/10 pt-8">
              <h2 className="font-display text-[clamp(1.25rem,2vw,1.625rem)] font-medium tracking-[-0.01em] text-white">{s.heading}</h2>
              {s.body?.map((p) => (
                <p key={p} className="mt-4 max-w-[40rem] text-body text-mist/80">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="mt-4 max-w-[40rem] space-y-2.5">
                  {s.list.map((l) => (
                    <li key={l} className="flex gap-3 text-body text-mist/80">
                      <span aria-hidden="true" className="mt-[0.7em] size-1 shrink-0 rounded-full bg-moon" />
                      <span>{l}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      <ul className="mt-12 grid gap-5 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 md:gap-6">
        {app.stills.map((s) => (
          <li key={s.image} data-reveal>
            <figure>
              <div className={`overflow-hidden rounded-[20px] bg-void-2 ring-1 ring-white/10 ${s.wide ? 'aspect-[5/4]' : 'aspect-[3/4]'}`}>
                <img src={s.image} alt={s.title} width={s.wide ? 1400 : 840} height={1120} loading="lazy" decoding="async" className="size-full object-cover" />
              </div>
              <figcaption className="mt-4">
                <span className="block font-display text-[1rem] font-medium text-white">{s.title}</span>
                <span className="mt-1 block text-[0.9375rem] text-mist/65">{s.body}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {app.faq && (
        <section aria-labelledby={`${app.id}-sss`} className="mt-24 md:mt-32">
          <h2 id={`${app.id}-sss`} className="font-display text-[clamp(1.375rem,2.2vw,1.875rem)] font-medium tracking-[-0.01em] text-white">
            {download.faq}
          </h2>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-[20px] bg-white/10 ring-1 ring-white/10 md:grid-cols-2">
            {app.faq.map((f) => (
              <div key={f.q} className="bg-void-2 px-6 py-5">
                <dt className="font-display text-[1.0625rem] font-medium text-white">{f.q}</dt>
                <dd className="mt-2 text-body text-mist/80">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="mt-24 md:mt-32">
        <h2 className="font-display text-[clamp(1.375rem,2.2vw,1.875rem)] font-medium tracking-[-0.01em] text-white">{download.others}</h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((a) => (
            <li key={a.id} className="flex [&>article]:flex-1">
              <AppCard app={a} compact />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
