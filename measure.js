// "Önce / sonra" ölçümlerini karşılaştırır. Sayfadan bağımsızdır, testler doğrudan bunu çalıştırır.
const Measure = (() => {
    // %95 güven için iki yönlü t değerleri, serbestlik derecesi 1-18.
    const T95 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101];

    // "460,4 455.1 471" gibi yazımları okur. Virgül, ardından bir iki rakam geliyorsa ondalıktır, değilse ayırıcıdır. "P1" gibi adların içindeki rakamı saymaz.
    function parse(text) {
        return (text.match(/(?<![A-Za-z%]\d*)(?:\d+\.\d+|\d+,\d{1,2}(?!\d)|\d+)/g) ?? [])
            .map(n => Number(n.replace(',', '.')))
            .filter(n => n > 0);
    }

    // Her sayı bir koşudur. Welch aralığını logaritma üzerinde hesaplar, böylece sonuç yüzde olarak okunur.
    function compare(before, after) {
        if (before.length < 3 || after.length < 3) return { verdict: 'few' };
        const [a, b] = [before, after].map(runs => {
            const logs = runs.map(Math.log);
            const mean = logs.reduce((s, x) => s + x, 0) / logs.length;
            const variance = logs.reduce((s, x) => s + (x - mean) ** 2, 0) / (logs.length - 1);
            return { mean, v: variance / logs.length, n: logs.length };
        });
        const v = a.v + b.v;
        const df = v === 0 ? 1 : Math.floor(v * v / (a.v * a.v / (a.n - 1) + b.v * b.v / (b.n - 1)));
        const half = T95[Math.min(df, 18) - 1] * Math.sqrt(v);
        const diff = b.mean - a.mean;
        const percent = x => 100 * (Math.exp(x) - 1);
        const [low, high] = [percent(diff - half), percent(diff + half)];
        return { change: percent(diff), low, high, verdict: low > 0 ? 'higher' : high < 0 ? 'lower' : 'unclear' };
    }

    return { parse, compare };
})();

if (typeof module !== 'undefined') module.exports = Measure;
