# CS2 PRO LAB

Counter-Strike 2 için tek sayfalık ayar rehberi. Kurulum yok: repoyu indir, `index.html` dosyasını tarayıcıda aç.

| Bölüm | Ne yapar |
|---|---|
| **Viewmodel** | Silah konumunu kaydırıcılarla ayarlar, konsol kodunu verir |
| **Crosshair** | Eylül 2026'da gelen piksel tabanlı sistem için konsol kodu ve paylaşım kodu üretir |
| **Pro Database** | 12 oyuncunun nişangahı ve viewmodel'i, veri tarihiyle |
| **Performans** | Ölçülmüş video ayarı maliyetleri, Reflex kanıtları, başlatma seçenekleri, Windows kontrol listesi, FACEIT gereksinimleri. Kendi ölçümlerini karşılaştıran küçük bir hesaplayıcı da var |
| **Ekipman** | Fare, video ve monitör ayarları |

Bölümlere doğrudan bağlantı verilebilir, örneğin `index.html#crosshair` veya `index.html#olcum`.

Sayfa dışarıdan hiçbir şey yüklemez: betik, stil ve ikonların hepsi bu repoda. İnternet olmadan da çalışır.

## Veriler nereden geliyor

- **Komutlar ve sınırlar:** SteamDatabase'in [CS2 dökümü](https://github.com/SteamDatabase/GameTracking-CS2), sürüm 1.42.0.2 (16 Aralık 2026).
- **Oyuncular:** [prosettings.net](https://prosettings.net/), 21 Aralık 2026'da okundu. Her kaydın kendi tarihi var.
- **Paylaşım kodu:** kod biçimi gerçek oyuncu kodlarından çözüldü. Testler, ayarlardan üretilen kodun 8 gerçek kodla birebir aynı olduğunu doğruluyor. Üretilen kodlar oyunda henüz denenmedi. Dış çizgi ve T stili için kod üretilmiyor.
- **Video ayarlarının FPS maliyeti:** iki ayrı test, ikisi de 1280x960:
  - [9Erza](https://github.com/9Erza/CS2-Optimization-Guide), 17-22 Nisan 2026, Ryzen 7 7800X3D ve RX 9070 XT, Windows 11 (26200), 3 koşu ortalaması.
  - [Thour](https://cybersport.metaratings.ru/news/thour-raskryl-vliyanie-nastroek-grafiki-na-proizvoditelnost-v-cs2-516027/), 25 Ağustos 2025, Ryzen 7 9800X3D ve RTX 5070.
- **FACEIT ve Windows bilgileri:** FACEIT destek sayfaları ve Microsoft'un sürüm listesi, 22 Aralık 2026'da okundu.

Performans sekmesinin kuralı: ölçülmemiş bir kazanç yazılmaz. Ölçüm bulunamadıysa sayfa bunu açıkça söyler.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `index.html` | Sayfanın iskeleti ve sabit metinler |
| `styles.css` | Tüm stiller. Derleme adımı yok, doğrudan düzenlenir |
| `app.js` | Sayfa davranışı |
| `crosshair.js` | Komut ve paylaşım kodu üretimi |
| `data.js` | Oyuncu verileri. Güncellerken `checked` tarihini de değiştir |
| `performance.js` | Performans sekmesinin verileri. Sayı eklerken kaynağını ve tarihini de yaz |
| `measure.js` | Önce ve sonra koşularını karşılaştıran hesap |

Testler: `node --test` (Node.js 18 veya üstü). GitHub her değişiklikte sayfayı Chrome'da masaüstü ve telefon boyutunda da açıyor (`tests/chrome.mjs`) ve ekran görüntülerini saklıyor.

Valve veya oyuncularla bağlantılı değildir.
