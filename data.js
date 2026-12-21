// Oyuncu verileri: https://prosettings.net/ (2-20 Aralık 2026 arasında güncellenen sayfalar, 21 Aralık 2026'da okundu).
// Oyuncular nişangahını haritaya göre bile değiştiriyor. Bir kaydı güncellerken "checked" tarihini de değiştir.
const VIEWMODEL = { fov: 68, x: 2.5, y: 0, z: -1.5 };
const CYAN = { r: 0, g: 229, b: 255 };
const GREEN = { r: 0, g: 255, b: 0 };
const LEGACY = [242, 195, 3];

const PLAYERS = [
    {
        id: 'zywoo', name: 'ZywOo', team: 'Vitality', role: 'AWPer', checked: '15.12.2026',
        crosshair: { height: 768, length: 2, thickness: 2, gap: 2, r: 218, g: 234, b: 123, a: 220, spread: 181, split: 2 },
        mouse: { dpi: 400, sens: 2, hz: 1000, zoom: 1 }, video: { res: '1024x768', ratio: '4:3', scaling: 'Stretched' },
        monitor: { model: 'ZOWIE XL2586X+', hz: 600, mode: 'FPS 1', blackEq: 12, colorVib: 20, dyac: 'Premium', brightness: 83, contrast: 50, sharpness: 10 }
    },
    {
        id: 'donk', name: 'donk', team: 'Spirit', role: 'Rifler', checked: '11.12.2026',
        crosshair: { height: 960, length: 2, thickness: 2, gap: 1, r: 255, g: 255, b: 0, spread: 227, dynamics: [133, 145, 12] },
        mouse: { dpi: 800, sens: 1.25, hz: 1000, zoom: 1 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' },
        monitor: { model: 'ZOWIE XL2586X+', hz: 600, mode: 'FPS 1', blackEq: 10, colorVib: 10, dyac: 'Premium', brightness: 60, contrast: 60, sharpness: 10 }
    },
    {
        id: 'ropz', name: 'ropz', team: 'Vitality', role: 'Lurker', checked: '15.12.2026',
        crosshair: { height: 1080, length: 4, thickness: 1, gap: 2, ...GREEN },
        mouse: { dpi: 400, sens: 1.77, hz: 2000, zoom: 1 }, video: { res: '1920x1080', ratio: '16:9', scaling: 'Native' },
        monitor: { model: 'ASUS ROG Swift PG259QWS Ace', hz: 720 }
    },
    {
        id: 'm0nesy', name: 'm0NESY', team: 'Falcons', role: 'AWPer', checked: '11.12.2026',
        crosshair: { height: 960, length: 2, thickness: 1, gap: 1, r: 0, g: 255, b: 255, spread: 227 },
        mouse: { dpi: 400, sens: 2.3, hz: 2000, zoom: 1 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' },
        monitor: { model: 'ASUS ROG Swift PG259QWS Ace', hz: 720 }
    },
    {
        id: 'niko', name: 'NiKo', team: 'Falcons', role: 'Rifler', checked: '16.12.2026',
        crosshair: { height: 960, length: 2, thickness: 3, gap: 2, r: 0, g: 255, b: 145, spread: 227 },
        mouse: { dpi: 800, sens: 0.8, hz: 1000, zoom: 1 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' },
        monitor: { model: 'ZOWIE XL2586X+', hz: 600, mode: 'FPS 1', blackEq: 15, colorVib: 14, dyac: 'Premium', brightness: 95, contrast: 50, sharpness: 9 }
    },
    {
        id: 's1mple', name: 's1mple', team: 'BC.Game', role: 'AWPer', checked: '20.12.2026',
        crosshair: { height: 960, length: 2, thickness: 2, gap: 1, r: 0, g: 255, b: 255, spread: 170 },
        mouse: { dpi: 400, sens: 3.09, hz: 1000, zoom: 1 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' },
        monitor: { model: 'ZOWIE XL2586X+', hz: 600, mode: 'Standard', blackEq: 15, colorVib: 15, dyac: 'Premium', brightness: 80, contrast: 60, sharpness: 5 }
    },
    {
        id: 'sh1ro', name: 'sh1ro', team: 'Spirit', role: 'AWPer', checked: '15.12.2026', viewmodel: { z: -2 },
        crosshair: { height: 864, length: 2, thickness: 2, gap: 1, ...GREEN, spread: 204, split: 2 },
        mouse: { dpi: 800, sens: 1.04, hz: 1000, zoom: 1 }, video: { res: '1152x864', ratio: '4:3', scaling: 'Stretched' },
        monitor: { model: 'ZOWIE XL2586X+', hz: 600, mode: 'FPS 1', blackEq: 10, colorVib: 15, dyac: 'Premium', brightness: 100, contrast: 55, sharpness: 9 }
    },
    {
        id: 'molodoy', name: 'molodoy', team: 'FURIA', role: 'AWPer', checked: '13.12.2026',
        crosshair: { height: 960, length: 2, thickness: 2, gap: 2, ...CYAN, spread: 227, split: 6, dynamics: LEGACY },
        mouse: { dpi: 400, sens: 1.9, hz: 1000, zoom: 1 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' }
    },
    {
        id: 'flamez', name: 'flameZ', team: 'Vitality', role: 'Rifler', checked: '15.12.2026',
        crosshair: { height: 960, style: 5, dot: true, length: 3, thickness: 1, gap: 2, ...CYAN, spread: 227, split: 6, dynamics: LEGACY },
        mouse: { dpi: 400, sens: 3, hz: 1000, zoom: 1.1 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' }
    },
    {
        id: 'kscerato', name: 'KSCERATO', team: 'FURIA', role: 'Rifler', checked: '15.12.2026',
        crosshair: { height: 960, length: 4, thickness: 1, gap: 2, r: 0, g: 255, b: 57, spread: 227 },
        mouse: { dpi: 800, sens: 1.337, hz: 4000, zoom: 1 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' }
    },
    {
        id: 'spinx', name: 'Spinx', team: 'MOUZ', role: 'Rifler', checked: '02.12.2026',
        crosshair: { height: 960, length: 2, thickness: 2, gap: 1, ...GREEN, spread: 227 },
        mouse: { dpi: 900, sens: 1.1, hz: 1000, zoom: 1 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' }
    },
    {
        id: 'frozen', name: 'frozen', team: 'FaZe', role: 'Rifler', checked: '07.12.2026',
        crosshair: { height: 960, length: 2, thickness: 2, gap: 1, ...GREEN, outline: 2, outlineAlpha: 150, spread: 227 },
        mouse: { dpi: 400, sens: 2, hz: 4000, zoom: 0.8 }, video: { res: '1280x960', ratio: '4:3', scaling: 'Stretched' }
    }
].map(p => ({ ...p, viewmodel: { ...VIEWMODEL, ...p.viewmodel } }));

if (typeof module !== 'undefined') module.exports = PLAYERS;
