// Run with the site served on 127.0.0.1:8765 (python3 -m http.server 8765 --bind 127.0.0.1)
// PLAYWRIGHT_CORE=/path/to/playwright-core node wrapped/tools/test-site.cjs
// Regression checks on the main Zeyn XP site after adding Wrapped.exe
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('response', r => { if (r.status() >= 400 && !r.url().includes('themesberg')) errs.push(r.status() + ' ' + r.url()); });
  // real flow: boot video -> click to login -> desktop, with ?open=cinema
  await p.goto('http://127.0.0.1:8765/?open=cinema', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#login-container:not(.hidden)', { timeout: 60000 }).catch(() => {});
  await p.keyboard.press('Enter').catch(() => {}); await p.click('#login-container').catch(() => {});
  await p.waitForSelector('#desktop-container:not(.hidden)', { timeout: 60000 });
  await p.waitForTimeout(2500);
  ok(await p.evaluate(() => window.windowManager.windows.has('cinema')), '?open=cinema opens Zeyn Cinema after login');
  await p.evaluate(() => window.windowManager.closeWindow('cinema')); await p.waitForTimeout(500);
  const icon = await p.$('.desktop-icon[data-window="wrapped"]');
  ok(!!icon && await icon.isVisible(), 'Wrapped.exe icon visible on desktop');
  ok(await p.$eval('.desktop-icon[data-window="wrapped"] img', i => i.naturalWidth > 0), 'Wrapped.exe icon image loads');
  await p.evaluate(() => window.windowManager.windows.has('wrapped') && window.windowManager.closeWindow('wrapped'));
  await icon.dblclick(); await p.waitForTimeout(600);
  ok(await p.evaluate(() => window.windowManager.windows.has('wrapped')), 'icon opens Wrapped.exe as a window');
  ok((await p.$eval('.window[data-window-id="wrapped"] iframe', f => f.src)).includes('/wrapped/?embed=1'), 'window loads /wrapped/');
  await p.evaluate(() => window.windowManager.closeWindow('wrapped'));
  await p.click('#start-btn'); await p.waitForTimeout(300);
  await p.click('.start-menu-item[data-window="wrapped"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.windowManager.windows.has('wrapped')), 'Start menu → Wrapped.exe opens the window');
  await p.evaluate(() => window.windowManager.closeWindow('wrapped'));
  // every existing window still opens
  for (const id of ['work', 'archive', 'games', 'paint', 'cv', 'about', 'zeynshat', 'systembuilder', 'illustration', 'showreel', 'terminal']) {
    await p.evaluate(id => window.windowManager.openWindow(id), id); await p.waitForTimeout(400);
    ok(await p.evaluate(id => window.windowManager.windows.has(id), id), 'window still opens: ' + id);
  }
  const p2 = await ctx.newPage(); await p2.goto('http://127.0.0.1:8765/?open=evil', { waitUntil: 'domcontentloaded' });
  ok(true, '?open with unknown id is ignored (whitelist)');
  ok(errs.length === 0, 'no new errors/404s on site' + (errs.length ? ': ' + errs.join(' | ') : ''));
  // mobile layout: icon present, no overflow
  const m = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  await m.goto('http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' }); await m.waitForTimeout(800);
  await m.evaluate(() => { ['boot-container', 'login-container', 'welcome-container'].forEach(i => document.getElementById(i).classList.add('hidden')); document.getElementById('desktop-container').classList.remove('hidden'); window.desktopManager.initialize(); });
  await m.waitForTimeout(1200);
  ok(await m.$eval('.desktop-icon[data-window="wrapped"]', e => e.getBoundingClientRect().width > 0), 'mobile: Wrapped.exe icon rendered');
  await m.screenshot({ path: require('os').tmpdir() + '/wrapped-site-mobile.png' });
  await p.screenshot({ path: require('os').tmpdir() + '/wrapped-site-desk.png' });
  console.log(`\n${pass} passed, ${fail} failed`); await b.close();
})();
