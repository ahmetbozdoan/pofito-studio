"""Uygulamaların mağaza durumunu okur ve canlı siteyle karşılaştırır. Hiçbir yerde değişiklik yapmaz.

App Store Connect anahtarı depo kökündeki .env.asc dosyasından okunur (git dışında).
Okunamayan bilgi "bilinmiyor" sayılır; hiçbir zaman "yayında değil" gibi gösterilmez.
"""
import base64, html, json, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import requests
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

KOK = Path(__file__).resolve().parents[2]
SON = Path(__file__).with_name('son.json')
ASC = 'https://api.appstoreconnect.apple.com/v1'
SITE = 'https://pofitostudio.com'
SAYFALAR = ['/', '/en/', '/de/', '/indir/', '/en/indir/', '/de/indir/']

# App Store kimliği None: App Store Connect'te kaydı yok.
UYGULAMALAR = [
    ('pofito', 'Pofito', 'com.pofitostudio.playtime', '6848578557'),
    ('tileriff', 'TileRiff', 'com.pofito.tileriff', '6847865570'),
    ('sumshot', 'Sumshot', 'com.sumshot.game', '6848574175'),
    ('wordfling', 'Wordfling', 'com.wordfling.game', '6848578853'),
    ('bocuk', 'Böcük Roll', 'com.bocuk.roll', '6848579546'),
    ('sondolmus', 'Son Dolmuş', 'com.sondolmus.oyun', '6852230718'),
    ('tadaroo', 'Tadaroo', 'com.tadaroo.app', '6848585309'),
    ('tallytracks', 'Tally Tracks', 'com.pofito.tallytracks', None),
    ('yks', 'YKS', 'com.ykstakip', '6847835007'),
    ('kpss', 'KPSS', 'com.kpssagstakip', '6847859465'),
    ('yol', 'Yol Durumu', 'app.yoldurumu', None),
    ('eczane', 'Nöbetçi Eczane', 'com.pofitostudio.nobetcieczane', '6854037600'),
]

# Sürüm farkının değişiklik listesi buradan çıkar: (depo, sürümün yazdığı dosya, uygulama kodunun klasörü).
DEPOLAR = {
    'pofito': ('games/pofito-english', 'game/export_presets.cfg', 'game'),
    'tileriff': ('games/puzzle-games/tileriff', 'godot/export_presets.cfg', 'godot'),
    'sumshot': ('games/puzzle-games/sumshot', 'godot/export_presets.cfg', 'godot'),
    'wordfling': ('games/puzzle-games/wordfling', 'godot/export_presets.cfg', 'godot'),
    'bocuk': ('games/bocuk', 'game/export_presets.cfg', 'game'),
    'sondolmus': ('games/son-dolmus', 'package.json', '.'),
    'yks': ('apps/yks-konu-takip', 'app.json', '.'),
}

APPLE = {
    'PREPARE_FOR_SUBMISSION': 'Gönderilmedi',
    'READY_FOR_REVIEW': 'Gönderilmeye hazır',
    'WAITING_FOR_REVIEW': 'İnceleme bekliyor',
    'IN_REVIEW': 'İnceleniyor',
    'PENDING_DEVELOPER_RELEASE': 'Onaylandı, yayınlamanı bekliyor',
    'PENDING_APPLE_RELEASE': 'Onaylandı, yayına çıkacak',
    'PROCESSING_FOR_APP_STORE': 'Yayına hazırlanıyor',
    'REJECTED': 'Reddedildi',
    'METADATA_REJECTED': 'Mağaza bilgisi reddedildi',
    'INVALID_BINARY': 'Derleme geçersiz',
    'DEVELOPER_REJECTED': 'Geri çekildi',
    'DEVELOPER_REMOVED_FROM_SALE': 'Satıştan kaldırıldı',
    'REMOVED_FROM_SALE': 'Apple kaldırdı',
}
ESKI = {'REPLACED_WITH_NEW_VERSION', 'READY_FOR_SALE'}


def bilinmiyor(neden):
    return {'yayinda': None, 'metin': 'Okunamadı', 'surum': None, 'neden': str(neden)[:160]}


def duz(metin):
    return html.unescape(re.sub(r'<br\s*/?>', '\n', metin or '')).strip() or None


def apple_baslik():
    ayar = dict(s.split('=', 1) for s in (KOK / '.env.asc').read_text('utf8').splitlines() if '=' in s)
    b = lambda x: base64.urlsafe_b64encode(x).rstrip(b'=')
    anahtar = serialization.load_pem_private_key(Path(ayar['ASC_KEY']).read_bytes(), None)
    simdi = int(time.time())
    m = (b(json.dumps({'alg': 'ES256', 'kid': ayar['ASC_KID'], 'typ': 'JWT'}).encode()) + b'.' +
         b(json.dumps({'iss': ayar['ASC_ISS'], 'iat': simdi, 'exp': simdi + 600, 'aud': 'appstoreconnect-v1'}).encode()))
    r, s = decode_dss_signature(anahtar.sign(m, ec.ECDSA(hashes.SHA256())))
    return {'Authorization': 'Bearer ' + (m + b'.' + b(r.to_bytes(32, 'big') + s.to_bytes(32, 'big'))).decode()}


def play(paket):
    """Herkese açık mağaza sayfasına bakar: 200 yayında, 404 herkese açık değil."""
    r = requests.get('https://play.google.com/store/apps/details', params={'id': paket, 'hl': 'tr', 'gl': 'TR'},
                     headers={'User-Agent': 'Mozilla/5.0'}, timeout=20)
    if r.status_code == 404:
        return {'yayinda': False, 'metin': 'Herkese açık değil', 'surum': None}
    if r.status_code != 200 or paket not in r.text:
        return bilinmiyor(f'Google Play {r.status_code} döndü')
    v = re.search(r'\[\[\["(\d+\.\d[\d.]*)"\]\]', r.text)
    n = re.search(r'itemprop="description"[^>]*>(.*?)</div>', r.text[r.text.find('>Yenilikler<'):], re.S) if '>Yenilikler<' in r.text else None
    return {'yayinda': True, 'metin': 'Yayında', 'surum': v and v.group(1), 'not': n and duz(n.group(1))}


def apple_yorumla(surumler):
    """[(sürüm, durum)] listesini, en yeni önce, tek duruma indirir."""
    yayinda = next((v for v, d in surumler if d == 'READY_FOR_SALE'), None)
    bekleyen = next(((v, d) for v, d in surumler if d not in ESKI), None)
    s = {'yayinda': bool(yayinda), 'surum': yayinda, 'metin': 'Yayında' if yayinda else 'Sürüm yok'}
    if bekleyen:
        v, d = bekleyen
        if yayinda:
            s['ek'] = f'{v}: {APPLE.get(d, d)}'
        else:
            s.update(metin=APPLE.get(d, d), surum=v)
    return s


def apple(kimlik, baslik):
    if not kimlik:
        return {'yayinda': False, 'metin': 'Kayıt yok', 'surum': None}
    r = requests.get(f'{ASC}/apps/{kimlik}/appStoreVersions?limit=10&include=appStoreVersionLocalizations', headers=baslik, timeout=20)
    if r.status_code != 200:
        return bilinmiyor(f'App Store Connect {r.status_code} döndü')
    j = r.json()
    s = apple_yorumla([(x['attributes']['versionString'], x['attributes']['appStoreState']) for x in j['data']])
    diller = {x['id']: x['attributes'] for x in j.get('included', []) if x['type'] == 'appStoreVersionLocalizations'}
    surum = next((x for x in j['data'] if x['attributes']['versionString'] == s['surum']), None)
    if surum:
        metinler = [diller[b['id']] for b in surum['relationships']['appStoreVersionLocalizations'].get('data', []) if b['id'] in diller]
        metinler.sort(key=lambda m: m['locale'] != 'tr')
        s['not'] = next((duz(m['whatsNew']) for m in metinler if m.get('whatsNew')), None)
    return s


def sira(surum):
    return tuple(int(x) for x in re.findall(r'\d+', surum or ''))


def git(depo, *a):
    return subprocess.run(['git', '-C', str(KOK.parent / depo), *a], capture_output=True, text=True, encoding='utf8',
                          timeout=20, check=True, creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0)).stdout


def ikincil(metin, magaza):
    """Oyuncunun görmeyeceği kayıtlar: sürüm/not/belge commit'leri ve yalnız öbür platforma ait işler."""
    obur = 'android' if magaza == 'App Store' else 'ios'
    return bool(re.match(rf'(chore|docs|test|ci|build)\b|(notes?|version|sürüm)\b|\d+\.\d+(\.\d+)?\b|\w+\({obur}\)', metin, re.I))


def surum_commiti(depo, dosya, surum):
    """Sürüm numarasının dosyaya ilk yazıldığı commit."""
    desen = r'(^|[^0-9.])' + re.escape(surum) + r'([^0-9.]|$)'
    c = git(depo, 'log', '--reverse', '--format=%H', '--pickaxe-regex', '-S' + desen, '--', dosya).split()
    return c[0] if c else None


def geride(kid, p, a):
    """İki mağazada da yayındaysa eski kalan mağazayı ve arada yapılan değişiklikleri döndürür."""
    if not (p['yayinda'] and a['yayinda'] and p['surum'] and a['surum']) or sira(p['surum']) == sira(a['surum']):
        return None
    apple_eski = sira(a['surum']) < sira(p['surum'])
    eski, yeni = (a['surum'], p['surum']) if apple_eski else (p['surum'], a['surum'])
    s = {'magaza': 'App Store' if apple_eski else 'Google Play', 'surum': eski, 'yeniSurum': yeni, 'degisiklikler': None}
    if kid not in DEPOLAR:
        return {**s, 'neden': 'Değişiklik listesi için depo tanımlı değil'}
    depo, dosya, kod = DEPOLAR[kid]
    try:
        ilk, son = surum_commiti(depo, dosya, eski), surum_commiti(depo, dosya, yeni)
        if not ilk or not son:
            return {**s, 'neden': 'Sürümün commit\'i bulunamadı'}
        satirlar = git(depo, 'log', '--no-merges', '--date=short', '--format=%ad%x09%s', f'{ilk}..{son}', '--', kod).splitlines()
    except (OSError, subprocess.SubprocessError) as e:
        return {**s, 'neden': f'Depo okunamadı: {type(e).__name__}'}
    return {**s, 'degisiklikler': [{'tarih': t, 'metin': m, 'ikincil': ikincil(m, s['magaza'])}
                                 for t, _, m in (x.partition('\t') for x in satirlar)]}


def site(yol):
    r = requests.get(SITE + yol, params={'x': int(time.time())}, timeout=20)
    r.raise_for_status()
    return r.text


def site_farki(ad, paket, kimlik, p, a, sayfalar):
    """Mağazada yayında olan ile sitedeki bağlantıları karşılaştırır."""
    fark = []
    for magaza, durum, parca in (('Google Play', p, paket and f'store/apps/details?id={paket}'),
                                 ('App Store', a, kimlik and f'/id{kimlik}')):
        if not parca or durum['yayinda'] is None:
            continue
        # Kimliğin ardından harf ya da rakam gelmemeli: com.x ile com.x.y karışmasın.
        desen = re.compile(re.escape(parca) + r'(?![\w.])')
        var = {y for y, t in sayfalar.items() if t is not None and desen.search(t)}
        okunan = {y for y, t in sayfalar.items() if t is not None}
        if durum['yayinda'] and okunan - var:
            fark.append(f"{ad} {magaza}'{'de' if magaza == 'Google Play' else 'da'} yayında, sitede bağlantısı yok: {', '.join(sorted(okunan - var))}")
        elif durum['yayinda'] is False and var:
            fark.append(f"{ad} {magaza}'{'de' if magaza == 'Google Play' else 'da'} yayında değil, sitede bağlantısı var: {', '.join(sorted(var))}")
    return fark


def ozet(d):
    return ' '.join(x for x in (d['metin'], d.get('surum')) if x) + (f" ({d['ek']})" if d.get('ek') else '')


def degisimler(eski, yeni):
    """İki kontrol arasındaki farklar. Okunamayan değerler değişiklik sayılmaz."""
    onceki = {u['id']: u for u in (eski or {}).get('uygulamalar', [])}
    out = []
    for u in yeni:
        o = onceki.get(u['id'])
        if not o:
            continue
        for alan, magaza in (('play', 'Google Play'), ('apple', 'App Store')):
            if None in (o[alan]['yayinda'], u[alan]['yayinda']) or ozet(o[alan]) == ozet(u[alan]):
                continue
            out.append({'id': u['id'], 'ad': u['ad'], 'magaza': magaza, 'once': ozet(o[alan]), 'simdi': ozet(u[alan])})
    return out


def kontrol():
    eski = json.loads(SON.read_text('utf8')) if SON.exists() else None
    uyari = []
    try:
        baslik, asc_hata = apple_baslik(), None
    except Exception as e:
        baslik, asc_hata = None, f'App Store Connect anahtarı okunamadı: {type(e).__name__}'
        uyari.append(asc_hata)

    def dene(f, *a):
        try:
            return f(*a)
        except Exception as e:
            return bilinmiyor(type(e).__name__)

    def sayfa(y):
        try:
            return site(y)
        except Exception:
            return None

    def kayitlar():
        r = requests.get(f'{ASC}/apps?limit=200', headers=baslik, timeout=20)
        r.raise_for_status()
        return [(x['id'], x['attributes']['name']) for x in r.json()['data']]

    with ThreadPoolExecutor(8) as ex:
        pf = [ex.submit(dene, play, u[2]) for u in UYGULAMALAR]
        af = [ex.submit(dene, apple, u[3], baslik) if baslik or not u[3] else None for u in UYGULAMALAR]
        sf = {y: ex.submit(sayfa, y) for y in SAYFALAR}
        kf = ex.submit(kayitlar) if baslik else None
        sayfalar = {y: f.result() for y, f in sf.items()}
        satirlar, gf = [], []
        for (kid, ad, paket, kimlik), p, a in zip(UYGULAMALAR, pf, af):
            p, a = p.result(), a.result() if a else bilinmiyor(asc_hata)
            satirlar.append({'id': kid, 'ad': ad, 'play': p, 'apple': a,
                             'playUrl': f'https://play.google.com/store/apps/details?id={paket}' if p['yayinda'] else None,
                             'appleUrl': f'https://apps.apple.com/tr/app/id{kimlik}' if a['yayinda'] else None,
                             'fark': site_farki(ad, paket, kimlik, p, a, sayfalar)})
            gf.append(ex.submit(geride, kid, p, a))
        for u, g in zip(satirlar, gf):
            u['geride'] = g.result()
        try:
            bilinen = {u[3] for u in UYGULAMALAR}
            uyari += [f"App Store Connect'te panelde olmayan uygulama var: {n}" for i, n in (kf.result() if kf else []) if i not in bilinen]
        except Exception:
            uyari.append('App Store Connect uygulama listesi okunamadı.')
    # content.ts'e yeni uygulama eklenip buradaki liste unutulursa haber ver.
    paketler = set(re.findall(r"play: \{[^}]*?(?:id=|testing/)([\w.]+)'", (KOK / 'src/content.ts').read_text('utf8')))
    uyari += [f'Sitede olup panelde olmayan paket var: {x}' for x in sorted(paketler - {u[2] for u in UYGULAMALAR})]
    okunamayan = [y for y, t in sayfalar.items() if t is None]
    if okunamayan:
        uyari.append('Site sayfası okunamadı: ' + ', '.join(okunamayan))

    zaman = time.strftime('%Y-%m-%dT%H:%M:%S')
    yeni = degisimler(eski, satirlar)
    # Okunamayan durumun yerine son bilinen durum saklanır ki değişiklik sonraki kontrolde kaçmasın.
    onceki = {u['id']: u for u in (eski or {}).get('uygulamalar', [])}
    kayit = []
    for u in satirlar:
        k = dict(u)
        for alan in ('play', 'apple'):
            if k[alan]['yayinda'] is None and u['id'] in onceki:
                k[alan] = {**onceki[u['id']][alan], 'neden': 'Son kontrolde okunamadı, önceki bilgi'}
        kayit.append(k)
    gecmis = ([{'zaman': zaman, **d} for d in yeni] + (eski or {}).get('gecmis', []))[:60]
    sonuc = {'zaman': zaman, 'ilk': eski is None, 'uygulamalar': satirlar, 'yeni': yeni, 'gecmis': gecmis,
             'uyari': uyari,
             'eksik': bool(okunamayan) or any(u[a]['yayinda'] is None for u in satirlar for a in ('play', 'apple'))}
    gecici = SON.with_suffix('.tmp')
    gecici.write_text(json.dumps({**sonuc, 'uygulamalar': kayit}, ensure_ascii=False, indent=1), 'utf8')
    gecici.replace(SON)
    return sonuc


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    s = kontrol()
    if '--json' in sys.argv:
        print(json.dumps(s, ensure_ascii=False))
        sys.exit()
    for u in s['uygulamalar']:
        print(f"{u['ad']:13} Play: {ozet(u['play']):32} App Store: {ozet(u['apple'])}")
    for x in s['yeni']:
        print('DEĞİŞTİ', x['ad'], x['magaza'], x['once'], '->', x['simdi'])
    for u in s['uygulamalar']:
        for f in u['fark']:
            print('SİTE', f)
        if g := u['geride']:
            print(f"GERİDE {u['ad']}: {g['magaza']} {g['surum']}, diğeri {g['yeniSurum']}" + (f" ({g['neden']})" if g.get('neden') else ''))
            for x in g['degisiklikler'] or []:
                print('   ', '-' if x['ikincil'] else '*', x['tarih'], x['metin'])
    for x in s['uyari']:
        print('UYARI', x)
