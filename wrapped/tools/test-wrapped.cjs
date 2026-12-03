// Run with the site served on 127.0.0.1:8765 (python3 -m http.server 8765 --bind 127.0.0.1)
// PLAYWRIGHT_CORE=/path/to/playwright-core node wrapped/tools/test-wrapped.cjs
// Interaction tests for Wrapped.exe (desktop + mobile). Prints PASS/FAIL per check.
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const fs = require('fs');
const URL = 'http://127.0.0.1:8765/wrapped/';
const DL = require('os').tmpdir() + '/wrapped-dl/';
fs.mkdirSync(DL, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const idx = p => p.evaluate(() => window.Wrapped.index);
const goto = (p, n) => p.evaluate(n => window.Wrapped.go(n, { instant: true, silent: true }), n);
const idOf = (p) => p.evaluate(() => window.Wrapped.W.ids[window.Wrapped.index]);
const find = (p, id) => p.evaluate(id => window.Wrapped.W.ids.indexOf(id), id);

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });

  // ---------------- desktop
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(URL, { waitUntil: 'networkidle' });
  ok(await idx(p) === 0, 'starts on screen 1 (boot)');
  const N = await p.evaluate(() => window.WRAPPED.order.length);
  ok(await p.evaluate(() => window.Wrapped.count) === N && N === 18, N + ' screens built');
  ok(await p.$eval('#btn-sound', b => b.getAttribute('aria-pressed')) === 'false', 'sound is off by default');
  await p.keyboard.press('Enter'); ok(await idx(p) === 1, 'Enter on boot → cover');
  await p.keyboard.press('ArrowRight'); ok(await idx(p) === 2, 'ArrowRight → next');
  await p.keyboard.press('ArrowLeft'); ok(await idx(p) === 1, 'ArrowLeft → previous');
  await p.keyboard.press('End'); ok(await idx(p) === N - 1, 'End → last screen');
  await p.keyboard.press('ArrowRight'); ok(await idx(p) === N - 1, 'no wrap past last');
  await p.keyboard.press('Home'); ok(await idx(p) === 0, 'Home → first');
  await p.click('#btn-next'); ok(await idx(p) === 1, 'next button');
  ok(await p.$$eval('#bars span', s => s.filter(x => x.className === 'done').length) === 1, 'progress bar marks done screens');
  ok(await p.evaluate(() => location.hash) === '#2', 'hash follows screen');
  await p.keyboard.press('m'); ok(await p.$eval('#btn-sound', b => b.getAttribute('aria-pressed')) === 'true', 'M toggles sound on');
  await p.keyboard.press('m');
  // only the active slide is exposed to AT
  ok(await p.$$eval('.slide', s => s.filter(x => x.getAttribute('aria-hidden') === 'false').length) === 1, 'exactly one screen not aria-hidden');

  // cinema
  await goto(p, await find(p, 'cinema'));
  await p.click('.tape-box[data-tape="1"]');
  ok(await p.$eval('#vcr', e => !e.hidden), 'tape click opens VCR');
  ok((await p.$eval('#vcr-video', v => v.src)).endsWith('spirits-of-istanbul.mp4'), 'VCR loads the real film file');
  await p.waitForTimeout(1500);
  ok(await p.$eval('#vcr-video', v => v.readyState >= 1), 'film metadata loads');
  ok((await p.$eval('#vcr-note', e => e.textContent)).includes('Fan-made'), 'fan-made note shown for Ghibli tribute');
  await p.keyboard.press('Escape'); ok(await p.$eval('#vcr', e => e.hidden), 'Esc ejects tape');
  ok(await p.$eval('#vcr-video', v => !v.getAttribute('src')), 'video unloaded after eject');
  ok(!(await p.evaluate(() => /\bGTA\b/i.test(document.getElementById('stage').textContent + JSON.stringify(window.WRAPPED)))), 'no GTA content anywhere (text + data)');
  await p.click('.tape-box[data-tape="0"]'); ok((await p.$eval('#vcr-video', v => v.src)).endsWith('a-cup-of-bosphorus.mp4'), 'first tape plays A Cup of Bosphorus'); await p.click('#vcr-close');
  for (const t of [3, 4, 5]) { await p.click(`.tape-box[data-tape="${t}"]`); const s = await p.$eval('#vcr-video', v => v.src); ok(/the-(therapy-session|cat-chef|hacker-cat)\.mp4$/.test(s), 'Bad Cat tape ' + (t - 2) + ' plays ' + s.split('/').pop()); await p.click('#vcr-close'); }

  // what if
  await goto(p, await find(p, 'whatif')); await p.waitForTimeout(2500);
  await p.click('.s-whatif .w-win:nth-child(1) .xp-bar [data-close]');
  ok(await p.$eval('.s-whatif .w-win:nth-child(1)', w => w.classList.contains('closed')), 'thought window closes');
  ok(await p.$$eval('.w-taskbar button', b => b.length) === 1, 'closed window goes to taskbar');
  await p.click('.w-taskbar button'); await p.waitForTimeout(900); ok(await p.$eval('.s-whatif .w-win:nth-child(1)', w => !w.classList.contains('closed')), 'taskbar reopens window');
  const bar = await p.$('.s-whatif .w-win:nth-child(1) .xp-bar span'); const bb = await bar.boundingBox();
  await p.mouse.move(bb.x + 20, bb.y + 5); await p.mouse.down(); await p.mouse.move(bb.x - 80, bb.y + 60, { steps: 5 }); await p.mouse.up();
  ok((await p.$eval('.s-whatif .w-win:nth-child(1)', w => w.style.translate)).includes('px'), 'window drags by title bar');
  ok(await idx(p) === await find(p, 'whatif'), 'dragging a window does not change screen');

  // bug hunter
  await goto(p, await find(p, 'bughunter'));
  await p.click('.bug.b0', { force: true }); await p.click('.bug.b1', { force: true });
  ok(await p.$eval('.bug-count', e => e.textContent) === '2', 'catching bugs increments counter');

  // inventory
  await goto(p, await find(p, 'inventory'));
  ok(await p.$$eval('.tile', t => t.length) === 10, 'inventory has 10 skills (mockup)');
  ok(await p.$$eval('.notes-list li', l => l.length) === 4, 'NOTES.LOG starts with 4 notes');
  await p.click('.tile[data-item="3"]');
  const top = await p.$eval('.notes-list li', l => l.textContent);
  ok(top.includes('Rhino') && top.includes('METBIC'), 'tapping a skill puts its real-project note on top');
  ok(await p.$$eval('.notes-list li', l => l.length) === 4, 'NOTES.LOG keeps 4 notes');

  // versions
  await goto(p, await find(p, 'versions')); await p.waitForTimeout(1400);
  const n1 = await p.$$eval('.vfile', f => f.length); await p.click('.ver-more'); const n2 = await p.$$eval('.vfile', f => f.length);
  ok(n1 >= 3 && n2 === n1 + 3, `files multiply (auto ${n1}, +3 on click → ${n2})`);


  // game library / character / exhibition / software library
  await goto(p, await find(p, 'games'));
  ok((await p.$eval('.game-info h3', e => e.textContent)).startsWith('Maneki'), 'Maneki is the first cartridge');
  await p.click('.cart[data-cart="1"]');
  ok((await p.$eval('.game-info h3', e => e.textContent)) === 'Ninja Path', 'second cartridge is Ninja Path');
  ok(await p.$eval('.tv-video', v => v.hidden) && /ninja-(hub|run)/.test(await p.$eval('.tv-still', i => i.src)), 'Ninja Path shows screenshots, no video');
  ok(!/sushico/i.test(await p.$eval('.s-games', e => e.textContent)), 'no employer name in the game library');
  await p.click('.cart[data-cart="0"]');
  await p.waitForTimeout(1500);
  ok((await p.$eval('.tv-video', v => v.currentSrc)).endsWith('maneki.mp4'), 'cartridge loads its real gameplay recording');
  ok(await p.$eval('.tv-video', v => v.currentTime > 0.3 && !v.paused), 'gameplay video is playing (muted, inline)');
  ok((await p.$eval('.game-info', e => e.textContent)).includes('Independent concept prototype'), 'Maneki shows its independence note');
  await goto(p, await find(p, 'character'));
  const f1 = await p.$eval('.step-media.flip', m => [...m.children].findIndex(i => i.classList.contains('on')));
  await p.waitForTimeout(400);
  const f2 = await p.$eval('.step-media.flip', m => [...m.children].findIndex(i => i.classList.contains('on')));
  ok(f1 !== f2, 'Aiko run cycle flipbook plays');
  const tb = await (await p.$('.turn')).boundingBox(); const src0 = await p.$eval('.turn-img', i => i.src);
  await p.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await p.mouse.down(); await p.mouse.move(tb.x + tb.width / 2 + 120, tb.y + tb.height / 2, { steps: 8 }); await p.mouse.up();
  ok((await p.$eval('.turn-img', i => i.src)) !== src0 && /spin\/\d\d\.webp$/.test(await p.$eval('.turn-img', i => i.src)), 'Aiko turntable rotates on drag (real Blender frames)');
  ok(await idx(p) === await find(p, 'character'), 'dragging the turntable does not change screen');
  const ct = await p.$eval('.s-character', e => e.textContent);
  ok(ct.includes('ChatGPT') && ct.includes('Blender') && ct.includes('Meshy') && !/AI-assisted|Meshy AI/.test(ct), 'Aiko steps list the tools used, no AI sentences');
  await goto(p, await find(p, 'exhibit'));
  await p.click('.ex-thumb[data-p="3"]');
  ok((await p.$eval('.ex-card b', e => e.textContent)) === 'WorkFlex', 'exhibition thumbnail selects product');
  ok((await p.$eval('.ex-count', e => e.textContent)) === '04 / 14', 'exhibition counter shows position');
  await goto(p, await find(p, 'tools'));
  await p.click('.swbox[data-app="2"]');
  ok((await p.$eval('.props h3', e => e.textContent)) === 'TwoFold', 'software box opens its app window');
  await p.click('.swbox[data-app="3"]'); await p.waitForTimeout(1500);
  ok(await p.$eval('.props video', v => v.currentSrc.endsWith('pusula.mp4') && v.currentTime > 0.3), 'tool screen recording plays inside the window');
  await p.click('.swbox[data-app="0"]');
  ok((await p.$eval('.props', e => e.textContent)).includes('Private repo'), 'private tools show no link');

  // cinema preview frames + lazy loading
  await goto(p, await find(p, 'cinema')); await p.waitForTimeout(600);
  ok(/frames\/a-cup-of-bosphorus-0\d\.jpg$/.test(await p.$eval('.ns-a, .ns-b', i => i.src || '')) || /frames\//.test(await p.$$eval('.now-showing img', a => a.map(i => i.src).join(' '))), 'cinema shows real film frames as preview');
  await p.hover('.tape-box[data-tape="2"]'); await p.waitForTimeout(400);
  ok((await p.$eval('.ns-title', e => e.textContent)).startsWith('Pokémon'), 'hovering a tape changes the preview');
  // every image on every screen really loads
  const broken = [];
  for (let i = 0; i < N; i++) {
    await goto(p, i);
    const b = await p.evaluate(async () => { const s = document.querySelector('.slide.is-active'); const im = [...s.querySelectorAll('img')]; im.forEach(x => x.loading = 'eager');
      await Promise.all(im.map(x => x.complete ? 0 : new Promise(r => { x.onload = x.onerror = r; setTimeout(r, 4000); })));
      return im.filter(x => !x.naturalWidth).map(x => x.getAttribute('src')); });
    broken.push(...b);
  }
  ok(broken.length === 0, 'all images load on all screens' + (broken.length ? ': ' + broken.join(', ') : ''));
  // OS
  await goto(p, await find(p, 'os'));
  await p.click('.os-tabs button[data-shot="1"]'); ok(await p.$eval('.os-view img:nth-child(2)', i => i.classList.contains('on')), 'OS tour tab switches screenshot');
  const hrefs = await p.$$eval('.os-app', a => a.map(x => x.getAttribute('href')));
  ok(hrefs.length === 8 && hrefs.every(h => h.startsWith('../')), 'OS app icons link into the live site');

  // next
  await goto(p, await find(p, 'next')); await p.waitForTimeout(800);
  ok((await p.$$eval('.setup-btns a', a => a.map(x => x.textContent))).join() === 'LinkedIn,CV,Portfolio,Contact', 'final screen links: LinkedIn, CV, Portfolio, Contact');
  await p.click('[data-replay]'); ok(await idx(p) === 0, 'Replay returns to boot');

  // reduced motion toggle
  await p.click('#btn-motion'); ok(await p.evaluate(() => document.body.classList.contains('rm')), 'motion toggle sets reduced motion');
  ok(await p.$eval('.slide.is-active', s => getComputedStyle(s).animationName) === 'none', 'reduced motion: no screen animation');
  await p.click('#btn-motion');

  // export studio (in-browser)
  await goto(p, await find(p, 'personality'));
  await p.click('[data-share]'); ok(await p.$eval('#studio', s => !s.hidden), '"Save as card" opens export studio');
  ok(await p.evaluate(() => document.documentElement.dataset.fmt) === 'li', 'preview switches to 1080×1350');
  ok(await p.$eval('#frame', f => f.offsetWidth === 1080 && f.offsetHeight === 1350), 'canvas is exactly 1080×1350');
  await p.keyboard.press('ArrowLeft'); ok(await idOf(p) === 'versions', 'arrows still move screens while previewing');
  await p.keyboard.press('ArrowRight');
  let [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#exp-png')]);
  let f = DL + dl.suggestedFilename(); await dl.saveAs(f);
  const png = fs.readFileSync(f); const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  ok(w === 1080 && h === 1350, `PNG export is ${w}×${h} (${dl.suggestedFilename()})`);
  await p.check('input[name=scope][value=all]');
  [dl] = await Promise.all([p.waitForEvent('download', { timeout: 180000 }), p.click('#exp-pdf')]);
  f = DL + dl.suggestedFilename(); await dl.saveAs(f);
  const pdf = fs.readFileSync(f, 'latin1'); const pages = (pdf.match(/\/Type \/Page[^s]/g) || []).length;
  ok(pages === N, `PDF carousel has ${pages} pages, ${(fs.statSync(f).size / 1e6).toFixed(1)} MB`);
  ok(/\/MediaBox \[0 0 1080(\.\d+)? 1350/.test(pdf) || /MediaBox \[0 0 810/.test(pdf), 'PDF page size matches 1080×1350 (px or pt)');
  await p.click('input[name=fmt][value=og]'); await p.check('input[name=scope][value=current]');
  [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#exp-png')]);
  f = DL + dl.suggestedFilename(); await dl.saveAs(f); const og = fs.readFileSync(f);
  ok(og.readUInt32BE(16) === 1200 && og.readUInt32BE(20) === 630, 'OG export is 1200×630');
  await p.keyboard.press('Escape'); ok(!(await p.evaluate(() => document.documentElement.dataset.fmt)), 'closing studio restores live layout');
  ok(errs.length === 0, 'no console errors on desktop' + (errs.length ? ': ' + errs.join(' | ') : ''));


  // lazy loading: far screens are not downloaded at start
  const fresh = await ctx.newPage(); const reqs = [];
  fresh.on('request', r => reqs.push(r.url()));
  await fresh.goto(URL, { waitUntil: 'networkidle' });
  ok(!reqs.some(u => /assets\/work\/(video\/|aiko\/spin\/|products\/coffeeform)/.test(u)), 'first load does not fetch videos, turntable frames or far-screen images');
  const mb = await fresh.evaluate(() => performance.getEntriesByType('resource').reduce((a, e) => a + (e.transferSize || 0), 0) / 1e6);
  ok(mb < 6, `first load transfers ${mb.toFixed(1)} MB (< 6 MB)`);
  await fresh.close();
  // ---------------- mobile (touch)
  const m = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })).newPage();
  const merrs = []; m.on('pageerror', e => merrs.push(e.message));
  await m.goto(URL + '#3', { waitUntil: 'networkidle' });
  ok(await idx(m) === 2, 'mobile: #3 deep link opens screen 3');
  const swipe = async (x0, x1) => {
    const cdp = await m.context().newCDPSession(m);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: 400 }] });
    for (let k = 1; k <= 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * k / 6, y: 405 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await m.waitForTimeout(250);
  };
  await swipe(320, 60); ok(await idx(m) === 3, 'mobile: swipe left → next');
  await swipe(60, 320); ok(await idx(m) === 2, 'mobile: swipe right → previous');
  await m.tap('#stage', { position: { x: 330, y: 420 } }); ok(await idx(m) === 3, 'mobile: tap right side → next');
  await m.tap('#stage', { position: { x: 40, y: 420 } }); ok(await idx(m) === 2, 'mobile: tap left side → previous');
  await goto(m, await find(m, 'cinema'));
  await m.tap('.tape-box[data-tape="2"]'); ok(await m.$eval('#vcr', e => !e.hidden), 'mobile: tap tape opens VCR');
  await m.tap('#vcr-close');
  ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'mobile: no horizontal page scroll');
  ok(merrs.length === 0, 'no page errors on mobile');

  // ---------------- reduced motion from OS
  const r = await (await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })).newPage();
  await r.goto(URL, { waitUntil: 'networkidle' });
  ok(await r.evaluate(() => document.body.classList.contains('rm')), 'prefers-reduced-motion is respected on load');

  // ---------------- reel mode
  const rl = await (await b.newContext({ viewport: { width: 540, height: 960 } })).newPage();
  await rl.goto(URL + '?fmt=reel&clean=1&autoplay=1&s=1', { waitUntil: 'networkidle' });
  await rl.waitForTimeout(2600);
  ok(await idx(rl) >= 2, 'reel mode auto-advances');
  ok(await rl.$eval('#hud', h => getComputedStyle(h).display === 'none'), 'reel mode hides all controls');

  console.log(`\n${pass} passed, ${fail} failed`);
  await b.close();
})();
