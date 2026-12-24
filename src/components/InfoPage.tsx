import {brand, type Info} from '../content';
import {homePath, infoPath, useContent, useLang} from '../i18n';
import {AppRow} from './Wall';

/** E-posta kutusu: adres hem bağlantı hem düz yazı (kopyalanabilsin diye). */
function Mail() {
  const {ui} = useContent();
  return (
    <div className="mt-10 rounded-[18px] bg-panel p-6 ring-1 ring-ink/10 md:p-8">
      <p className="text-label font-semibold text-accent">{ui.email}</p>
      <a href={`mailto:${brand.email}`} className="mt-3 block font-display text-[clamp(1.125rem,2.4vw,1.75rem)] font-medium break-all text-ink underline decoration-ink/25 underline-offset-[6px] transition-colors duration-200 hover:decoration-accent">
        {brand.email}
      </a>
      <a href={`mailto:${brand.email}`} className="mt-6 inline-block rounded-full bg-accent px-6 py-3.5 text-label font-semibold text-paper transition-colors duration-200 hover:bg-ink">
        {ui.writeEmail}
      </a>
    </div>
  );
}

/** Stüdyonun uygulamaları, Hakkımızda sayfasında kısa liste. */
function AppList({only}: {only?: string[]}) {
  const {apps: all} = useContent();
  const apps = only ? all.filter((a) => only.includes(a.id)) : all;
  return (
    <ul className="mt-6 space-y-5">
      {apps.map((a) => (
        <li key={a.id}>
          <AppRow app={a} />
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
    <section id="top" aria-labelledby="info-title" className="px-[1.125rem] pt-6 pb-16 md:px-8 md:pt-10 md:pb-20">
      <div className="mx-auto max-w-[44rem]">
        <p className="text-label font-semibold text-accent">{info.eyebrow}</p>
        <h1 id="info-title" className="mt-4 font-display text-[1.5rem] leading-[1.15] font-semibold md:text-[2.125rem] tracking-[-0.02em] text-ink">
          {info.heading}
        </h1>
        <p className="mt-5 text-[1.125rem] leading-[1.5] text-ink">{info.lead}</p>
        {info.updated && <p className="mt-4 text-label font-semibold text-ink/65">{ui.updated}: {info.updated}</p>}
        {info.mail && <Mail />}

        {info.sections.map((s) => (
          <section key={s.heading} className="mt-12 border-t border-ink/10 pt-8">
            <h2 className="font-display text-[1.1875rem] leading-[1.2] font-semibold tracking-[-0.02em] md:text-[1.375rem] text-ink">{s.heading}</h2>
            {s.body?.map((p) => (
              <p key={p} className="mt-4 text-body text-ink/80">
                {p}
              </p>
            ))}
            {s.list && (
              <ul className="mt-4 space-y-2.5">
                {s.list.map((l) => (
                  <li key={l} className="flex gap-3 text-body text-ink/80">
                    <span aria-hidden="true" className="mt-[0.7em] size-1 shrink-0 rounded-full bg-accent" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            )}
            {s.links && (
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {s.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener" className="inline-block rounded-full px-4 py-2.5 text-[0.875rem] text-ink ring-1 ring-ink/20 transition-colors duration-200 hover:bg-ink hover:text-paper">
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
                    <dt className="font-display text-[1.0625rem] font-medium text-ink">{f.q}</dt>
                    <dd className="mt-2 text-body text-ink/80">{f.a}</dd>
                  </div>
                ))}
              </dl>
            )}
            {s.apps && <AppList only={Array.isArray(s.apps) ? s.apps : undefined} />}
          </section>
        ))}

        <nav aria-label={ui.studioPages} className="mt-16 flex flex-wrap gap-3 border-t border-ink/10 pt-8">
          {pages
            .filter((p) => p.slug !== info.slug)
            .map((p) => (
              <a key={p.slug} href={infoPath(p, lang)} className="rounded-full px-6 py-3.5 text-label font-semibold text-ink ring-1 ring-ink/25 transition-colors duration-200 hover:bg-ink hover:text-paper">
                {p.label}
              </a>
            ))}
          <a href={homePath(lang)} className="rounded-full px-6 py-3.5 text-label font-semibold text-ink ring-1 ring-ink/25 transition-colors duration-200 hover:bg-ink hover:text-paper">
            {ui.home}
          </a>
        </nav>
      </div>
    </section>
  );
}
