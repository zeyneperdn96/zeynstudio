#!/usr/bin/env node
/* Builds the LinkedIn document carousel from wrapped/export/index.html
   → wrapped/export/files/zeyn-wrapped-2026-linkedin.pdf (12 pages, 1080×1350)
   → wrapped/export/files/png/zeyn-wrapped-2026-linkedin-NN.png (2160×2700)
   Serve the repo root first: python3 -m http.server 8765 --bind 127.0.0.1
   PLAYWRIGHT_CORE=/path/to/playwright-core node wrapped/tools/carousel.cjs */
const path = require('path'), fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const OUT = path.resolve(__dirname, '..', 'export', 'files');
const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);
(async () => {
  fs.mkdirSync(path.join(OUT, 'png'), { recursive: true });
  const b = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await p.goto(`${BASE}/wrapped/export/?render=1`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const pages = await p.$$('.page'); const jpgs = [];
  for (let i = 0; i < pages.length; i++) {
    const n = String(i + 1).padStart(2, '0');
    await pages[i].screenshot({ path: path.join(OUT, 'png', `zeyn-wrapped-2026-linkedin-${n}.png`) });
    jpgs.push(await pages[i].screenshot({ type: 'jpeg', quality: 88 }));
  }
  await p.close();
  const doc = await b.newPage();
  await doc.setContent(`<!doctype html><style>@page{size:1080px 1350px;margin:0}html,body{margin:0}img{display:block;width:1080px;height:1350px;break-after:page}</style>` +
    jpgs.map(j => `<img src="data:image/jpeg;base64,${j.toString('base64')}">`).join(''), { waitUntil: 'load' });
  const pdf = path.join(OUT, 'zeyn-wrapped-2026-linkedin.pdf');
  await doc.pdf({ path: pdf, width: '1080px', height: '1350px', printBackground: true });
  await b.close();
  console.log(`${pages.length} pages · PDF ${(fs.statSync(pdf).size / 1e6).toFixed(1)} MB · PNG 2160×2700 → ${OUT}`);
})().catch(e => { console.error(e); process.exit(1); });
