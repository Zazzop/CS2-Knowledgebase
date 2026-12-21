// Çalıştır: node --test tests/crosshair.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const Crosshair = require('../crosshair.js');
const players = require('../data.js');

const player = id => players.find(p => p.id === id);

// Maçlardan toplanmış gerçek kodlar (tinyboost.app, 8 Aralık 2026), ayarlarla kodlayıcıyı bağımsız olarak doğrular.
const REAL_CODES = {
    ropz: 'CSUxjvBKxbaTKG5sfdufqzDvzeAiaTuveQmT6XFOvWmvAc',
    m0nesy: 'CSAEKdatyxyWi78fN5TjTKEMyJ3P59VHNqrVAW7yuKT4PF',
    sh1ro: 'CSBxKrcaLUVjhUmOKLuKNiNL9ZnKVo475iaKFOGKEDDO3Z',
    molodoy: 'CSh6cDwObZ4jahyG8EJtLvFxpLssOsqXkt4KnrpqoGCySZ',
    flamez: 'CSCTWJSVydL9ecJ292AFNuNd7tj4qfJTDzV34iQqryCjhj',
    spinx: 'CSqvLJtn4UrvzStpGJP9PjwVCYhsA44tkbwDWbeiLZKGhF'
};

for (const [id, code] of Object.entries(REAL_CODES)) {
    test(`${id}: üretilen kod gerçek kodla aynı`, () => assert.equal(Crosshair.shareCode(player(id).crosshair), code));
}

test('eski renkleriyle donk ve KSCERATO kodları da aynı çıkıyor', () => {
    assert.equal(Crosshair.shareCode({ ...player('donk').crosshair, r: 0, g: 255, b: 144 }), 'CSaTx2C7rk3mOaxNSNh9JCskMX8vAD6rEaEUnC83qusjsb');
    assert.equal(Crosshair.shareCode({ height: 960, length: 3, thickness: 3, gap: 2, r: 201, g: 255, b: 0, spread: 228 }), 'CSpKpvH5JUnPNt2xCxniRnQhkVQTGnrJSpcBbemTVzZYqk');
});

test('kodda karşılığı bilinmeyen ayarlar için kod üretilmiyor', () => {
    assert.equal(Crosshair.shareCode({ outline: 1 }), null);
    assert.equal(Crosshair.shareCode({ tStyle: true }), null);
});

test('komutlarda CS:GO döneminden kalan ad yok', () => {
    const names = Crosshair.commands({}).split('; ').map(c => c.split(' ')[0]);
    for (const old of ['cl_crosshairsize', 'cl_crosshairthickness', 'cl_crosshairgap', 'cl_crosshairalpha']) assert.ok(!names.includes(old), old);
    assert.equal(new Set(names).size, names.length);
});

test('dış çizgi açıkken rengi de yazılıyor', () => {
    assert.match(Crosshair.commands(player('frozen').crosshair), /drawoutline 2; cl_crosshairoutline_r 0; .*cl_crosshairoutline_a 150;/);
    assert.ok(!Crosshair.commands({}).includes('outline_a'));
});

test('oyuncu kayıtları eksiksiz ve CS2 sınırları içinde', () => {
    assert.equal(new Set(players.map(p => p.id)).size, players.length);
    for (const p of players) {
        const v = p.viewmodel;
        assert.ok(v.fov >= 60 && v.fov <= 68 && v.x >= -2 && v.x <= 2.5 && Math.abs(v.y) <= 2 && Math.abs(v.z) <= 2, p.id);
        assert.match(p.checked, /^\d\d\.\d\d\.\d{4}$/, p.id);
        assert.ok(p.mouse.dpi && p.mouse.sens && p.video.res, p.id);
        assert.ok(!Crosshair.commands(p.crosshair).includes('undefined'), p.id);
    }
});
