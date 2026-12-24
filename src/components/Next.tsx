import {brand} from '../content';
import {useContent} from '../i18n';
import {useReveals} from '../hooks/useReveals';

/** Kapanış: sırada ne var, ve stüdyonun diğer adresleri. */
export function Next() {
  const ref = useReveals<HTMLElement>();
  const {next, ui} = useContent();
  return (
    <section ref={ref} id="sirada" aria-labelledby="sirada-title" className="relative px-[1.125rem] py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-[71rem] grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-7" data-reveal>
          <p className="text-label font-semibold text-accent">{next.eyebrow}</p>
          <h2 id="sirada-title" className="mt-4 font-display font-medium text-ink text-[1.3125rem] leading-[1.15] tracking-[-0.02em] md:text-[1.75rem]">
            {next.heading}
          </h2>
          <p className="mt-5 max-w-[32rem] text-ink/75 text-body">{next.body}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            {next.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener" className="rounded-full px-6 py-3.5 text-label font-semibold text-ink ring-1 ring-ink/25 transition-colors duration-200 hover:bg-ink hover:text-paper">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
        <div className="md:col-span-5" data-reveal style={{transitionDelay: '140ms'}}>
          <img src={brand.mascot} alt={ui.mascotAlt} width={664} height={720} loading="lazy" decoding="async" className="mx-auto w-[min(44vw,14rem)]" />
        </div>
      </div>
    </section>
  );
}
