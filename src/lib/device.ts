/**
 * Ziyaretçinin cihazı: indirme kutusu buna göre değişir.
 *   android  doğrudan Google Play
 *   ios      "şimdilik yalnız Android" notu
 *   desktop  telefonla okutulacak QR kod
 * Adres çubuğuna `?cihaz=android|ios|desktop` eklemek denemek için zorlar.
 */
export type Device = 'android' | 'ios' | 'desktop';

export function detectDevice(): Device {
  const forced = new URLSearchParams(location.search).get('cihaz');
  if (forced === 'android' || forced === 'ios' || forced === 'desktop') return forced;
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'android';
  // iPadOS kendini Mac gibi tanıtır; dokunmatik ekrandan ayırt edilir.
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return 'desktop';
}

/** Sunucuda (önceden çizimde) bilgisayar görünümü: QR, test adımları ve Play bağlantısı birlikte görünür. */
export const device: Device = typeof window === 'undefined' ? 'desktop' : detectDevice();
