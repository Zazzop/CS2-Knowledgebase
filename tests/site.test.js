// Sayfanın dosyalarını tarayıcı açmadan denetler: performans verileri, bağlantılar, stiller.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const P = require('../performance.js');

const read = name => readFileSync(join(__dirname, '..', name), 'utf8');
const html = read('index.html'), app = read('app.js'), css = read('styles.css');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const all = [html, app, css, JSON.stringify(P)].join('\n');

test('video tablosu ölçümle uyumlu ve metindeki iddialar doğru', () => {
    const { avg, low } = P.videoBaseline;
    const levels = P.video.flatMap(s => s.levels.map(([name, a, l, other]) => ({ key: `${s.en} ${name}`, avg: 100 * (a / avg - 1), low: 100 * (l / low - 1), other })));
    for (const l of levels) {
        assert.ok(l.avg <= 0 && l.avg > -15, l.key);
        assert.ok(l.other === undefined || (l.other < 0 && l.other > -30), l.key);
    }
    const worst = levels.reduce((a, b) => b.low < a.low ? b : a);
    assert.equal(worst.key, 'Particle Detail Çok Yüksek');
    assert.equal(worst.low.toFixed(1), '-4.5');
    assert.ok(levels.filter(l => l !== worst).every(l => Math.abs(l.low) < 3), 'geri kalan %1 low farkları gürültü sınırında');
    const cost = key => levels.find(l => l.key === key).avg.toFixed(1);
    assert.equal(cost('Global Shadow Quality Çok Yüksek'), '-10.2');
    assert.equal(cost('MSAA 8x'), '-11.6');
});

test('pahalı ayarlar önerilmiyor', () => {
    const pick = en => P.video.find(s => s.en === en).pick;
    assert.ok(!/4x|8x/.test(pick('MSAA')));
    assert.ok(!/Yüksek/.test(pick('Global Shadow Quality')));
    assert.equal(pick('Dynamic Shadows'), 'Tümü');
});

test('başlatma seçenekleri, komutlar ve efsaneler tutarlı', () => {
    const statuses = new Set(['use', 'optional', 'test', 'none', 'avoid']);
    const status = Object.fromEntries(P.launch.map(o => [o.option, o.status]));
    assert.equal(P.launch.length, Object.keys(status).length);
    assert.ok(P.launch.every(o => statuses.has(o.status) && o.text));
    for (const option of ['-high', '-threads', '-tickrate', '-novid', '-nojoy']) assert.equal(status[option], 'none', option);
    assert.equal(status['-noreflex'], 'test');
    const suggested = html.match(/id="perf-launch">([^<]+)</)[1].split(/ (?=[-+])/);
    assert.ok(suggested.every(o => ['use', 'optional'].includes(status[o])), suggested.join());
    assert.ok(P.commands.every(c => /^[a-z_]+ \d+$/.test(c.cmd)));
    assert.ok(P.reflex.some(r => r.leans === 'on') && P.reflex.some(r => r.leans === 'off'), 'kanıtlar iki yönde de gösterilmeli');
    assert.ok(P.reflex.every(r => r.when && r.url));
});

test('sayfa dışarıdan betik, stil, yazı tipi veya resim yüklemiyor', () => {
    for (const m of html.matchAll(/<(?:script|link|img|iframe|source)\b[^>]*?\s(?:src|href)="([^"]+)"/g)) assert.match(m[1], /^(data:|[\w-]+\.(js|css)$)/);
    assert.ok(!/url\(\s*['"]?https?:|@import/.test(all));
});

test('bağlantılar ve kimlikler geçerli', () => {
    assert.equal(new Set(ids).size, ids.length, 'aynı kimlik iki kez kullanılmış');
    for (const m of all.matchAll(/(?:href|aria-controls|aria-labelledby|for)="(#?)([A-Za-z][\w-]*)"/g)) {
        if (m[1] || !m[0].startsWith('href')) assert.ok(ids.includes(m[2]), m[0]);
    }
    for (const m of app.matchAll(/icon\('([a-z]+)'/g)) assert.ok(ids.includes(`i-${m[1]}`), m[1]);
    for (const m of all.matchAll(/https?:[^"\s]*/g)) assert.ok(!m[0].startsWith('http://') || m[0].includes('w3.org'), m[0]);
});

test('HTML\'deki her sınıfın stili var', () => {
    const styled = new Set([...css.matchAll(/\.((?:\\.|[\w-])+)/g)].map(m => m[1].replaceAll('\\', '')));
    const hooks = new Set(['tab-btn', 'tab-content', 'btn-text', 'group', 'color-btn']);
    const used = new Set();
    for (const m of (html + app).matchAll(/class="((?:[^"$]|\$\{[^}]*\})*)"/g)) {
        for (const name of m[1].replace(/\$\{[^}]*\}/g, ' ').split(/\s+/)) if (name) used.add(name);
    }
    assert.ok(used.size > 150);
    assert.deepEqual([...used].filter(name => !styled.has(name) && !hooks.has(name)), []);
});
