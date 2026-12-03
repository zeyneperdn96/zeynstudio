#!/usr/bin/env node
/* ========================================================================
   Reel / Story video frames for ZEYN WRAPPED '26 (1080×1920, 25 fps)
   Every frame is rendered deterministically: CSS animations are seeked,
   timers run on a fake clock and gameplay videos are seeked to the frame
   time, so the result is smooth no matter how slow the machine is.

   python3 -m http.server 8765 --bind 127.0.0.1        (repo root)
   PLAYWRIGHT_CORE=/path/to/playwright-core node wrapped/tools/reel.cjs <outDir> [reel|story]
   → <outDir>/f_00001.jpg …   then encode with tools/encode_seq.py (Blender).
   ======================================================================== */
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const OUT = path.resolve(process.argv[2] || 'reel-frames');
const CUT = process.argv[3] || 'reel';
const FPS = 25;
const PLANS = {   // [screen id, seconds]
    reel: [['cover', 3.2], ['level', 2.8], ['games', 3.4], ['character', 3.4], ['exhibit', 3.4], ['cinema', 2.8], ['tools', 3], ['personality', 2.8], ['universe', 3.2], ['next', 3.4]],
    story: [['cover', 3], ['games', 3], ['character', 3], ['universe', 3], ['next', 3]]
};
const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    for (const f of fs.readdirSync(OUT)) if (f.endsWith('.jpg')) fs.unlinkSync(path.join(OUT, f));
    const b = await chromium.launch({ executablePath: CHROME });
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.clock.install({ time: new Date(2026, 11, 3, 12, 0, 0) });
    const first = PLANS[CUT][0][0];
    await p.goto(`${BASE}/wrapped/?fmt=reel&clean=1`, { waitUntil: 'networkidle' });
    await p.evaluate(id => window.Wrapped.go(window.Wrapped.W.ids.indexOf(id), { instant: true, silent: true, keepHash: true }), first);
    await p.evaluate(() => document.fonts.ready);
    let n = 0;
    for (const [id, sec] of PLANS[CUT]) {
        if (n) await p.evaluate(id => window.Wrapped.go(window.Wrapped.W.ids.indexOf(id), { silent: true, keepHash: true }), id);
        else await p.evaluate(() => { const s = document.querySelector('.slide.is-active'); s.classList.remove('is-active'); void s.offsetWidth; s.classList.add('is-active'); });
        // let lazy images of this screen load before filming it
        await p.evaluate(async () => { const s = document.querySelector('.slide.is-active');
            await Promise.all([...s.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 8000); })));
            const v = s.querySelector('video'); if (v && v.readyState < 2) await new Promise(r => { v.onloadeddata = r; setTimeout(r, 8000); }); });
        await p.evaluate(() => { window.__anims = document.getAnimations(); window.__anims.forEach(a => a.pause()); });
        const frames = Math.round(sec * FPS);
        const lead = n === 0 ? 1100 : 0;   // open on a fully drawn cover (good thumbnail, no black first frame)
        for (let k = 0; k < frames; k++) {
            const t = k * 1000 / FPS;
            if (k) await p.clock.runFor(1000 / FPS);
            await p.evaluate(async ([t, lead]) => {
                const fresh = document.getAnimations().filter(a => !window.__anims.includes(a));
                fresh.forEach(a => { a.pause(); a.__t0 = t; window.__anims.push(a); });
                window.__anims.forEach(a => { try { a.currentTime = t + lead - (a.__t0 || 0); } catch (e) {} });
                const vids = [...document.querySelectorAll('.slide.is-active video')].filter(v => v.getAttribute('src') || v.currentSrc);
                await Promise.all(vids.map(v => new Promise(r => { v.pause(); const d = v.duration || 8; const to = (t / 1000) % d;
                    if (Math.abs(v.currentTime - to) < 0.01) return r(); v.onseeked = () => r(); v.currentTime = to; setTimeout(r, 1500); })));
            }, [t, lead]);
            await p.screenshot({ path: path.join(OUT, `f_${String(++n).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
        }
        process.stdout.write(`${id} ✓ `);
    }
    await b.close();
    console.log(`\n${n} frames (${(n / FPS).toFixed(1)} s) → ${OUT}`);
})().catch(e => { console.error(e); process.exit(1); });
