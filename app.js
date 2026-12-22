// Sayfa davranışı. Nişangah hesapları crosshair.js, ölçüm karşılaştırması measure.js, veriler data.js ve performance.js içinde.
(() => {
    const $ = id => document.getElementById(id);
    const icon = (name, size = 'w-4 h-4') => `<svg class="icon ${size}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
    const fmt = n => String(Math.round(n * 100) / 100);

    const TAB = 'tab-btn shrink-0 whitespace-nowrap px-4 md:px-6 py-2.5 rounded-lg font-bold text-sm uppercase tracking-wider transition-all duration-300 ';
    const TAB_ON = TAB + 'bg-orange-500 text-slate-950 shadow-lg shadow-orange-500/20';
    const TAB_OFF = TAB + 'text-slate-400 hover:text-white hover:bg-white/5';

    const COLORS = ['#00FF00', '#FF0000', '#00FFFF', '#FFFF00', '#FF00FF', '#FFFFFF', '#000000', '#FFA500'];
    const NUMBERS = ['length', 'thickness', 'gap', 'a'];

    const viewmodel = { ...PLAYERS[0].viewmodel };
    const crosshair = { ...Crosshair.DEFAULTS };
    let selected = PLAYERS.find(p => p.monitor).id;

    const viewmodelCommands = v =>
        `viewmodel_presetpos 0; viewmodel_fov ${v.fov}; viewmodel_offset_x ${v.x}; viewmodel_offset_y ${v.y}; viewmodel_offset_z ${v.z}`;
    const toHex = c => '#' + [c.r, c.g, c.b].map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase();

    // --- Sekmeler -----------------------------------------------------------------

    function showTab(name) {
        document.querySelectorAll('.tab-btn').forEach(b => {
            const on = b.dataset.tab === name;
            b.className = on ? TAB_ON : TAB_OFF;
            b.setAttribute('aria-selected', on);
            b.tabIndex = on ? 0 : -1;
            if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        });
        document.querySelectorAll('.tab-content').forEach(s => s.classList.toggle('hidden', s.id !== `tab-${name}`));
    }

    function setupTabs() {
        const buttons = [...document.querySelectorAll('.tab-btn')];
        const open = button => {
            history.replaceState(null, '', `#${button.dataset.tab}`);
            showTab(button.dataset.tab);
            window.scrollTo(0, 0);
        };
        // Adres bir sekmeyi (#pro) veya sekmenin içindeki bir bölümü (#olcum) gösterebilir.
        const openFromHash = () => {
            const name = location.hash.slice(1);
            if (buttons.some(b => b.dataset.tab === name)) return showTab(name);
            const section = name && $(name)?.closest('.tab-content') && $(name);
            if (section) {
                showTab(section.closest('.tab-content').id.slice('tab-'.length));
                section.scrollIntoView();
            } else if (!document.querySelector('.tab-btn[aria-selected=true]')) {
                showTab(buttons[0].dataset.tab);
            }
        };
        buttons.forEach((b, i) => {
            b.addEventListener('click', () => open(b));
            b.addEventListener('keydown', e => {
                const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                if (!step) return;
                const next = buttons[(i + step + buttons.length) % buttons.length];
                open(next);
                next.focus();
            });
        });
        window.addEventListener('hashchange', openFromHash);
        openFromHash();
    }

    // --- Kopyalama ----------------------------------------------------------------

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // file:// ile açılan sayfada bazı tarayıcılar yeni API'yi engelliyor.
            const area = document.createElement('textarea');
            area.value = text;
            document.body.appendChild(area);
            area.select();
            const ok = document.execCommand('copy');
            area.remove();
            return ok;
        }
    }

    async function copyCode(elementId, button, directText = null) {
        if (button.dataset.busy) return;
        const ok = await copyText(directText ?? $(elementId).textContent);
        const original = button.innerHTML;
        button.dataset.busy = '1';
        button.innerHTML = `${icon(ok ? 'check' : 'x')} <span class="btn-text">${ok ? 'Kopyalandı' : 'Kopyalanamadı'}</span>`;
        setTimeout(() => {
            button.innerHTML = original;
            delete button.dataset.busy;
        }, 2000);
    }

    // --- Viewmodel ----------------------------------------------------------------

    function updateViewmodel() {
        const v = viewmodel;
        for (const key of ['fov', 'x', 'y', 'z']) {
            $(`vm-${key}`).value = v[key];
            $(`vm-val-${key}`).textContent = v[key];
        }
        $('vm-weapon-container').style.transform =
            `translateX(${v.x * 35}px) translateY(${-v.z * 35}px) translateZ(${v.y * 30}px) scale(${v.fov / 68}) rotateY(-12deg) rotateX(5deg) rotateZ(-2deg)`;
        $('vm-code').textContent = viewmodelCommands(v);
    }

    function setupViewmodel() {
        for (const key of ['fov', 'x', 'y', 'z']) {
            $(`vm-${key}`).addEventListener('input', e => { viewmodel[key] = Number(e.target.value); updateViewmodel(); });
        }
    }

    // --- Nişangah -----------------------------------------------------------------

    // [x, y, genişlik, yükseklik] listesi, merkez 0,0.
    function crosshairShapes(c) {
        const t = Math.max(1, c.thickness);
        const near = t / 2 + c.gap;
        const shapes = [];
        if (c.length > 0) {
            shapes.push([near, -t / 2, c.length, t], [-near - c.length, -t / 2, c.length, t], [-t / 2, near, t, c.length]);
            if (!c.tStyle) shapes.push([-t / 2, -near - c.length, t, c.length]);
        }
        if (c.dot) shapes.push([-t / 2, -t / 2, t, t]);
        return shapes;
    }

    function updateCrosshair() {
        const c = crosshair;
        for (const key of NUMBERS) $(`ch-val-${key}`).textContent = c[key];
        const rects = (attributes, grow, shift) => crosshairShapes(c).map(([x, y, w, h]) =>
            `<rect x="${x - grow + shift}" y="${y - grow + shift}" width="${w + 2 * grow}" height="${h + 2 * grow}" ${attributes}/>`).join('');
        const outline = c.outline === 0 ? '' : rects('fill="#000"', c.outline === 1 ? 1 : 0.5, c.outline === 1 ? 0 : 0.5);
        $('ch-preview').innerHTML = `<g transform="scale(2)">${outline}${rects(`fill="${toHex(c)}" fill-opacity="${c.a / 255}"`, 0, 0)}</g>`;

        $('ch-code').textContent = Crosshair.commands(c);
        const code = Crosshair.shareCode(c);
        $('ch-share').textContent = code ?? 'Dış çizgi veya T stili seçiliyken kod üretilemiyor, konsol kodunu kullan.';
        $('ch-share-copy').classList.toggle('hidden', !code);
    }

    function setupCrosshair() {
        for (const key of NUMBERS) $(`ch-${key}`).addEventListener('input', e => { crosshair[key] = Number(e.target.value); updateCrosshair(); });
        for (const key of ['height', 'outline']) $(`ch-${key}`).addEventListener('change', e => { crosshair[key] = Number(e.target.value); updateCrosshair(); });
        for (const key of ['dot', 'tStyle']) $(`ch-${key}`).addEventListener('change', e => { crosshair[key] = e.target.checked; updateCrosshair(); });
        $('color-palette').innerHTML = COLORS.map(c =>
            `<button type="button" data-color="${c}" aria-label="Renk ${c}" class="color-btn" style="background-color: ${c}"></button>`).join('') +
            `<input type="color" id="ch-color" aria-label="Özel renk" class="w-10 h-10 rounded-xl bg-slate-800 border-2 border-slate-700 cursor-pointer p-1">`;
        $('color-palette').addEventListener('click', e => { if (e.target.dataset.color) setColor(e.target.dataset.color); });
        $('ch-color').addEventListener('input', e => setColor(e.target.value));
    }

    function setColor(hex) {
        [crosshair.r, crosshair.g, crosshair.b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
        const current = toHex(crosshair);
        $('ch-color').value = current.toLowerCase();
        document.querySelectorAll('.color-btn').forEach(b => {
            b.className = 'color-btn w-10 h-10 rounded-xl border-2 transition-all ' +
                (b.dataset.color === current ? 'border-orange-500 scale-110 shadow-lg shadow-orange-500/20' : 'border-white/10 hover:scale-105 hover:border-white/30');
        });
        updateCrosshair();
    }

    // --- Oyuncular ----------------------------------------------------------------

    function renderPlayers(filter = '') {
        const text = filter.trim().toLocaleLowerCase('en');
        const found = PLAYERS.filter(p => `${p.name} ${p.team}`.toLocaleLowerCase('en').includes(text));
        $('pro-cards-container').innerHTML = found.map(p => {
            const code = Crosshair.shareCode(p.crosshair);
            const button = (label, name, action) => `
                <button data-copy="${action}" data-player="${p.id}" class="w-full bg-slate-800/50 hover:bg-orange-500 border border-white/5 hover:border-orange-500 p-3 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2 text-slate-300 hover:text-white">
                    ${icon(name)} ${label}
                </button>`;
            return `
            <div class="bg-gradient-to-b from-slate-900 to-slate-950 border border-white/5 rounded-3xl p-6 hover:border-orange-500/50 transition-all shadow-xl flex flex-col gap-5">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-orange-500 border border-white/5">${icon('user', 'w-7 h-7')}</div>
                    <div>
                        <h3 class="font-black text-2xl tracking-tight text-white">${p.name}</h3>
                        <div class="flex gap-2 items-center mt-1">
                            <span class="text-orange-400 font-bold text-sm bg-orange-500/10 px-2 py-0.5 rounded">${p.team}</span>
                            <span class="text-slate-400 text-xs font-semibold uppercase" lang="en">${p.role}</span>
                        </div>
                    </div>
                </div>
                <div class="bg-slate-900/80 p-4 rounded-2xl border border-white/5">
                    <span class="text-xs uppercase font-bold text-slate-400 tracking-widest block mb-2">Nişangah kodu</span>
                    <code class="text-xs text-slate-300 font-mono break-all select-all">${code ?? 'Dış çizgi kullandığı için yalnızca konsol kodu var'}</code>
                </div>
                <div class="space-y-3 mt-auto">
                    ${code ? button('Kodu kopyala', 'copy', 'code') : ''}
                    ${button('Konsol komutlarını kopyala', 'terminal', 'commands')}
                    ${button('Viewmodel kopyala', 'eye', 'viewmodel')}
                    <p class="text-xs text-slate-400 text-center">Veri tarihi: ${p.checked}</p>
                </div>
            </div>`;
        }).join('') || '<p class="text-slate-400">Bu aramayla eşleşen oyuncu yok.</p>';
    }

    function setupPlayers() {
        $('pro-search').addEventListener('input', e => renderPlayers(e.target.value));
        $('pro-cards-container').addEventListener('click', e => {
            const button = e.target.closest('[data-copy]');
            if (!button) return;
            const p = PLAYERS.find(x => x.id === button.dataset.player);
            const text = { code: Crosshair.shareCode, commands: Crosshair.commands }[button.dataset.copy]?.(p.crosshair) ?? viewmodelCommands(p.viewmodel);
            copyCode(null, button, text);
        });
        renderPlayers();
    }

    // --- Performans ---------------------------------------------------------------

    const signed = n => {
        const text = Math.abs(n).toFixed(1).replace('.', ',');
        return Number(text.replace(',', '.')) === 0 ? '%0' : `${n < 0 ? '−' : '+'}%${text}`;
    };
    const link = (url, text) => url ? `<a href="${url}">${text}</a>` : text;

    const STATUS = { use: 'Kullan', optional: 'İsteğe bağlı', test: 'Dene ve ölç', none: 'Kazanç yok', avoid: 'Ekleme' };
    const LEANS = { on: 'Reflex açık lehine', off: 'Kapalı lehine', none: 'Belirgin fark yok' };

    function videoTable() {
        const { avg, low } = PERFORMANCE.videoBaseline;
        const cost = n => `<td${n <= -5 ? ' class="heavy"' : ''}>${n === undefined ? '–' : signed(n)}</td>`;
        return `<table>
            <caption class="sr-only">Video ayarlarının FPS'e etkisi</caption>
            <thead><tr><th scope="col">Değer</th><th scope="col">Ortalama<span>Nisan 2026</span></th><th scope="col">%1 low<span>Nisan 2026</span></th><th scope="col">Ortalama<span>Ağustos 2025</span></th></tr></thead>
            ${PERFORMANCE.video.map(s => `<tbody>
                <tr class="group-row"><th scope="rowgroup" colspan="4">${s.name} <small>${s.en}</small><b>Öneri: ${s.pick}</b></th></tr>
                ${s.levels.map(([name, a, l, other]) => `<tr><th scope="row">${name}</th>${cost(100 * (a / avg - 1))}<td>${signed(100 * (l / low - 1))}</td>${cost(other)}</tr>`).join('')}
            </tbody>`).join('')}
        </table>`;
    }

    function reflexTable() {
        return `<table class="wrap">
            <caption class="sr-only">Reflex açık ve kapalıyken yayımlanmış sonuçlar</caption>
            <thead><tr><th scope="col">Açık</th><th scope="col">Kapalı</th><th scope="col">Sonuç</th></tr></thead>
            ${PERFORMANCE.reflex.map(r => `<tbody>
                <tr class="group-row"><th scope="rowgroup" colspan="3">${link(r.url, r.who)} <small>${r.when}</small></th></tr>
                <tr><td>${r.on}</td><td>${r.off}</td><td>${LEANS[r.leans]}</td></tr>
                ${r.doubt ? `<tr class="doubt"><td colspan="3">${r.doubt}</td></tr>` : ''}
            </tbody>`).join('')}
        </table>`;
    }

    function renderPerformance() {
        $('video-table').innerHTML = videoTable();
        $('reflex-table').innerHTML = reflexTable();
        $('launch-list').innerHTML = PERFORMANCE.launch.map(o =>
            `<li><div><code>${o.option}</code><p>${o.text}</p></div><span class="badge ${o.status}">${STATUS[o.status]}</span></li>`).join('');
        $('myth-list').innerHTML = PERFORMANCE.myths.map(m =>
            `<li><div><strong>${m.name}</strong><p>${m.text}${m.url ? ` ${link(m.url, 'Kaynak')}` : ''}</p></div></li>`).join('');
        const box = $('perf-cmds-container');
        box.innerHTML = PERFORMANCE.commands.map((item, i) =>
            `<li><div><code>${item.cmd}</code><p>${item.text}</p></div><button data-index="${i}" aria-label="${item.cmd} komutunu kopyala" class="copy">${icon('copy')}</button></li>`).join('');
        box.addEventListener('click', e => {
            const button = e.target.closest('[data-index]');
            if (button) copyCode(null, button, PERFORMANCE.commands[button.dataset.index].cmd);
        });
    }

    function updateComparison() {
        const [before, after] = ['runs-before', 'runs-after'].map(id => Measure.parse($(id).value));
        const r = Measure.compare(before, after);
        const range = r.verdict === 'few' ? '' : `Fark ${signed(r.change)}, %95 aralık ${signed(r.low)} ile ${signed(r.high)}. `;
        $('compare-result').textContent = range + {
            few: `Karşılaştırmak için her tarafta en az 3 koşu gerekli (şimdi ${before.length} ve ${after.length}).`,
            higher: 'Sonraki koşular daha yüksek. Emin olmak için ayarı geri alıp bir tur daha ölç.',
            lower: 'Sonraki koşular daha düşük. Emin olmak için ayarı geri alıp bir tur daha ölç.',
            unclear: 'Fark koşuların kendi oynamasından ayırt edilemiyor.'
        }[r.verdict];
    }

    function setupComparison() {
        $('compare').addEventListener('input', updateComparison);
        $('compare').addEventListener('submit', e => e.preventDefault());
    }

    // --- Ekipman ------------------------------------------------------------------

    const cell = (label, value, extra = '') => `
        <div class="bg-slate-950/50 p-4 rounded-2xl border border-white/5 ${extra}">
            <span class="text-xs text-slate-400 uppercase font-bold tracking-widest block mb-1">${label}</span>
            <span class="text-xl font-black text-white">${value}</span>
        </div>`;
    const panel = (name, title, body, extra = '') => `
        <div class="bg-slate-900/60 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl ${extra}">
            <h3 class="text-2xl font-black mb-6 flex items-center gap-3 tracking-tight text-white">${icon(name, 'text-orange-500 w-7 h-7')} ${title}</h3>
            ${body}
        </div>`;

    function renderEquipment() {
        const p = PLAYERS.find(x => x.id === selected);
        document.querySelectorAll('#eq-sidebar [data-player]').forEach(b => {
            const on = b.dataset.player === selected;
            b.setAttribute('aria-pressed', on);
            b.className = 'text-left p-4 rounded-2xl border transition-all ' +
                (on ? 'bg-orange-500/20 border-orange-500 text-white' : 'bg-slate-900/40 border-white/5 text-slate-400 hover:bg-slate-900 hover:border-white/20');
        });

        const m = p.mouse, v = p.video, mon = p.monitor;
        const monitor = !mon ? '' : panel('sliders', `Monitör: ${mon.model}`, `
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                ${cell('Yenileme hızı', `${mon.hz} Hz`)}
                ${mon.mode ? cell('Resim modu', mon.mode) + cell('Black eQualizer', mon.blackEq) + cell('Color Vibrance', mon.colorVib) + cell('DyAc 2', mon.dyac) +
                    cell('Parlaklık', mon.brightness) + cell('Kontrast', mon.contrast) + cell('Keskinlik', mon.sharpness) : ''}
            </div>
            ${mon.mode ? '' : '<p class="text-sm text-slate-400 mt-4">Bu monitör için doğrulanmış resim ayarı bulunamadı.</p>'}`, 'md:col-span-2');
        $('eq-details').innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-6">` +
            panel('mouse', 'Fare Ayarları', `<div class="grid grid-cols-2 gap-4">
                ${cell('DPI', m.dpi)}${cell('Hassasiyet', m.sens)}${cell('eDPI', fmt(m.dpi * m.sens))}${cell('Polling Rate', `${m.hz} Hz`)}${cell('Zoom hassasiyeti', m.zoom, 'col-span-2')}</div>`) +
            panel('monitor', 'Oyun İçi Video', `<div class="grid gap-4">
                ${cell('Çözünürlük', v.res)}${cell('Görüntü oranı', v.ratio)}${cell('Ölçeklendirme', v.scaling)}</div>`) +
            monitor + `<p class="md:col-span-2 text-xs text-slate-400 text-center">Veri tarihi: ${p.checked}</p></div>`;
    }

    function setupEquipment() {
        $('eq-sidebar').innerHTML = `<h3 class="text-lg font-bold text-slate-300 uppercase tracking-widest pl-2 mb-4">Oyuncu Seç</h3>
            <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-1 gap-3">` + PLAYERS.map(x => `
            <button data-player="${x.id}">
                <span class="font-black text-lg tracking-tight block">${x.name}</span>
                <span class="text-xs font-bold uppercase tracking-wider opacity-70" lang="en">${x.team} • ${x.role}</span>
            </button>`).join('') + '</div>';
        $('eq-sidebar').addEventListener('click', e => {
            const button = e.target.closest('[data-player]');
            if (button) { selected = button.dataset.player; renderEquipment(); }
        });
        renderEquipment();
    }

    window.copyCode = copyCode;   // index.html içindeki kopyala düğmeleri kullanıyor
    setupViewmodel();
    updateViewmodel();
    setupCrosshair();
    setColor('#00FF00');
    setupPlayers();
    renderPerformance();
    setupComparison();
    setupEquipment();
    setupTabs();   // en sonda: #olcum gibi bir adrese kayarken içerik hazır olmalı
})();
