/** Paylaşılan eski/kısa adlar → sayfadaki gerçek bölüm kimliği. */
const HASH_ALIASES: Record<string, string> = {
  '#bocuk': '#bocukroll',
  '#bocuk-test': '#bocukroll-test',
  '#test': '#bocukroll-test',
};

/** Hedefin üstünde bırakılan pay. */
const OFFSET = -24;

/**
 * Smooth-scrolls to an in-page hash like `#services`, or to the top for `#top`.
 * `immediate` jumps without animation (used when the page opens with a hash).
 */
export function scrollToHash(hash: string, {immediate = false} = {}) {
  const real = HASH_ALIASES[hash.toLowerCase()] ?? hash;
  let target: HTMLElement | number | null = 0;
  if (real !== '#top') {
    try {
      target = document.querySelector<HTMLElement>(decodeURIComponent(real));
    } catch {
      target = null;
    }
  }
  if (target === null) return;
  const top = typeof target === 'number' ? target : Math.max(0, target.getBoundingClientRect().top + window.scrollY + OFFSET);
  const still = immediate || matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({top, behavior: still ? 'instant' : 'smooth'});
  history.replaceState(null, '', hash === '#top' ? ' ' : hash);
}

/**
 * Sayfa `pofitostudio.com/#bocukroll` gibi bir adresle açıldıysa o bölüme atlar;
 * adres çubuğunda hash sonradan değişirse de oraya kayar. Temizleme işlevi döner.
 */
export function followLocationHash(): () => void {
  let cancelled = false;
  let userMoved = false;
  const markMoved = () => (userMoved = true);
  const jump = () => {
    if (cancelled || userMoved || location.hash.length < 2) return;
    scrollToHash(location.hash, {immediate: true});
  };
  // İlk karede düzen oturmuş olsun; yazı tipleri ve görseller gelince bir kez daha
  // (kullanıcı bu arada kendisi kaydırmadıysa) hizala.
  requestAnimationFrame(() => requestAnimationFrame(jump));
  document.fonts?.ready.then(jump);
  window.addEventListener('load', jump, {once: true});
  window.addEventListener('wheel', markMoved, {once: true, passive: true});
  window.addEventListener('touchstart', markMoved, {once: true, passive: true});
  window.addEventListener('keydown', markMoved, {once: true});

  const onHashChange = () => scrollToHash(location.hash || '#top', {immediate: true});
  window.addEventListener('hashchange', onHashChange);
  return () => {
    cancelled = true;
    window.removeEventListener('load', jump);
    window.removeEventListener('wheel', markMoved);
    window.removeEventListener('touchstart', markMoved);
    window.removeEventListener('keydown', markMoved);
    window.removeEventListener('hashchange', onHashChange);
  };
}
