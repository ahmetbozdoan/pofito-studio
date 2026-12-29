"""python -X utf8 tools/durum/test_kontrol.py"""
import json, tempfile
from pathlib import Path
from unittest import mock

import kontrol as k

V = lambda y, m='Yayında', s='1.0', **e: {'yayinda': y, 'metin': m, 'surum': s, **e}

# Apple sürüm listesi
assert k.apple_yorumla([('2.0', 'IN_REVIEW'), ('1.0', 'READY_FOR_SALE')]) == V(True, ek='2.0: İnceleniyor')
assert k.apple_yorumla([('1.0', 'REJECTED')]) == V(False, 'Reddedildi')
assert k.apple_yorumla([]) == V(False, 'Sürüm yok', None)

# Geride kalan mağaza
assert k.geride('yok', V(True, s='1.0.10'), V(True, s='1.0.9'))['magaza'] == 'App Store', '10, 9\'dan büyük olmalı'
assert k.geride('yok', V(True, s='1.0.8'), V(True, s='1.0.11'))['magaza'] == 'Google Play'
assert k.geride('yok', V(True), V(True)) is None
assert k.geride('yok', V(True, s='2.0'), V(False)) is None, 'yayında olmayan mağaza geride sayılmaz'
with mock.patch.object(k, 'git', side_effect=lambda d, *a: 'aaa\n' if '--reverse' in a else '2026-12-27\tDüzeltme\tsekmeli\n'):
    assert k.geride('pofito', V(True, s='2.0'), V(True))['degisiklikler'] == [{'tarih': '2026-12-27', 'metin': 'Düzeltme\tsekmeli', 'ikincil': False}]
assert k.ikincil('0.9.11: surum adi', 'App Store') and k.ikincil('feat(ios): x', 'Google Play')
assert not k.ikincil('feat(ios): x', 'App Store') and not k.ikincil('Cokme duzeltildi', 'App Store')
with mock.patch.object(k, 'git', side_effect=OSError):
    g = k.geride('pofito', V(True, s='2.0'), V(True))
    assert g['degisiklikler'] is None and 'okunamadı' in g['neden']

# Site karşılaştırması
P, A = 'com.x', '123'
tam = {'/': f'details?id={P}" store/apps/details?id={P}" apps.apple.com/tr/app/id{A}"'}
bos = {'/': '<html>'}
f = lambda p, a, s: k.site_farki('X', P, A, V(p), V(a), s)
assert f(True, True, tam) == []
assert len(f(True, True, bos)) == 2 and 'sitede bağlantısı yok' in f(True, True, bos)[0]
assert len(f(False, False, tam)) == 2 and 'yayında değil' in f(False, False, tam)[1]
assert f(None, None, bos) == [], 'okunamayan durum fark sayılmamalı'
assert f(True, True, {'/': None}) == [], 'okunamayan sayfa fark sayılmamalı'
assert len(f(True, False, {'/': f'store/apps/details?id={P}.y"'})) == 1, 'com.x ile com.x.y karışmamalı'

# Uçtan uca: önce incelemede, sonra okunamıyor, sonra yayında. Değişiklik kaçmamalı.
uyg = [('x', 'X', P, A)]
with tempfile.TemporaryDirectory() as t, mock.patch.multiple(
        k, requests=mock.Mock(get=mock.Mock(side_effect=OSError)), SON=Path(t) / 'son.json', UYGULAMALAR=uyg, apple_baslik=lambda: {'Authorization': 'test'}, play=lambda p: V(True), site=lambda y: tam['/']):
    def tur(a):
        with mock.patch.object(k, 'apple', a):
            return k.kontrol()
    def patla(*_):
        raise TimeoutError
    assert tur(lambda *_: V(False, 'İnceleniyor'))['yeni'] == []
    s = tur(patla)
    assert s['yeni'] == [] and s['eksik'] and s['uygulamalar'][0]['apple']['metin'] == 'Okunamadı'
    s = tur(lambda *_: V(True))
    assert [d['once'] + '>' + d['simdi'] for d in s['yeni']] == ['İnceleniyor 1.0>Yayında 1.0']
    assert tur(lambda *_: V(True))['yeni'] == []
    assert len(json.loads(k.SON.read_text('utf8'))['gecmis']) == 1
print('tamam')
