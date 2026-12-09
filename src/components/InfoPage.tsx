import {brand, type Info} from '../content';
import {appPath, homePath, infoPath, useContent, useLang} from '../i18n';

/** E-posta kutusu: adres hem bağlantı hem düz yazı (kopyalanabilsin diye). */
function Mail() {
  const {ui} = useContent();
  return (
    <div className="mt-10 rounded-[24px] bg-void-2 p-6 ring-1 ring-white/10 md:p-8">
      <p className="font-mono text-label text-moon uppercase">{ui.email}</p>
      <a href={`mailto:${brand.email}`} className="mt-3 block font-display text-[clamp(1.125rem,2.4vw,1.75rem)] font-medium break-all text-white underline decoration-white/25 underline-offset-[6px] transition-colors duration-200 hover:decoration-moon">
        {brand.email}
      </a>
      <a href={`mailto:${brand.email}`} className="mt-6 inline-block rounded-full bg-moon px-6 py-3.5 font-mono text-label text-void uppercase transition-colors duration-200 hover:bg-white">
        {ui.writeEmail}
      </a>
    </div>
  );
}

/** Stüdyonun uygulamaları, Hakkımızda sayfasında kısa liste. */
function AppList({only}: {only?: string[]}) {
  const lang = useLang();
  const {apps: all, shelf} = useContent();
  const apps = only ? all.filter((a) => only.includes(a.id)) : all;
  return (
    <ul className="mt-6 grid gap-px overflow-hidden rounded-[20px] bg-white/10 ring-1 ring-white/10 sm:grid-cols-2">
      {apps.map((a) => (
        <li key={a.id} className="bg-void-2">
          <a href={appPath(a, lang)} className="flex items-center gap-4 px-5 py-4 transition-colors duration-200 hover:bg-white/5">
            <img src={a.icon} alt="" width={256} height={256} loading="lazy" decoding="async" className="size-10 rounded-[10px] ring-1 ring-white/10" />
            <span>
              <span className="block text-[0.9375rem] text-white">{a.name}</span>
              <span className="mt-0.5 block font-mono text-label text-mist/65 uppercase">
                {a.category.label} · {shelf.status[a.play.status]}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Hakkımızda, İletişim, Gizlilik: düz yazı sayfası. Yazılar content.ts içinde. */
export function InfoPage({info}: {info: Info}) {
  const lang = useLang();
  const {info: pages, ui} = useContent();
  return (
    <section id="top" aria-labelledby="info-title" className="relative bg-void px-4 pt-28 pb-28 sm:px-6 md:px-[6vw] md:pt-36 md:pb-40">
      <div className="mx-auto max-w-[44rem]">
        <p className="font-mono text-label text-moon uppercase">{info.eyebrow}</p>
        <h1 id="info-title" className="mt-4 font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.1] font-medium tracking-[-0.02em] text-white">
          {info.heading}
        </h1>
        <p className="mt-5 text-lead text-cream">{info.lead}</p>
        {info.updated && <p className="mt-4 font-mono text-label text-mist/65 uppercase">{ui.updated}: {info.updated}</p>}
        {info.mail && <Mail />}

        {info.sections.map((s) => (
          <section key={s.heading} className="mt-12 border-t border-white/10 pt-8">
            <h2 className="font-display text-[clamp(1.125rem,1.8vw,1.5rem)] font-medium tracking-[-0.01em] text-white">{s.heading}</h2>
            {s.body?.map((p) => (
              <p key={p} className="mt-4 text-body text-mist/80">
                {p}
              </p>
            ))}
            {s.list && (
              <ul className="mt-4 space-y-2.5">
                {s.list.map((l) => (
                  <li key={l} className="flex gap-3 text-body text-mist/80">
                    <span aria-hidden="true" className="mt-[0.7em] size-1 shrink-0 rounded-full bg-moon" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            )}
            {s.links && (
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {s.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener" className="inline-block rounded-full px-4 py-2.5 text-[0.875rem] text-white ring-1 ring-white/20 transition-colors duration-200 hover:bg-white hover:text-void">
                      {l.label} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {s.faq && (
              <dl className="mt-4 space-y-6">
                {s.faq.map((f) => (
                  <div key={f.q}>
                    <dt className="font-display text-[1.0625rem] font-medium text-white">{f.q}</dt>
                    <dd className="mt-2 text-body text-mist/80">{f.a}</dd>
                  </div>
                ))}
              </dl>
            )}
            {s.apps && <AppList only={Array.isArray(s.apps) ? s.apps : undefined} />}
          </section>
        ))}

        <nav aria-label={ui.studioPages} className="mt-16 flex flex-wrap gap-3 border-t border-white/10 pt-8">
          {pages
            .filter((p) => p.slug !== info.slug)
            .map((p) => (
              <a key={p.slug} href={infoPath(p, lang)} className="rounded-full px-6 py-3.5 font-mono text-label text-white uppercase ring-1 ring-white/25 transition-colors duration-200 hover:bg-white hover:text-void">
                {p.label}
              </a>
            ))}
          <a href={homePath(lang)} className="rounded-full px-6 py-3.5 font-mono text-label text-white uppercase ring-1 ring-white/25 transition-colors duration-200 hover:bg-white hover:text-void">
            {ui.home}
          </a>
        </nav>
      </div>
    </section>
  );
}
