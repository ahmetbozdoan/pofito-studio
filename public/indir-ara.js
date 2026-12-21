// /indir/ sayfasındaki arama kutusu: kartları ad, özet ve türe göre süzer.
// Türkçe ve Almanca harfler sadeleştirilir (ı→i, ş→s, ü→u, ß→ss…), böylece "cocuk" da "çocuk"u bulur.
(function () {
  var kutu = document.querySelector('.ara');
  if (!kutu) return;
  var giris = kutu.querySelector('input');
  var temizle = kutu.querySelector('button');
  var kartlar = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var yok = document.querySelector('.yok');
  function sade(s) {
    return s
      .replace(/İ/g, 'i').replace(/I/g, 'ı')
      .toLowerCase()
      .replace(/ı/g, 'i').replace(/ß/g, 'ss')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  var metin = kartlar.map(function (k) { return sade(k.getAttribute('data-q') || ''); });
  function suz() {
    var kelimeler = sade(giris.value).split(/\s+/).filter(Boolean);
    var gorunen = 0;
    kartlar.forEach(function (k, i) {
      var uyar = kelimeler.every(function (w) { return metin[i].indexOf(w) !== -1; });
      k.hidden = !uyar;
      if (uyar) gorunen++;
    });
    yok.hidden = gorunen !== 0;
    temizle.hidden = giris.value === '';
  }
  giris.addEventListener('input', suz);
  temizle.addEventListener('click', function () { giris.value = ''; suz(); giris.focus(); });
  kutu.hidden = false;
})();
