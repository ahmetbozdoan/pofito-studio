/**
 * Sayfadaki bütün sözler ve bağlantılar burada (Türkçe; İngilizce ve Almanca src/i18n altında).
 *
 * YENİ UYGULAMA EKLEMEK: `apps` dizisine bir kayıt ekle, görsellerini
 * `public/media/<id>/` altına koy (icon.webp, poster.jpg, kare-*.webp).
 * Sayfanın geri kalanı (afiş duvarı, /indir/) kendiliğinden güncellenir.
 */

export const brand = {
  name: 'Pofito Studio',
  wordmark: 'POFITO',
  suffix: 'STUDIO',
  site: 'pofitostudio.com',
  mark: '/brand/pofito.webp',
  markSmall: '/brand/pofito-64.webp',
  mascot: '/brand/pofito-el.webp',
  email: 'ahmetbozdev@gmail.com',
};

export const links = {
  play: 'https://play.google.com/store/apps/developer?id=Pofito+Studio',
  youtube: 'https://www.youtube.com/@PofitoStudio',
};

export type Still = {image: string; title: string; body: string; wide?: boolean};

/** Ana sayfadaki kategori düğmeleri. */
export type AudienceId = 'hepsi' | 'cocuk' | 'sinav' | 'surucu' | 'oyun' | 'bulmaca';
export type Audience = Exclude<AudienceId, 'hepsi'>;
export const audiences: {id: AudienceId; label: string}[] = [
  {id: 'hepsi', label: 'Hepsi'},
  {id: 'cocuk', label: 'Çocuk ve aile'},
  {id: 'oyun', label: 'Bulmaca ve oyun'},
  {id: 'sinav', label: 'Sınav'},
  {id: 'surucu', label: 'Günlük'},
];

export type App = {
  id: string;
  /** Uygulamanın kendi sayfası: pofitostudio.com/<slug>. /bocukroll/ tarayıcı oyununa ayrılmış, kullanma. */
  slug: string;
  /** Hangi ziyaretçiye önerilir. */
  for: Audience[];
  /** schema.org applicationCategory (yapısal veri) ve sayfadaki "Tür" satırı. */
  category: {schema: 'GameApplication' | 'EducationalApplication' | 'TravelApplication'; label: string};
  /**
   * Google Play: yayında (mağaza sayfası), kapalı testte ("Testçi ol" sayfası)
   * ya da yakında (henüz Play'de yok, indirme bağlantısı gösterilmez).
   */
  play: {status: 'live' | 'testing'; url: string} | {status: 'soon'};
  /**
   * iPhone: App Store'da yayında ya da TestFlight herkese açık testte (url: testflight.apple.com/join/...).
   * Yoksa iPhone'dan gelene "şimdilik yalnız Android" notu gösterilir.
   */
  appStore?: {status: 'live' | 'testing'; url: string};
  name: string;
  kind: string;
  tagline: string;
  /** Kartta görünen somut kısa açıklama (ne işe yarar). */
  summary: string;
  body: string;
  facts: string[];
  icon: string;
  poster: string;
  /** YouTube video kimliği (watch?v=...). Yoksa kapak sabit görsel olarak durur. */
  video?: string;
  /** YouTube videosunun yayın günü (yapısal verideki uploadDate). */
  videoDate?: string;
  /** Kapakta sessiz dönen kısa oynanış videosu: /media/<id>/dongu (.mp4 ve .jpg); date: hazırlandığı gün; tall: dikey (telefon) çekim. */
  clip?: {src: string; date: string; tall?: boolean};
  /** Videonun ya da (video yoksa) kapak görselinin açıklaması. */
  videoTitle: string;
  /** İndirme dışındaki bağlantılar (tarayıcıda oyna, YouTube). */
  actions: {label: string; href: string; external?: boolean}[];
  note?: string;
  /** Sıralı adımlar (ör. kapalı teste katılım). Düğmelerin altında kutu olarak görünür. */
  join?: {title: string; body: string; steps: {label: string; hint: string; href: string}[]};
  stills: Still[];
  /** Uygulamanın arayüz dilleri (ISO kodları); sayfadaki "Dil" satırı. */
  languages: string[];
  /** Sekme başlığı (yoksa ad, kısaysa türüyle). */
  title?: string;
  /** Önerilen yaş aralığı (schema.org audience). */
  ages?: [min: number, max: number];
  /** Ne öğrettiği (schema.org teaches). */
  teaches?: string;
  /** Sayfada künyeden sonra gelen açıklama bölümleri. */
  sections?: AppSection[];
  /** Soru-cevaplar: sayfada görünür, FAQPage yapısal verisi olur. */
  faq?: Faq[];
};
export type Faq = {q: string; a: string};
export type AppSection = {heading: string; body?: string[]; list?: string[]};

export const apps: App[] = [
  {
    id: 'pofito',
    languages: ['tr', 'en'],
    category: {schema: 'EducationalApplication', label: 'Çocuklar için İngilizce oyunu (3-8 yaş)'},
    ages: [3, 8],
    title: 'Pofito: Okul Öncesi İngilizce, 3-8 Yaş Oyunları',
    teaches: 'İngilizce kelimeler: renkler, sayılar, şekiller, hayvanlar, meyveler, duygular, günlük işler',
    slug: 'pofito',
    for: ['cocuk', 'oyun'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=com.pofitostudio.playtime'},
    appStore: {status: 'live', url: 'https://apps.apple.com/tr/app/id6848578557'},
    name: 'Pofito: Okul Öncesi İngilizce',
    kind: 'Oyun · Android ve iPhone',
    tagline: 'Oynarken İngilizce kulağına yerleşir.',
    summary: '3-8 yaş için onlarca sesli İngilizce oyun, yenileri ekleniyor; okuma gerekmez. Ebeveyn alanında öğrendiği kelimeler ve evde birlikte denenecek 3 kelime.',
    body: 'Yumuşacık keçe dostumuz Pofito ve arkadaşları Mimi, Bubu ve Lala ile ilk İngilizce kelimeler oyuna dönüşüyor. 3-8 yaş çocuklar dokunur, sürükler, balon patlatır, kule kurar; oynarken net İngilizce kelimeleri duyar. Okuma bilmek gerekmez: yönergeler sesli verilir.',
    facts: [
      '3-8 yaş için onlarca küçük oyun, yenileri düzenli ekleniyor; okuma gerekmez',
      'Renkler, sayılar, şekiller, hayvanlar, duygular, günlük işler ve daha fazlası',
      'Ebeveyn alanı: öğrendiği kelimeler, “Evde birlikte deneyin”, günlük oyun süresi',
      'Sınav, puan, ceza yok; yanlışa dostça bir “bir daha dene”',
      'Reklam yok, veri toplanmaz; oyunlar bir kez inince internetsiz oynanır',
    ],
    icon: '/media/pofito/icon.webp',
    poster: '/media/pofito/poster.jpg',
    video: 'e4tOIWOCTlo',
    videoDate: '2026-12-07',
    videoTitle: 'Pofito: Okul Öncesi İngilizce tanıtım videosu',
    clip: {src: '/media/pofito/dongu', date: '2026-12-07'},
    actions: [{label: 'Tanıtımı YouTube’da aç', href: 'https://www.youtube.com/watch?v=e4tOIWOCTlo', external: true}],
    stills: [
      {image: '/media/pofito/kare-1.webp', title: 'Büyük Yarış', body: 'Doğru kartı seç, koşu sürsün.', wide: true},
      {image: '/media/pofito/kare-2.webp', title: 'Bahçe', body: 'Ek, sula, büyüt; her şeyin İngilizcesini duy.', wide: true},
      {image: '/media/pofito/kare-3.webp', title: 'Bubu nasıl hissediyor?', body: 'Mutlu, üzgün, şaşkın: duyguları sesle ve yüzle tanı.', wide: true},
      {image: '/media/pofito/kare-4.webp', title: 'Ebeveyn alanı: Öğrendikleri', body: 'Son 7 günün özeti, evde denenecek 3 kelime ve konu konu kelime kartları.', wide: true},
      {image: '/media/pofito/kare-5.webp', title: 'Günlük oyun süresi', body: '15-60 dakikalık sınır; süre dolunca Pofito uyur, oyun ertesi güne kadar durur.', wide: true},
      {image: '/media/pofito/kare-6.webp', title: 'Ana menü', body: 'Çocuğa göre öneriler, favoriler ve konulara göre sıralanmış oyunlar.', wide: true},
    ],
    sections: [
      {
        heading: 'Pofito İngilizceyi nasıl öğretir?',
        body: [
          'Pofito, 3-8 yaş çocuklara İngilizceyi önce kulaktan tanıtır. Her oyunda önce serbest oyun vardır: çocuk dokunur, sürükler ve kelimeyi net bir sesle duyar. Bir kelime en az 3 kez duyulmadan sorulmaz; ardından nazik bir soru modu gelir. Yanlış cevapta ceza yoktur, “bir daha dene” vardır.',
          'Çocuk ekranlarında okunacak yazı yoktur; yönergeler sesli verilir. Bu yüzden okuma bilmeyen bir çocuk da yardımsız oynayabilir.',
        ],
      },
      {
        heading: 'Ebeveyn alanı: çocuğunuz ne duydu, neyi tanıyor?',
        body: [
          'Ana menüdeki dişli, ebeveyn panelini açar: çocuğun yaşı, Öğrendikleri, Oyun süresi, Ses ve Pofito Plus. Bir ayara girmek için büyüklere küçük bir işlem sorusu sorulur (ebeveyn kapısı). Çocuk bu alana girmeye çalışırsa telefonun diline göre sesli bir uyarı duyar: “Burası büyükler için, bir büyüğünden yardım iste.”',
        ],
        list: [
          'Öğrendikleri: son 7, 14 ya da 28 günün özeti ya da kurulumdan beri “Tümü”.',
          'İki sayı: ilk kez duyduğu kelimeler ve tanımaya başladığı kelimeler.',
          '“Tanıyor” ölçütü dürüst: kelimeyi iki ayrı oturumda ilk denemede bilmek. Puan, sınav ve başka çocuklarla kıyas yok.',
          'Kelime kartları konu konu (meyveler, renkler, şekiller…): her kelimede kaç kez duyduğu ve durumu (yeni, alışıyor, tanıyor). Karta dokununca kelime sesli okunur.',
          'Günlük oyun süresi: kapalı, 15, 30, 45 ya da 60 dakika. Süre dolunca Pofito uyur, oyun ertesi güne kadar durur.',
        ],
      },
      {
        heading: 'Evde birlikte deneyin: her gün 3 kelime',
        body: [
          'Ebeveyn alanında her gün farklı konulardan 3 kelime ve her biri için evde yapılacak somut bir öneri çıkar. Kelimeye dokununca doğru söylenişi dinlenir; öneriyi gün içinde uygularsınız. Kelimeyi ekrandan kalkıp gerçek eşyalarla tekrar etmek, çocuğun onu oyunun dışında da tanımasına yardım eder. Örnekler:',
        ],
        list: [
          'Apple: Mutfakta görünce gösterip söyleyin: “Look, apple!”',
          'Red: Oyuncaklar arasında bu renkte birini bulun: “Red!”',
          'Star: Evde bu şekle benzeyen bir şey arayın: “Star!”',
        ],
      },
      {
        heading: 'Fiyat ve gizlilik',
        list: [
          'Başlangıç oyunları her zaman ücretsiz ve sınırsız; diğer oyunlardan her gün 3 ücretsiz oyun hakkı.',
          'Pofito Plus aylık ya da yıllık abonelik, 7 gün ücretsiz deneme; bütün oyunları açar.',
          'Satın alma yalnız ebeveyn kapısının arkasında, Google Play ya da App Store üzerinden yapılır; abonelik aynı mağazadan istendiği an iptal edilir.',
          'Reklam yok; hesap, sohbet ve izleme yok. Çocuk hakkında veri toplanmaz; ilerleme yalnız telefonda saklanır.',
        ],
      },
    ],
    faq: [
      {q: 'Pofito kaç yaş için?', a: 'Pofito: Okul Öncesi İngilizce 3-8 yaş çocuklar için. İlk açılışta çocuğun yaşı sorulur (8 yaş ve üstü için de bir seçenek var); yaş daha sonra ebeveyn alanından değiştirilebilir.'},
      {q: 'Okuma bilmeyen çocuk oynayabilir mi?', a: 'Evet. Çocuk ekranlarında okunacak yazı yoktur; yönergeler sesli verilir, kelimeler resimle ve net bir sesle gelir. Yazı yalnız ebeveyn alanındadır.'},
      {q: 'Reklam var mı, çocuğumun verisini topluyor mu?', a: 'Reklam yoktur. Hesap açılmaz, sohbet ve izleme yoktur; çocuk hakkında veri toplanmaz. İlerleme ve ayarlar yalnız telefonda saklanır.'},
      {q: 'İnternetsiz oynanır mı?', a: 'Evet. Başlangıç oyunları uygulamanın içindedir ve internetsiz çalışır. Diğer oyunlar ilk açılışta görsel ve seslerini bir kez indirir, sonra internetsiz oynanır.'},
      {q: 'Ücretsiz mi?', a: 'Başlangıç oyunları her zaman ücretsizdir ve diğer oyunlardan her gün 3 ücretsiz oyun hakkı vardır. İsteğe bağlı Pofito Plus aboneliği (7 gün ücretsiz deneme) bütün oyunları açar.'},
      {q: 'Çocuğumun ne öğrendiğini görebilir miyim?', a: 'Evet. Ebeveyn alanındaki Öğrendikleri sayfası son 7, 14 ya da 28 günde ilk kez duyduğu ve tanımaya başladığı kelimeleri gösterir. Bir kelime, iki ayrı oturumda ilk denemede bilindiğinde “tanıyor” sayılır.'},
      {q: 'Evde nasıl destek olabilirim?', a: 'Ebeveyn alanındaki “Evde birlikte deneyin” bölümü her gün 3 kelime ve her biri için tek cümlelik bir ev önerisi verir, örneğin mutfakta elmayı gösterip “Look, apple!” demek. Kelimenin doğru söylenişi oradan dinlenebilir.'},
      {q: 'iPhone’da var mı?', a: 'Evet, App Store’da. Android sürümü de Google Play’de.'},
    ],
  },
  {
    id: 'bocukroll',
    languages: ['tr', 'en', 'de', 'es'],
    category: {schema: 'GameApplication', label: 'Aksiyon ve yarış oyunu'},
    slug: 'bocuk-roll',
    for: ['oyun'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=com.bocuk.roll'},
    appStore: {status: 'live', url: 'https://apps.apple.com/tr/app/id6848579546'},
    name: 'Böcük Roll',
    kind: 'Oyun · Android, iPhone ve tarayıcı',
    tagline: 'Bütün mahalle terlikle peşinde.',
    summary: 'Hamam böceği olup yokuştan kaç ya da terlikle kovala. Oda koduyla arkadaşlarınla aynı yarışta; telefonda ya da tarayıcıda.',
    body: 'Sen bir hamam böceğisin ve tek çıkış yolun yokuşun dibindeki rögar. Fizikle çalışan, bol kahkahalı bir kovalamaca: düşmek, yuvarlanmak, takla atmak işin en eğlenceli kısmı.',
    facts: ['İki taraf: böcük ol ya da terlikle kovala', '3 yokuş: mahalle, karlı yayla, sahil', '6 haneli oda koduyla arkadaşlarınla aynı yarış', 'Dolapta 20 aksesuar, 4 dil'],
    icon: '/media/bocuk/icon.webp',
    poster: '/media/bocuk/poster.jpg',
    video: 'C4r57BJzDXc',
    videoDate: '2026-11-25',
    videoTitle: 'Böcük Roll oynanış fragmanı',
    clip: {src: '/media/bocuk/dongu', date: '2026-12-10'},
    actions: [
      {label: 'Tarayıcıda oyna', href: '/bocukroll/'},
      {label: 'Fragmanı YouTube’da aç', href: 'https://www.youtube.com/watch?v=C4r57BJzDXc', external: true},
    ],
    stills: [
      {image: '/media/bocuk/kare-1.webp', title: 'Mahalle peşinde', body: 'Muhtar, teyze, tüpçü: herkesin elinde bir terlik var.', wide: true},
      {image: '/media/bocuk/kare-2.webp', title: 'Tam isabet', body: 'İsabet eden terlik ekranı sarsar, böcük yuvarlanır.', wide: true},
      {image: '/media/bocuk/kare-3.webp', title: 'Rögara kaç', body: 'Bitiş çizgisini geç, kapağı açık rögara dal.', wide: true},
    ],
  },
  {
    id: 'tadaroo',
    languages: ['en'],
    category: {schema: 'GameApplication', label: 'Kamerayla oynanan hareketli aile oyunu'},
    slug: 'tadaroo',
    for: ['cocuk', 'oyun'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=com.tadaroo.app'},
    appStore: {status: 'live', url: 'https://apps.apple.com/tr/app/id6848585309'},
    name: 'Tadaroo: Family Motion Games',
    kind: 'Oyun · Android ve iPhone',
    tagline: 'Kumanda sensin.',
    summary: 'Telefonu TV’nin altına koy, geri çekil ve vücudunla oyna: çarpılardan kaç, duvardaki şekle gir, poz ver. Kumanda yok, ek cihaz yok.',
    body: 'Tadaroo, telefonun ön kamerasıyla hareketlerini görür ve oturma odanı oyun alanına çevirir. Telefonu TV’nin altına ya da bir rafa koy, ekranı TV’ye yansıt, bir iki adım geri çekil. Kırmızı çarpılardan kaç, yaklaşan duvardaki şekle gir, kamera kareyi yakalamadan kaç. Bir ya da iki kişi aynı anda oynar; anne baba ve çocuk birlikte. Oyunun dili İngilizce.',
    facts: ['10 hareket oyunu: Dodge the X, Splat!, Freeze Dance, Pose Wall, Snap Dodge, Copycat, Super Save, Cake Tower, Yoga, Together; ayrıca İngilizce kelime oyunları', '1 ya da 2 oyuncu aynı anda', 'Eller serbest menü: seçmek için elini kaldır', 'Kamera görüntüsü yalnız telefonda işlenir; kaydedilmez, gönderilmez', 'Ücretsiz indirilir; isteğe bağlı yıllık Tadaroo Family aboneliği (3 gün ücretsiz deneme) bütün oyunları, pozları ve kostümleri açar', 'Hesap yok, reklam yok; Android sürümünde ölçüm de yok'],
    icon: '/media/tadaroo/icon.webp',
    poster: '/media/tadaroo/poster.jpg',
    videoTitle: 'Tadaroo ana menüsü: altı oyun kartı ve arkada oynayan bir aile',
    actions: [],
    stills: [
      {image: '/media/tadaroo/kare-1.webp', title: 'Duvardaki şekle gir', body: 'Duvar yaklaşıyor: pozu yap, delikten geç.', wide: true},
      {image: '/media/tadaroo/kare-2.webp', title: 'Çarpılardan kaç', body: 'İki oyuncu yan yana; fotoğraf çekilmeden kırmızı çarpılardan kaç.', wide: true},
      {image: '/media/tadaroo/kare-3.webp', title: 'Oynarken İngilizce', body: 'Renkler, şekiller ve hareketler sesli anlatımla: “Yellow!”', wide: true},
    ],
  },
  {
    id: 'sumshot',
    languages: ['tr', 'en', 'de', 'es', 'fr', 'it', 'pt', 'ru', 'ja', 'ko', 'id'],
    category: {schema: 'GameApplication', label: 'Sayı bulmaca oyunu'},
    slug: 'sumshot',
    for: ['oyun', 'bulmaca'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=com.sumshot.game'},
    appStore: {status: 'live', url: 'https://apps.apple.com/tr/app/id6848574175'},
    name: 'Sumshot: Sayı Bulmaca Oyunu',
    kind: 'Oyun · Android ve iPhone',
    tagline: 'Dokun, uçsun, birleşsin.',
    summary: 'Karoya dokun, okunun yönüne uçsun; aynı sayıya çarparsa birleşir. 150 el yapımı bölüm, 2048 sevenler için.',
    body: 'Her karonun üstünde bir ok var; dokununca o yöne uçar. Aynı sayıya çarparsa birleşip ikiye katlanır, başka bir şeye çarparsa geri seker, ceza yok. Doğru sırayı bul, hedef sayıyı yap. 2048 gibi sayı birleştirme oyunlarını sevenler için.',
    facts: ['150 el yapımı bölüm, 6 dünya', 'Kayalar ve buzlu karolar; can sistemi yok', 'Her gün yeni bir günün bulmacası', 'Haftalık kupa ve dünya sıralaması (internet ister)', 'Geri al, İpucu ve Çekiç; internetsiz oynanır'],
    icon: '/media/sumshot/icon.webp?v=2',
    poster: '/media/sumshot/poster.jpg?v=4',
    video: 'andNRVWL8rY',
    videoDate: '2026-12-20',
    videoTitle: 'Sumshot tanıtım videosu',
    clip: {src: '/media/sumshot/dongu', date: '2026-12-20', tall: true},
    actions: [],
    stills: [
      {image: '/media/sumshot/kare-1.webp?v=4', title: 'Dokun, uçsun', body: 'Karo okun yönüne uçar, aynı sayıyla birleşir.'},
      {image: '/media/sumshot/kare-2.webp?v=4', title: 'Kayalar ve zor bölümler', body: 'Kaya kımıldamaz; zor bölümlerde hedef sayı büyür.'},
      {image: '/media/sumshot/kare-3.webp?v=4', title: '150 bölüm, 6 dünya', body: 'Sıradaki bölüm ve hedefi ana ekranda; görevler, kupa ve profil bir dokunuş uzakta.'},
    ],
  },
  {
    id: 'wordfling',
    languages: ['tr', 'en'],
    category: {schema: 'GameApplication', label: 'Kelime bulmaca oyunu'},
    slug: 'wordfling',
    for: ['oyun', 'bulmaca'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=com.wordfling.game'},
    appStore: {status: 'testing', url: 'https://testflight.apple.com/join/WQ9PSrhZ'},
    name: 'Wordfling: Uçan Harf Bulmacası',
    kind: 'Oyun · Android',
    tagline: 'Harfleri uçur, kelimeyi tamamla.',
    summary: 'Harfe dokun, okunun yönüne uçsun; doğru sırayla atıp kelimeyi tamamla. Türkçe ve İngilizce kelime bulmacası.',
    body: 'Bir harfe dokun, okunun gösterdiği yöne uçsun. Sıradaki harfse kelimeye yerleşir; sonra lazımsa rafta ya da fincanda bekler. Önü kapalı harfe dokunursan çarpar; doğru sırayı bul.',
    facts: ['120 bölüm, 12 dünya', 'İlerledikçe yeni kurallar: bekleme fincanı, buz, kilitli harf', 'Mırıl Kafe: kedi Köpük, tatlı vitrini, günlük damgalar', 'Her gün yeni bir kelime', 'Bölümler internetsiz oynanır'],
    icon: '/media/wordfling/icon.webp?v=2',
    poster: '/media/wordfling/poster.jpg?v=3',
    video: 'vCIMqK0tVyQ',
    videoDate: '2026-12-24',
    videoTitle: 'Wordfling tanıtım videosu',
    clip: {src: '/media/wordfling/dongu', date: '2026-12-24', tall: true},
    actions: [],
    stills: [
      {image: '/media/wordfling/kare-1.webp?v=3', title: 'Harfe dokun, uçsun', body: 'Harf okun yönüne uçar, kelimede yerini bulur.'},
      {image: '/media/wordfling/kare-2.webp?v=3', title: 'Fincanda beklesin', body: 'Sırası gelmeyen harf rafta ya da fincanda bekler.'},
      {image: '/media/wordfling/kare-3.webp?v=3', title: 'Haritada ilerle', body: 'İlerledikçe yeni kurallar; 12 dünya, 120 bölüm.'},
    ],
  },
  {
    id: 'tileriff',
    languages: ['tr', 'en'],
    category: {schema: 'GameApplication', label: 'Sayı birleştirme bulmacası'},
    slug: 'tileriff',
    for: ['oyun', 'bulmaca'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=com.pofito.tileriff'},
    appStore: {status: 'live', url: 'https://apps.apple.com/tr/app/id6847865570'},
    name: 'TileRiff: Sayı Birleştirme',
    kind: 'Oyun · Android ve iPhone',
    tagline: 'Tek dokunuş, zincirleme birleşme.',
    summary: 'Karolar rafa iner, eşit sayılar zincirleme birleşir: 32 16 8 4 rafına bir 4 gelirse 64. 200 bölüm, internetsiz.',
    body: 'Karoya dokun, okunun yönünde uçsun. Önü boşsa tahtadan çıkar ve rafın sağ ucuna iner; en sağdaki iki sayı eşitse birleşir ve zincir sürer: 32 16 8 4 rafına bir 4 gelirse tek hamlede 64. Tahtayı temizle, ama raf dolmasın. 2048 sevenler için zincirleme birleşme.',
    facts: ['200 el yapımı bölüm, yükselen zorluk', '2048 gibi sayı birleştirme, rastgele karo yok', 'Her gün yeni bir günün bulmacası', 'Buzlu karolar, kilit ve anahtar', 'Can sistemi yok, internetsiz oynanır'],
    icon: '/media/tileriff/icon.webp?v=f3',
    poster: '/media/tileriff/poster.jpg?v=3',
    video: 'n-jaFH5hESQ',
    videoDate: '2026-12-20',
    videoTitle: 'TileRiff tanıtım videosu',
    clip: {src: '/media/tileriff/dongu', date: '2026-12-09', tall: true},
    actions: [],
    stills: [
      {image: '/media/tileriff/kare-1.webp?v=3', title: 'Tek dokunuşla süper zincir', body: 'Rafta eşit sayılar art arda birleşir: 4, 8, 16… 64.'},
      {image: '/media/tileriff/kare-2.webp?v=3', title: 'Rafı dolmadan planla', body: 'Raf beş karo alır; sırayı doğru kur, merdiveni bozma.'},
      {image: '/media/tileriff/kare-3.webp?v=3', title: 'Her gün yeni bulmaca', body: 'Günün bulmacasını bitir, ödülünü al.'},
    ],
  },
  {
    id: 'tallytracks',
    languages: ['tr', 'en', 'de', 'fr', 'es', 'pt', 'it', 'ja', 'ko', 'zh', 'id'],
    category: {schema: 'GameApplication', label: 'Altıgen tahtada tren ve sayı bulmacası'},
    slug: 'tallytracks',
    for: ['oyun', 'bulmaca'],
    play: {status: 'testing', url: 'https://play.google.com/apps/testing/com.pofito.tallytracks'},
    name: 'Tally Tracks: Tren Bulmacası',
    kind: 'Oyun · Android',
    tagline: 'Hattını kur, tren yola çıksın.',
    summary: 'Altıgen parçaları sürükle, aynı renkteki sayıları 1, 2, 3 diye yan yana diz; tahta dolunca oyuncak tren senin hattından geçer.',
    body: 'Raftaki üç parçadan birini altıgen tahtaya sürükle. Aynı renkteki sayılar sırayla komşu olmalı: 1, 2, 3… Tahtanın her hücresini doldur; hat tamamlanınca oyuncak tren döşediğin raylardan geçer. Her bölümün tek bir çözümü var. Süre sayacı yok, can yok, kaybetmek yok; geri almak her zaman ücretsiz.',
    facts: ['12 beşli hatta 60 bölüm, her birinin tek çözümü var', 'Süre yok, can yok, ücretsiz geri alma', '41. bölümden sonra yolu kapatan kayalar', 'Her gün yeni bir günün bulmacası', 'Trenim koleksiyonu: 3 lokomotif, 10 vagon yükü', 'İnternetsiz oynanır, 11 dil'],
    icon: '/media/tallytracks/icon.webp',
    poster: '/media/tallytracks/poster.jpg',
    videoTitle: 'Tally Tracks mağaza ekranları: altıgen tahtada sayı hatları ve oyuncak tren',
    actions: [],
    note: 'Google Play sürümü kapalı testte',
    join: {
      title: 'Test grubumuza katıl',
      body: 'Oyun Google Play’de kapalı testte. İki adımda telefonuna indirebilirsin:',
      steps: [
        {label: 'Test grubuna katıl', hint: 'Google Grupları’nda “Gruba katıl”a dokun', href: 'https://groups.google.com/g/bocuk-roll-test'},
        {label: 'Testçi ol ve indir', hint: 'Aynı Google hesabıyla “Testçi ol”a bas, sonra aynı sayfadan indir', href: 'https://play.google.com/apps/testing/com.pofito.tallytracks'},
      ],
    },
    stills: [
      {image: '/media/tallytracks/kare-1.webp', title: 'Hattını kur, tren yola çıksın', body: 'Tahta dolunca oyuncak tren senin döşediğin raylardan geçer.'},
      {image: '/media/tallytracks/kare-2.webp', title: '1, 2, 3… yan yana diz', body: 'Aynı renkteki sayılar sırayla komşu olmalı.'},
      {image: '/media/tallytracks/kare-3.webp', title: 'Sevdiğin vagonları topla', body: 'Beşli hatları bitirdikçe yeni lokomotif ve yükler açılır.'},
    ],
  },
  {
    id: 'sondolmus',
    languages: ['tr', 'en', 'de', 'ja', 'ko'],
    category: {schema: 'GameApplication', label: 'Birinci şahıs gece dolmuşu korkusu'},
    slug: 'sondolmus',
    for: ['oyun'],
    play: {status: 'testing', url: 'https://play.google.com/apps/testing/com.sondolmus.oyun'},
    appStore: {status: 'live', url: 'https://apps.apple.com/tr/app/id6852230718'},
    name: 'Son Dolmuş: Gece Korkusu',
    kind: 'Oyun · Android ve iPhone',
    tagline: 'İnsansa al. Değilse kapıyı kapat.',
    summary: 'Gece hattının son dolmuşunu sen sürüyorsun. Durakta bekleyene bak: insansa al, değilse kapıyı kapat. Bazıları da yolda dönüşür. 16 yaş altı için değildir.',
    body: 'Gece hattının son dolmuşundasın, durakta biri bekliyor. Kolu fazla uzun, boynu yana düşmüş ya da gözü bembeyaz olabilir; geç kalırsan içeri girer. Bir insanı yolda bırakırsan şikâyet yazılır, üç şikâyette hattan alınırsın. Bazıları insan olarak biner ve yolda dönüşür: önce öksürürler. Aynadan öksüreni bul, yüzü değişiyorsa indir. Kan ve parçalanma yok; ani korkutmalar ve yanıp sönen ışık var, ışığa duyarlı epilepsisi olanlar dikkatli olmalı.',
    facts: ['Beş gece; her gece yeni bir kural, sonunda bir final', 'Dakikalar süren kısa seferler, tek elle oynanır', 'Ek modlar: Akın, Fırtına, Aramızdan biri, Günün seferi', 'Karakış Hattı: karda geçen beş ek gece; ilki açık, kalanı tek seferlik satın alma', 'Reklam yok; dolmuşu süsleyen parçalar oyunu kolaylaştırmaz', 'İnternetsiz de oynanır (Android’deki Sohbet sürer modu hariç)', '16 yaş altı için değildir: ani korkutma ve yanıp sönen ışık içerir'],
    icon: '/media/sondolmus/icon.webp',
    poster: '/media/sondolmus/poster.jpg',
    videoTitle: 'Son Dolmuş mağaza ekranları: gece durakta bekleyen yolcu ve dolmuşun içi',
    actions: [{label: 'Tarayıcıda oyna (demo)', href: '/sondolmus/oyna/'}],
    note: 'Google Play sürümü kapalı testte',
    join: {
      title: 'Test grubumuza katıl',
      body: 'Oyun Google Play’de kapalı testte. İki adımda telefonuna indirebilirsin:',
      steps: [
        {label: 'Test grubuna katıl', hint: 'Google Grupları’nda “Gruba katıl”a dokun', href: 'https://groups.google.com/g/bocuk-roll-test'},
        {label: 'Testçi ol ve indir', hint: 'Aynı Google hesabıyla “Testçi ol”a bas, sonra aynı sayfadan indir', href: 'https://play.google.com/apps/testing/com.sondolmus.oyun'},
      ],
    },
    stills: [
      {image: '/media/sondolmus/kare-1.webp', title: 'İnsan mı, değil mi?', body: 'Durakta bekleyene iyi bak: kapıyı açık mı bırakacaksın, kapatacak mısın?'},
      {image: '/media/sondolmus/kare-2.webp', title: 'Öksüreni aynada bul', body: 'Yüzü değişiyorsa koltuk numarasına basılı tut, indir.'},
      {image: '/media/sondolmus/kare-3.webp', title: 'Beş gece, tek son durak', body: 'Her gece yeni bir kuralla başlar.'},
    ],
  },
  {
    id: 'yks',
    languages: ['tr'],
    category: {schema: 'EducationalApplication', label: 'YKS (TYT/AYT) çalışma takibi'},
    slug: 'yks-takip',
    for: ['sinav'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=com.ykstakip'},
    appStore: {status: 'live', url: 'https://apps.apple.com/tr/app/id6847835007'},
    name: 'YKS Konu Takip Çizelgesi',
    kind: 'Uygulama · Android ve iPhone',
    tagline: 'Defter tutmayı bırak.',
    summary: 'TYT ve AYT konularını ders ders işaretle, çözdüğün soruları say; nerede kaldığını tek ekranda gör.',
    body: 'TYT ve AYT konularını ders ders takip et, çözdüğün soruları kaydet, nerede kaldığını tek bakışta gör. Çalışma düzenin telefonunda dursun.',
    facts: ['TYT ve AYT dersleri, konu konu ilerleme', 'Çözdüğün soruları ve tekrarları kaydet', 'Haftalık, aylık ve yıllık istatistik'],
    icon: '/media/yks/icon.webp',
    poster: '/media/yks/poster.jpg',
    video: 'uwNremHrxBc',
    videoDate: '2026-11-25',
    videoTitle: 'YKS Konu Takip Çizelgesi tanıtım videosu',
    clip: {src: '/media/yks/dongu', date: '2026-12-10'},
    actions: [
      {label: 'Tanıtımı YouTube’da aç', href: 'https://www.youtube.com/watch?v=uwNremHrxBc', external: true},
    ],
    stills: [
      {image: '/media/yks/kare-1.webp', title: 'Dersler', body: 'Her dersin yüzde kaçı bitti, hemen görünür.'},
      {image: '/media/yks/kare-2.webp', title: 'Soru kaydı', body: 'Bugün kaç soru çözdün? Birkaç dokunuşla ekle.'},
      {image: '/media/yks/kare-3.webp', title: 'İstatistik', body: 'Haftanın, ayın ve yılın dökümü tek ekranda.'},
    ],
  },
  {
    id: 'kpss',
    languages: ['tr'],
    category: {schema: 'EducationalApplication', label: 'KPSS ve AGS çalışma takibi'},
    slug: 'kpss-ags-takip',
    for: ['sinav'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=com.kpssagstakip'},
    appStore: {status: 'live', url: 'https://apps.apple.com/tr/app/id6847859465'},
    name: 'KPSS & AGS Takip Çizelgesi',
    kind: 'Uygulama · Android ve iPhone',
    tagline: 'Bitirdin mi, yoksa sadece çalıştın mı?',
    summary: 'Güncel KPSS ve AGS konularını tek listede takip et: çalıştım, soru çözdüm, tekrar yaptım.',
    body: 'Güncel KPSS ve AGS konularını tek listede işaretle: çalıştım, soru çözdüm, tekrar yaptım. Hangi konu bitti, hangisi yarım kaldı, tek bakışta gör.',
    facts: ['Genel Yetenek ve Genel Kültür konuları hazır', 'A grubu alan bilgisi ve AGS dersleri tek dokunuşla', 'Soru sayını kaydet, ilerlemeni hafta hafta gör'],
    icon: '/media/kpss/icon.webp',
    poster: '/media/kpss/poster.jpg',
    video: '8wU_IGJkuOg',
    videoDate: '2026-11-26',
    videoTitle: 'KPSS & AGS Takip Çizelgesi tanıtım videosu',
    clip: {src: '/media/kpss/dongu', date: '2026-12-10'},
    actions: [
      {label: 'Tanıtımı YouTube’da aç', href: 'https://www.youtube.com/watch?v=8wU_IGJkuOg', external: true},
    ],
    stills: [
      {image: '/media/kpss/kare-1.webp', title: 'Tek liste', body: 'GY, GK, alan bilgisi ve AGS dersleri yan yana.'},
      {image: '/media/kpss/kare-2.webp', title: 'Soru kaydı', body: 'Bugün kaç soru çözdün? Birkaç dokunuşla ekle.'},
      {image: '/media/kpss/kare-3.webp', title: 'AGS dersleri', body: 'Öğretmenlik sınavı dersleri ayrı sekmede hazır.'},
    ],
  },
  {
    id: 'yol',
    languages: ['tr', 'en', 'de', 'es', 'fr', 'pt'],
    category: {schema: 'TravelApplication', label: 'Sesli trafik uyarısı'},
    slug: 'yol-durumu',
    for: ['surucu'],
    play: {status: 'live', url: 'https://play.google.com/store/apps/details?id=app.yoldurumu'},
    name: 'Yol Durumu: Trafik Uyarısı',
    kind: 'Uygulama · Android',
    tagline: 'Yol açık mı? Binince öğren.',
    summary: 'Arabaya binince her gün kullandığın yolun trafiğine bakar ve sesle söyler. Ekrana bakman gerekmez.',
    body: 'Arabaya bindiğin an, her gün kullandığın yoldaki trafiğe bakar ve sesle söyler: “Yol açık.” ya da “Trafik var.” Uygulamayı açman, ekrana bakman gerekmez.',
    facts: ['Her gün gittiğin yolu sen seçersin', 'Sabah ve akşam yolculukları için ayrı saatler', 'Seni takip etmez; hesap yok, reklam yok'],
    icon: '/media/yol/icon.webp',
    poster: '/media/yol/poster.jpg',
    videoTitle: 'Yol Durumu tanıtım videosu: arabaya binince yol açık mı, sesle öğren',
    video: 'qenqkVdcnZU',
    videoDate: '2026-12-21',
    actions: [],
    stills: [
      {image: '/media/yol/kare-1.webp', title: 'Ekrana bakmadan', body: 'Arabaya binince yolun durumunu telefon söyler.'},
      {image: '/media/yol/kare-2.webp', title: 'Kendi yolun', body: 'En hızlısına değil, senin her gün gittiğin yola bakar.'},
      {image: '/media/yol/kare-3.webp', title: 'Kadın ya da erkek sesi', body: 'Sesleri dinle, hoşuna gideni seç.'},
    ],
  },
  {
    id: 'eczane',
    languages: ['tr'],
    category: {schema: 'TravelApplication', label: 'Nöbetçi eczane haritası'},
    slug: 'nobetci-eczane',
    for: ['surucu'],
    play: {status: 'soon'},
    name: 'Nöbetçi Eczane: En Yakın',
    kind: 'Uygulama · Android',
    tagline: 'En yakını haritada, tek dokunuşta.',
    summary: 'Gece, pazar ya da bayramda en yakın nöbetçi eczaneyi haritada gösterir; tek dokunuşla ararsın ya da yol tarifi alırsın. Resmî bir uygulama değildir.',
    body: 'Gece, pazar ya da bayramda açık eczane mi arıyorsun? Nöbetçi Eczane, bulunduğun yere en yakın nöbetçi eczaneyi, araçla kaç kilometre ve kaç dakika uzakta olduğuyla gösterir. Tek dokunuşla eczaneyi ara ya da yol tarifi al. Uygulama resmî değildir; bir devlet kurumuna ya da eczacı odasına bağlı değildir. Listede hata olabilir: yola çıkmadan önce eczaneyi ara.',
    facts: ['En yakın nöbetçiler araçla uzaklığa göre sıralı', 'Konum izni vermeden il, ilçe ya da mahalle seçerek de arayabilirsin', 'Konumun yalnız uygulama açıkken okunur; araçla uzaklık için bir yol servisine gönderilir, bunu kapatabilirsin', 'Reklam yok, hesap yok, ölçüm yok', 'Güncel liste için internet gerekir', 'Tıbbi tavsiye vermez; acil durumda 112’yi ara'],
    icon: '/media/eczane/icon.webp',
    poster: '/media/eczane/poster.jpg',
    videoTitle: 'Nöbetçi Eczane: en yakın nöbetçi eczaneyi haritada gösteren telefon ekranı',
    actions: [
      {label: 'Resmî sorgu (e-Devlet)', href: 'https://www.turkiye.gov.tr/saglik-titck-nobetci-eczane-sorgulama', external: true},
    ],
    stills: [
      {image: '/media/eczane/kare-1.webp', title: 'Ara ya da yola çık', body: 'Adres, adres tarifi ve telefon tek ekranda.'},
      {image: '/media/eczane/kare-2.webp', title: 'Çevrendeki nöbetçiler', body: 'Haritayı kaydır, o bölgedeki nöbetçileri gör.'},
      {image: '/media/eczane/kare-3.webp', title: 'Başka bir yere bak', body: 'İl, ilçe ya da mahalle yaz; konum izni gerekmez.'},
    ],
  },
];

/** Ana sayfadaki afiş sırası (ilk ikisi büyük). Burada olmayan uygulama sona eklenir. */
export const wallOrder = ['pofito', 'bocukroll', 'yks', 'sumshot', 'tileriff', 'kpss', 'yol', 'wordfling', 'tadaroo', 'tallytracks', 'sondolmus', 'eczane'];

export const shelf = {
  heading: 'Oyunlar ve uygulamalar',
  filter: 'Kategori',
  count: (n: number) => `${n} uygulama`,
  play: 'Oynat',
  test: 'Teste katıl',
  status: {live: 'Google Play’de', apple: 'App Store’da', testing: 'Kapalı testte', soon: 'Yakında'},
};

/** İndirme kutusu: ziyaretçinin cihazına göre değişir. */
export const download = {
  eyebrow: 'İndir',
  play: 'Google Play’den indir',
  open: 'Google Play’de aç',
  qrTitle: 'Telefonunla okut',
  qrBody: 'Telefonunun kamerasını kareye tut. Bu sayfa telefonunda açılır, oradan indirirsin.',
  soon: 'Yakında Google Play’de',
  soonBody: 'Son dokunuşları yapıyoruz. Yayına girince bu sayfadan indirebileceksin.',
  ios: 'Şimdilik yalnız Android’de',
  iosBody: 'iPhone sürümü henüz yok. Bu sayfayı Android bir telefondan açarak indirebilirsin.',
  appStore: 'App Store’dan indir',
  testflight: 'iPhone’da dene (TestFlight)',
  testflightBody: 'iPhone sürümü testte. Önce App Store’dan ücretsiz TestFlight uygulamasını kur, sonra bu düğmeye dokun.',
  others: 'Diğer uygulamalar',
  back: 'Bütün uygulamalar',
  facts: 'Kısaca',
  factRows: {maker: 'Geliştirici', kind: 'Tür', platform: 'Platform', status: 'Durum', language: 'Dil'},
  faq: 'Sık sorulan sorular',
};

export const next = {
  eyebrow: 'Sırada',
  heading: 'Raf daha dolmadı.',
  body: 'Yeni uygulamalar yolda. Yayına girdikçe bu sayfaya eklenecek; o zamana kadar hepsini denemek serbest.',
  links: [
    {label: 'Google Play’de Pofito Studio', href: links.play},
    {label: 'YouTube kanalı', href: links.youtube},
  ],
};

/** Ana sayfadaki soru-cevap bölümü: ebeveynlerin sık sorduğu sorulara doğrudan cevap (FAQPage). */
export const ask = {
  eyebrow: 'Ebeveynler soruyor',
  heading: 'Çocuğum için İngilizce oyun arıyorum.',
  body: 'Pofito: Okul Öncesi İngilizce 3-8 yaş için yapıldı. En çok sorulanların kısa cevapları:',
  items: [
    {q: 'Çocuğuma İngilizceyi nasıl öğretirim?', a: '3-8 yaşta İngilizce kulaktan ve oyunla başlar: günde 10-15 dakikalık oyun ve gün içinde birkaç kelime tekrarı yeterli bir başlangıçtır. Pofito’nun ebeveyn alanı her gün evde birlikte denenecek 3 kelime önerir.'},
    {q: '3-8 yaş için reklamsız bir İngilizce oyunu var mı?', a: 'Pofito: Okul Öncesi İngilizce onlarca küçük oyundan oluşur, yenileri ekleniyor; reklam yoktur, çocuk hakkında veri toplanmaz. Oyunlar bir kez inince internetsiz oynanır. Google Play’de ve App Store’da.'},
    {q: 'Okuma bilmeyen çocuk oynayabilir mi?', a: 'Evet. Çocuk ekranlarında yazı yoktur; yönergeler sesli verilir ve her kelime resimle, net bir sesle gelir.'},
    {q: 'Çocuğumun ne öğrendiğini görebilir miyim?', a: 'Ebeveyn alanındaki Öğrendikleri sayfası son 7, 14 ya da 28 günde ilk kez duyduğu ve tanımaya başladığı kelimeleri gösterir. Puan, sınav ve kıyas yoktur.'},
  ],
  guide: 'Ebeveyn rehberini oku',
  app: 'Pofito sayfasına git',
};

export const footer = {
  note: 'Sahne ve maskot çizimleri yapay zekâ ile üretildi',
  top: 'Başa dön ↑',
};

/** Sayfa başlığı: kısa adlara (30 karakterden az) uygulamanın türü eklenir. Derleme ve tarayıcı aynısını kullanır. */
export function pageTitle(app: App) {
  if (app.title) return `${app.title} · Pofito Studio`;
  const short = `${app.name} · Pofito Studio`;
  return short.length < 30 ? `${app.name}: ${app.category.label} · Pofito Studio` : short;
}

/* ------------------------------------------------------------------
   Hakkımızda, İletişim, Gizlilik
   ------------------------------------------------------------------ */
/** apps: true bütün uygulamaları, kimlik listesi yalnız o uygulamaları gösterir. faq: soru-cevaplar (FAQPage yapısal verisi). */
export type InfoSection = {heading: string; body?: string[]; list?: string[]; apps?: boolean | string[]; links?: {label: string; href: string}[]; faq?: {q: string; a: string}[]};
export type Info = {
  /** Dillerde ortak anahtar: aynı sayfanın çevirilerini eşler. */
  key: 'about' | 'contact' | 'privacy' | 'like2048' | 'kidsEnglish';
  /** Adres: /<slug>/ (Türkçe) ya da /<dil>/<slug>/. */
  slug: string;
  /** Alt bar ve sayfa arası bağlantılarda görünen kısa ad. */
  label: string;
  /** Sekme başlığı (yoksa label). */
  title?: string;
  eyebrow: string;
  heading: string;
  lead: string;
  /** Meta açıklama: en çok 125 karakter. */
  description: string;
  /** Gösterilen tarih ve schema.org için ISO karşılığı. */
  updated?: string;
  updatedIso?: string;
  /** Sayfanın başında e-posta kutusu. */
  mail?: boolean;
  sections: InfoSection[];
};

export const info: Info[] = [
  {
    key: 'about',
    slug: 'hakkimizda',
    label: 'Hakkımızda',
    eyebrow: 'Hakkımızda',
    heading: 'Küçük bir stüdyo, özenli uygulamalar.',
    lead: 'Pofito Studio, Türkiye’de Android için oyunlar ve uygulamalar geliştiren küçük bir stüdyo.',
    description: 'Pofito Studio kimdir, ne yapar? Türkiye’de Android için oyunlar ve uygulamalar geliştiren küçük bir stüdyo.',
    sections: [
      {
        heading: 'Ne yapıyoruz?',
        body: [
          'Pofito Studio telefonda gerçekten açıp kullanılacak küçük uygulamalar yapar: çocuklar için İngilizce öğreten oyunlar, kısa molalarda oynanan bulmacalar, sınava hazırlananlar için konu takip çizelgeleri, ailelerin vücuduyla birlikte oynadığı hareket oyunları ve yola çıkmadan önce bakılan bir trafik uygulaması.',
          'Her uygulamayı kendimiz kullanmak isteyeceğimiz kadar özenle yapıyoruz. Ekranlar sade, yazılar Türkçe, reklam ve izinler gerektiği kadar.',
        ],
      },
      {
        heading: 'Nasıl çalışıyoruz?',
        list: [
          'Az ama bitmiş iş: bir uygulama, ancak baştan sona kullanılabilir olduğunda yayına çıkar.',
          'Önce test: yeni oyunlar Google Play’de kapalı testte denenir, gelen geri bildirimle düzeltilir.',
          'Verine saygı: uygulamalarımızda hesap açman gerekmez; ilerlemen telefonunda saklanır.',
          'Çocuklar için ayrı özen: Pofito: Okul Öncesi İngilizce reklamsızdır, çocuk hakkında veri toplamaz.',
        ],
      },
      {
        heading: 'Uygulamalarımız',
        body: ['Şu an rafımızda on iki uygulama var. Hepsi Android için ve Google Play’den indirilir; bazıları henüz kapalı testte, Nöbetçi Eczane yakında. YKS, KPSS, Pofito, TileRiff, Sumshot, Böcük Roll, Son Dolmuş ve Tadaroo iPhone’da App Store’da da var.'],
        apps: true,
      },
      {
        heading: 'Maskotumuz Pofito',
        body: [
          'Stüdyoya adını veren Pofito, sitede ve Pofito: Okul Öncesi İngilizce’de karşına çıkan maskotumuz. Sitedeki sahne ve maskot çizimleri yapay zekâ yardımıyla üretildi.',
        ],
      },
    ],
  },
  {
    key: 'like2048',
    slug: '2048-gibi-oyunlar',
    label: '2048 gibi oyunlar',
    title: '2048 Gibi Oyunlar: Sayı Birleştirme Bulmacaları',
    eyebrow: '2048 sevenlere',
    heading: '2048’i sevdiysen bunları da seveceksin.',
    lead: 'Sumshot ve TileRiff, 2048’deki “aynı sayıları birleştir, büyüt” keyfini yeni bir kuralla buluşturan iki ücretsiz sayı bulmacası.',
    description: '2048 gibi oyun mu arıyorsun? Sumshot ve TileRiff: sayı birleştirme sevenler için ücretsiz bulmacalar.',
    sections: [
      {
        heading: 'Neden 2048 sevenlere göre?',
        body: [
          '2048’de iki aynı sayı birleşir ve ikiye katlanır: 2, 4, 8, 16… ta ki büyük sayıya ulaşana kadar. Sumshot ve TileRiff aynı sayı dizisiyle oynanır, aynı “bir hamle daha” hissini verir.',
          'Fark şurada: tahtayı kaydırmak yerine tek bir karoya dokunursun ve karo okunun yönünde uçar. Rastgele yeni karo düşmez; her bölüm el yapımıdır ve çözülebilir. Kazanan şans değil, doğru sırayı bulan olur.',
        ],
      },
      {
        heading: 'Sumshot: dokun, uçsun, birleşsin',
        body: [
          'Her karonun üstünde bir ok var. Dokununca karo o yöne uçar; aynı sayıya çarparsa birleşip ikiye katlanır, başka bir şeye çarparsa geri seker. Doğru sırayla atıp hedef sayıyı yaparsın. 2048’in birleştirme mantığı, ok bulmacasının planlamasıyla bir arada.',
        ],
        list: ['150 el yapımı bölüm, 6 dünya', 'Kayalar ve buzlu karolar yolu kapatır', 'Can yok: yanlış atış ceza değil, geri seker', 'Her gün yeni bir günün bulmacası, 11 dil'],
      },
      {
        heading: 'TileRiff: rafta zincirleme birleşme',
        body: [
          'TileRiff’te karo tahtadan uçup rafın sağ ucuna iner. En sağdaki iki sayı eşitse birleşir ve zincir sürer: 32 16 8 4 rafına bir 4 gelirse tek hamlede 64 olur. 2048’de en çok sevilen an, art arda gelen birleşmeler, burada tek dokunuşa sığar.',
        ],
        list: ['200 el yapımı bölüm, yükselen zorluk', 'Rafı dolmadan planla: merdiveni kur', 'Buzlu karolar, kilit ve anahtar', 'İnternetsiz oynanır; Türkçe ve İngilizce'],
      },
      {
        heading: '2048’den farkları',
        list: [
          'Rastgele karo yok: her bölüm aynı başlar, çözümü vardır.',
          'Kısa bölümler: bir bölüm birkaç dakikada biter, molada oynanır.',
          'Zorluk yavaş yavaş artar; öğretici bölümler yeni kuralı tek tek tanıtır.',
          'Takılınca Geri al ve ipucu var; “oyun bitti” ekranı seni baştan başlatmaz.',
          'İnternet gerekmez.',
        ],
      },
      {heading: 'Oyunlar', apps: ['sumshot', 'tileriff']},
      {
        heading: 'Sık sorulan sorular',
        faq: [
          {q: '2048 gibi ücretsiz bir oyun var mı?', a: 'Evet. Sumshot ve TileRiff ücretsiz oyunlar; ikisi de 2048’deki gibi aynı sayıları birleştirip büyüterek oynanır. İkisi de hem Google Play’de hem App Store’da yayında.'},
          {q: 'Sumshot ile 2048 arasındaki fark ne?', a: '2048’de tahtayı kaydırırsın ve her hamlede rastgele yeni karo gelir. Sumshot’ta tek bir karoya dokunursun, karo okunun yönünde uçar ve aynı sayıya çarparsa birleşir. Bölümler el yapımıdır, hedef sayıyı doğru sırayla yaparsın.'},
          {q: 'TileRiff 2048’den nasıl ayrılıyor?', a: 'TileRiff’te birleşme tahtada değil, raftadır. Karoları sırayla rafa gönderirsin; en sağdaki iki sayı eşitse birleşir ve zincir devam eder. Amaç raf dolmadan tahtayı temizlemektir.'},
          {q: 'İnternetsiz oynanır mı?', a: 'Evet, iki oyun da internet olmadan oynanır.'},
          {q: 'iPhone’da var mı?', a: 'Evet, ikisi de App Store’da.'},
        ],
      },
    ],
  },
  {
    key: 'kidsEnglish',
    slug: 'cocuklar-icin-ingilizce',
    label: 'Çocuğa İngilizce',
    title: 'Çocuğuma İngilizce Nasıl Öğretirim? 3-8 Yaş Rehberi',
    eyebrow: 'Ebeveyn rehberi',
    heading: 'Çocuğuma İngilizceyi nasıl sevdiririm?',
    lead: '3-8 yaşta İngilizce ders gibi değil, oyun ve günlük konuşma içinde başlar. Bu sayfa evde her gün ne yapabileceğinizi ve çocuk için İngilizce uygulaması seçerken nelere bakacağınızı kısa cevaplarla anlatıyor.',
    description: 'Çocuğa İngilizce nasıl öğretilir? 3-8 yaş için evde günlük öneriler ve reklamsız, okuma gerektirmeyen İngilizce oyunlar.',
    updated: '11 Aralık 2026',
    updatedIso: '2026-12-11',
    sections: [
      {
        heading: '3-8 yaşta İngilizce nasıl başlar?',
        body: [
          '3-8 yaşta İngilizce en iyi kulaktan başlar. Çocuk önce sesleri ve sık kullanılan kelimeleri tanır: renkler, sayılar, hayvanlar, meyveler, duygular. Okuma ve yazma daha sonra gelir; bu yaşta hedef, kelimeyi duyunca neyi anlattığını bilmektir.',
          'Kısa ve sık tekrar, uzun ve seyrek dersten daha iyi işler. Günde 10-15 dakikalık oyun ve gün içine serpiştirilmiş birkaç İngilizce kelime iyi bir başlangıçtır. Bir kelimeyi farklı yerlerde birkaç kez duymak, onu akılda tutar.',
        ],
      },
      {
        heading: 'Okuma bilmeyen çocuk İngilizceyi nasıl öğrenir?',
        body: [
          'Okuma bilmeyen çocuk İngilizceyi duyarak, görerek ve dokunarak öğrenir. Kelime bir resimle ve net bir sesle birlikte gelmeli; çocuk resme dokunup sesi yeniden dinleyebilmeli. Yönergeleri yazılı olan uygulamalar bu yaşta çocuğu sürekli bir yetişkine bağlar; yönergeleri sesli olan oyunlar ise tek başına oynanır.',
        ],
      },
      {
        heading: 'Evde her gün ne yapabilirim?',
        body: ['İngilizce bilmeniz gerekmez. Kelimeyi doğru söylenişiyle bir kez dinleyip gün içinde tekrar etmeniz yeter. Birkaç kolay fikir:'],
        list: [
          'Gördüğünüzü İngilizce söyleyin: kahvaltıda “Look, apple!”, parkta “A big dog!”.',
          'Renk avı: “Find something red!” deyip evde o renkte bir eşya arayın.',
          'Sayarak yapın: merdiven çıkarken ya da oyuncak toplarken “one, two, three…”.',
          'Duyguları adlandırın: “Are you happy? Are you sleepy?”',
          'Hareketle oynayın: “jump”, “clap”, “spin” deyin, birlikte yapın.',
          'Düzeltmeyin, tekrar edin: çocuk yanlış söylerse doğrusunu sevinçle siz söyleyin.',
        ],
      },
      {
        heading: 'Pofito’da “Evde birlikte deneyin”',
        body: [
          'Pofito: Okul Öncesi İngilizce’nin ebeveyn alanı bu tekrarı her gün hazırlar. “Evde birlikte deneyin” bölümünde farklı konulardan 3 kelime ve her biri için tek cümlelik bir ev önerisi çıkar; kelimeye dokununca doğru söylenişi dinlenir. Örneğin “Apple: Mutfakta görünce gösterip söyleyin: Look, apple!” ya da “Star: Evde bu şekle benzeyen bir şey arayın.”',
          'Aynı alandaki Öğrendikleri sayfası, son 7, 14 ya da 28 günde çocuğun ilk kez duyduğu ve tanımaya başladığı kelimeleri gösterir. Bir kelime, iki ayrı oturumda ilk denemede bilindiğinde “tanıyor” sayılır; puan ve kıyas yoktur.',
        ],
      },
      {
        heading: 'Ekran süresi ne kadar olmalı?',
        body: [
          'Dünya Sağlık Örgütü, 2-4 yaş çocuklar için oturarak geçen ekran süresinin günde 1 saati geçmemesini öneriyor; daha azı daha iyi. İngilizce uygulamasını kısa oturumlarla, mümkünse yanında oturarak kullanmak ve kelimeleri sonra ekrandan uzakta tekrar etmek en verimli yol.',
          'Pofito’da ebeveyn alanından günlük oyun süresi seçilir: kapalı, 15, 30, 45 ya da 60 dakika. Süre dolunca Pofito uyur ve oyun ertesi güne kadar durur.',
        ],
      },
      {
        heading: 'Çocuk için İngilizce uygulaması seçerken nelere bakmalı?',
        list: [
          'Reklam olmamalı: reklam, çocuğu oyundan koparır ve istenmeyen dokunuşlara yol açar.',
          'Veri toplamamalı, hesap ve sohbet istememeli.',
          'Okuma gerektirmemeli: yönergeler sesli olmalı.',
          'Telaffuz net olmalı ve kelime her seferinde aynı sesle gelmeli.',
          'Puan, ceza, süre baskısı olmamalı; yanlış cevap nazikçe yönlendirilmeli.',
          'Satın alma ve ayarlar ebeveyn kapısının arkasında olmalı.',
          'Ebeveyne ne öğrenildiğini dürüstçe göstermeli ve oyun süresine sınır koydurmalı.',
        ],
      },
      {
        heading: 'Pofito: Okul Öncesi İngilizce',
        body: [
          'Pofito: Okul Öncesi İngilizce, Pofito Studio’nun 3-8 yaş için yaptığı Android ve iPhone uygulamasıdır: onlarca küçük oyun, keçe oyuncak dünyası, sesli yönergeler. Reklam yoktur, çocuk hakkında veri toplanmaz; oyunlar bir kez inince internetsiz oynanır. Başlangıç oyunları her zaman ücretsizdir; Pofito Plus aboneliği (7 gün ücretsiz deneme) hepsini açar. Google Play’de ve App Store’da.',
        ],
        apps: ['pofito'],
      },
      {
        heading: 'Sık sorulan sorular',
        faq: [
          {q: 'Çocuğuma İngilizce öğretmeye kaç yaşında başlamalıyım?', a: 'Kesin bir yaş yok; 3 yaş civarında kulaktan tanışma başlayabilir. Bu yaşta amaç ders değil, oyun ve günlük konuşma içinde sesleri ve sık kelimeleri duymaktır.'},
          {q: 'İngilizce bilmiyorum, çocuğuma yardım edebilir miyim?', a: 'Evet. Kelimeleri birlikte dinleyip gün içinde tekrar etmeniz yeter. Pofito’nun ebeveyn alanında her kelimenin doğru söylenişi dinlenir; “Evde birlikte deneyin” önerileri tek cümlelik ve kolaydır.'},
          {q: '3-8 yaş için reklamsız İngilizce oyun var mı?', a: 'Pofito: Okul Öncesi İngilizce, 3-8 yaş için onlarca küçük oyundan oluşan reklamsız bir Android ve iPhone uygulaması. Çocuk hakkında veri toplanmaz, oyunlar bir kez inince internetsiz oynanır; Google Play’de ve App Store’da.'},
          {q: 'Okuma bilmeyen çocuk için hangi İngilizce uygulaması uygun?', a: 'Yönergeleri sesli olan ve kelimeyi resimle birlikte söyleyen uygulamalar. Pofito’da çocuk ekranlarında okunacak yazı yoktur; yazı yalnız ebeveyn alanındadır.'},
          {q: 'Çocuğumun İngilizce ilerlemesini nasıl takip ederim?', a: 'Uygulamanın size ne öğrenildiğini göstermesi gerekir. Pofito’nun Öğrendikleri sayfası son 7, 14 ya da 28 günde ilk kez duyulan ve tanınmaya başlanan kelimeleri, konu konu kelime kartlarıyla gösterir.'},
          {q: 'Günde ne kadar süre yeterli?', a: 'Bu yaşta günde 10-15 dakikalık kısa bir oyun ve gün içinde birkaç kelime tekrarı iyi bir başlangıçtır. Düzenli ve kısa, uzun ve seyrekten iyidir.'},
        ],
      },
    ],
  },
  {
    key: 'contact',
    slug: 'iletisim',
    label: 'İletişim',
    eyebrow: 'İletişim',
    heading: 'Bize yaz.',
    lead: 'Soru, öneri, hata bildirimi ya da iş birliği: hepsi için tek adres e-posta.',
    description: 'Pofito Studio ile iletişim: uygulamalar hakkında soru, hata bildirimi, öneri ve iş birliği için e-posta adresi.',
    mail: true,
    sections: [
      {
        heading: 'Yazarken işimize yarayanlar',
        list: [
          'Hangi uygulamayı kullandığın (ör. Sumshot, YKS Konu Takip Çizelgesi).',
          'Telefonunun markası, modeli ve Android sürümü.',
          'Ne olduğu ve ne olmasını beklediğin; mümkünse bir ekran görüntüsü.',
        ],
      },
      {
        heading: 'Kapalı teste katılmak',
        body: [
          'Henüz yayında olmayan oyunları önceden denemek istersen, uygulamanın sayfasındaki adımları izleyebilir ya da bize yazabilirsin.',
        ],
      },
      {
        heading: 'Verilerini silmek',
        body: [
          'Uygulamalarımızda hesap yok; verilerin telefonunda durur ve uygulamayı kaldırınca silinir. Reklam ya da ölçüm verileriyle ilgili bir isteğin varsa e-postayla yazman yeterli. Ayrıntılar Gizlilik sayfasında.',
        ],
      },
    ],
  },
  {
    key: 'privacy',
    slug: 'gizlilik',
    label: 'Gizlilik',
    eyebrow: 'Gizlilik politikası',
    heading: 'Gizlilik politikası',
    lead: 'Pofito Studio’nun sitesi ve uygulamaları hangi verileri, neden ve kimlerle işler? Kısa cevap: hesap yok, verilerin telefonunda; reklam ve ölçüm ancak gerektiği kadar.',
    description: 'Pofito Studio gizlilik politikası: site ve Android uygulamaları hangi verileri işler, reklam, ölçüm ve hakların.',
    updated: '30 Aralık 2026',
    updatedIso: '2026-12-15',
    sections: [
      {
        heading: 'Kısaca',
        list: [
          'Hiçbir uygulamamızda hesap, giriş ya da kayıt yok. Adını, e-postanı ya da telefon numaranı istemiyoruz.',
          'İlerlemen, ayarların ve kayıtların telefonunda saklanır; uygulamayı kaldırınca silinir.',
          'Bazı uygulamalarda reklam (Google AdMob) ve kullanım ölçümü (GameAnalytics) var. Ölçüm, seni tanımlamayan rastgele bir kimlikle yapılır.',
          'Verini satmıyoruz.',
        ],
      },
      {
        heading: 'Bu site (pofitostudio.com)',
        list: [
          'Ziyaretçi sayısını ve nereden gelindiğini görmek için Google Analytics kullanıyoruz; ancak sen “Kabul” dersen. Kabul etmezsen Google Analytics hiç yüklenmez ve çerez yazılmaz.',
          'Kabul edersen Google Analytics çerezleri (_ga) tarayıcına yazılır; ziyaret ettiğin sayfalar, geldiğin site, ülke ve şehir düzeyinde konum, cihaz ve tarayıcı türü Google’a gönderilir. IP adresi Google tarafından kaydedilmez. Reklam ve Google sinyalleri kapalıdır.',
          'Seçimini istediğin zaman aşağıdaki “Ölçüm tercihini değiştir” bağlantısıyla değiştirebilirsin.',
          'Barındırma sunucusu, her sitede olduğu gibi, istek kayıtları tutar: IP adresi, tarayıcı bilgisi, istenen sayfa ve zaman. Bu kayıtlar yalnız güvenlik ve hata çözümü içindir.',
          'Yazı tipleri Google Fonts’tan yüklenir; bu sırada tarayıcın Google’ın sunucularına bağlanır.',
          'YouTube videoları ancak “Oynat”a dokununca, çerezsiz youtube-nocookie.com adresinden yüklenir. Öncesinde YouTube’a hiçbir istek gitmez.',
          'pofitostudio.com/bocukroll/ altındaki tarayıcı oyunu için Böcük Roll’un politikası geçerlidir.',
        ],
        links: [{label: 'Ölçüm tercihini değiştir', href: '#olcum'}],
      },
      {
        heading: 'Uygulamalar hangi verileri işler?',
        list: [
          'Pofito: Okul Öncesi İngilizce: reklam ve ölçüm yok. İlerleme, isteğe bağlı yaş aralığı ve ebeveyn ayarları yalnız telefonda durur. Abonelik, ebeveyn kapısının arkasında Google Play ya da App Store üzerinden alınır.',
          'Sumshot: yalnız oyuncu isteyince açılan ödüllü Google AdMob reklamları (alt şerit yok), GameAnalytics ölçümü (rastgele kimlik, cihaz modeli, Android sürümü, bölüm ilerlemesi, güçlendirici, reklam ve satın alma olayları). Altın paketleri Google Play üzerinden satılır.',
          'Wordfling: Google AdMob reklamları (alt şerit ve isteğe bağlı ödüllü video), GameAnalytics ölçümü (rastgele kimlik, cihaz modeli, Android sürümü, bölüm ilerlemesi, ipucu, reklam ve satın alma olayları). Reklamsız sürüm ve ipucu paketi Google Play üzerinden satılır.',
          'TileRiff: Google AdMob reklamları (isteğe bağlı ödüllü reklam, 21. bölümden sonra ara sıra geçiş reklamı, 22. bölümden itibaren altta şerit) ve GameAnalytics ile anonim ölçüm (ayarlardan kapatılabilir). Dünya sıralaması, haftalık kupa, davet ve hediyeler için Google Firebase’de anonim hesap açılır. Bölüm ilerlemesi ve ayarlar telefonda durur. Reklamsız paket ara ve şerit reklamları kapatır.',
          'Tadaroo: reklam yok. Android sürümünde ölçüm ve internet izni de yok. iPhone sürümünde hareketi algılayan Google MediaPipe kitaplığı, Google’a kullanım ve performans ölçümü gönderebilir; kamera görüntüsü gönderilmez. Kamera yalnız oyun sırasında hareketleri algılamak için kullanılır; görüntü telefonda işlenir, kaydedilmez ve hiçbir yere gönderilmez. Oyun ayarları yalnız telefonda durur. İsteğe bağlı Tadaroo Family aboneliği Android’de Google Play, iPhone’da App Store üzerinden satılır.',
          'Son Dolmuş: reklam yok. 0.15 sürümünden itibaren GameAnalytics ölçümü var (rastgele kimlik, oynanan geceler, seferin sonucu, modifiye ekranı ve jeton alımı, oturum süresi, kare hızı, hatalar, oyun ve işletim sistemi sürümü); oyunun Ayarlar bölümünden kapatılır. Android’deki Sohbet sürer modunda oyun, yazdığın Twitch kanalının herkese açık sohbetine bağlanır; mesajlar kaydedilmez. Oyun kaydı telefonda durur; jeton paketleri ve Karakış Hattı Android’de Google Play, iPhone’da App Store üzerinden satılır.',
          'Böcük Roll: yalnız oyuncu isteyince açılan ödüllü reklamlar; bu reklamlar çocuklara yönelik olarak işaretlenir, kişiselleştirilmez ve reklam kimliği kullanılmaz. GameAnalytics ölçümü var. Çevrim içi oyunda takma adın, kıyafetin ve hamlelerin odadaki diğer oyunculara iletilir; sunucu bunları saklamaz, sohbet yok.',
          'YKS Konu Takip Çizelgesi ve KPSS & AGS Takip Çizelgesi: Google AdMob reklamları, GameAnalytics ölçümü (rastgele kimlik, cihaz ve Android sürümü, ekran ve kullanım olayları, uygulama hataları). Çalışma kayıtların telefonda durur; günlük hatırlatmalar telefonda kurulur. Yedekler yalnız senin paylaştığın dosyalardır.',
          'Yol Durumu: reklam ve ölçüm yok. Telefon arabanın ses sistemine bağlanınca konumu bir kez okur ve telefonda karşılaştırır. Rota sorgusu için başlangıç ve varış noktaları, ara duraklar ve adres aramaları sunucumuz üzerinden Google Haritalar hizmetlerine iletilir; sunucumuz bunları saklamaz. Kayıtlı yerler, yolculuklar ve ses sisteminin Bluetooth adı telefonda kalır.',
          'Nöbetçi Eczane: reklam ve ölçüm yok. İzin verirsen konumun yalnız uygulama açıkken okunur ve bizim sunucumuza gönderilmez. Araçla uzaklığı bulmak için Android’de FOSSGIS derneğinin yol servisine (routing.openstreetmap.de), iPhone’da Apple Haritalar’a gönderilir; Hakkında ekranından kapatılır. Harita Android’de OpenFreeMap’ten, iPhone’da Apple Haritalar’dan, eczane listesi pofitostudio.com’dan iner. Seçtiğin yerler telefonda kalır.',
        ],
      },
      {
        heading: 'Reklam ve izin',
        body: [
          'Reklam gösteren uygulamalarımız Google AdMob kullanır. Avrupa Ekonomik Alanı, Birleşik Krallık ve ABD’nin bazı eyaletlerinde uygulama ilk açılışta Google’ın izin formunu gösterir; kişiselleştirilmiş reklamı kabul etmek zorunda değilsin. Reklam içeriği uygulamaya göre yaş sınırıyla kısıtlanır.',
          'AdMob’un hangi verileri işlediğini Google’ın kendi politikasında okuyabilirsin. Reklam kimliğini telefonunun Ayarlar > Google > Reklamlar bölümünden sıfırlayabilir ya da silebilirsin.',
        ],
      },
      {
        heading: 'Hizmet aldığımız şirketler',
        list: [
          'Google (AdMob reklamları, Google Play satın almaları, Google Haritalar hizmetleri, Google Fonts, Google Analytics)',
          'GameAnalytics (anonim kullanım ölçümü)',
          'Cloudflare (Böcük Roll çevrim içi oyun sunucusu, Yol Durumu sunucusu, uygulamaların gizlilik sayfaları)',
        ],
        links: [
          {label: 'Google gizlilik politikası', href: 'https://policies.google.com/privacy'},
          {label: 'GameAnalytics gizlilik politikası', href: 'https://gameanalytics.com/privacy'},
        ],
      },
      {
        heading: 'Çocuklar',
        body: [
          'Pofito: Okul Öncesi İngilizce çocuklar için yapıldı: reklam ve ölçüm içermez, çocuktan kişisel bilgi istemez, satın alma ebeveyn kapısının arkasındadır. Tadaroo aileler ve küçük çocuklar için, yanında bir yetişkinle oynansın diye yapıldı; kimseden kişisel bilgi toplamaz. Diğer uygulamalarımız 13 yaşından küçükler için tasarlanmadı.',
        ],
      },
      {
        heading: 'Hakların',
        body: [
          '6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve bulunduğun yere göre GDPR kapsamında verilerine erişmeyi, düzeltilmesini ya da silinmesini isteyebilirsin. Hesap tutmadığımız için çoğu veri zaten yalnız telefonunda; uygulamayı kaldırmak onu siler. Ölçüm ya da reklam verileriyle ilgili istekler için ' + brand.email + ' adresine yaz.',
        ],
      },
      {
        heading: 'Uygulamaya özel politikalar',
        body: ['Her uygulamanın Google Play’de bağlantısı verilen ayrıntılı politikası da geçerlidir:'],
        links: [
          {label: 'Pofito: Okul Öncesi İngilizce', href: 'https://pofito.ahmetbozdoan.workers.dev/gizlilik'},
          {label: 'Böcük Roll', href: 'https://bocuk-roll-relay.ahmetbozdoan.workers.dev/gizlilik'},
          {label: 'Sumshot', href: 'https://sumshot.ahmetbozdoan.workers.dev/gizlilik'},
          {label: 'Wordfling', href: 'https://wordfling.ahmetbozdoan.workers.dev/gizlilik'},
          {label: 'TileRiff', href: 'https://pofitostudio.com/tileriff/gizlilik.html'},
          {label: 'Tally Tracks', href: 'https://pofitostudio.com/tallytracks/gizlilik.html'},
          {label: 'Son Dolmuş', href: 'https://pofitostudio.com/sondolmus/gizlilik.html'},
          {label: 'Tadaroo', href: 'https://tadaroo.ahmetbozdoan.workers.dev/privacy'},
          {label: 'YKS Konu Takip Çizelgesi', href: 'https://yks-konu-takip.ahmetbozdoan.workers.dev/gizlilik'},
          {label: 'KPSS & AGS Takip Çizelgesi', href: 'https://yks-konu-takip.ahmetbozdoan.workers.dev/kpss/gizlilik'},
          {label: 'Yol Durumu', href: 'https://yol-durumu.ahmetbozdoan.workers.dev/gizlilik'},
          {label: 'Nöbetçi Eczane', href: 'https://pofitostudio.com/nobetci-eczane/gizlilik.html'},
        ],
      },
      {
        heading: 'Değişiklikler ve iletişim',
        body: [
          'Bu politikayı değiştirirsek tarihini yukarıda güncelleriz. Sorun için: ' + brand.email,
        ],
      },
    ],
  },
];

export const infoTitle = (page: Info) => `${page.title ?? page.label} · ${brand.name}`;

/** Bileşenlerdeki küçük yazılar: menü, erişilebilirlik etiketleri, dil adları. */
export const ui = {
  homeLabel: 'ana sayfa',
  studioNav: 'Stüdyo',
  studioPages: 'Stüdyo sayfaları',
  home: 'Ana sayfa',
  updated: 'Son güncelleme',
  email: 'E-posta',
  writeEmail: 'E-posta yaz',
  mascotAlt: 'El sallayan Pofito, stüdyonun maskotu',
  play: 'oynat',
  qrAlt: (name: string) => `${name} sayfasının QR kodu`,
  langSwitch: 'Dil',
  langNames: {tr: 'Türkçe', en: 'İngilizce', de: 'Almanca', es: 'İspanyolca', fr: 'Fransızca', it: 'İtalyanca', pt: 'Portekizce', ru: 'Rusça', ja: 'Japonca', ko: 'Korece', id: 'Endonezce'} as Record<string, string>,
  languages: (codes: string[]) => (codes.length > 4 ? `${codes.length} dil (Türkçe, İngilizce, Almanca…)` : codes.map((c) => ui.langNames[c]).join(', ')),
};

/** Ana sayfanın başlığı ve paylaşım metinleri; yapısal veri ve llms.txt açıklaması. */
export const meta = {
  title: 'Pofito Studio: Çocuklar için İngilizce oyunlar ve bulmacalar',
  description: 'Pofito Studio: 3-8 yaş için reklamsız İngilizce oyunlar, Böcük Roll, Sumshot ve TileRiff bulmacaları, YKS, KPSS, Yol Durumu.',
  ogDescription: 'Küçük stüdyo, sevilen uygulamalar: Böcük Roll, Pofito İngilizce oyunları, Sumshot, Wordfling ve TileRiff bulmacaları, YKS ve KPSS takip çizelgeleri, Yol Durumu.',
  org: 'Pofito Studio, Türkiye’de Android için oyunlar ve uygulamalar geliştiren küçük bir stüdyo.',
  appList: 'Pofito Studio uygulamaları',
  platform: 'Android (Google Play)',
};

/** Bir dilin bütün sözleri. Türkçe paket buradaki değerlerdir; diğerleri src/i18n altında. */
export const tr = {audiences, apps, shelf, download, ask, next, footer, info, ui, meta};
export type Content = typeof tr;
