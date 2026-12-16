import {type App} from '../content';
import {useContent, useLang} from '../i18n';
import {device} from '../lib/device';

/** Kapalı testteki uygulamanın sıralı katılım adımları (önce grup, sonra Testçi ol). */
function JoinSteps({app}: {app: App}) {
  if (!app.join) return null;
  return (
    <div className="rounded-[28px] bg-void-2 p-6 ring-1 ring-white/10 md:p-7">
      <p className="font-display text-[1.0625rem] font-medium tracking-[-0.01em] text-white">{app.join.title}</p>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-mist/70">{app.join.body}</p>
      <ol className="mt-5 space-y-2.5">
        {app.join.steps.map((s, i) => (
          <li key={s.href}>
            <a href={s.href} target="_blank" rel="noopener" className="group flex items-center gap-4 rounded-[18px] px-4 py-3.5 ring-1 ring-white/15 transition-colors duration-200 hover:bg-white/5 hover:ring-moon/60">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-moon font-mono text-[0.8125rem] font-medium text-void tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.9375rem] font-semibold text-white">{s.label}</span>
                <span className="mt-0.5 block text-[0.8125rem] text-mist/60">{s.hint}</span>
              </span>
              <span aria-hidden="true" className="text-mist/50 transition-colors duration-200 group-hover:text-moon">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Google Play rozeti biçiminde ana indirme düğmesi. */
export function PlayButton({url, label}: {url: string; label?: string}) {
  const {download} = useContent();
  return (
    <a href={url} target="_blank" rel="noopener" className="inline-flex items-center gap-3 rounded-full bg-moon py-3.5 pr-6 pl-4 font-mono text-label text-void uppercase transition-colors duration-200 hover:bg-white">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
        <path d="M4 3.2v17.6c0 .5.5.8.9.6l15.4-8.8c.4-.3.4-.9 0-1.2L4.9 2.6c-.4-.2-.9.1-.9.6z" fill="currentColor" />
      </svg>
      {label ?? download.play}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

/** App Store / TestFlight düğmesi (iPhone için). */
export function AppStoreButton({app}: {app: App}) {
  const {download} = useContent();
  if (!app.appStore) return null;
  return (
    <a href={app.appStore.url} target="_blank" rel="noopener" className="inline-flex items-center gap-3 rounded-full py-3.5 pr-6 pl-4 font-mono text-label text-white uppercase ring-1 ring-white/25 transition-colors duration-200 hover:bg-white/10">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
        <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.2 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z" fill="currentColor" />
      </svg>
      {app.appStore.status === 'live' ? download.appStore : download.testflight}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

/**
 * Uygulama sayfasındaki indirme kutusu (#indir). Cihaza göre:
 * Android'de düğme ya da test adımları, bilgisayarda QR kod, iPhone'da not.
 */
export function Download({app}: {app: App}) {
  const play = app.play;
  const lang = useLang();
  const {download, ui} = useContent();
  if (play.status === 'soon') {
    return (
      <div id="indir" className="scroll-mt-28 rounded-[28px] bg-void-2 p-6 ring-1 ring-white/10 md:p-7">
        <p className="font-display text-[1.0625rem] font-medium tracking-[-0.01em] text-white">{download.soon}</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-mist/70">{download.soonBody}</p>
      </div>
    );
  }
  const testing = play.status === 'testing';
  return (
    <div id="indir" className="scroll-mt-28 space-y-4">
      {device === 'android' && (testing ? <JoinSteps app={app} /> : <PlayButton url={play.url} />)}

      {device === 'desktop' && (
        <>
          <div className="flex items-center gap-5 rounded-[28px] bg-void-2 p-5 ring-1 ring-white/10 md:p-6">
            <img src={`/qr/${lang === 'tr' ? '' : `${lang}-`}${app.slug}.svg`} alt={ui.qrAlt(app.name)} width={132} height={132} className="size-[7.5rem] shrink-0 rounded-[14px] bg-white p-2 md:size-[8.25rem]" />
            <div>
              <p className="font-display text-[1.0625rem] font-medium tracking-[-0.01em] text-white">{download.qrTitle}</p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-mist/70">{download.qrBody}</p>
            </div>
          </div>
          {testing ? <JoinSteps app={app} /> : <PlayButton url={play.url} label={download.open} />}
          <AppStoreButton app={app} />
        </>
      )}

      {device === 'ios' && app.appStore && (
        <div className="space-y-3">
          <AppStoreButton app={app} />
          {app.appStore.status === 'testing' && <p className="text-[0.9375rem] leading-relaxed text-mist/70">{download.testflightBody}</p>}
        </div>
      )}
      {device === 'ios' && !app.appStore && (
        <div className="rounded-[28px] bg-void-2 p-6 ring-1 ring-white/10 md:p-7">
          <p className="font-display text-[1.0625rem] font-medium tracking-[-0.01em] text-white">{download.ios}</p>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-mist/70">{download.iosBody}</p>
        </div>
      )}
    </div>
  );
}
