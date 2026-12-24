import {type MouseEvent} from 'react';
import {brand} from '../content';
import {homePath, infoPath, LANGS, pathFor, useContent, useLang, type PageRef} from '../i18n';
import {scrollToHash} from '../lib/scroll';

function go(e: MouseEvent<HTMLAnchorElement>) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
}

/** İşaret: Pofito'nun yüzü. Üst ve alt barda en çok 32 piksel; iki kat çözünürlükte 64 piksellik sürüm yeter. */
function Mark({className = ''}: {className?: string}) {
  return <img src={brand.markSmall} alt="" aria-hidden="true" width={64} height={64} fetchPriority="high" className={className} />;
}

/** Dil seçici: aynı sayfanın diğer dillerdeki adresi. */
function Languages({page, className = ''}: {page: PageRef; className?: string}) {
  const lang = useLang();
  const {ui} = useContent();
  return (
    <nav aria-label={ui.langSwitch} className={`flex items-center gap-1 text-label font-semibold ${className}`}>
      {LANGS.map((l) => (
        <a
          key={l}
          href={pathFor(page, l)}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? 'true' : undefined}
          className={`rounded-full px-2 py-1.5 transition-colors duration-200 ${l === lang ? 'text-accent' : 'text-ink/65 hover:text-ink'}`}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}

/** Bütün sayfaların üst çubuğu: sayfayla birlikte kayar. Telefonda bilgi sayfaları alt çubuktan açılır. */
export function Header({page}: {page: PageRef}) {
  const lang = useLang();
  const {info, ui} = useContent();
  const pages = info.filter((p) => p.key === 'about' || p.key === 'contact');
  return (
    <header id="top" className="mx-auto flex max-w-[75rem] items-center justify-between px-[1.125rem] py-3 md:px-8 md:py-4">
      <a href={homePath(lang)} aria-label={`${brand.name}: ${ui.homeLabel}`} className="flex items-center gap-2.5 font-display text-[1.0625rem] font-semibold tracking-[-0.02em] whitespace-nowrap text-ink max-[22.5rem]:text-[0.8125rem]">
        <Mark className="size-10 object-contain" />
        {brand.name}
      </a>
      <div className="flex items-center gap-7">
        <nav aria-label={ui.studioPages} className="hidden gap-7 text-[0.9375rem] font-semibold text-ink md:flex">
          {pages.map((p) => (
            <a key={p.slug} href={infoPath(p, lang)} className="py-2.5 hover:underline hover:underline-offset-4">
              {p.label}
            </a>
          ))}
        </nav>
        <Languages page={page} className="-mr-2" />
      </div>
    </header>
  );
}

export function Footer() {
  const lang = useLang();
  const {footer, info, ui} = useContent();
  return (
    <footer className="border-t border-ink/10 px-[1.125rem] py-8 md:px-8">
      <div className="mx-auto flex max-w-[71rem] flex-col gap-4 text-label font-semibold text-ink/65 md:flex-row md:items-center md:justify-between md:flex-wrap">
        <span className="flex items-center gap-2.5 text-ink/80">
          <Mark className="size-6" />
          {brand.name}
        </span>
        <nav aria-label={ui.studioNav} className="flex flex-wrap gap-x-6 gap-y-2">
          {info.map((p) => (
            <a key={p.slug} href={infoPath(p, lang)} className="transition-colors duration-200 hover:text-ink">
              {p.label}
            </a>
          ))}
        </nav>
        <span>
          © {new Date().getFullYear()} · {footer.note}
        </span>
        <a href="#top" onClick={(e) => go(e)} className="transition-colors duration-200 hover:text-ink">
          {footer.top}
        </a>
      </div>
    </footer>
  );
}
