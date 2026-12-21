// CS2 nişangah mantığı: konsol komutları ve paylaşım kodu. Sayfadan bağımsızdır, testler doğrudan bunu çalıştırır.
// Komut adları ve sınırlar: https://github.com/SteamDatabase/GameTracking-CS2 (CS2 1.42.0.2, 16 Aralık 2026)
const Crosshair = (() => {
    const DEFAULTS = {
        height: 1080, style: 4, length: 8, thickness: 2, gap: 4, dot: false, tStyle: false, outline: 0, outlineAlpha: 255,
        r: 0, g: 255, b: 0, a: 255, spread: 255, split: 3, dynamics: [128, 145, 12]
    };

    // İç ve dış çizgi saydamlığı ile bölünme oranı kodda 3 bayta sıkıştırılıyor. Bilinen kodlardan alınan karşılıklar.
    const DYNAMICS = {
        '128,145,12': { inner: 0, outer: 1, ratio: 1 },
        '133,145,12': { inner: 0.1, outer: 1, ratio: 1 },
        '242,195,3': { inner: 1, outer: 0.45, ratio: 0.3 }
    };

    const ALPHABET = 'ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789';
    const BASE = BigInt(ALPHABET.length);

    function commands(settings) {
        const s = { ...DEFAULTS, ...settings };
        const d = DYNAMICS[s.dynamics.join()];
        return [
            ['cl_crosshair_screen_height', s.height],
            ['cl_crosshairstyle', s.style],
            ['cl_crosshair_length', s.length],
            ['cl_crosshair_thickness', s.thickness],
            ['cl_crosshair_gap', s.gap],
            ['cl_crosshairdot', s.dot ? 1 : 0],
            ['cl_crosshair_t', s.tStyle ? 1 : 0],
            ['cl_crosshair_drawoutline', s.outline],
            // Önizleme siyah çiziyor: önceki nişangahtan kalan dış çizgi rengi sonucu değiştirmesin.
            ...(s.outline ? [['cl_crosshairoutline_r', 0], ['cl_crosshairoutline_g', 0], ['cl_crosshairoutline_b', 0], ['cl_crosshairoutline_a', s.outlineAlpha]] : []),
            ['cl_crosshair_recoil', 0],
            ['cl_crosshaircolor_r', s.r],
            ['cl_crosshaircolor_g', s.g],
            ['cl_crosshaircolor_b', s.b],
            ['cl_crosshaircolor_a', s.a],
            ['cl_crosshair_dynamic_spread_limit', s.spread],
            ['cl_crosshair_dynamic_splitdist', s.split],
            ['cl_crosshair_dynamic_splitalpha_innermod', d.inner],
            ['cl_crosshair_dynamic_splitalpha_outermod', d.outer],
            ['cl_crosshair_dynamic_maxdist_splitratio', d.ratio]
        ].map(([name, value]) => `${name} ${value}`).join('; ');
    }

    // Eylül 2026 kod biçimi. Dış çizgi ve T stilinin kodda nasıl saklandığı bilinmiyor: bu ayarlarda null döner.
    function shareCode(settings) {
        const s = { ...DEFAULTS, ...settings };
        if (s.outline || s.tStyle) return null;
        const gap = s.gap & 0xffff;
        const body = [
            1, s.height & 0xff, s.height >> 8, s.style | (s.dot ? 0x40 : 0), s.r, s.g, s.b, s.a,
            0, 0, 0, 255, s.thickness, gap & 0xff, gap >> 8, s.length, s.spread, s.split,
            ...s.dynamics, 90, 0, 0, 0, 0, 0, 0, 0, 0, 0
        ];
        const checksum = body.reduce((sum, byte) => sum + byte, 0) % 256;
        let n = [checksum, ...body].reduce((acc, byte) => acc * 256n + BigInt(byte), 0n);
        let code = '';
        for (let i = 0; i < 44; i++) {
            code += ALPHABET[Number(n % BASE)];
            n /= BASE;
        }
        return `CS${code}`;
    }

    return { DEFAULTS, commands, shareCode };
})();

if (typeof module !== 'undefined') module.exports = Crosshair;
