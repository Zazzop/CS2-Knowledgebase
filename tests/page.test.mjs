// Sayfayı gerçek Chrome'da masaüstü ve telefon boyutunda açar. CI'da çalışır; ekran görüntüleri "screenshots" klasörüne yazılır.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const url = pathToFileURL('index.html').href;
const browser = await chromium.launch({ channel: 'chrome' });
mkdirSync('screenshots', { recursive: true });

for (const [device, viewport] of Object.entries({ desktop: { width: 1366, height: 900 }, phone: { width: 390, height: 844 } })) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url, { waitUntil: 'networkidle' });

    for (const tab of ['viewmodel', 'crosshair', 'pro', 'performance', 'equipment']) {
        await page.click(`[data-tab=${tab}]`);
        assert.ok(await page.isVisible(`#tab-${tab}`), `${device}: ${tab} açılmıyor`);
        assert.equal(await page.locator('.tab-content:visible').count(), 1);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 0, `${device}: ${tab} yana taşıyor (${overflow}px)`);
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

    assert.deepEqual(errors, [], device);
    await context.close();
    console.log(`${device}: tamam`);
}
await browser.close();
