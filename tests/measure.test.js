const test = require('node:test');
const assert = require('node:assert/strict');
const Measure = require('../measure.js');

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} yerine ${expected} olmalı`);

// Beklenen değerler Python ile ayrıca hesaplandı.
for (const [before, after, change, low, high, verdict] of [
    [[400, 404, 396, 402, 398], [420, 424, 416, 422, 418], 5.00, 3.79, 6.22, 'higher'],
    [[420, 424, 416, 422, 418], [400, 404, 396, 402, 398], -4.76, -5.86, -3.66, 'lower'],
    [[400, 404, 396, 402, 398], [402, 406, 398, 404, 400], 0.50, -0.68, 1.69, 'unclear'],
    [[150, 165, 140], [158, 150, 171], 5.36, -13.23, 27.93, 'unclear']
]) {
    test(`${before[0]} -> ${after[0]}: ${verdict}`, () => {
        const r = Measure.compare(before, after);
        near(r.change, change);
        near(r.low, low);
        near(r.high, high);
        assert.equal(r.verdict, verdict);
    });
}

test('üçten az koşuyla karar verilmiyor, aynı koşular sıfıra bölmüyor', () => {
    assert.deepEqual(Measure.compare([400, 401], [500, 501, 502]), { verdict: 'few' });
    assert.deepEqual(Measure.compare([5, 5, 5], [5, 5, 5]), { change: 0, low: 0, high: 0, verdict: 'unclear' });
});

test('sayılar farklı yazımlarla okunuyor', () => {
    assert.deepEqual(Measure.parse('460,4 455.1\n471; 400,404 463.125 Avg=1200'), [460.4, 455.1, 471, 400, 404, 463.125, 1200]);
    assert.deepEqual(Measure.parse('Avg=460.4, P1=181.1'), [460.4, 181.1]);
    assert.deepEqual(Measure.parse('0 yok'), []);
});
