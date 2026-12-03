/* ========================================================================
   EXPORT STUDIO — social formats from the same screens
   - Preview: the stage becomes the exact pixel canvas (1080×1350 …), scaled to fit.
   - PNG / ZIP / PDF are rendered in the browser at 1:1 with html-to-image,
     JSZip and jsPDF (loaded from jsDelivr only when you press a button).
   - Nothing with class .no-export (HUD, buttons, dialogs) is ever captured.
   - Batch alternative without a browser UI: node wrapped/tools/export.cjs
   ======================================================================== */
(function () {
    const $ = (s, r = document) => r.querySelector(s);
    const W = () => window.Wrapped;
    const LIBS = {
        h2i: 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js',
        zip: 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
        pdf: 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'
    };
    const loaded = {};
    const load = k => loaded[k] || (loaded[k] = new Promise((ok, no) => {
        const s = document.createElement('script'); s.src = LIBS[k]; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + k)); document.head.appendChild(s);
    }));
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    let state = { fmt: 'li', prevFmt: null, open: false, busy: false };

    function status(t) { $('#studio-status').textContent = t; }

    function renderFormats() {
        const F = W().FORMATS;
        $('#fmt-list').innerHTML = Object.entries(F).map(([k, f]) =>
            `<label><input type="radio" name="fmt" value="${k}" ${k === state.fmt ? 'checked' : ''}> ${f.label}<small>${f.w}×${f.h}</small></label>`).join('');
        $('#fmt-list').onchange = e => { state.fmt = e.target.value; W().setFormat(state.fmt); };
    }

    function open(opt = {}) {
        if (opt.fmt) state.fmt = opt.fmt;
        if (opt.scope) document.querySelector(`input[name=scope][value=${opt.scope}]`).checked = true;
        state.prevFmt = document.documentElement.dataset.fmt || null;
        renderFormats();
        $('#studio').hidden = false; state.open = true;
        document.body.classList.add('previewing');
        W().setFormat(state.fmt);
        status('Preview: ' + W().FORMATS[state.fmt].label + '. ← → to change screen.');
    }
    function close() {
        if (state.busy) return;
        $('#studio').hidden = true; state.open = false;
        document.body.classList.remove('previewing', 'guides');
        $('#opt-guides').checked = false;
        W().setFormat(state.prevFmt);
    }

    async function settle(el) {
        await document.fonts.ready;
        const imgs = [...el.querySelectorAll('img')];
        imgs.forEach(i => { i.loading = 'eager'; });
        await Promise.all(imgs.map(i => (i.complete && i.naturalWidth) ? null : i.decode().catch(() => {})));
        await frames(); await wait(120);
    }

    async function capture(indices) {
        const f = W().FORMATS[state.fmt];
        await load('h2i');
        const was = { i: W().index, guides: document.body.classList.contains('guides'), stat: document.body.classList.contains('static') };
        document.body.classList.remove('guides'); document.body.classList.add('static', 'exporting');
        W().setFormat(state.fmt);
        const out = [];
        try {
            for (const i of indices) {
                W().go(i, { instant: true, silent: true, keepHash: true });
                const el = document.querySelectorAll('.slide')[i];
                status(`Rendering ${out.length + 1} / ${indices.length} …`);
                await settle(el);
                const url = await window.htmlToImage.toPng(el, {
                    width: f.w, height: f.h, pixelRatio: 1, backgroundColor: '#0b0b20',
                    style: { transform: 'none', visibility: 'visible' },
                    // videos are never cloned (posters/stills stand in for them in static mode)
                    filter: n => !(n.classList && n.classList.contains('no-export')) && n.tagName !== 'VIDEO'
                });
                out.push({ i, url, name: `zeyn-wrapped-26_${state.fmt}_${String(i + 1).padStart(2, '0')}-${W().W.ids[i]}.png` });
            }
        } finally {
            if (!was.stat) document.body.classList.remove('static');
            document.body.classList.remove('exporting');
            if (was.guides) document.body.classList.add('guides');
            W().go(was.i, { instant: true, silent: true, keepHash: true });
        }
        return out;
    }

    const download = (href, name) => { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
    const scope = () => document.querySelector('input[name=scope]:checked').value;
    const indices = () => scope() === 'all' ? [...Array(W().count).keys()] : [W().index];

    async function run(kind) {
        if (state.busy) return;
        state.busy = true; document.querySelectorAll('.studio-actions button').forEach(b => b.disabled = true);
        try {
            if (kind === 'png') {
                const shots = await capture(indices());
                if (shots.length === 1) download(shots[0].url, shots[0].name);
                else {
                    await load('zip'); status('Zipping …');
                    const zip = new window.JSZip();
                    shots.forEach(s => zip.file(s.name, s.url.split(',')[1], { base64: true }));
                    const blob = await zip.generateAsync({ type: 'blob' });
                    const u = URL.createObjectURL(blob); download(u, `zeyn-wrapped-26_${state.fmt}_png.zip`); setTimeout(() => URL.revokeObjectURL(u), 4000);
                }
                status(`Saved ${shots.length} PNG.`);
            } else if (kind === 'pdf') {
                const f = W().FORMATS[state.fmt];
                const shots = await capture(scope() === 'current' ? [W().index] : [...Array(W().count).keys()]);
                await load('pdf'); status('Building PDF …');
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: f.w > f.h ? 'l' : 'p', unit: 'px', format: [f.w, f.h], hotfixes: ['px_scaling'], compress: true });
                shots.forEach((s, k) => { if (k) doc.addPage([f.w, f.h], f.w > f.h ? 'l' : 'p'); doc.addImage(s.url, 'PNG', 0, 0, f.w, f.h, undefined, 'FAST'); });
                doc.save(`zeyn-wrapped-26_${state.fmt}_carousel.pdf`);
                status(`Saved PDF with ${shots.length} page${shots.length > 1 ? 's' : ''}.`);
            } else if (kind === 'rec') {
                const fmt = state.fmt === 'og' ? 'reel' : state.fmt;
                window.open(`./?fmt=${fmt}&clean=1&autoplay=4&s=1`, '_blank', 'noopener');
                status('Reel mode opened in a new tab: record that tab (4 s per screen).');
            }
        } catch (e) {
            console.error(e); status('Export failed: ' + e.message + '. Try: node wrapped/tools/export.cjs');
        } finally {
            state.busy = false; document.querySelectorAll('.studio-actions button').forEach(b => b.disabled = false);
        }
    }

    function init() {
        $('#studio-close').onclick = close;
        $('#exp-png').onclick = () => run('png');
        $('#exp-pdf').onclick = () => run('pdf');
        $('#exp-rec').onclick = () => run('rec');
        $('#opt-guides').onchange = e => document.body.classList.toggle('guides', e.target.checked);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

    window.WrappedExport = { open, close, capture: (fmt, idx) => { state.fmt = fmt; return capture(idx); }, get busy() { return state.busy; } };
})();
