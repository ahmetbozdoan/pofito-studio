import {useState, type MouseEvent} from 'react';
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
function Languages({page, caps = false, className = ''}: {page: PageRef; caps?: boolean; className?: string}) {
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
          {caps ? l.toUpperCase() : l}
        </a>
      ))}
    </nav>
  );
}

/** Ana sayfanın üst çubuğu: sayfayla birlikte kayar. Telefonda bilgi sayfaları alt çubuktan açılır. */
export function HomeHeader() {
  const lang = useLang();
  const {info, ui} = useContent();
  const pages = info.filter((p) => p.key === 'about' || p.key === 'contact');
  return (
    <header id="top" className="mx-auto flex max-w-[75rem] items-center justify-between px-[1.125rem] py-3 md:px-8 md:py-4">
      <a href={homePath(lang)} aria-label={`${brand.name}: ${ui.homeLabel}`} className="flex items-center gap-2.5 font-display text-[1.0625rem] font-semibold tracking-[-0.02em] whitespace-nowrap text-white max-[22.5rem]:text-[0.8125rem]">
        <Mark className="size-10 object-contain" />
        {brand.name}
      </a>
      <div className="flex items-center gap-7">
        <nav aria-label={ui.studioPages} className="hidden gap-7 text-[0.9375rem] font-semibold text-white md:flex">
          {pages.map((p) => (
            <a key={p.slug} href={infoPath(p, lang)} className="py-2.5 hover:underline hover:underline-offset-4">
              {p.label}
            </a>
          ))}
        </nav>
        <Languages page={{kind: 'home'}} caps className="-mr-2" />
      </div>
    </header>
  );
}

export function Header({page}: {page: PageRef}) {
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const {nav, shelf, ui} = useContent();
  /** Menü bağlantıları ana sayfanın bölümlerine gider. */
  const href = (hash: string) => `${homePath(lang)}${hash}`;
  return (
    <header className="fixed inset-x-0 top-0 z-50 text-white">
      {/* Yazının üstüne binmesin diye zemini var. Zemin ayrı katmanda: backdrop-filter başlığın kendisinde olsaydı, açılan tam ekran menü başlığın kutusuna sıkışırdı. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-void/85 backdrop-blur-xl" />
      <div className="flex items-center justify-between px-4 py-4 sm:px-6 sm:py-5 md:px-[3vw]">
        <a href={homePath(lang)} className="flex items-center gap-2.5" aria-label={`${brand.name}: ${ui.homeLabel}`}>
          <Mark className="size-8" />
          <span className="font-display text-[0.875rem] font-medium tracking-[0.3em]">
            {brand.wordmark} <span className="text-white/55 max-sm:hidden md:max-lg:hidden">{brand.suffix}</span>
          </span>
        </a>
        <nav aria-label={ui.mainMenu} className="hidden items-center gap-6 md:flex lg:gap-8">
          {nav.map((item) => (
            <a key={item.href} href={href(item.href)} className="font-mono text-label text-white/75 uppercase transition-colors duration-200 hover:text-white">
              {item.label}
            </a>
          ))}
          <a href={href('#uygulamalar')} className="rounded-full bg-white px-5 py-2.5 font-mono text-label whitespace-nowrap text-void uppercase transition-colors duration-200 hover:bg-moon">
            {shelf.see}
          </a>
          <Languages page={page} className="-ml-3" />
        </nav>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" className="font-mono text-label uppercase md:hidden">
          {open ? ui.close : ui.menu}
        </button>
      </div>
      <div id="menu" inert={!open} className={`fixed inset-0 -z-10 flex flex-col justify-center gap-6 bg-void/95 px-6 backdrop-blur-xl transition-opacity md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        {nav.map((item, i) => (
          <a key={item.href} href={href(item.href)} onClick={() => setOpen(false)} className="flex items-baseline gap-4 font-display text-[1.625rem] font-medium tracking-[-0.01em]">
            <span className="font-mono text-label text-moon">0{i + 1}</span>
            {item.label}
          </a>
        ))}
        <Languages page={page} className="mt-4 -ml-2" />
      </div>
    </header>
  );
}

export function Footer({home = false}: {home?: boolean}) {
  const lang = useLang();
  const {footer, info, ui} = useContent();
  return (
    <footer className={`border-t border-white/10 bg-void px-4 py-8 ${home ? 'md:px-8' : 'sm:px-6 md:px-[6vw]'}`}>
      <div className={`flex flex-col gap-4 font-mono text-label text-mist/65 uppercase md:flex-row md:items-center md:justify-between ${home ? 'mx-auto max-w-[71rem] md:flex-wrap' : ''}`}>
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
