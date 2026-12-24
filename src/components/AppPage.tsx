import {useState} from 'react';
import {brand, type App} from '../content';
import {homePath, infoPath, useContent, useLang} from '../i18n';
import {useReveals} from '../hooks/useReveals';
import {Download} from './Download';
import {AppRow} from './Wall';

/** Kapak: oynanış döngüsü (varsa) ya da sabit görsel. Dikey döngü, karartılmış kapağın ortasında telefon oranında döner. */
function Preview({app}: {app: App}) {
  if (!app.clip) {
    return <img src={app.poster} alt={app.video ? '' : app.videoTitle} width={1280} height={720} fetchPriority="high" className="size-full object-cover" />;
  }
  const clip = {src: `${app.clip.src}.mp4`, poster: `${app.clip.src}.jpg`, autoPlay: true, muted: true, loop: true, playsInline: true, preload: 'metadata', 'aria-label': app.video ? undefined : app.videoTitle};
  if (!app.clip.tall) return <video {...clip} className="size-full object-cover" />;
  return (
    <>
      <img src={app.poster} alt="" width={1280} height={720} fetchPriority="high" className="size-full scale-110 object-cover opacity-75 blur-md" />
      <video {...clip} className="absolute inset-y-[5%] left-1/2 h-[90%] w-auto -translate-x-1/2 rounded-[18px] shadow-2xl ring-1 ring-ink/15" />
    </>
  );
}

/** Kapak; YouTube videosu varsa tıklanınca oynatıcı yüklenir (öncesinde YouTube'a hiçbir istek gitmez). */
function Video({app}: {app: App}) {
  const [playing, setPlaying] = useState(false);
  const {shelf, ui} = useContent();
  return (
    <div className="relative aspect-video overflow-hidden rounded-[18px] bg-panel">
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
          <span className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-paper/95 py-2 pr-5 pl-2 text-label font-semibold text-ink backdrop-blur transition-colors duration-200 group-hover:bg-accent group-hover:text-paper md:bottom-6 md:left-6">
            <span className="grid size-9 place-items-center rounded-full bg-accent text-paper transition-colors duration-200 group-hover:bg-paper group-hover:text-accent">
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
  const onApple = app.appStore?.status === 'live';
  /** Yayında olduğu mağazalar; hiçbirinde değilse Play'deki durumu. */
  const status = [app.play.status === 'live' && shelf.status.live, onApple && shelf.status.apple].filter(Boolean).join(' · ') || shelf.status[app.play.status];
  const others = apps.filter((a) => a.id !== app.id);
  return (
    <section ref={ref} id="top" aria-labelledby={`${app.id}-title`} className="mx-auto max-w-[75rem] px-[1.125rem] pt-2 pb-16 md:px-8 md:pt-4 md:pb-20">
      <a href={`${homePath(lang)}#uygulamalar`} className="text-label font-semibold text-ink/60 transition-colors duration-200 hover:text-ink">
        <span aria-hidden="true">←</span> {download.back}
      </a>

      <article id={app.id} className="mt-4 grid items-start gap-6 md:mt-5 md:grid-cols-12 md:gap-10">
        <div data-reveal className="md:sticky md:top-8 md:col-span-7">
          <Video app={app} />
        </div>
        <div data-reveal style={{transitionDelay: '120ms'}} className="md:col-span-5">
          <div className="flex items-center gap-4">
            <img src={app.icon} alt="" width={256} height={256} decoding="async" className="size-14 rounded-[14px] ring-1 ring-ink/10 md:size-16" />
            <div>
              <p className="text-label font-semibold text-accent">{app.kind}</p>
              <p className="mt-1.5 text-label font-semibold text-ink/65">{status}</p>
            </div>
          </div>
          <h1 id={`${app.id}-title`} className="mt-6 font-display text-[1.5rem] leading-[1.15] font-semibold md:text-[2rem] tracking-[-0.02em] text-ink">
            {app.name}
          </h1>
          <p className="mt-3 text-[1.125rem] leading-[1.45] font-semibold text-ink">{app.tagline}</p>
          <p className="mt-4 max-w-[34rem] text-body text-ink/80">{app.body}</p>
          <div className="mt-6">
            <Download app={app} />
          </div>
          {app.actions.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {app.actions.map((a) => (
                <a
                  key={a.href}
                  href={a.href}
                  {...(a.external ? {target: '_blank', rel: 'noopener'} : {})}
                  className="rounded-full px-6 py-3.5 text-label font-semibold text-ink ring-1 ring-ink/25 transition-colors duration-200 hover:bg-ink hover:text-paper"
                >
                  {a.label}
                  {a.external && <span aria-hidden="true"> ↗</span>}
                </a>
              ))}
            </div>
          )}
          <ul className="mt-6 space-y-2.5 border-t border-ink/10 pt-6">
            {app.facts.map((f) => (
              <li key={f} className="flex gap-3 text-[0.9375rem] text-ink/85">
                <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                {f}
              </li>
            ))}
          </ul>
          {related && (
            <a href={infoPath(related, lang)} className="mt-5 inline-flex text-label font-semibold text-accent underline-offset-4 hover:underline">
              {related.eyebrow}: {related.label} →
            </a>
          )}
        </div>
      </article>

      {/* Arama motorları ve yapay zekâ yanıtları için tek bakışta okunan künye. */}
      <section aria-labelledby={`${app.id}-kisaca`} className="mt-14 md:mt-20">
        <h2 id={`${app.id}-kisaca`} className="font-display text-[1.25rem] leading-[1.2] font-semibold tracking-[-0.02em] text-ink md:text-[1.5rem]">
          {download.facts}
        </h2>
        <dl className="mt-6 grid gap-px overflow-hidden rounded-[20px] bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2 lg:grid-cols-5">
          {[
            [download.factRows.maker, brand.name],
            [download.factRows.kind, app.category.label],
            [download.factRows.platform, onApple ? `${meta.platform}, iPhone (App Store)` : meta.platform],
            [download.factRows.status, status],
            [download.factRows.language, ui.languages(app.languages)],
          ].map(([k, v]) => (
            <div key={k} className="bg-panel px-5 py-4">
              <dt className="text-label font-semibold text-ink/55">{k}</dt>
              <dd className="mt-1.5 text-[0.9375rem] text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {app.sections && (
        <div className="mt-16 grid gap-x-12 gap-y-12 md:mt-20 lg:grid-cols-2">
          {app.sections.map((s) => (
            <section key={s.heading} data-reveal className="border-t border-ink/10 pt-8">
              <h2 className="font-display text-[1.25rem] leading-[1.2] font-semibold tracking-[-0.02em] text-ink md:text-[1.5rem]">{s.heading}</h2>
              {s.body?.map((p) => (
                <p key={p} className="mt-4 max-w-[40rem] text-body text-ink/80">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="mt-4 max-w-[40rem] space-y-2.5">
                  {s.list.map((l) => (
                    <li key={l} className="flex gap-3 text-body text-ink/80">
                      <span aria-hidden="true" className="mt-[0.7em] size-1 shrink-0 rounded-full bg-accent" />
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
              <div className={`overflow-hidden rounded-[20px] bg-panel ${s.wide ? 'aspect-[5/4]' : 'aspect-[3/4]'}`}>
                <img src={s.image} alt={s.title} width={s.wide ? 1400 : 840} height={1120} loading="lazy" decoding="async" className="size-full object-cover" />
              </div>
              <figcaption className="mt-4">
                <span className="block font-display text-[1rem] font-medium text-ink">{s.title}</span>
                <span className="mt-1 block text-[0.9375rem] text-ink/65">{s.body}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {app.faq && (
        <section aria-labelledby={`${app.id}-sss`} className="mt-14 md:mt-20">
          <h2 id={`${app.id}-sss`} className="font-display text-[1.25rem] leading-[1.2] font-semibold tracking-[-0.02em] text-ink md:text-[1.5rem]">
            {download.faq}
          </h2>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-[20px] bg-ink/10 ring-1 ring-ink/10 md:grid-cols-2">
            {app.faq.map((f) => (
              <div key={f.q} className="bg-panel px-6 py-5 md:last:odd:col-span-2">
                <dt className="font-display text-[1.0625rem] font-medium text-ink">{f.q}</dt>
                <dd className="mt-2 text-body text-ink/80">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="mt-14 md:mt-20">
        <h2 className="font-display text-[1.25rem] leading-[1.2] font-semibold tracking-[-0.02em] text-ink md:text-[1.5rem]">{download.others}</h2>
        <ul className="mt-6 grid gap-x-[1.375rem] gap-y-6 md:grid-cols-2 lg:grid-cols-3">
          {others.map((a) => (
            <li key={a.id}>
              <AppRow app={a} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
