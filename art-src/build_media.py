"""Marka simgeleri ve uygulama görselleri. Kaynaklar kardeş depolardan okunur.

    python art-src/build_media.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

SRC = Path(__file__).parent
ROOT = SRC.parent
PUB = ROOT / "public"
BOCUK = ROOT.parent / "bocuk" / "docs" / "magaza"
YKS = ROOT.parent / "yks-konu-takip"
PLUM = (27, 20, 56)


def out(rel):
    p = PUB / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


def rounded(size, r):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), r, fill=255)
    return m


def cover(im, w, h, cy=0.5):
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - w) // 2
    y = round((im.height - h) * cy)
    return im.crop((x, y, x + w, y + h))


# ---- marka ----------------------------------------------------------------
face = Image.open(SRC / "yuz.png").convert("RGBA")
a = face.split()[-1].point(lambda v: 0 if v < 10 else v)
face.putalpha(a)
face = face.crop(a.getbbox())
sq = Image.new("RGBA", (max(face.size),) * 2, (0, 0, 0, 0))
sq.alpha_composite(face, ((sq.width - face.width) // 2, (sq.height - face.height) // 2))
sq.resize((320, 320), Image.LANCZOS).save(out("brand/pofito.webp"), "WEBP", quality=90)


def app_icon(n, pad=0.12, radius=0.24):
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    bg = Image.new("RGBA", (n, n), PLUM + (255,))
    glow = Image.new("L", (n, n), 0)
    ImageDraw.Draw(glow).ellipse((n * 0.1, n * 0.2, n * 0.9, n * 1.0), fill=120)
    bg.paste(Image.new("RGBA", (n, n), (255, 176, 96, 255)), (0, 0), glow.filter(ImageFilter.GaussianBlur(n * 0.16)))
    im.paste(bg, (0, 0), rounded((n, n), int(n * radius)))
    f = sq.resize((int(n * (1 - 2 * pad)),) * 2, Image.LANCZOS)
    im.alpha_composite(f, ((n - f.width) // 2, (n - f.height) // 2 + int(n * 0.02)))
    return im


app_icon(512).save(out("brand/icon-512.png"))
app_icon(192).save(out("brand/icon-192.png"))
app_icon(180, radius=0).save(out("brand/apple-touch-icon.png"))
app_icon(64, pad=0.06).save(out("favicon.png"))

# Paylaşım görseli: sahnenin kendisi.
scene = Image.open(PUB / "layers/d/sky.webp").convert("RGBA")
for n in ["moon", "hills", "clouds", "pofito", "ground"]:
    scene.alpha_composite(Image.open(PUB / f"layers/d/{n}.webp").convert("RGBA"))
cover(scene.convert("RGB"), 1200, 630, 0.55).save(out("brand/og.jpg"), quality=86)

# ---- Böcük Roll ---------------------------------------------------------------
# Simge: sarı baretli Erko (oyunun ve mağazanın güncel simgesi). web/ altındaki bakır taslı çizim eski.
Image.open(BOCUK / "google_play/simge_512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/bocuk/icon.webp"), "WEBP", quality=90)
Image.open(BOCUK / "video/youtube_kapak_1280x720.jpg").convert("RGB").save(out("media/bocuk/poster.jpg"), quality=84)
for i, name in enumerate(["kare_isimler", "kare_terlik", "kare_rogar"], start=1):
    cover(Image.open(BOCUK / f"video/{name}.jpg").convert("RGB"), 1400, 1120).save(out(f"media/bocuk/kare-{i}.webp"), "WEBP", quality=82)

# ---- YKS Konu Takip -------------------------------------------------------------
Image.open(YKS / "assets/icon.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/yks/icon.webp"), "WEBP", quality=90)
Image.open(YKS / "tanitim-video/kapak/kapak.jpg").convert("RGB").save(out("media/yks/poster.jpg"), quality=84)
shots = ["01-ana-ekran", "03-soru-ekle", "04-istatistik"]
for i, name in enumerate(shots, start=1):
    W, H = 840, 1120
    card = Image.new("RGB", (W, H), (33, 49, 78))
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((-100, 300, W + 100, H + 400), fill=110)
    card.paste(Image.new("RGB", (W, H), (52, 150, 120)), (0, 0), glow.filter(ImageFilter.GaussianBlur(160)))
    s = Image.open(YKS / f"tanitim-video/play-ekran-goruntuleri/{name}.jpg").convert("RGB")
    ph = 980
    s = s.resize((round(s.width * ph / s.height), ph), Image.LANCZOS)
    x, y = (W - s.width) // 2, 96
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).rounded_rectangle((x - 4, y + 18, x + s.width + 4, y + ph + 30), 44, fill=150)
    card.paste(Image.new("RGB", (W, H), (8, 12, 24)), (0, 0), sh.filter(ImageFilter.GaussianBlur(28)))
    ImageDraw.Draw(card).rounded_rectangle((x - 10, y - 10, x + s.width + 10, y + ph + 10), 46, fill=(14, 18, 30))
    card.paste(s, (x, y), rounded(s.size, 36))
    card.save(out(f"media/yks/kare-{i}.webp"), "WEBP", quality=84)

# ---- KPSS & AGS Konu Takip ------------------------------------------------------
# Aynı depodan derlenen ikinci sınav; mor zemin uygulamanın kendi rengi.
Image.open(YKS / "assets/kpss/icon.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/kpss/icon.webp"), "WEBP", quality=90)
Image.open(YKS / "tanitim-video/kapak/kpss/kapak-v2.jpg").convert("RGB").save(out("media/kpss/poster.jpg"), quality=84)
for i, name in enumerate(["01-ana-ekran", "03-soru-ekle", "07-ags-sekme"], start=1):
    W, H = 840, 1120
    card = Image.new("RGB", (W, H), (40, 22, 66))
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((-100, 300, W + 100, H + 400), fill=120)
    card.paste(Image.new("RGB", (W, H), (120, 64, 170)), (0, 0), glow.filter(ImageFilter.GaussianBlur(160)))
    s = Image.open(YKS / f"tanitim-video/public/kpss/{name}.png").convert("RGB")
    s = s.crop((0, 0, s.width, round(s.width * 2240 / 1260)))  # YKS karelerinin oranı
    ph = 980
    s = s.resize((round(s.width * ph / s.height), ph), Image.LANCZOS)
    x, y = (W - s.width) // 2, 96
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).rounded_rectangle((x - 4, y + 18, x + s.width + 4, y + ph + 30), 44, fill=150)
    card.paste(Image.new("RGB", (W, H), (12, 6, 24)), (0, 0), sh.filter(ImageFilter.GaussianBlur(28)))
    ImageDraw.Draw(card).rounded_rectangle((x - 10, y - 10, x + s.width + 10, y + ph + 10), 46, fill=(20, 12, 34))
    card.paste(s, (x, y), rounded(s.size, 36))
    card.save(out(f"media/kpss/kare-{i}.webp"), "WEBP", quality=84)

# ---- Yol Durumu -----------------------------------------------------------------
# Tanıtım videosu yok: kapak, Play'in öne çıkan görselinden 16:9'a kırpılır. Amber/koyu zemin uygulamanın kendi rengi.
YOL = ROOT.parent / "traffic-alert" / "docs" / "play" / "gorseller"
Image.open(YOL / "simge-512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/yol/icon.webp"), "WEBP", quality=90)
cover(Image.open(YOL / "one-cikan-gorsel-1024x500.png").convert("RGB"), 1280, 720).save(out("media/yol/poster.jpg"), quality=86)
for i, name in enumerate(["karsilama", "rota-secimi", "ayarlar-ses"], start=1):
    W, H = 840, 1120
    card = Image.new("RGB", (W, H), (30, 22, 12))
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((-100, 300, W + 100, H + 400), fill=110)
    card.paste(Image.new("RGB", (W, H), (170, 110, 20)), (0, 0), glow.filter(ImageFilter.GaussianBlur(160)))
    s = Image.open(YOL / f"ham/{name}.png").convert("RGB")
    s = s.crop((0, 0, s.width, round(s.width * 2240 / 1260)))  # YKS karelerinin oranı
    ph = 980
    s = s.resize((round(s.width * ph / s.height), ph), Image.LANCZOS)
    x, y = (W - s.width) // 2, 96
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).rounded_rectangle((x - 4, y + 18, x + s.width + 4, y + ph + 30), 44, fill=150)
    card.paste(Image.new("RGB", (W, H), (12, 8, 4)), (0, 0), sh.filter(ImageFilter.GaussianBlur(28)))
    ImageDraw.Draw(card).rounded_rectangle((x - 10, y - 10, x + s.width + 10, y + ph + 10), 46, fill=(22, 16, 8))
    card.paste(s, (x, y), rounded(s.size, 36))
    card.save(out(f"media/yol/kare-{i}.webp"), "WEBP", quality=84)

# ---- Nöbetçi Eczane (apps/nobetci-eczane) ---------------------------------------------------
# Ekranlardaki eczane adları, adresler ve telefonlar uydurmadır (mağaza görselleriyle aynı kaynak).
NE = ROOT.parent / "apps" / "nobetci-eczane" / "docs" / "yayin" / "gorsel"
Image.open(NE / "simge-512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/eczane/icon.webp"), "WEBP", quality=90)
# Yandan kırpınca ad kesiliyor: görsel alta oturur, üstte kalan şeride zemin ve koyu daire sürdürülür.
ne_one = Image.open(NE / "one-cikan.png").convert("RGB").resize((1280, 625), Image.LANCZOS)
ne_kapak = Image.new("RGB", (1280, 720), ne_one.getpixel((10, 2)))
ImageDraw.Draw(ne_kapak).ellipse((530, -141, 1478, 807), fill=ne_one.getpixel((800, 2)))
ne_kapak.paste(ne_one, (0, 95))
ne_kapak.save(out("media/eczane/poster.jpg"), quality=88)
for i, name in enumerate(["ayrinti", "harita", "arama"], start=1):
    W, H = 840, 1120
    card = Image.new("RGB", (W, H), (246, 218, 221))
    ImageDraw.Draw(card).ellipse((-160, 420, W + 160, H + 640), fill=(226, 138, 147))
    s = Image.open(NE / f"kaynak/public/magaza/android/{name}.png").convert("RGB")
    s = s.crop((0, 0, s.width, round(s.width * 2240 / 1260)))
    ph = 980
    s = s.resize((round(s.width * ph / s.height), ph), Image.LANCZOS)
    x, y = (W - s.width) // 2, 70
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).rounded_rectangle((x - 4, y + 18, x + s.width + 4, y + ph + 30), 44, fill=110)
    card.paste(Image.new("RGB", (W, H), (90, 10, 20)), (0, 0), sh.filter(ImageFilter.GaussianBlur(28)))
    ImageDraw.Draw(card).rounded_rectangle((x - 10, y - 10, x + s.width + 10, y + ph + 10), 46, fill=(20, 18, 22))
    card.paste(s, (x, y), rounded(s.size, 36))
    card.save(out(f"media/eczane/kare-{i}.webp"), "WEBP", quality=84)

# ---- Pofito: İngilizce Oyunlar -------------------------------------------------------
# Tanıtım videosu yok: kapak, Play'in öne çıkan görselinden 16:9'a kırpılır. Yatay oyun; kareler Böcük gibi geniş.
POF = ROOT.parent / "ingilizce-oyun" / "docs" / "yayin" / "gorseller"
Image.open(POF / "icon_512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/pofito/icon.webp"), "WEBP", quality=90)
cover(Image.open(POF / "feature_1024x500.png").convert("RGB"), 1280, 720).save(out("media/pofito/poster.jpg"), quality=86)
for i, name in enumerate(["screen_02_yaris", "screen_07_garden", "screen_08_duygu"], start=1):
    cover(Image.open(POF / f"{name}.png").convert("RGB"), 1400, 1120).save(out(f"media/pofito/kare-{i}.webp"), "WEBP", quality=82)

# ---- Sumshot ve Wordfling (puzzle-games) ------------------------------------------------
# Tanıtım videosu yok: kapak, üç mağaza ekranının yan yana dizildiği sahne; kareler başlıklı mağaza ekranları.
PUZ = ROOT.parent / "games" / "puzzle-games"


def trio_poster(shots, bg, glow_rgb):
    W, H = 1280, 720
    im = Image.new("RGB", (W, H), bg)
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((140, 160, W - 140, H + 300), fill=130)
    im.paste(Image.new("RGB", (W, H), glow_rgb), (0, 0), glow.filter(ImageFilter.GaussianBlur(150)))
    ph = 640
    for i, sh in enumerate(shots):
        s = sh.resize((round(sh.width * ph / sh.height), ph), Image.LANCZOS)
        x = W // 2 - s.width // 2 + (i - 1) * (s.width + 40)
        y = 40 if i == 1 else 70
        shadow = Image.new("L", (W, H), 0)
        ImageDraw.Draw(shadow).rounded_rectangle((x, y + 20, x + s.width, y + ph + 20), 30, fill=140)
        im.paste(Image.new("RGB", (W, H), (0, 0, 0)), (0, 0), shadow.filter(ImageFilter.GaussianBlur(22)))
        im.paste(s, (x, y), rounded(s.size, 26))
    return im


SUM = PUZ / "sumshot" / "godot" / "art"
Image.open(SUM / "store_icon_512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/sumshot/icon.webp"), "WEBP", quality=90)
# 0.4.0 arayüzü (19 Aralık 2026, koyu "Atış Hattı" teması): oyundan çekilen temiz kareler (Türkçe arayüz);
# 1 bölüm 12, 2 zor bölüm 45, 3 ana ekran, 4 yüzeyler. Döngü videosu da aynı klasörde (dongu.mp4/.jpg).
SUM3 = SRC / "video-out" / "sumshot3"
sum_shots = {n: Image.open(SUM3 / f"kare-{n}.png").convert("RGB") for n in (1, 2, 3, 4)}
trio_poster([sum_shots[1], sum_shots[3], sum_shots[2]], (58, 64, 82), (236, 168, 72)).save(out("media/sumshot/poster.jpg"), quality=86)
for i in (1, 2, 3):
    cover(sum_shots[i], 840, 1120, 0.0).save(out(f"media/sumshot/kare-{i}.webp"), "WEBP", quality=84)

WF = PUZ / "wordfling" / "godot" / "art"
Image.open(WF / "store_icon_512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/wordfling/icon.webp"), "WEBP", quality=90)
# Mırıl Kafe açık nane teması (20 Aralık 2026): oyundan çekilen temiz kareler (Türkçe arayüz);
# 1 bölüm 9, 2 fincanlı bölüm 17, 3 ana ekran ve harita, 4 günlük sıralama. Döngü videosu da aynı klasörde.
WF2 = SRC / "video-out" / "wordfling2"
wf_shots = {n: Image.open(WF2 / f"kare-{n}.png").convert("RGB") for n in (1, 2, 3, 4)}
trio_poster([wf_shots[1], wf_shots[3], wf_shots[2]], (206, 228, 216), (238, 186, 196)).save(out("media/wordfling/poster.jpg"), quality=86)
for i in (1, 2, 3):
    cover(wf_shots[i], 840, 1120, 0.0).save(out(f"media/wordfling/kare-{i}.webp"), "WEBP", quality=84)

# ---- TileRiff (puzzle-games/tileriff) -------------------------------------------------------
# Açık krem zemin oyunun kendi rengi; kareler başlıklı mağaza ekranları (1 süper zincir, 2 raf, 4 günün bulmacası).
TR = PUZ / "tileriff"
TRS = TR / "design" / "production" / "store"
Image.open(TR / "godot/assets/icon/play_store_512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/tileriff/icon.webp"), "WEBP", quality=90)
tr_shots = {n: Image.open(TRS / f"phone_tr_{n}.png").convert("RGB") for n in (1, 2, 3, 4, 5)}
trio_poster([tr_shots[2], tr_shots[1], tr_shots[3]], (236, 228, 214), (210, 186, 140)).save(out("media/tileriff/poster.jpg"), quality=86)
for i, n in enumerate((1, 2, 4), start=1):
    cover(tr_shots[n], 840, 1120, 0.0).save(out(f"media/tileriff/kare-{i}.webp"), "WEBP", quality=84)

# ---- Tally Tracks (puzzle-games/hexrail) -------------------------------------------------------
# Pembe krem zemin oyunun kendi rengi; kareler başlıklı Play ekranları (1 tren, 2 sıralama, 4 koleksiyon).
TT = PUZ / "hexrail"
TTS = TT / "design" / "production" / "store" / "play"
Image.open(TT / "godot/assets/icon/play_512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/tallytracks/icon.webp"), "WEBP", quality=90)
tt_shots = {n: Image.open(TTS / f"phone_tr_{n}.png").convert("RGB") for n in (1, 2, 3, 4)}
trio_poster([tt_shots[2], tt_shots[1], tt_shots[3]], (244, 228, 226), (226, 180, 196)).save(out("media/tallytracks/poster.jpg"), quality=86)
for i, n in enumerate((1, 2, 4), start=1):
    cover(tt_shots[n], 840, 1120, 0.0).save(out(f"media/tallytracks/kare-{i}.webp"), "WEBP", quality=84)

# ---- Son Dolmuş (games/son-dolmus) ----------------------------------------------------------
# Site çocuklara da açık: yakın plan korkunç yüzlü 2, 4 ve 6 numaralı ekranlar kullanılmaz.
SD = ROOT.parent / "games" / "son-dolmus" / "docs" / "magaza"
Image.open(SD / "ikon/play_icon_512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/sondolmus/icon.webp"), "WEBP", quality=90)
sd_shots = {n: Image.open(SD / f"tr/{n}.jpg").convert("RGB") for n in (1, 3, 5, 8)}
trio_poster([sd_shots[3], sd_shots[1], sd_shots[8]], (24, 20, 22), (150, 60, 36)).save(out("media/sondolmus/poster.jpg"), quality=86)
for i, n in enumerate((1, 5, 8), start=1):
    cover(sd_shots[n], 840, 1120, 0.0).save(out(f"media/sondolmus/kare-{i}.webp"), "WEBP", quality=84)

# ---- Tadaroo (games/hareket-oyunu) ----------------------------------------------------------
# Yatay (TV) Play ekranları: kapak ana menü, kareler 5:4 (1 pose wall, 2 dodge the x, 5 learn & play).
TAD = ROOT.parent / "games" / "hareket-oyunu"
TADS = TAD / "docs" / "play" / "upload"
Image.open(TAD / "tools/icon_src/out/play_icon_512.png").convert("RGB").resize((256, 256), Image.LANCZOS).save(out("media/tadaroo/icon.webp"), "WEBP", quality=90)
cover(Image.open(TADS / "7_main_menu.jpg").convert("RGB"), 1280, 720).save(out("media/tadaroo/poster.jpg"), quality=86)
for i, name in enumerate(("1_pose_wall", "2_dodge_the_x", "5_learn_and_play"), start=1):
    cover(Image.open(TADS / f"{name}.jpg").convert("RGB"), 1400, 1120).save(out(f"media/tadaroo/kare-{i}.webp"), "WEBP", quality=82)

for p in sorted(PUB.rglob("*")):
    if p.is_file() and "layers" not in p.parts:
        print(p.relative_to(PUB), p.stat().st_size // 1024, "KB")
