# CS2 PRO LAB

Counter-Strike 2 için tek sayfalık ayar rehberi. Kurulum yok: repoyu indir, `index.html` dosyasını tarayıcıda aç.

| Bölüm | Ne yapar |
|---|---|
| **Viewmodel** | Silah konumunu kaydırıcılarla ayarlar, konsol kodunu verir |
| **Crosshair** | Eylül 2026'da gelen piksel tabanlı sistem için konsol kodu ve paylaşım kodu üretir |
| **Pro Database** | 12 oyuncunun nişangahı ve viewmodel'i, veri tarihiyle |
| **Performans** | Gerçekten çalışan başlatma seçenekleri, konsol komutları ve video ayarları |
| **Ekipman** | Fare, video ve monitör ayarları |

Bölümlere doğrudan bağlantı verilebilir, örneğin `index.html#crosshair`.

## Veriler nereden geliyor

- **Komutlar ve sınırlar:** SteamDatabase'in [CS2 dökümü](https://github.com/SteamDatabase/GameTracking-CS2), sürüm 1.42.0.2 (16 Aralık 2026).
- **Oyuncular:** [prosettings.net](https://prosettings.net/), 21 Aralık 2026'da okundu. Her kaydın kendi tarihi var.
- **Paylaşım kodu:** kod biçimi gerçek oyuncu kodlarından çözüldü. Testler, ayarlardan üretilen kodun 8 gerçek kodla birebir aynı olduğunu doğruluyor. Üretilen kodlar oyunda henüz denenmedi. Dış çizgi ve T stili için kod üretilmiyor.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `index.html` | Sayfanın iskeleti |
| `app.js` | Sayfa davranışı |
| `crosshair.js` | Komut ve paylaşım kodu üretimi |
| `data.js` | Oyuncu verileri. Güncellerken `checked` tarihini de değiştir |

Testler: `node --test tests/crosshair.test.js` (Node.js 18 veya üstü). GitHub her değişiklikte sayfayı Chrome'da masaüstü ve telefon boyutunda da açıyor.

Valve veya oyuncularla bağlantılı değildir.
