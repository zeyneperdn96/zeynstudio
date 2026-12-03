#!/usr/bin/env node
/* ========================================================================
   Batch export for Zeyn Wrapped ’26 (no clicking needed)
   Renders every screen in every social size at 1:1 + a PDF per carousel.

   1. Serve the site root:   python3 -m http.server 8765 --bind 127.0.0.1
   2. Run:                   node wrapped/tools/export.cjs
      options:  --formats li,ig,story,reel,og   --out wrapped/export   --base http://127.0.0.1:8765
                --chrome "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
   Needs playwright-core (npm i -D playwright-core, or set PLAYWRIGHT_CORE=/path/to/playwright-core).
   Output: export/<format>/NN-<screen>.png  and  export/zeyn-wrapped-26_<format>.pdf
   Also refreshes wrapped/assets/og.png from the cover in Open Graph size.
   ======================================================================== */
const path = require('path'), fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(arg('out', path.join(ROOT, 'export')));
const BASE = arg('base', 'http://127.0.0.1:8765');
const CHROME = arg('chrome', process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);
const SIZES = { li: [1080, 1350], ig: [1080, 1350], story: [1080, 1920], reel: [1080, 1920], og: [1200, 630] };
const formats = arg('formats', 'li,ig,story,reel,og').split(',').filter(f => SIZES[f]);

(async () => {
    const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
    for (const fmt of formats) {
        const [w, h] = SIZES[fmt];
        const page = await browser.newPage({ viewport: { width: w, height: h } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.goto(`${BASE}/wrapped/?fmt=${fmt}&static=1&clean=1`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        const ids = await page.evaluate(() => window.Wrapped.W.ids);
        const dir = path.join(OUT, fmt); fs.mkdirSync(dir, { recursive: true });
        const files = [];
        for (let i = 0; i < ids.length; i++) {
            await page.evaluate(i => window.Wrapped.go(i, { instant: true, silent: true }), i);
            await page.evaluate(async () => { const s = document.querySelector('.slide.is-active'); await Promise.all([...s.querySelectorAll('img')].map(im => { im.loading = 'eager'; return im.complete ? 0 : im.decode().catch(() => 0); })); });
            await page.waitForTimeout(250);
            const file = path.join(dir, `${String(i + 1).padStart(2, '0')}-${ids[i]}.png`);
            await (await page.$('#frame')).screenshot({ path: file });
            files.push(file);
            // social previews are made from the Creative Universe screen (real work only)
            if (fmt === 'og' && ids[i] === 'universe') fs.copyFileSync(file, path.join(ROOT, 'assets', 'og.png'));
            if (fmt === 'li' && ids[i] === 'universe') fs.copyFileSync(file, path.join(ROOT, 'assets', 'social-cover.png'));
        }
        await page.close();
        // PDF: one image per page, page size = canvas size
        if (fmt !== 'og') {
            const pdfPage = await browser.newPage();
            const html = `<!doctype html><style>@page{size:${w}px ${h}px;margin:0}html,body{margin:0}img{display:block;width:${w}px;height:${h}px;page-break-after:always}</style>` +
                files.map(f => `<img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`).join('');
            await pdfPage.setContent(html, { waitUntil: 'load' });
            await pdfPage.pdf({ path: path.join(OUT, `zeyn-wrapped-26_${fmt}.pdf`), width: w + 'px', height: h + 'px', printBackground: true });
            await pdfPage.close();
        }
        console.log(`${fmt}: ${files.length} PNG ${w}×${h}${fmt !== 'og' ? ' + PDF' : ''}${errors.length ? '  errors: ' + errors.join(' | ') : ''}`);
    }
    await browser.close();
    console.log('Done →', OUT);
})().catch(e => { console.error(e); process.exit(1); });
