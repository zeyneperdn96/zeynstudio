/* ========================================================================
   WRAPPED ART — asset resolver + code-drawn fallbacks
   art('obj-crt')  -> <img> from assets/kit/ if tools/slice_kit.py produced it
                      (listed in assets/kit/manifest.js), otherwise an SVG drawn here.
   bg('bg-blue')   -> CSS background value, same rule.
   Nothing here is a copy of the reference sheets; the SVGs are stand-ins so the
   page works before (or without) the sliced PNGs.
   ======================================================================== */
(function () {
    const KIT = window.WRAPPED_KIT || {};
    let uid = 0;
    const id = p => p + (++uid);

    // chrome gradient used by every "liquid metal" object
    const chromeDefs = (g) => `
      <defs>
        <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff"/><stop offset=".18" stop-color="#c9cfe0"/>
          <stop offset=".38" stop-color="#6d7391"/><stop offset=".52" stop-color="#f4f6ff"/>
          <stop offset=".66" stop-color="#C7A6FF"/><stop offset=".8" stop-color="#8a90aa"/>
          <stop offset="1" stop-color="#ffffff"/>
        </linearGradient>
        <linearGradient id="${g}h" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
      </defs>`;

    const holoDefs = (g) => `
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FF77B0"/><stop offset=".25" stop-color="#FFF16B"/>
        <stop offset=".5" stop-color="#82CE25"/><stop offset=".75" stop-color="#1455F5"/><stop offset="1" stop-color="#C7A6FF"/>
      </linearGradient></defs>`;

    const starPath = (cx, cy, R, r, n = 5) => {
        let d = '';
        for (let i = 0; i < n * 2; i++) {
            const a = Math.PI / n * i - Math.PI / 2, rr = i % 2 ? r : R;
            d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1);
        }
        return d + 'Z';
    };
    const sparklePath = (cx, cy, R) => `M${cx} ${cy - R} Q${cx + R * .12} ${cy - R * .12} ${cx + R} ${cy} Q${cx + R * .12} ${cy + R * .12} ${cx} ${cy + R} Q${cx - R * .12} ${cy + R * .12} ${cx - R} ${cy} Q${cx - R * .12} ${cy - R * .12} ${cx} ${cy - R}Z`;

    // pixel sprite from a string map
    const pix = (rows, pal, s = 1) => {
        const h = rows.length, w = rows[0].length;
        let r = '';
        rows.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[c]}"/>`; }));
        return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${r}</svg>`;
    };

    const SVG = {
        'st-star-chrome'() { const g = id('c'); return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${chromeDefs(g)}
            <path d="${starPath(100, 104, 92, 44)}" fill="url(#${g})" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
            <path d="${starPath(100, 104, 92, 44)}" fill="url(#${g}h)" opacity=".7"/></svg>`; },
        'st-star-blue'() { return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="sb" cx=".35" cy=".3"><stop offset="0" stop-color="#bcd0ff"/><stop offset=".45" stop-color="#1455F5"/><stop offset="1" stop-color="#0a2a8a"/></radialGradient></defs>
            <path d="${starPath(100, 104, 92, 44)}" fill="url(#sb)" stroke="#d8e3ff" stroke-width="3" stroke-linejoin="round"/></svg>`; },
        'st-sparkle'() { const g = id('c'); return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${chromeDefs(g)}<path d="${sparklePath(50, 50, 48)}" fill="url(#${g})" stroke="#fff" stroke-width="1.5"/></svg>`; },
        'st-sparkle-lime'() { return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="${sparklePath(50, 50, 48)}" fill="#82CE25" stroke="#e9ffb8" stroke-width="2"/></svg>`; },
        'st-heart'() { return `<svg viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="hh" cx=".35" cy=".3"><stop offset="0" stop-color="#ffe0ee"/><stop offset=".5" stop-color="#FF77B0"/><stop offset="1" stop-color="#c23a85"/></radialGradient></defs>
            <path d="M100 170 C20 110 0 70 30 35 C55 8 90 20 100 45 C110 20 145 8 170 35 C200 70 180 110 100 170Z" fill="url(#hh)" stroke="#fff" stroke-width="3"/>
            <ellipse cx="62" cy="58" rx="22" ry="12" fill="#fff" opacity=".55" transform="rotate(-30 62 58)"/></svg>`; },
        'st-orbit'() { const g = id('c'); return `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg">${chromeDefs(g)}
            <ellipse cx="150" cy="80" rx="140" ry="52" fill="none" stroke="url(#${g})" stroke-width="9" transform="rotate(-12 150 80)"/>
            <path d="${sparklePath(150, 80, 34)}" fill="url(#${g})" stroke="#fff" stroke-width="1.5"/></svg>`; },
        'st-burst'() { const g = id('h'); return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${holoDefs(g)}<path d="${starPath(100, 100, 96, 46, 10)}" fill="url(#${g})" stroke="#fff" stroke-width="3" stroke-linejoin="round" opacity=".95"/></svg>`; },
        'st-arrow'() { const g = id('c'); return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${chromeDefs(g)}
            <path d="M30 170 L130 70 L100 64 L170 30 L136 100 L130 70 Z" fill="url(#${g})" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
            <path d="M30 170 L120 80" stroke="url(#${g})" stroke-width="26" stroke-linecap="round"/></svg>`; },
        'st-flower'() { const g = id('c'); let p = ''; for (let i = 0; i < 5; i++) p += `<circle cx="${100 + Math.cos(i * 1.2566 - 1.57) * 48}" cy="${100 + Math.sin(i * 1.2566 - 1.57) * 48}" r="34" fill="url(#${g})" stroke="#fff" stroke-width="2"/>`;
            return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${chromeDefs(g)}${p}<circle cx="100" cy="100" r="30" fill="url(#${g})"/></svg>`; },
        'st-cube'() { const g = id('h'); return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${holoDefs(g)}
            <path d="M100 20 L170 58 L170 140 L100 180 L30 140 L30 58Z" fill="url(#${g})" opacity=".35" stroke="#fff" stroke-width="3"/>
            <path d="M30 58 L100 96 L170 58 M100 96 L100 180" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/></svg>`; },
        'st-flag'() { let r = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) r += `<rect x="${x * 20}" y="${y * 20 + Math.sin(x * .8) * 8}" width="20" height="20" fill="#1455F5"/>`;
            return `<svg viewBox="0 -10 160 120" xmlns="http://www.w3.org/2000/svg"><g>${r}</g></svg>`; },

        // ---------- retro 3D objects (flat-shaded stand-ins) ----------
        'obj-crt'() { return `<svg viewBox="0 0 240 230" xmlns="http://www.w3.org/2000/svg"><defs>
            <linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f3ea"/><stop offset="1" stop-color="#cfc9b8"/></linearGradient>
            <linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8cff"/><stop offset=".62" stop-color="#9fd0ff"/><stop offset=".63" stop-color="#5fbf2a"/><stop offset="1" stop-color="#2f8a12"/></linearGradient></defs>
            <rect x="60" y="186" width="120" height="16" rx="4" fill="#bdb6a3"/><rect x="40" y="198" width="160" height="22" rx="8" fill="url(#cb)" stroke="#a49d89" stroke-width="2"/>
            <rect x="14" y="10" width="212" height="180" rx="22" fill="url(#cb)" stroke="#a49d89" stroke-width="3"/>
            <rect x="34" y="28" width="172" height="124" rx="14" fill="#2a2a33"/><rect x="42" y="35" width="156" height="110" rx="10" fill="url(#cs)"/>
            <ellipse cx="90" cy="62" rx="22" ry="7" fill="#fff" opacity=".85"/><ellipse cx="150" cy="78" rx="16" ry="5" fill="#fff" opacity=".7"/>
            <circle cx="196" cy="170" r="5" fill="#82CE25"/><rect x="120" y="166" width="54" height="7" rx="3" fill="#bdb6a3"/></svg>`; },
        'obj-floppy'() { return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 14 H170 L186 30 V186 H14Z" fill="#1455F5" stroke="#0a2f99" stroke-width="4" stroke-linejoin="round"/>
            <rect x="56" y="14" width="84" height="56" fill="#cfd5e2"/><rect x="106" y="22" width="20" height="40" fill="#1455F5"/>
            <rect x="40" y="100" width="120" height="78" rx="4" fill="#F5F3E9"/><path d="M52 122 H148 M52 142 H148 M52 162 H120" stroke="#8fa6e8" stroke-width="3"/></svg>`; },
        'obj-cd'() { const g = id('h'); return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs>
            <radialGradient id="${g}r" cx=".5" cy=".5" r=".5"><stop offset=".2" stop-color="#e9ecf5"/><stop offset="1" stop-color="#c3c9da"/></radialGradient>
            <linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(18)"><stop offset="0" stop-color="#FF77B0" stop-opacity=".8"/><stop offset=".3" stop-color="#FFF16B" stop-opacity=".7"/><stop offset=".5" stop-color="#82CE25" stop-opacity=".6"/><stop offset=".7" stop-color="#1455F5" stop-opacity=".7"/><stop offset="1" stop-color="#C7A6FF" stop-opacity=".8"/></linearGradient></defs>
            <circle cx="100" cy="100" r="94" fill="url(#${g}r)"/><circle cx="100" cy="100" r="94" fill="url(#${g})"/>
            <path d="M100 6 L120 100 L100 194 L80 100Z" fill="#fff" opacity=".35"/><circle cx="100" cy="100" r="30" fill="#e8ebf3" stroke="#aab" stroke-width="2"/><circle cx="100" cy="100" r="12" fill="#2a2a33"/></svg>`; },
        'obj-keyboard'() { let k = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) k += `<rect x="${20 + c * 22 + (r % 2) * 6}" y="${26 + r * 20}" width="18" height="15" rx="3" fill="#f7f4ec" stroke="#bfb8a6"/>`;
            return `<svg viewBox="0 0 310 130" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="12" width="298" height="112" rx="14" fill="#ddd7c6" stroke="#a49d89" stroke-width="3"/>${k}<rect x="80" y="106" width="150" height="12" rx="3" fill="#f7f4ec" stroke="#bfb8a6"/></svg>`; },
        'obj-mouse'() { return `<svg viewBox="0 0 160 220" xmlns="http://www.w3.org/2000/svg"><path d="M80 4 C70 30 120 20 80 52" fill="none" stroke="#bdb6a3" stroke-width="5"/>
            <path d="M30 100 C30 50 130 50 130 100 V160 C130 210 30 210 30 160Z" fill="#f3efe4" stroke="#a49d89" stroke-width="4"/><path d="M80 62 V112 M30 112 H130" stroke="#bdb6a3" stroke-width="3"/><rect x="72" y="76" width="16" height="22" rx="8" fill="#cfc9b8"/></svg>`; },
        'obj-folder'() { return `<svg viewBox="0 0 220 170" xmlns="http://www.w3.org/2000/svg"><path d="M10 30 H80 L96 46 H210 V160 H10Z" fill="#e8b92b"/><rect x="34" y="34" width="150" height="80" fill="#fff" transform="rotate(-4 110 74)"/>
            <path d="M10 66 H210 L200 160 H20Z" fill="#FFF16B" stroke="#e0b520" stroke-width="3"/></svg>`; },
        'obj-hourglass'() { return `<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="6" width="100" height="16" rx="6" fill="#c9cfe0" stroke="#6d7391" stroke-width="2"/><rect x="10" y="178" width="100" height="16" rx="6" fill="#c9cfe0" stroke="#6d7391" stroke-width="2"/>
            <path d="M24 22 C24 80 56 86 56 100 C56 114 24 120 24 178 H96 C96 120 64 114 64 100 C64 86 96 80 96 22Z" fill="#eef1ff" fill-opacity=".55" stroke="#9aa3c0" stroke-width="3"/>
            <path d="M36 52 H84 C80 76 62 84 60 96 C58 84 40 76 36 52Z" fill="#C7A6FF"/><path d="M30 176 C40 150 80 150 90 176Z" fill="#C7A6FF"/></svg>`; },

        // ---------- pixel sprites ----------
        'px-cursor'() { return pix([
            'k...........', 'kk..........', 'kwk.........', 'kwwk........', 'kwwwk.......', 'kwwwwk......', 'kwwwwwk.....', 'kwwwwwwk....', 'kwwwwwwwk...', 'kwwwwwkkkk..', 'kwwkwwk.....', 'kwk.kwwk....', 'kk..kwwk....', 'k....kwwk...', '.....kwwk...', '......kk....'],
            { k: '#0b0b20', w: '#ffffff' }); },
        'px-hourglass'() { return pix([
            'kkkkkkkkk', 'kwwwwwwwk', '.kwpppwk.', '.kwwpwwk.', '..kwpwk..', '...kpk...', '..kwwwk..', '.kwwpwwk.', '.kwpppwk.', 'kwpppppwk', 'kkkkkkkkk'],
            { k: '#1b1b3a', w: '#f5f3e9', p: '#FF77B0' }); },
        'px-bug'() { return pix([
            '..k.....k..', '...k...k...', '....kkk....', 'k..krrrk..k', '.kkrrkrrkk.', '...rkrrkr..', 'kkkrrkrrkkk', '...rrkrrr..', '.kkrkrrkkk.', 'k..krrrk..k', '....kkk....'],
            { k: '#0b0b20', r: '#ff4d6d' }); },
        'px-floppy'() { return pix([
            'bbbbbbbbbbb.', 'bbgggggbbbbb', 'bbgggggbkbbb', 'bbgggggbbbbb', 'bbbbbbbbbbbb', 'bbwwwwwwwwbb', 'bbwlllllllbb', 'bbwwwwwwwwbb', 'bbwlllllwwbb', 'bbwwwwwwwwbb', 'bbbbbbbbbbbb'],
            { b: '#1455F5', g: '#cfd5e2', k: '#1455F5', w: '#F5F3E9', l: '#8fa6e8' }); },
        'px-folder'() { return pix([
            '.yyyy.......', 'yYYYYy......', 'yYYYYYyyyyy.', 'yYYYYYYYYYYy', 'yyyyyyyyyyyy', 'yYYYYYYYYYYy', 'yYYYYYYYYYYy', 'yYYYYYYYYYYy', 'yyyyyyyyyyyy'],
            { y: '#c99712', Y: '#FFF16B' }); },
        'px-star'() { return pix([
            '.....k.....', '....kyk....', '....kyk....', 'kkkkyyykkkk', 'kyyyyyyyyyk', '.kyykyykyk.', '..kyyyyyk..', '.kyyykyyyk.', '.kyyk.kyyk.', 'kyk.....kyk', 'kk.......kk'],
            { k: '#2a1b00', y: '#FFF16B' }); },
        'px-heart'() { return pix([
            '.kk...kk.', 'kppk.kppk', 'kpwppppk.', 'kppppppk.', '.kppppk..', '..kppk...', '...kk....'].map(r => r.padEnd(9, '.')),
            { k: '#5b0f33', p: '#FF77B0', w: '#fff' }); },

        // ---------- achievement badges ----------
        badge(kind) {
            const P = {
                career: { bg: '#5a2bb3', ring: '#FFF16B', label: 'LVL 5', art: `<path d="M70 60 H130 V86 C130 110 112 122 100 122 C88 122 70 110 70 86Z" fill="#FFF16B" stroke="#7a5a00" stroke-width="3"/><path d="M70 70 H56 C56 92 66 98 74 98 M130 70 H144 C144 92 134 98 126 98" fill="none" stroke="#FFF16B" stroke-width="6"/><rect x="92" y="120" width="16" height="16" fill="#FFF16B"/><rect x="76" y="134" width="48" height="10" fill="#FFF16B" stroke="#7a5a00" stroke-width="2"/><path d="${starPath(100, 88, 14, 6)}" fill="#fff"/>` },
                bug: { bg: '#0f5a33', ring: '#82CE25', label: 'BUG HUNTER', art: `<rect x="52" y="58" width="96" height="70" rx="4" fill="#F5F3E9" stroke="#0b0b20" stroke-width="3"/><rect x="52" y="58" width="96" height="12" fill="#1455F5"/><circle cx="98" cy="100" r="13" fill="#ff4d6d" stroke="#0b0b20" stroke-width="3"/><path d="M98 87 V113 M85 96 L76 92 M111 96 L120 92 M85 106 L76 110 M111 106 L120 110" stroke="#0b0b20" stroke-width="3"/><circle cx="126" cy="122" r="14" fill="#bfe1ff" fill-opacity=".6" stroke="#FF77B0" stroke-width="5"/><path d="M136 132 L150 146" stroke="#FF77B0" stroke-width="7" stroke-linecap="round"/>` },
                world: { bg: '#1238a8', ring: '#C7A6FF', label: 'WORLD BUILDER', art: `<circle cx="100" cy="100" r="40" fill="#1455F5" stroke="#fff" stroke-width="3"/><path d="M72 84 C84 76 92 90 86 98 C80 106 92 118 84 128 M110 66 C124 74 118 86 128 92 C136 98 132 112 124 118" fill="none" stroke="#82CE25" stroke-width="10" stroke-linecap="round"/><ellipse cx="100" cy="104" rx="62" ry="16" fill="none" stroke="#C7A6FF" stroke-width="6" transform="rotate(-16 100 104)"/><path d="M118 62 V40 L136 46 L118 52" fill="#FF77B0" stroke="#fff" stroke-width="2"/>` },
                explorer: { bg: '#c2347c', ring: '#FFF16B', label: 'CREATIVE EXPLORER', art: `<ellipse cx="100" cy="106" rx="44" ry="34" fill="#F5F3E9" stroke="#0b0b20" stroke-width="3"/><circle cx="82" cy="96" r="7" fill="#1455F5"/><circle cx="100" cy="88" r="7" fill="#FF77B0"/><circle cx="118" cy="96" r="7" fill="#FFF16B"/><circle cx="86" cy="118" r="7" fill="#82CE25"/><rect x="62" y="56" width="40" height="22" fill="#2a2a33" transform="rotate(-14 82 67)"/><path d="M128 64 L146 52 L150 58 L132 72Z" fill="#FFF16B" stroke="#0b0b20" stroke-width="2"/>` },
                futurist: { bg: '#2a1b8a', ring: '#FFF16B', label: 'NOSTALGIC FUTURIST', art: `<rect x="62" y="58" width="76" height="62" rx="8" fill="#F5F3E9" stroke="#0b0b20" stroke-width="3"/><rect x="70" y="65" width="60" height="44" fill="#3f8cff"/><rect x="70" y="95" width="60" height="14" fill="#5fbf2a"/><rect x="80" y="122" width="40" height="10" fill="#ddd7c6" stroke="#0b0b20" stroke-width="2"/><circle cx="140" cy="128" r="18" fill="#dfe3ee" stroke="#C7A6FF" stroke-width="4"/><circle cx="140" cy="128" r="5" fill="#2a2a33"/>` }
            }[kind] || {};
            const hex = 'M100 8 L180 52 L180 148 L100 192 L20 148 L20 52Z';
            return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <path d="${hex}" fill="${P.ring}" /><path d="M100 18 L171 57 L171 143 L100 182 L29 143 L29 57Z" fill="${P.bg}" stroke="#0b0b20" stroke-width="3"/>
                <path d="${sparklePath(48, 62, 9)}" fill="${P.ring}"/><path d="${sparklePath(156, 70, 7)}" fill="#fff"/>
                ${P.art}
                <rect x="34" y="150" width="132" height="22" rx="3" fill="#FF77B0" stroke="#0b0b20" stroke-width="2"/>
                <text x="100" y="166" text-anchor="middle" font-family="Silkscreen, monospace" font-size="${P.label.length > 12 ? 9.5 : 12}" fill="#0b0b20">${P.label}</text></svg>`;
        }
    };

    // kit name -> fallback
    const FALLBACK = {
        'badge-career': () => SVG.badge('career'), 'badge-bug': () => SVG.badge('bug'), 'badge-world': () => SVG.badge('world'),
        'badge-explorer': () => SVG.badge('explorer'), 'badge-futurist': () => SVG.badge('futurist')
    };

    window.art = function (name, cls = '', alt = '') {
        if (KIT[name]) return `<img class="art ${cls}" src="assets/kit/${KIT[name]}" alt="${alt}" draggable="false" decoding="async">`;
        const f = FALLBACK[name] || SVG[name];
        return `<span class="art art-svg ${cls}" role="img" aria-label="${alt}">${f ? f() : ''}</span>`;
    };

    const BG = {
        'bg-blue': 'radial-gradient(120% 80% at 20% 0%, #6fa0ff 0%, #1455F5 45%, #0b2f9e 100%)',
        'bg-pink': 'radial-gradient(90% 70% at 30% 30%, #ffd1e6 0%, #FF77B0 45%, #d94c93 100%)',
        'bg-green': 'radial-gradient(70% 60% at 50% 50%, #e6ff6b 0%, #82CE25 55%, #3f7d0b 100%)',
        'bg-yellow': 'radial-gradient(80% 70% at 70% 60%, #fffbe0 0%, #FFF16B 50%, #f2cf2a 100%)',
        'bg-landscape': 'linear-gradient(180deg, #2f7bff 0%, #8cc4ff 55%, #6cc531 56%, #3a8f12 100%)',
        'bg-purple': 'radial-gradient(90% 80% at 70% 20%, #efe3ff 0%, #C7A6FF 45%, #7b55d6 100%)'
    };
    window.bg = function (name) {
        if (KIT[name]) return `url('assets/kit/${KIT[name]}') center / cover no-repeat`;
        return BG[name] || '#1455F5';
    };
    window.hasKit = n => !!KIT[n];
})();
