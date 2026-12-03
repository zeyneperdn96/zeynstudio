/* ========================================================================
   WRAPPED.EXE — story engine + section renderers
   Content: data.js · Art: art.js · Export: export.js
   URL options:  #5            open screen 5
                 ?fmt=li|ig|story|reel|og   render at a social size
                 ?static=1      final frame, no motion (used for export)
                 ?clean=1       hide every control
                 ?autoplay=4    advance every 4 s (Reel mode)
   ======================================================================== */
(function () {
    const D = window.WRAPPED;
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const params = new URLSearchParams(location.search);
    const pad2 = n => String(n).padStart(2, '0');
    const ext = href => /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';

    /* ---------------------------------------------------------------- SOUND
       Off by default. Tiny WebAudio synth, no files. */
    const Sound = {
        on: false, ctx: null,
        init() { try { this.on = localStorage.getItem('wrapped-sound') === '1'; } catch (e) {} this.ui(); },
        toggle() { this.on = !this.on; try { localStorage.setItem('wrapped-sound', this.on ? '1' : '0'); } catch (e) {} this.ui(); if (this.on) this.play('chime'); },
        ui() { const b = $('#btn-sound'); if (!b) return; b.setAttribute('aria-pressed', this.on); $('.lbl', b).textContent = this.on ? 'Sound on' : 'Sound off'; },
        tone(f, t0, d, type = 'square', v = .05) {
            const c = this.ctx, o = c.createOscillator(), g = c.createGain();
            o.type = type; o.frequency.setValueAtTime(f, c.currentTime + t0);
            g.gain.setValueAtTime(v, c.currentTime + t0); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t0 + d);
            o.connect(g).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + d + .02);
        },
        play(name) {
            if (!this.on) return;
            try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
            const T = this.tone.bind(this);
            ({
                tick: () => T(660, 0, .05, 'square', .03),
                chime: () => [523, 659, 784, 1047].forEach((f, i) => T(f, i * .09, .35, 'triangle', .05)),
                achieve: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => T(f, i * .07, .25, 'square', .035)),
                squash: () => { T(180, 0, .08, 'sawtooth', .05); T(90, .05, .1, 'square', .04); },
                pop: () => T(880 + Math.random() * 400, 0, .06, 'triangle', .04),
                boot: () => { T(110, 0, .3, 'sawtooth', .03); [262, 330, 392].forEach((f, i) => T(f, .3 + i * .12, .3, 'triangle', .05)); },
                whoosh: () => T(220, 0, .12, 'triangle', .03)
            }[name] || (() => {}))();
        }
    };

    /* ------------------------------------------------------------ SECTIONS
       Each returns the inner HTML for its <section>. Text lives in data.js. */
    const S = {};

    S.boot = d => `
        <div class="crt-fx"></div>
        <div class="safe boot-grid">
            <div class="boot-bios" aria-hidden="true">
                ${d.bios.map((l, i) => `<p style="--i:${i}">${esc(l)}</p>`).join('')}
                <div class="pxbar" style="--n:20">${'<i></i>'.repeat(20)}</div>
                <p class="boot-cut" style="--i:${d.bios.length + 2}">DATA CUT-OFF ${esc(D.meta.cutoff)} · 2026 IS STILL RUNNING</p>
            </div>
            <div class="boot-objs" aria-hidden="true">
                ${art('obj-crt', 'o-crt float')}${art('obj-floppy', 'o-floppy float d2')}${art('obj-cd', 'o-cd spin-slow')}${art('px-hourglass', 'o-hg px')}
            </div>
            <div class="boot-head">
                <h1 class="type-px">${esc(d.headline)}<span class="caret">_</span></h1>
                <button class="boot-cta" data-go="next">${esc(d.cta)}</button>
            </div>
        </div>`;

    /* small helpers for the new screens */
    const img = (src, alt = '', cls = '', style = '') => `<img src="${esc(src)}" alt="${esc(alt)}" class="${cls}" loading="lazy" decoding="async"${style ? ` style="${style}"` : ''}>`;
    const fitStyle = o => `object-fit:${o.fit || 'cover'};object-position:${o.pos || 'center'};${o.bg ? 'background:' + o.bg : ''}`;
    const y26 = on => on ? '<span class="y26" title="Made in 2026">2026 ✓</span>' : '';
    const still = () => document.body.classList.contains('static') || document.body.classList.contains('rm');
    const vid = (src, poster, cls = '') => `<video class="${cls}" muted playsinline loop preload="none" ${poster ? `poster="${esc(poster)}"` : ''} data-vsrc="${esc(src)}" aria-label="Screen recording"></video>`;
    const playIn = (root) => $$('video[data-vsrc]', root).forEach(v => {
        if (still()) return;
        if (!v.getAttribute('src')) v.src = v.dataset.vsrc;
        v.play().catch(() => {});
    });
    const XPBAR = t => `<div class="xp-bar"><span>${esc(t)}</span><i></i><i></i><i class="x"></i></div>`;
    const ICON = {   // tiny inline glyphs for mockup pills / skills
        floppy: '<svg viewBox="0 0 16 16"><path d="M2 2h10l2 2v10H2z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 2v4h6V2M5 14v-4h6v4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
        code: '<svg viewBox="0 0 16 16"><path d="M5 4L1 8l4 4M11 4l4 4-4 4M9.5 2.5l-3 11" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
        spark: '<svg viewBox="0 0 16 16"><path d="M8 1c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
        pad: '<svg viewBox="0 0 16 16"><rect x="1" y="4" width="14" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4.5 6.5v3M3 8h3" stroke="currentColor" stroke-width="1.4"/><circle cx="11" cy="7" r=".9" fill="currentColor"/><circle cx="12.5" cy="9" r=".9" fill="currentColor"/></svg>',
        layers: '<svg viewBox="0 0 16 16"><path d="M8 2l6 3-6 3-6-3zM2 8l6 3 6-3M2 11l6 3 6-3" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
        book: '<svg viewBox="0 0 16 16"><path d="M1 3c3-1 5 0 7 1.5C10 3 12 2 15 3v10c-3-1-5 0-7 1.5C6 13 4 12 1 13z" fill="#fff" stroke="currentColor" stroke-width="1.2"/><path d="M8 4.5v10" stroke="currentColor"/><path d="M11 1v3l1-.8 1 .8V1" fill="#FF77B0"/></svg>',
        prompt: '<svg viewBox="0 0 16 16"><rect x="1" y="2" width="14" height="12" rx="1.5" fill="#2a1d5c" stroke="#C7A6FF" stroke-width="1.2"/><path d="M4 7l2 1.5L4 10M7.5 10.5H11" stroke="#fff" stroke-width="1.2" fill="none"/></svg>'
    };

    S.cover = d => `
        <div class="bgfill" style="background:radial-gradient(90% 60% at 50% 0%, #3b72ff 0%, #1455F5 45%, #0a2a9a 100%)"></div>
        <div class="halftone"></div><div class="grid-floor blue"></div>
        <div class="safe cover-grid">
            <p class="kicker type-px">${esc(d.kicker)}<span class="caret">_</span></p>
            <h1 class="cover-title logo" aria-label="${esc(d.title.join(' '))}">
                <span class="t1">${esc(d.title[0])}</span><span class="t2">${esc(d.title[1])}</span><span class="t3">${esc(d.title[2])}</span>
                ${art('st-orbit', 'logo-orbit')}${art('st-star-chrome', 'logo-star float')}${art('st-sparkle-lime', 'logo-sp twinkle')}
            </h1>
            <p class="cover-sub"><span>${esc(d.subtitle)}</span></p>
            <div class="cover-stage">
                ${art('obj-cd', 'cv-cd spin-slow')}${art('obj-crt', 'cv-crt')}${art('obj-floppy', 'cv-floppy float d2')}${art('st-star-outline', 'cv-star twinkle')}
                <div class="xpwin cv-load">${XPBAR(d.loading)}<div class="cv-bar"><span class="pxbar" style="--n:22">${'<i></i>'.repeat(22)}</span><b class="type-px">100%</b></div></div>
            </div>
            <div class="cv-windows">
                ${d.windows.map((w, i) => `<figure class="xpwin cv-win" style="--i:${i}">${XPBAR(w.file)}<span class="cv-shot">${img(w.img, w.label, '', fitStyle(w))}</span><figcaption class="type-px">${esc(w.label)}</figcaption></figure>`).join('')}
            </div>
            <button class="cv-cta type-px" data-go="next">${esc(d.cta)} <span aria-hidden="true">→</span></button>
        </div>`;

    S.level = d => `
        <div class="grid-floor"></div>
        <div class="safe level-grid">
            <div class="level-badge">${art('badge-career', 'badge-img', 'Achievement badge: Level 5')}<span class="lvl-tag type-px">LVL 5</span><span class="shine"></span></div>
            <div class="level-copy">
                <p class="type-px level-pop">${esc(d.kicker)}</p>
                <h2 class="level-title">${d.title.map(t => `<span>${esc(t)}</span>`).join('')}</h2>
                <p class="level-line">${esc(d.line)}</p>
                <ol class="xp-track">
                    ${d.xp.map((x, i) => `<li style="--i:${i}"><b>${esc(x.year)}</b><span class="seg"></span><em>${esc(x.text)}</em></li>`).join('')}
                </ol>
            </div>
        </div>`;

    S.hall = d => {
        const card = (p, cls = '') => {
            const inner = `<span class="frame"><img src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy" decoding="async" style="${fitStyle(p)}"></span>
                <span class="plaque"><b>${esc(p.title)}</b><small>${esc(p.kind)}</small>${y26(p.y2026)}</span>`;
            return p.link ? `<a class="exhibit ${cls}" href="${esc(p.link)}"${ext(p.link)}>${inner}</a>` : `<div class="exhibit ${cls}">${inner}</div>`;
        };
        return `
        <div class="wall"></div><div class="spot s1"></div><div class="spot s2"></div>
        <div class="safe hall-grid">
            <header class="hall-head"><h2>${esc(d.title)}</h2>${art('px-star', 'px hall-star')}</header>
            <span class="tape lime hall-tape">${esc(d.tape)}</span>
            <section class="hall-feat">${card(d.featured, 'big laurel')}</section>
            <section class="hall-sel"><span class="tape lav">${esc(d.selectedLabel)}</span><div class="sel-grid">${d.projects.map(p => card(p)).join('')}</div></section>
        </div>`;
    };

    S.games = d => `
        <div class="arcade-bg"></div><div class="crt-fx soft"></div>
        <div class="safe games-grid">
            <header class="games-head"><p class="type-px">${esc(d.kicker)}</p><h2 class="type-px">${esc(d.title)}</h2></header>
            <div class="console">
                <div class="tv"><div class="tv-screen">
                    <video class="tv-video" muted playsinline loop preload="none" aria-label="Gameplay recording"></video>
                    <img class="tv-still" alt="" decoding="async">
                    <span class="tv-noise"></span><span class="tv-osd type-px">PLAY ▶</span><span class="tv-rec type-px">● REC · real gameplay</span>
                </div></div>
                <div class="game-info" aria-live="polite"></div>
            </div>
            <div class="carts" role="listbox" aria-label="Games">
                ${d.carts.map((c, i) => `<button class="cart c-${c.color}" role="option" data-cart="${i}" style="--i:${i}" aria-selected="${!i}"><span class="cart-top"></span><span class="cart-label"><b>${esc(c.title)}</b><small>${esc(c.genre)}</small></span>${c.y2026 ? '<span class="cart-y">26</span>' : ''}</button>`).join('')}
            </div>
        </div>`;

    S.character = d => `
        <div class="lab-bg"></div>
        <div class="safe char-grid">
            <header class="char-head"><p class="type-px">${esc(d.title)}</p><h2>${esc(d.name)}</h2><small class="type-px">${esc(d.role)}</small></header>
            <figure class="char-hero turn" data-drag data-dir="${esc(d.turntable.dir)}" data-n="${d.turntable.frames}">
                <img class="turn-img" src="${esc(d.turntable.dir)}00.webp" alt="${esc(d.name)}, 3D model turntable" draggable="false">
                <figcaption class="turn-hint type-px">⟲ ${esc(d.turntable.hint)}</figcaption>
            </figure>
            <ol class="pipeline">
                ${d.steps.map((s, i) => `<li class="step" style="--i:${i}">
                    <span class="step-n type-px">${esc(s.n)}</span>
                    <div class="step-media ${s.flip ? 'flip' : ''}">${(s.flip || s.imgs).map((u, k) => img(u, s.title, k ? '' : 'on')).join('')}</div>
                    <b>${esc(s.title)}</b><span class="tools-used">${s.tools.map(t => `<i>${esc(t)}</i>`).join('')}</span></li>`).join('')}
            </ol>
            <aside class="cast">${img(d.cast.img, d.cast.title)}<p><b class="type-px">${esc(d.cast.title)}</b>${esc(d.cast.text)}</p></aside>
        </div>`;

    S.exhibit = d => `
        <div class="gallery-bg"></div>
        <div class="safe ex-grid">
            <header class="ex-head"><p class="type-px">${esc(d.kicker)}</p><h2>${esc(d.title)}</h2></header>
            <figure class="ex-stage">
                <div class="ex-main"><img class="ex-img" alt="" decoding="async"></div>
                <figcaption class="ex-card" aria-live="polite"></figcaption>
                <span class="ex-count type-px"></span>
            </figure>
            <div class="ex-rail" data-drag role="listbox" aria-label="Products">
                ${d.products.map((p, i) => `<button class="ex-thumb ${p.y2026 ? 'y' : ''}" role="option" data-p="${i}" aria-selected="${!i}" aria-label="${esc(p.name)}" style="--i:${i}">${img(p.img, '')}</button>`).join('')}
            </div>
        </div>`;

    S.tools = d => `
        <div class="bgfill" style="background:${bg('bg-purple')}"></div><div class="grid-lines light"></div>
        <div class="safe tools-grid">
            <header class="tools-head"><p class="type-px">${esc(d.kicker)}</p><h2>${esc(d.title)}</h2></header>
            <div class="boxes" role="listbox" aria-label="Software I built">
                ${d.apps.map((a, i) => `<button class="swbox c-${a.color}" role="option" data-app="${i}" aria-selected="${!i}" style="--i:${i}">
                    <span class="box-art">${img(a.img, a.name, '', fitStyle(a))}</span><span class="box-band"><b>${esc(a.name)}</b><small>${esc(a.kind)}</small></span>${a.video ? '<span class="box-play">▶</span>' : ''}${a.y2026 ? '<span class="cart-y">26</span>' : ''}</button>`).join('')}
            </div>
            <div class="xpwin props" aria-live="polite"></div>
        </div>`;

    S.inventory = d => `
        <div class="bgfill" style="background:${bg('bg-yellow')}"></div><div class="halftone dark"></div>
        ${art('obj-crt', 'iv-crt float')}${art('st-star-blue', 'iv-star twinkle')}${art('st-sparkle', 'iv-sp twinkle d2')}
        <div class="safe inv2-grid">
            <header class="inv2-head">
                <p class="stamp type-px">${esc(d.kicker)}</p>
                <h2>${d.title.map(t => `<span>${esc(t)}</span>`).join('')}${art('st-orbit', 'iv-orbit')}${art('st-burst', 'iv-burst')}</h2>
                <span class="file-chip type-px"><i></i><b>FINAL_V2.FIG</b></span>
                <p class="inv2-sub">${esc(d.sub)}</p>
            </header>
            <div class="inv2-win">
                <div class="inv2-bar"><span class="type-px">${esc(d.window)}</span><i></i><i></i><i class="x">✕</i></div>
                <div class="tiles" role="listbox" aria-label="Skills">
                    ${d.items.map((it, i) => `<button class="tile" role="option" data-item="${i}" style="--i:${i}" aria-selected="${!i}">${it.icon ? img(it.icon, '') : `<span class="tglyph">${ICON[it.glyph]}</span>`}<span class="tname type-px">${esc(it.name)}</span></button>`).join('')}
                </div>
                <div class="notes"><p class="notes-h type-px">NOTES.LOG</p><ul class="notes-list"></ul></div>
            </div>
            <p class="inv2-cap">${esc(d.caption)}</p>
        </div>`;

    S.personality = d => `
        <div class="holo"></div><div class="grid-lines light"></div><div class="corner c1"></div><div class="corner c2"></div>
        ${art('obj-cd', 'p-cd spin')}${art('obj-crt', 'p-crt float')}${art('st-star-chrome', 'p-star float d2')}${art('st-sparkle', 'p-sp1 twinkle')}${art('st-star-blue', 'p-sp2 twinkle d2')}${art('st-burst', 'p-burst spin-slow')}
        <div class="p-badge">${art('badge-futurist', 'badge-img', 'Nostalgic Futurist badge')}<span class="p-ribbon type-px">${esc(d.stamp)}</span></div>
        <div class="safe pers-grid">
            <p class="stamp type-px">${esc(d.stamp)}</p>
            <p class="p-kick type-px">${esc(d.kicker)}</p>
            <h2 class="p-title" aria-label="${esc(d.title.join(' '))}">
                <span class="p1">${esc(d.title[0])}</span><span class="p2" data-text="${esc(d.title[1])}">${esc(d.title[1])}</span><span class="p3">${esc(d.title[2])}</span>${art('st-orbit', 'p-orbit')}
            </h2>
            <p class="p-line">${d.line.map(l => `<span>${esc(l)}</span>`).join('')}</p>
            <ul class="p-traits">${d.traits.map((t, i) => `<li class="t-${t.c}" style="--i:${i}"><span class="ti">${ICON[t.i]}</span>${esc(t.t)}</li>`).join('')}</ul>
            <button class="p-share no-export" data-share>⇩ Save as card</button>
        </div>`;

    S.universe = d => `
        <div class="space"></div>
        <div class="wall-wrap" aria-hidden="true"><div class="wall">
            ${d.wall.map((col, c) => `<div class="wcol ${c % 2 ? 'down' : 'up'}" style="--c:${c}">${[...col, ...col].map(u => img(u, '')).join('')}</div>`).join('')}
        </div></div>
        <div class="vignette"></div>
        <div class="safe uni-grid">
            <div class="uni-copy">
                <p class="type-px uni-kick">ZEYN WRAPPED \u201926 · Creative Universe</p>
                <h2>${d.title.map(t => `<span>${esc(t)}</span>`).join('')}</h2>
                <p class="uni-line">${esc(d.line)}</p>
                <p class="uni-sign type-px">${esc(d.sign)}</p>
            </div>
            <figure class="xpwin uni-card"><div class="xp-bar"><span>${esc(d.portrait.file)}</span><i></i><i></i><i class="x"></i></div><img src="${esc(d.portrait.img)}" alt="Zeynep Erden, ${esc(d.portrait.label)}"><figcaption class="type-px">${esc(d.portrait.label)}</figcaption></figure>
        </div>`;

    S.next = d => {
        const L = D.links;
        const btn = (href, label, cls = '') => href ? `<a class="xp-btn ${cls}" href="${esc(href)}"${ext(href)}>${label}</a>` : '';
        return `
        <div class="bgfill" style="background:radial-gradient(90% 60% at 50% 0%, #3b72ff 0%, #1455F5 45%, #0a2a9a 100%)"></div><div class="halftone"></div>
        ${art('st-star-chrome', 'n-star float')}${art('st-star-outline', 'n-star2 twinkle')}${art('st-sparkle', 'n-sp twinkle d2')}
        <div class="safe next-grid">
            <h1 class="logo mini" aria-label="ZEYN WRAPPED ’26"><span class="t1">ZEYN</span><span class="t2">WRAPPED</span><span class="t3">’26</span>${art('st-orbit', 'logo-orbit')}${art('st-star-chrome', 'logo-star')}</h1>
            <div class="xpwin setup">
                ${XPBAR(d.file)}
                <div class="setup-banner"><span class="type-px">2027</span>${art('obj-floppy', 'setup-disk')}</div>
                <div class="setup-main">
                    <h2>${esc(d.title)}</h2>
                    <div class="install"><div class="ibar"><i style="width:${d.pct}%"></i></div><span class="ipct type-px">${d.pct}%</span></div>
                    <ul class="checks">${d.checks.map((c, i) => `<li style="--i:${i}"><span class="cb"></span>${esc(c)}</li>`).join('')}</ul>
                    <p class="open">${esc(d.open)}</p>
                    <div class="setup-btns">${btn(L.linkedin, 'LinkedIn', 'primary')}${btn(L.cv, 'CV')}${btn(L.portfolio, 'Portfolio')}${btn(L.email ? 'mailto:' + L.email : L.contact, 'Contact')}</div>
                </div>
                <div class="setup-foot no-export"><button class="xp-btn" data-replay>↺ Replay</button><button class="xp-btn" data-go="prev">‹ Back</button></div>
            </div>
            <p class="thanks type-px"><span>${esc(d.thanks[0])}</span><b>${esc(d.thanks[1])} ✦</b></p>
            <p class="next-sign"><b>${esc(d.sign[0])}</b><span>${esc(d.sign[1])}</span></p>
        </div>`;
    };

    S.genres = d => `
        <div class="safe genres-wrap">
            <header class="genres-head"><h2 class="type-px">${esc(d.title)}</h2><p>${esc(d.note)}</p></header>
            <div class="genre-rows">
                ${d.list.map((g, i) => {
                    const word = `<span class="gw">${esc(g.name)}</span><span class="gsep">✦</span>`;
                    return `<div class="genre g${i} c-${g.color}" style="--i:${i}">
                        <div class="track ${i % 2 ? 'rev' : ''}"><div class="run">${word.repeat(4)}</div><div class="run" aria-hidden="true">${word.repeat(4)}</div></div>
                        <span class="gtag">${esc(g.tag)}</span></div>`;
                }).join('')}
            </div>
        </div>`;

    S.cinema = d => `
        <div class="shop-bg"></div>
        <div class="now-showing" aria-hidden="true"><img class="ns-a" alt=""><img class="ns-b" alt=""></div>
        <div class="vhs-noise"></div>
        <div class="safe shop-grid">
            <header class="shop-sign">
                <h2 class="neon" data-text="${esc(d.store)}">${esc(d.store)}</h2>
                ${art('st-star-chrome', 'neon-star spin-slow')}
                <p class="shop-sub"><span class="type-px">${esc(d.title)}</span><span class="rewind">${esc(d.slogan)}</span></p>
            </header>
            <div class="shelf">
                ${d.tapes.map((t, i) => `
                <button class="tape-box c-${t.color} ${t.film ? '' : 'on-order'}" style="--i:${i}" data-tape="${i}" ${t.film ? '' : 'aria-disabled="true"'}
                        aria-label="${esc(t.title + (t.episode ? ', ' + t.episode : '') + (t.film ? ', play film' : ', on order'))}">
                    <span class="spine"><b>${esc(t.shelf)}</b><i>VHS</i></span>
                    <span class="cover">
                        ${t.poster ? `<img src="${esc(t.poster)}" alt="" loading="lazy" decoding="async"${t.pos ? ` style="object-position:${esc(t.pos)}"` : ''}>` : `<span class="no-tape"><b>ON ORDER</b><small>${esc(t.note || '')}</small></span>`}
                        <span class="label"><b>${esc(t.title)}</b>${t.episode ? `<small>${esc(t.episode)}</small>` : (t.real ? `<small>“${esc(t.real)}”</small>` : '')}</span>
                        ${t.length ? `<span class="runtime">${esc(t.length)}</span>` : ''}
                    </span>
                </button>`).join('')}
            </div>
            <p class="badcat"><span class="sticker ns-label">NOW SHOWING</span><span class="ns-title"></span><span class="bc-note">${esc(d.badCat)}</span></p>
        </div>`;

    S.whatif = d => `
        <div class="bgfill" style="background:${bg('bg-purple')}"></div><div class="grid-lines"></div>
        ${art('st-cube', 'w-cube float')}${art('st-sparkle', 'w-sp twinkle')}
        <div class="safe whatif-grid">
            <p class="type-px w-kick">${esc(d.title)}</p>
            <h2 class="w-big"><span>${esc(d.big)}</span></h2>
            <div class="w-desk">
                ${d.windows.map((w, i) => `
                <div class="xpwin w-win" style="--i:${i}" data-drag>
                    <div class="xp-bar"><span>thought_0${i + 1}.txt</span><i></i><i></i><button class="x" data-close aria-label="Close window">✕</button></div>
                    <div class="w-body">${art('px-cursor', 'px w-ico')}<p class="w-q">${esc(w.q)}</p><p class="w-a type-px">${esc(w.a)}</p>
                        <div class="w-btns">${w.link ? `<a href="${esc(w.link)}"${ext(w.link)}>Open</a>` : ''}<button data-close>OK</button></div></div>
                </div>`).join('')}
            </div>
            <div class="w-taskbar" aria-label="Closed thoughts"></div>
        </div>`;

    S.bughunter = d => `
        <div class="phosphor"></div><div class="crt-fx soft"></div>
        <div class="safe bug-grid">
            <div class="bug-hud type-px"><span>SIDE QUEST</span><span>${esc(d.since)}</span><span>CAUGHT <b class="bug-count">0</b></span></div>
            <h2 class="bug-title type-px"><span>${esc(d.mode)}</span></h2>
            <div class="bug-arena" aria-label="Mini game: click the bugs crawling over the wireframe">
                <div class="wire"><i class="w-nav"></i><i class="w-hero"></i><i class="w-row"></i><i class="w-row s"></i><i class="w-cta"></i><i class="w-tabs"></i></div>
                ${[0, 1, 2, 3, 4].map(i => `<button class="bug b${i}" aria-label="Catch bug">${art('px-bug', 'px')}</button>`).join('')}
            </div>
            <div class="quest-log">
                <p class="type-px ql-h">QUEST LOG</p>
                <ul>${d.log.map((l, i) => `<li style="--i:${i}"><span class="box">✓</span>${esc(l)}</li>`).join('')}</ul>
                <p class="ql-lesson">${esc(d.lesson)}</p>
            </div>
            <div class="bug-badge">${art('badge-bug', 'badge-img', 'Bug Hunter badge')}</div>
        </div>`;

    S.versions = d => `
        <div class="bgfill" style="background:${bg('bg-yellow')}"></div><div class="halftone dark"></div>
        <div class="file-field" aria-hidden="true"></div>
        <div class="safe ver-grid">
            <p class="ver-q type-px">${esc(d.question)}</p>
            <h2 class="ver-word"><span>${esc(d.word)}</span></h2>
            <p class="ver-tr">${esc(d.translate)}</p>
            <div class="ver-ctl"><button class="ver-more">${esc(d.word)} <small>+1 version</small></button><span class="ver-count type-px">0 files open</span></div>
            <p class="ver-title type-px">${esc(d.title)}</p>
        </div>`;

    S.os = d => `
        <div class="bgfill" style="background:${bg('bg-landscape')}"></div>
        <div class="safe os-grid">
            <h2 class="os-title"><span>${esc(d.title)}</span></h2>
            <p class="os-line">${esc(d.line)}</p>
            <div class="os-icons">
                ${d.apps.map((a, i) => `<a class="os-app" style="--i:${i}" href="${esc(a.href)}" target="_blank" rel="noopener"><img src="${esc(a.icon)}" alt="" loading="lazy"><span>${esc(a.name)}</span></a>`).join('')}
            </div>
            <div class="xpwin os-win">
                <div class="xp-bar"><span>Zeyn XP Tour</span><i></i><i></i><i class="x"></i></div>
                <div class="os-view">${d.shots.map((s, i) => `<img src="${esc(s.src)}" alt="${esc(s.label)}" class="${i ? '' : 'on'}" loading="lazy" decoding="async">`).join('')}</div>
                <div class="os-tabs">${d.shots.map((s, i) => `<button class="${i ? '' : 'on'}" data-shot="${i}">${esc(s.label)}</button>`).join('')}</div>
            </div>
            <div class="os-taskbar"><span class="os-start">start</span><span class="os-task">Wrapped.exe</span><span class="os-clock">${esc(D.meta.cutoff)}</span></div>
        </div>`;

    /* Per-screen transitions + accent colour for the HUD */
    const LOOK = {
        boot: ['crt', 'dark'], cover: ['pixel', 'dark'], level: ['crt', 'dark'], genres: ['wipe', 'light'],
        hall: ['slide', 'light'], games: ['crt', 'dark'], character: ['slide', 'dark'], exhibit: ['wipe', 'light'],
        cinema: ['vhs', 'dark'], tools: ['pixel', 'light'], whatif: ['pixel', 'light'], bughunter: ['crt', 'dark'],
        inventory: ['slide', 'light'], versions: ['wipe', 'light'], personality: ['holo', 'light'], os: ['pixel', 'light'],
        universe: ['holo', 'dark'], next: ['crt', 'dark']
    };

    /* ---------------------------------------------------------- INTERACTIONS
       enter(el) runs when a screen becomes active; returns a cleanup. */
    const ENTER = {
        boot(el) { Sound.play('boot'); return null; },
        level(el) { const t = setTimeout(() => Sound.play('achieve'), 700); return () => clearTimeout(t); },

        cinema(el) {
            const A = $('.ns-a', el), B = $('.ns-b', el), title = $('.ns-title', el), tapes = $$('.tape-box', el);
            let slug = null, k = 0, flip = false, iv;
            const frame = n => `../assets/cinema/frames/${slug}-0${n}.jpg`;
            const showFrame = () => { const nxt = flip ? A : B, cur = flip ? B : A; nxt.src = frame(k % 6 + 1); nxt.onload = () => { nxt.classList.add('on'); cur.classList.remove('on'); }; flip = !flip; k++; };
            const focus = i => {
                const t = D.cinema.tapes[i]; if (!t.frames || t.frames === slug) return;
                slug = t.frames; k = 0; title.textContent = t.title + (t.episode ? ' · ' + t.episode : '');
                tapes.forEach((x, j) => x.classList.toggle('focus', j === i));
                showFrame(); clearInterval(iv); if (!still()) iv = setInterval(showFrame, 1400);
            };
            tapes.forEach((b, i) => {
                b.onmouseenter = b.onfocus = () => focus(i);
                b.onclick = () => { focus(i); const t = D.cinema.tapes[i]; if (t.film) VCR.open(t); };
            });
            focus(0);
            return () => clearInterval(iv);
        },

        whatif(el) {
            const bar = $('.w-taskbar', el);
            $$('.w-win', el).forEach((w, i) => {
                $$('[data-close]', w).forEach(c => c.onclick = e => {
                    e.stopPropagation(); w.classList.add('closed'); Sound.play('pop');
                    const chip = document.createElement('button');
                    chip.textContent = `thought_0${i + 1}.txt`; chip.onclick = () => { w.classList.remove('closed'); chip.remove(); Sound.play('pop'); };
                    bar.appendChild(chip);
                });
                dragify(w, $('.w-desk', el));
            });
            return () => { bar.innerHTML = ''; $$('.w-win', el).forEach(w => { w.classList.remove('closed'); w.style.translate = ''; }); };
        },

        bughunter(el) {
            let n = 0; const cnt = $('.bug-count', el);
            $$('.bug', el).forEach(b => b.onclick = () => {
                if (b.classList.contains('got')) return;
                b.classList.add('got'); cnt.textContent = ++n; Sound.play('squash');
                setTimeout(() => b.classList.remove('got'), 2600);   // bugs always come back. That's QA.
            });
            return () => { cnt.textContent = '0'; };
        },

        games(el) {
            const info = $('.game-info', el), carts = $$('.cart', el), v = $('.tv-video', el), st = $('.tv-still', el), tv = $('.tv-screen', el);
            let iv, k = 0;
            const pick = i => {
                const c = D.games.carts[i]; clearInterval(iv); k = 0;
                carts.forEach((x, j) => { x.setAttribute('aria-selected', j === i); x.classList.toggle('in', j === i); });
                tv.classList.toggle('tall', !!c.tall); $('.tv-rec', el).hidden = !c.video; st.style.objectPosition = c.pos || ''; tv.classList.remove('flash'); void tv.offsetWidth; tv.classList.add('flash');
                const pic = c.poster || c.shots[0];
                st.src = pic; v.poster = pic;
                if (c.video && !still()) { v.src = c.video; v.hidden = false; st.hidden = true; v.play().catch(() => {}); }
                else {
                    v.pause(); v.removeAttribute('src'); v.hidden = true; st.hidden = false;
                    if (!still() && c.shots.length > 1) iv = setInterval(() => { k = (k + 1) % c.shots.length; st.src = c.shots[k]; }, 2200);
                }
                info.innerHTML = `<p class="gi-status type-px">${esc(c.status)}${c.y2026 ? ' · 2026 ✓' : ''}</p><h3>${esc(c.label)}</h3><p class="gi-genre type-px">${esc(c.genre)} · ${esc(c.tech)}</p><p class="gi-text">${esc(c.text)}</p>${c.note ? `<p class="gi-note">${esc(c.note)}</p>` : ''}${c.link ? `<a class="gi-play type-px" href="${esc(c.link)}" target="_blank" rel="noopener">▶ Play it</a>` : ''}`;
            };
            carts.forEach((c, i) => c.onclick = () => { pick(i); Sound.play('chime'); });
            pick(0);
            return () => { clearInterval(iv); v.pause(); };
        },

        character(el) {
            const box = $('.turn', el), im = $('.turn-img', el), n = +box.dataset.n, dir = box.dataset.dir;
            const frames = [...Array(n)].map((_, i) => dir + String(i).padStart(2, '0') + '.webp');
            frames.forEach(u => { const x = new Image(); x.src = u; });
            let f = 0, auto = !still(), drag = null, resume;
            const show = i => { f = ((i % n) + n) % n; im.src = frames[f]; };
            const iv = setInterval(() => { if (auto) show(f + 1); }, 90);
            box.onpointerdown = e => { drag = { x: e.clientX, f }; auto = false; clearTimeout(resume); box.setPointerCapture(e.pointerId); box.classList.add('grab'); e.stopPropagation(); };
            box.onpointermove = e => { if (drag) show(drag.f - Math.round((e.clientX - drag.x) / 9)); };
            box.onpointerup = e => { drag = null; box.classList.remove('grab'); e.stopPropagation(); if (!still()) resume = setTimeout(() => { auto = true; }, 2500); };
            const flips = $$('.step-media.flip', el); let ff = 0;
            const iv2 = still() ? null : setInterval(() => { ff++; flips.forEach(m => { const ims = $$('img', m); ims.forEach((x, j) => x.classList.toggle('on', j === ff % ims.length)); }); }, 110);
            return () => { clearInterval(iv); clearInterval(iv2); clearTimeout(resume); show(0); };
        },

        exhibit(el) {
            const P = D.exhibit.products, im = $('.ex-img', el), card = $('.ex-card', el), cnt = $('.ex-count', el), main = $('.ex-main', el), thumbs = $$('.ex-thumb', el);
            let i = 0, iv;
            const pick = k => {
                i = k; const p = P[k];
                thumbs.forEach((t, j) => t.setAttribute('aria-selected', j === k));
                main.classList.remove('reveal'); void main.offsetWidth; main.classList.add('reveal');
                im.src = p.img; im.alt = p.name;
                card.innerHTML = `${p.tag ? `<span class="ex-tag type-px">${esc(p.tag)}</span>` : ''}<b>${esc(p.name)}</b><span>${esc(p.type)}</span>`;
                cnt.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(P.length).padStart(2, '0');
                const t = thumbs[k]; if (t && t.parentElement.scrollWidth > t.parentElement.clientWidth) t.parentElement.scrollTo({ left: t.offsetLeft - 40, behavior: still() ? 'auto' : 'smooth' });
            };
            thumbs.forEach((t, k) => t.onclick = () => { clearInterval(iv); pick(k); Sound.play('tick'); });
            pick(0);
            if (!still()) iv = setInterval(() => pick((i + 1) % P.length), 3200);
            return () => clearInterval(iv);
        },

        tools(el) {
            const props = $('.props', el), boxes = $$('.swbox', el);
            const pick = i => {
                const a = D.tools.apps[i];
                boxes.forEach((b, j) => b.setAttribute('aria-selected', j === i));
                $$('video', props).forEach(v => v.pause());
                props.innerHTML = `${XPBAR(a.name + '.exe')}<div class="props-body"><span class="props-shot">${a.video && !still() ? vid(a.video, a.img) : img(a.img, a.name, '', fitStyle(a))}${a.video ? '<span class="rec-tag type-px">● screen recording</span>' : ''}</span>
                    <div class="props-text"><p class="type-px">${esc(a.kind)}${a.y2026 ? ' · 2026 ✓' : ''}</p><h3>${esc(a.name)}</h3><p>${esc(a.what)}</p><p class="stack type-px">${esc(a.stack)}</p>
                    ${a.link ? `<a class="xp-btn" href="${esc(a.link)}" target="_blank" rel="noopener">Open</a>` : '<span class="private type-px">Private repo · screenshots only</span>'}</div></div>`;
                props.classList.remove('launch'); void props.offsetWidth; props.classList.add('launch');
                hydrate(props); playIn(props);
            };
            boxes.forEach((b, i) => b.onclick = () => { pick(i); Sound.play('tick'); });
            pick(0); return () => $$('video', props).forEach(v => v.pause());
        },

        universe(el) {
            if (still()) return null;
            const w = $('.wall', el);
            const mv = e => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; w.style.translate = `${(-x * 3).toFixed(2)}% ${(-y * 3).toFixed(2)}%`; };
            el.addEventListener('pointermove', mv);
            const t = setTimeout(() => Sound.play('achieve'), 500);
            return () => { el.removeEventListener('pointermove', mv); clearTimeout(t); w.style.translate = ''; };
        },

        inventory(el) {
            const list = $('.notes-list', el), tiles = $$('.tile', el), items = D.inventory.items;
            let shown = D.inventory.startNotes.map(id => items.findIndex(x => x.id === id)).filter(i => i > -1);
            const draw = (fresh) => {
                list.innerHTML = shown.map((i, k) => `<li class="${k === 0 && fresh ? 'fresh' : ''}"><span class="ntag type-px">${esc(items[i].name)}</span><span class="ntext">${esc(items[i].note)}</span></li>`).join('');
            };
            tiles.forEach((t, i) => t.onclick = () => {
                tiles.forEach((x, j) => x.setAttribute('aria-selected', j === i));
                shown = [i, ...shown.filter(x => x !== i)].slice(0, 4); draw(true); Sound.play('tick');
            });
            draw(false); return null;
        },

        versions(el) {
            const field = $('.file-field', el), cnt = $('.ver-count', el), files = D.versions.files;
            let n = 0;
            const spawn = () => {
                const f = document.createElement('div');
                const r = rand(n * 7.3 + 1);
                f.className = 'vfile'; f.style.left = (4 + r() * 86) + '%'; f.style.top = (6 + r() * 80) + '%';
                f.style.setProperty('--r', (r() * 16 - 8).toFixed(1) + 'deg');
                f.innerHTML = `<span class="doc"></span><span class="fn">${esc(files[n % files.length])}</span>`;
                field.appendChild(f); n++; cnt.textContent = n + (n === 1 ? ' file open' : ' files open');
                if (field.children.length > 60) field.firstChild.remove();
                Sound.play('pop');
            };
            const statik = document.body.classList.contains('static');
            for (let i = 0; i < (statik ? 14 : 3); i++) spawn();
            const iv = statik ? null : setInterval(() => { if (n < 26) spawn(); }, 650);
            $('.ver-more', el).onclick = () => { for (let i = 0; i < 3; i++) spawn(); };
            return () => { clearInterval(iv); field.innerHTML = ''; };
        },

        personality(el) {
            const b = $('[data-share]', el);
            if (b) b.onclick = () => window.WrappedExport && window.WrappedExport.open({ fmt: 'li', scope: 'current' });
            const t = setTimeout(() => Sound.play('achieve'), 500); return () => clearTimeout(t);
        },

        os(el) {
            const imgs = $$('.os-view img', el), tabs = $$('.os-tabs button', el);
            let k = 0, iv;
            const show = i => { k = i; imgs.forEach((im, j) => im.classList.toggle('on', j === i)); tabs.forEach((t, j) => t.classList.toggle('on', j === i)); };
            tabs.forEach((t, i) => t.onclick = () => { show(i); clearInterval(iv); Sound.play('tick'); });
            if (!document.body.classList.contains('static') && !document.body.classList.contains('rm')) iv = setInterval(() => show((k + 1) % imgs.length), 2600);
            return () => clearInterval(iv);
        },

        next(el) {
            const pct = $('.ipct', el), target = D.next.pct;
            if (document.body.classList.contains('static') || document.body.classList.contains('rm')) { pct.textContent = target + '%'; return null; }
            let p = 0; const iv = setInterval(() => { p = Math.min(target, p + 1 + Math.round(Math.random() * 3)); pct.textContent = p + '%'; if (p >= target) clearInterval(iv); }, 40);
            return () => clearInterval(iv);
        }
    };

    function hydrate(root) { $$('img[data-src]', root).forEach(im => { im.src = im.dataset.src; im.removeAttribute('data-src'); }); }
    function rand(seed) { let s = Math.floor(seed * 9973) % 2147483647 || 7; return () => (s = s * 16807 % 2147483647) / 2147483647; }

    function dragify(win, bounds) {
        const bar = $('.xp-bar', win); let sx, sy, ox = 0, oy = 0, on = false;
        bar.style.touchAction = 'none';
        win.addEventListener('pointerdown', () => { win.style.zIndex = (dragify.z = (dragify.z || 10) + 1); });
        bar.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; on = true; sx = e.clientX; sy = e.clientY; const t = (win.style.translate || '0px 0px').split(' '); ox = parseFloat(t[0]) || 0; oy = parseFloat(t[1]) || 0; bar.setPointerCapture(e.pointerId); win.classList.add('dragging'); e.stopPropagation(); });
        bar.addEventListener('pointermove', e => { if (!on) return; const sc = scale(); win.style.translate = `${ox + (e.clientX - sx) / sc}px ${oy + (e.clientY - sy) / sc}px`; });
        bar.addEventListener('pointerup', e => { on = false; win.classList.remove('dragging'); e.stopPropagation(); });
    }
    const scale = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fit')) || 1;

    /* ------------------------------------------------------------------ VCR */
    const VCR = {
        open(t) {
            const v = $('#vcr-video'), box = $('#vcr');
            $('#vcr-title').textContent = t.title + (t.episode ? ': ' + t.episode : '');
            $('#vcr-note').textContent = t.note || '';
            v.poster = t.poster || ''; v.src = t.film;
            box.hidden = false; document.body.classList.add('modal');
            Sound.play('chime');
            const osd = $('#vcr-osd'); osd.classList.remove('show'); void osd.offsetWidth; osd.classList.add('show');
            v.play().catch(() => {});
            $('#vcr-close').focus();
        },
        close() {
            const v = $('#vcr-video'); v.pause(); v.removeAttribute('src'); v.load();
            $('#vcr').hidden = true; document.body.classList.remove('modal');
        }
    };

    /* --------------------------------------------------------------- ENGINE */
    const W = {
        ids: D.order.filter(id => S[id] && D[id] && !D[id].hidden),
        i: 0, cleanup: null, timer: null,
        get el() { return $$('.slide')[this.i]; },

        build() {
            const stage = $('#stage');
            stage.innerHTML = this.ids.map((id, i) => {
                const [trans, tone] = LOOK[id] || ['slide', 'light'];
                return `<section class="slide s-${id}" data-id="${id}" data-trans="${trans}" data-tone="${tone}" aria-roledescription="screen" aria-label="${i + 1} of ${this.ids.length}" aria-hidden="true">${S[id](D[id])}</section>`;
            }).join('');
            $('#bars').innerHTML = this.ids.map(() => '<span><i></i></span>').join('');
            $$('.slide').forEach((sl, i) => { if (i > 1) $$('img[src]', sl).forEach(im => { im.dataset.src = im.getAttribute('src'); im.removeAttribute('src'); }); });
        },

        go(n, opt = {}) {
            n = Math.max(0, Math.min(this.ids.length - 1, n));
            const slides = $$('.slide'), dir = n >= this.i ? 1 : -1;
            if (this.cleanup) { try { this.cleanup(); } catch (e) {} this.cleanup = null; }
            slides.forEach((s, k) => {
                s.classList.remove('is-active', 'is-leaving', 'from-left');
                s.classList.toggle('is-past', k < n);
                s.setAttribute('aria-hidden', k !== n);
                s.inert = k !== n;
            });
            if (!opt.instant && slides[this.i] && this.i !== n) slides[this.i].classList.add('is-leaving');
            const el = slides[n];
            if (dir < 0) el.classList.add('from-left');
            void el.offsetWidth;            // restart CSS animations on re-entry
            el.classList.add('is-active');
            this.i = n;
            document.documentElement.dataset.tone = el.dataset.tone;
            $$('#bars span').forEach((b, k) => { b.className = k < n ? 'done' : k === n ? 'now' : ''; });
            $('#counter').textContent = pad2(n + 1) + ' / ' + pad2(this.ids.length);
            $('#btn-prev').disabled = n === 0; $('#btn-next').disabled = n === this.ids.length - 1;
            [n - 1, n, n + 1, n + 2].forEach(k => slides[k] && hydrate(slides[k]));
            $$('video', document.getElementById('stage')).forEach(v => { if (!el.contains(v)) v.pause(); });
            const fn = ENTER[this.ids[n]]; this.cleanup = fn ? fn(el) : null;
            if (!opt.silent) Sound.play('whoosh');
            if (!opt.keepHash && !params.has('fmt')) history.replaceState(null, '', '#' + (n + 1));
            setTimeout(() => slides.forEach(s => s.classList.remove('is-leaving')), 700);
        },
        next() { if (this.i < this.ids.length - 1) this.go(this.i + 1); },
        prev() { if (this.i > 0) this.go(this.i - 1); },
        replay() { this.go(0); },

        autoplay(sec) {
            clearInterval(this.timer);
            if (!sec) return;
            this.timer = setInterval(() => { if (this.i >= this.ids.length - 1) clearInterval(this.timer); else this.next(); }, sec * 1000);
        }
    };

    /* ---------------------------------------------------------- INPUT */
    function bindInput() {
        document.addEventListener('keydown', e => {
            if (!$('#vcr').hidden) { if (e.key === 'Escape') VCR.close(); return; }
            if (!$('#studio').hidden) { if (e.key === 'Escape') { window.WrappedExport.close(); return; } if (!/^Arrow(Left|Right)$/.test(e.key)) return; }
            if (e.target.closest('input, textarea, select')) return;
            const k = e.key;
            if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.target.closest('button, a'))) { e.preventDefault(); W.next(); }
            else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); W.prev(); }
            else if (k === 'Enter' && W.i === 0 && !e.target.closest('button, a')) W.next();
            else if (k === 'Home') W.go(0); else if (k === 'End') W.go(W.ids.length - 1);
            else if (k === 'm' || k === 'M') Sound.toggle();
            else if (k === 'r' || k === 'R') W.replay();
            else if (k === 'e' || k === 'E') window.WrappedExport && window.WrappedExport.open();
        });

        // swipe + story-style tap zones (taps on links/buttons/windows are left alone)
        const st = $('#stage'); let x0 = null, y0 = 0, t0 = 0, interactive = false;
        st.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); interactive = !!e.target.closest('a, button, [data-drag], video, .slots, input'); if (e.target.closest('[data-drag]')) x0 = null; });
        st.addEventListener('pointerup', e => {
            if (x0 === null) return;
            const dx = e.clientX - x0, dy = e.clientY - y0, dt = Date.now() - t0; x0 = null;
            if (e.pointerType !== 'mouse' && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { dx < 0 ? W.next() : W.prev(); return; }
            if (interactive || Math.abs(dx) > 10 || Math.abs(dy) > 10 || dt > 500) return;
            const r = st.getBoundingClientRect();
            if (e.pointerType !== 'mouse') ((e.clientX - r.left) < r.width * .3 ? W.prev() : W.next());
        });

        document.addEventListener('click', e => {
            const g = e.target.closest('[data-go]'); if (g) { g.dataset.go === 'next' ? W.next() : W.prev(); }
            if (e.target.closest('[data-replay]')) W.replay();
        });
        $('#btn-next').onclick = () => W.next(); $('#btn-prev').onclick = () => W.prev();
        $('#btn-sound').onclick = () => Sound.toggle();
        $('#btn-motion').onclick = () => Motion.toggle();
        $('#btn-export').onclick = () => window.WrappedExport && window.WrappedExport.open();
        $('#vcr-close').onclick = () => VCR.close();
        $('#vcr').addEventListener('click', e => { if (e.target.id === 'vcr') VCR.close(); });
    }

    /* Reduced motion: follows the OS setting; the button overrides it for this visit. */
    const Motion = {
        mq: matchMedia('(prefers-reduced-motion: reduce)'), forced: null,
        apply() { const rm = this.forced ?? this.mq.matches; document.body.classList.toggle('rm', rm); const b = $('#btn-motion'); b.setAttribute('aria-pressed', rm); $('.lbl', b).textContent = rm ? 'Motion off' : 'Motion on'; },
        toggle() { this.forced = !document.body.classList.contains('rm'); this.apply(); W.go(W.i, { instant: true, silent: true }); }
    };

    /* Fit: in live mode the stage is the viewport. With ?fmt= it is a fixed
       pixel canvas scaled to fit (the export renders it at 1:1). */
    const FORMATS = {
        li: { w: 1080, h: 1350, label: 'LinkedIn carousel', safe: [90, 70, 90] },
        ig: { w: 1080, h: 1350, label: 'Instagram carousel', safe: [90, 70, 90] },
        story: { w: 1080, h: 1920, label: 'Instagram Stories', safe: [250, 80, 340] },
        reel: { w: 1080, h: 1920, label: 'Reels', safe: [250, 80, 420] },
        og: { w: 1200, h: 630, label: 'Open Graph', safe: [44, 64, 44] }
    };
    function setFormat(key) {
        const f = FORMATS[key], frame = $('#frame'), root = document.documentElement;
        if (!f) { root.removeAttribute('data-fmt'); frame.style.width = frame.style.height = ''; root.style.setProperty('--fit', 1); frame.style.transform = ''; ['--sa-t', '--sa-x', '--sa-b'].forEach(v => root.style.removeProperty(v)); return; }
        root.dataset.fmt = key;
        frame.style.width = f.w + 'px'; frame.style.height = f.h + 'px';
        root.style.setProperty('--sa-t', f.safe[0] + 'px'); root.style.setProperty('--sa-x', f.safe[1] + 'px'); root.style.setProperty('--sa-b', f.safe[2] + 'px');
        fit();
    }
    function fit() {
        const key = document.documentElement.dataset.fmt, f = FORMATS[key];
        if (!f) return;
        const pad = document.body.classList.contains('clean') ? 0 : 24;
        const sc = Math.min((innerWidth - pad * 2) / f.w, (innerHeight - pad * 2) / f.h, document.body.classList.contains('clean') ? 1 : 10);
        document.documentElement.style.setProperty('--fit', sc);
        $('#frame').style.transform = `scale(${sc})`;
    }

    /* ---------------------------------------------------------------- BOOT */
    function start() {
        W.build();
        Sound.init();
        if (params.get('static') === '1') document.body.classList.add('static');
        if (params.get('clean') === '1') document.body.classList.add('clean');
        if (params.get('embed') === '1') { document.body.classList.add('embed'); const hb = $('.hud-brand'); if (hb) { hb.target = '_top'; hb.href = '../'; } $$('#stage a[href^="../"]').forEach(x => { if (!x.target) x.target = '_top'; }); }
        Motion.mq.addEventListener?.('change', () => Motion.apply());
        Motion.apply();
        if (params.get('fmt')) setFormat(params.get('fmt'));
        addEventListener('resize', fit);
        bindInput();
        const h = parseInt(location.hash.slice(1), 10), s = parseInt(params.get('s'), 10);
        const embedStart = params.get('embed') === '1' && !s && !h ? W.ids.indexOf('cover') + 1 : 0;
        W.go((s || h || embedStart || 1) - 1, { instant: true, silent: true });
        if (params.get('autoplay')) W.autoplay(parseFloat(params.get('autoplay')) || 4);
        // hide the key hint after the first move
        setTimeout(() => $('#hint') && $('#hint').classList.add('gone'), 6000);
    }

    window.Wrapped = { W, Sound, Motion, VCR, setFormat, FORMATS, fit, go: (n, o) => W.go(n, o), get index() { return W.i; }, get count() { return W.ids.length; } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
