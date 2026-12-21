// Sayfayı gerçek Chrome'da masaüstü ve telefon boyutunda açar. CI'da çalışır, yerelde playwright-core gerekir; ekran görüntüleri "screenshots" klasörüne yazılır.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const url = pathToFileURL('index.html').href;
const browser = await chromium.launch({ channel: 'chrome' });
mkdirSync('screenshots', { recursive: true });
const styled = new Set([...readFileSync('styles.css', 'utf8').matchAll(/\.((?:\\.|[\w-])+)/g)].map(m => m[1].replaceAll('\\', '')));
const hooks = new Set(['tab-btn', 'tab-content', 'btn-text', 'group', 'color-btn']);   // yalnızca betiğin kullandığı adlar

for (const [device, viewport] of Object.entries({ desktop: { width: 1366, height: 900 }, phone: { width: 390, height: 844 } })) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(`dış istek: ${r.url()}`); });
    await page.goto(url, { waitUntil: 'networkidle' });

    for (const tab of ['viewmodel', 'crosshair', 'pro', 'performance', 'equipment']) {
        await page.click(`[data-tab=${tab}]`);
        assert.ok(await page.isVisible(`#tab-${tab}`), `${device}: ${tab} açılmıyor`);
        assert.equal(await page.locator('.tab-content:visible').count(), 1);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 0, `${device}: ${tab} yana taşıyor (${overflow}px)`);
        // Betikle eklenenler dahil, sayfadaki her sınıfın bir stili olmalı.
        const used = await page.evaluate(() => [...new Set([...document.querySelectorAll('body [class]')].flatMap(e => [...e.classList]))]);
        const unstyled = used.filter(name => !styled.has(name) && !hooks.has(name));
        assert.deepEqual(unstyled, [], `${device}: stili olmayan sınıflar`);
        await page.screenshot({ path: `screenshots/${device}-${tab}.png`, fullPage: true });
    }

    await page.click('[data-tab=crosshair]');
    await page.fill('#ch-length', '12');
    assert.match(await page.textContent('#ch-code'), /cl_crosshair_length 12;/);
    assert.match(await page.textContent('#ch-share'), /^CS[A-Za-z0-9]{44}$/);
    assert.equal(await page.locator('#ch-preview rect').count(), 4);
    await page.selectOption('#ch-outline', '1');
    assert.match(await page.textContent('#ch-code'), /cl_crosshair_drawoutline 1;/);
    assert.ok(await page.isHidden('#ch-share-copy'));

    await page.click('[data-tab=pro]');
    await page.fill('#pro-search', 'vitality');
    assert.equal(await page.locator('#pro-cards-container h3').count(), 3);

    await page.click('[data-tab=equipment]');
    await page.click('#eq-sidebar [data-player=niko]');
    assert.match(await page.textContent('#eq-details'), /640/);

    await page.click('[data-tab=performance]');
    assert.match(await page.textContent('#video-table'), /Çok Yüksek−%10,2/);
    assert.ok(await page.isVisible('#reflex-table') && await page.isVisible('#launch-list .badge.use'));
    const tables = await page.evaluate(() => [...document.querySelectorAll('.table-box')].map(b => b.scrollWidth - b.clientWidth));
    assert.ok(tables.every(extra => extra <= 0), `${device}: tablo sığmıyor (${tables})`);
    await page.fill('#runs-before', '400 404 396 402 398');
    assert.match(await page.textContent('#compare-result'), /en az 3 koşu gerekli \(şimdi 5 ve 0\)/);
    await page.fill('#runs-after', '420 424 416 422 418');
    assert.match(await page.textContent('#compare-result'), /\+%5,0.*\+%3,8 ile \+%6,2.*daha yüksek/);

    await page.focus('[data-tab=performance]');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.getAttribute('[data-tab=equipment]', 'aria-selected'), 'true');
    assert.ok(await page.isVisible('#tab-equipment'));

    await page.goto(`${url}?1#olcum`);
    assert.ok(await page.isVisible('#tab-performance'), `${device}: #olcum performans sekmesini açmalı`);
    const top = await page.evaluate(() => document.getElementById('olcum').getBoundingClientRect().top);
    const nav = await page.evaluate(() => document.querySelector('nav').getBoundingClientRect().bottom);
    assert.ok(top >= nav - 1 && top < 400, `${device}: #olcum menünün altında kalıyor (${top}, menü ${nav})`);
    await page.screenshot({ path: `screenshots/${device}-olcum.png` });

    assert.deepEqual(errors, [], device);
    await context.close();
    console.log(`${device}: tamam`);
}
await browser.close();
