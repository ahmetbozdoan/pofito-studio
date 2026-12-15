/*
 * Ziyaretçi ölçümü (Google Analytics 4), yalnız ziyaretçi izin verirse.
 * İzin yoksa Google'a hiçbir istek gitmez: gtag.js ancak "Kabul" sonrası yüklenir.
 * Seçim localStorage'da ("olcum": "evet" | "hayir"); gizlilik sayfasındaki #olcum bağlantısı
 * seçimi sıfırlayıp soruyu yeniden gösterir. Reklam sinyalleri her durumda kapalı.
 */
(function () {
  var ID = 'G-ZDQTFSJN8Y';
  var KEY = 'olcum';
  var TEXT = {
    tr: ['Siteyi kaç kişinin, nereden ziyaret ettiğini görmek için Google Analytics çerezleri kullanmak istiyoruz. Reklam için kullanılmaz.', 'Kabul', 'Hayır', 'Gizlilik', '/gizlilik/'],
    en: ['We would like to use Google Analytics cookies to see how many people visit and where they come from. Never used for ads.', 'Accept', 'No thanks', 'Privacy', '/en/privacy/'],
    de: ['Wir möchten Google-Analytics-Cookies nutzen, um zu sehen, wie viele Menschen die Seite besuchen und woher sie kommen. Nie für Werbung.', 'Annehmen', 'Nein danke', 'Datenschutz', '/de/datenschutz/'],
  };

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function write(v) {
    try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) { /* gizli sekme */ }
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    window.gtag('js', new Date());
    window.gtag('config', ID, {allow_google_signals: false, allow_ad_personalization_signals: false});
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function clearCookies() {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') === 0) {
        ['', '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  var bar = null;
  function ask() {
    if (bar) return;
    var lang = (document.documentElement.lang || 'tr').slice(0, 2);
    var t = TEXT[lang] || TEXT.en;
    bar = document.createElement('div');
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', t[3]);
    bar.style.cssText = 'position:fixed;z-index:2147483000;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));margin:0 auto;max-width:560px;padding:14px 16px;border-radius:16px;background:rgba(21,18,38,.96);color:#f4efe6;box-shadow:0 10px 40px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.12);font:14px/1.45 Manrope,system-ui,sans-serif';
    var p = document.createElement('p');
    p.style.cssText = 'margin:0 0 12px';
    p.textContent = t[0] + ' ';
    var more = document.createElement('a');
    more.href = t[4];
    more.textContent = t[3];
    more.style.cssText = 'color:#ffc46b';
    p.appendChild(more);
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end';
    function btn(label, primary, value) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'cursor:pointer;border-radius:999px;padding:9px 18px;font:600 14px Manrope,system-ui,sans-serif;' + (primary ? 'background:#ffc46b;color:#0c0a17;border:0' : 'background:transparent;color:#f4efe6;border:1px solid rgba(255,255,255,.3)');
      b.addEventListener('click', function () {
        write(value);
        bar.remove();
        bar = null;
        if (value === 'evet') start();
      });
      return b;
    }
    row.appendChild(btn(t[2], false, 'hayir'));
    row.appendChild(btn(t[1], true, 'evet'));
    bar.appendChild(p);
    bar.appendChild(row);
    document.body.appendChild(bar);
  }

  // Gizlilik sayfasındaki "ölçüm tercihini değiştir" bağlantısı.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href$="#olcum"]');
    if (!a) return;
    e.preventDefault();
    var was = read();
    write(null);
    clearCookies();
    if (was === 'evet') { location.reload(); return; }
    ask();
  }, true);

  var choice = read();
  if (choice === 'evet') start();
  else if (choice !== 'hayir') {
    if (document.body) ask();
    else document.addEventListener('DOMContentLoaded', ask);
  }
})();
