import {appPath, infoPath, useContent, useLang} from '../i18n';
import {useReveals} from '../hooks/useReveals';

/**
 * Ana sayfada ebeveynlerin sık sorduğu sorular: arama motorları ve yapay zekâ yanıtları için
 * doğrudan, kendi başına okunabilen cevaplar (FAQPage yapısal verisi vite.config.ts'de).
 */
export function Ask() {
  const ref = useReveals<HTMLElement>();
  const lang = useLang();
  const {ask, apps, info} = useContent();
  const app = apps.find((a) => a.id === 'pofito')!;
  const guide = info.find((p) => p.key === 'kidsEnglish')!;
  return (
    <section ref={ref} id="sorular" aria-labelledby="sorular-title" className="relative px-[1.125rem] py-16 md:px-8 md:py-20">
      <div className="mx-auto grid max-w-[71rem] gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-5" data-reveal>
          <p className="text-label font-semibold text-accent">{ask.eyebrow}</p>
          <h2 id="sorular-title" className="mt-4 font-display text-[1.3125rem] leading-[1.15] md:text-[1.75rem] font-medium tracking-[-0.02em] text-ink">
            {ask.heading}
          </h2>
          <p className="mt-5 max-w-[30rem] text-body text-ink/75">{ask.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={appPath(app, lang)} className="rounded-full bg-accent px-6 py-3.5 text-label font-semibold text-paper transition-colors duration-200 hover:bg-ink">
              {ask.app}
            </a>
            <a href={infoPath(guide, lang)} className="rounded-full px-6 py-3.5 text-label font-semibold text-ink ring-1 ring-ink/25 transition-colors duration-200 hover:bg-ink hover:text-paper">
              {ask.guide}
            </a>
          </div>
        </div>
        <dl className="space-y-px overflow-hidden rounded-[24px] bg-ink/10 ring-1 ring-ink/10 md:col-span-7" data-reveal style={{transitionDelay: '120ms'}}>
          {ask.items.map((f) => (
            <div key={f.q} className="bg-panel px-6 py-5 md:px-8 md:py-6">
              <dt className="font-display text-[1.0625rem] font-medium text-ink">{f.q}</dt>
              <dd className="mt-2 text-body text-ink/80">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
