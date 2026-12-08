import {useState, type MouseEvent} from 'react';
import {brand} from '../content';
import {homePath, infoPath, LANGS, pathFor, useContent, useLang, type PageRef} from '../i18n';
import {scrollToHash} from '../lib/scroll';

function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  then?.();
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
    <nav aria-label={ui.langSwitch} className={`flex items-center gap-1 font-mono text-label uppercase ${className}`}>
      {LANGS.map((l) => (
        <a
          key={l}
          href={pathFor(page, l)}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? 'true' : undefined}
          className={`rounded-full px-2 py-1.5 transition-colors duration-200 ${l === lang ? 'text-moon' : 'text-white/65 hover:text-white'}`}
        >
          {l}
        </a>
      ))}
    </nav>
  );
}

export function Header({home, page}: {home: boolean; page: PageRef}) {
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const {nav, hero, ui} = useContent();
  /** Uygulama sayfasında menü bağlantıları ana sayfanın bölümlerine gider. */
  const href = (hash: string, home: boolean) => (home ? hash : `${homePath(lang)}${hash}`);
  return (
    <header className="fixed inset-x-0 top-0 z-50 text-white">
      {/* Ana sayfada başlık sahnenin üstünde süzülür; uygulama sayfasında yazının üstüne binmesin diye zemini var.
          Zemin ayrı katmanda: backdrop-filter başlığın kendisinde olsaydı, açılan tam ekran menü başlığın kutusuna sıkışırdı. */}
      {!home && <div aria-hidden="true" className="absolute inset-0 -z-10 bg-void/85 backdrop-blur-xl" />}
      <div className={`flex items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5 md:px-[3vw] ${home ? '' : 'pb-4 sm:pb-5'}`}>
        <a href={home ? '#top' : homePath(lang)} onClick={(e) => go(e)} className="flex items-center gap-2.5" aria-label={home ? `${brand.name}: ${ui.toTop}` : `${brand.name}: ${ui.homeLabel}`}>
          <Mark className="size-8" />
          <span className="font-display text-[0.875rem] font-medium tracking-[0.3em]">
            {brand.wordmark} <span className="text-white/55 max-sm:hidden md:max-lg:hidden">{brand.suffix}</span>
          </span>
        </a>
        <nav aria-label={ui.mainMenu} className="hidden items-center gap-6 md:flex lg:gap-8">
          {nav.map((item) => (
            <a key={item.href} href={href(item.href, home)} onClick={(e) => go(e)} className="font-mono text-label text-white/75 uppercase transition-colors duration-200 hover:text-white">
              {item.label}
            </a>
          ))}
          <a href={href('#uygulamalar', home)} onClick={(e) => go(e)} className="rounded-full bg-white px-5 py-2.5 font-mono text-label whitespace-nowrap text-void uppercase transition-colors duration-200 hover:bg-moon">
            {hero.cta}
          </a>
          <Languages page={page} className="-ml-3" />
        </nav>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" className="font-mono text-label uppercase md:hidden">
          {open ? ui.close : ui.menu}
        </button>
      </div>
      <div id="menu" inert={!open} className={`fixed inset-0 -z-10 flex flex-col justify-center gap-6 bg-void/95 px-6 backdrop-blur-xl transition-opacity md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        {nav.map((item, i) => (
          <a key={item.href} href={href(item.href, home)} onClick={(e) => go(e, () => setOpen(false))} className="flex items-baseline gap-4 font-display text-[1.625rem] font-medium tracking-[-0.01em]">
            <span className="font-mono text-label text-moon">0{i + 1}</span>
            {item.label}
          </a>
        ))}
        <Languages page={page} className="mt-4 -ml-2" />
      </div>
    </header>
  );
}

export function Footer() {
  const lang = useLang();
  const {footer, info, ui} = useContent();
  return (
    <footer className="border-t border-white/10 bg-void px-4 py-8 sm:px-6 md:px-[6vw]">
      <div className="flex flex-col gap-4 font-mono text-label text-mist/65 uppercase md:flex-row md:items-center md:justify-between">
        <span className="flex items-center gap-2.5 text-white/80">
          <Mark className="size-6" />
          {brand.caps}
        </span>
        <nav aria-label={ui.studioNav} className="flex flex-wrap gap-x-6 gap-y-2">
          {info.map((p) => (
            <a key={p.slug} href={infoPath(p, lang)} className="transition-colors duration-200 hover:text-white">
              {p.label}
            </a>
          ))}
        </nav>
        <span>
          © {new Date().getFullYear()} · {footer.note}
        </span>
        <a href="#top" onClick={(e) => go(e)} className="transition-colors duration-200 hover:text-white">
          {footer.top}
        </a>
      </div>
    </footer>
  );
}
