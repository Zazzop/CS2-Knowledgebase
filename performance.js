// Performans sekmesinin verileri. Her sayının yanında kaynağı ve tarihi durur; kaynağı olmayan kazanç buraya yazılmaz.
// Komutlar: https://github.com/SteamDatabase/GameTracking-CS2 (CS2 1.42.0.2, 16 Aralık 2026). Kaynaklar 22 Aralık 2026'da okundu.
const PERFORMANCE = {
    // 9Erza: https://github.com/9Erza/CS2-Optimization-Guide
    // 17-22 Nisan 2026, Ryzen 7 7800X3D, RX 9070 XT, Windows 11 26200, 1280x960, 3 koşu ortalaması, CapFrameX.
    // Diğer her ayar en düşükteyken ölçülmüş: [ad, ortalama FPS, %1 low].
    // Thour: 25 Ağustos 2025, Ryzen 7 9800X3D, RTX 5070, Windows 11 24H2, 1280x960. Yalnızca ortalama FPS yüzdesi yayımlanmış.
    videoBaseline: { avg: 979.5, low: 284.7 },
    video: [
        { name: 'Genel gölge kalitesi', en: 'Global Shadow Quality', pick: 'Düşük veya Orta',
          levels: [['Orta', 961.3, 287.1], ['Yüksek', 932.3, 281.7], ['Çok Yüksek', 879.3, 284.3, -22.5]] },
        { name: 'Kenar yumuşatma', en: 'MSAA', pick: 'CMAA2 veya 2x',
          levels: [['CMAA2', 968.3, 288.0], ['2x', 941.0, 284.8, -10], ['4x', 924.7, 282.7, -12.2], ['8x', 865.6, 284.2, -18]] },
        { name: 'Parçacık detayı', en: 'Particle Detail', pick: 'Düşük',
          levels: [['Orta', 941.4, 288.7], ['Yüksek', 940.3, 278.2], ['Çok Yüksek', 885.8, 271.8]] },
        { name: 'Model ve doku detayı', en: 'Model / Texture Detail', pick: 'Düşük',
          levels: [['Orta', 949.8, 291.6], ['Yüksek', 926.1, 287.5, -8.6]] },
        { name: 'Gölgelendirici detayı', en: 'Shader Detail', pick: 'Düşük', levels: [['Yüksek', 964.9, 285.3]] },
        { name: 'Ortam kapatma', en: 'Ambient Occlusion', pick: 'Kapalı', levels: [['Orta', 970.6, 288.7], ['Yüksek', 971.6, 288.3]] },
        { name: 'HDR', en: 'High Dynamic Range', pick: 'Performans', levels: [['Kalite', 968.2, 288.3]] },
        { name: 'Doku filtreleme', en: 'Texture Filtering', pick: 'Bilinear veya AF 16x', levels: [['Trilinear', 953.5, 266.1], ['AF 16x', 970.7, 285.4]] },
        { name: 'Dinamik gölgeler', en: 'Dynamic Shadows', pick: 'Tümü', levels: [['Tümü (All)', 973.3, 286.3]] },
        { name: 'Oyuncu kontrastı', en: 'Boost Player Contrast', pick: 'Açık', levels: [['Açık', 978.6, 292.0]] }
    ],

    // status: use, optional, test, none, avoid
    launch: [
        { option: '+exec autoexec', status: 'use', text: 'autoexec.cfg dosyanı çalıştırır. Dosyan yoksa gerekmez.' },
        { option: '-console', status: 'optional', text: 'Oyun açılınca konsolu açar.' },
        { option: '-noreflex', status: 'test', text: 'NVIDIA Reflex\'i kapatır. Kanıtlar iki yönde de var, Reflex bölümüne bak.' },
        { option: '-vulkan', status: 'test', text: 'DirectX 11 yerine Vulkan kullanır. Windows\'ta güncel bir karşılaştırma bulamadım.' },
        { option: '-high', status: 'none', text: 'Nisan 2026 testinde fark +%0,2, yani ölçüm gürültüsü.' },
        { option: '-nojoy', status: 'none', text: 'Aynı testte −%0,4, yine gürültü. CS2 zaten oyun kolu kapalı açılıyor.' },
        { option: '-threads', status: 'none', text: 'CS2 için yayımlanmış bir ölçüm bulamadım. Motor iş parçacığı sayısını kendi ayarlıyor.' },
        { option: '-tickrate', status: 'none', text: 'CS2 sabit 64 tick ve subtick ile çalışır, bu seçenek hiçbir şey yapmaz.' },
        { option: '-novid', status: 'none', text: 'CS2\'de atlanacak giriş videosu yok.' },
        { option: '-allow_third_party_software', status: 'avoid', text: 'Başka programların oyuna karışmasına izin verir. Oyunun kendi uyarısına göre güven puanını düşürebilir.' }
    ],

    commands: [
        { cmd: 'fps_max 0', text: 'FPS sınırını kaldırır, varsayılan sınır 400. Ana menüdeyken yaz: sunucuya bağlıyken değişmez.' },
        { cmd: 'cl_hud_telemetry_frametime_show 2', text: 'FPS ve kare süresini sürekli gösterir.' },
        { cmd: 'cl_hud_telemetry_ping_show 2', text: 'Pingi sürekli gösterir.' },
        { cmd: 'cl_hud_telemetry_net_misdelivery_show 2', text: 'Ağ yüzünden kaçırılan paket oranını sürekli gösterir.' },
        { cmd: 'cl_net_buffer_ticks 0', text: 'Varsayılan değer, ek ağ tamponu yok. Paket kaybın varsa 1 dene: kaçırılan tick azalır, yaklaşık 16 ms gecikme eklenir.' }
    ],

    // Reflex açık ve kapalı sonuçlar. leans: on, off, none
    reflex: [
        { who: 'NVIDIA gecikme rehberi', url: 'https://www.nvidia.com/en-us/geforce/guides/system-latency-optimization-guide/', when: 'üretici belgesi',
          on: 'Gecikmeyi sürücüdeki Ultra Low Latency\'den daha iyi düşürür', off: 'Reflex yoksa Ultra Low Latency sıradaki seçenek', leans: 'on' },
        { who: 'FPSHUB', url: 'https://www.fpshub.com/1116029/nvidia-reflex-vs-input-lag-in-esports-benchmarking-latency-in-fortnite-and-counter-strike-2/', when: 'Ekim 2026, RTX 5090, 9800X3D, 1080p',
          on: '3,2 ms gecikme', off: '3,8 ms gecikme', leans: 'on', doubt: 'Yazıdaki anakart bu işlemciye uymuyor, CS2 ölçüm yöntemi de anlatılmamış.' },
        { who: 'GameGPU', url: 'https://en.gamegpu.com/news/zhelezo/reflex-v-cs2-vyzyvaet-padenie-proizvoditelnosti-i-nestabilnyj-fps', when: 'Haziran 2025, donanım yazılmamış',
          on: '%1 low 312-313 (Reflex açık veya oyun içi sınır)', off: '%1 low 405 (-noreflex ve sürücüden FPS sınırı)', leans: 'off', doubt: 'Kazancın ne kadarı sürücü sınırından geliyor, belli değil. Gecikme ölçülmemiş.' },
        { who: 'Steam tartışması', url: 'https://steamcommunity.com/workshop/filedetails/discussion/3240880604/4851030327581271338/?l=english', when: 'Ekim 2024, Ryzen 5 5600X, RTX 2060 Super',
          on: '464,6 ortalama, 181,1 P1', off: '462,6 ortalama, 186,2 P1', leans: 'none' },
        { who: '9Erza, AMD Anti-Lag 2', url: 'https://github.com/9Erza/CS2-Optimization-Guide', when: 'Nisan 2026, 7800X3D, RX 9070 XT',
          on: '871,9 ortalama, 282,1 %1 low', off: '906,9 ortalama, 284,0 %1 low', leans: 'off', doubt: 'Reflex değil, AMD karşılığı. Gecikme ölçülmemiş.' }
    ],

    myths: [
        { name: 'Timer araçları (0,5 ms, ISLC)', text: 'Windows 10 2004\'ten beri bir programın istediği zamanlayıcı diğer programları etkilemiyor. CS2 de kendi isteğini yapabiliyor.',
          url: 'https://learn.microsoft.com/en-us/windows/win32/api/timeapi/nf-timeapi-timebeginperiod' },
        { name: 'Nagle, TcpAckFrequency, TCPNoDelay', text: 'Bunlar TCP ayarı. CS2 maç trafiği UDP ile gidiyor.' },
        { name: 'NetworkThrottlingIndex', text: 'Sınır saniyede 10.000 paket ve yalnızca medya oynarken devrede. CS2 bunun çok altında kalıyor.',
          url: 'https://learn.microsoft.com/nl-nl/archive/blogs/markrussinovich/vista-multimedia-playback-and-network-throughput' },
        { name: 'MouseDataQueueSize', text: 'Fare olaylarının beklediği tamponun boyu, gecikme değil. Microsoft yalnızca tampon taşarsa büyütmeyi öneriyor. Küçültmek girdi kaybettirebilir.',
          url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2003/cc775532(v=ws.10)' },
        { name: 'Yüksek performans güç planı', text: 'Nisan 2026 testinde Dengeli 894,8, Yüksek performans 890,6 FPS. Masaüstünde kazanç çıkmadı.',
          url: 'https://github.com/9Erza/CS2-Optimization-Guide' },
        { name: 'bcdedit ve HPET komutları', text: 'Zorla açılan HPET bazı AMD işlemcilerde performansı düşürüyor. FACEIT bunun için ayrı bir düzeltme sayfası yayımladı.',
          url: 'https://support.faceit.com/hc/en-us/articles/14605964372124-Performance-issues-with-AMD-CPUs' },
        { name: 'Servis kapatmak', text: 'Biraz bellek boşaltır. CS2\'de FPS artırdığını gösteren bir ölçüm bulamadım.' },
        { name: 'VBS veya Bellek Bütünlüğünü kapatmak', text: 'Bir testte kapatmak ortalama FPS\'i %2,9, %1 low\'u %5,2 artırdı. Yine de kapatma: güvenliği zayıflatır ve FACEIT oynatmayabilir.',
          url: 'https://github.com/9Erza/CS2-Optimization-Guide' }
    ]
};

if (typeof module !== 'undefined') module.exports = PERFORMANCE;
