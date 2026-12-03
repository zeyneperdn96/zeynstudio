const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const desk = async p => { await p.waitForTimeout(700); await p.evaluate(() => { ['boot-container','login-container','welcome-container'].forEach(i => document.getElementById(i).classList.add('hidden')); document.getElementById('desktop-container').classList.remove('hidden'); window.desktopManager.initialize(); const st=document.createElement('style'); st.textContent='#boot-container,#login-container,#welcome-container{display:none!important}'; document.head.appendChild(st); }); };
(async () => {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  // December: auto-opens, counts down, closes at 0
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); let p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date(2026, 11, 3, 15, 0, 0) });
  await p.goto('http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' }); await desk(p);
  await p.clock.runFor(2500);
  ok(await p.evaluate(() => window.windowManager.windows.has('wrapped')), 'December: Wrapped.exe opens by itself');
  ok(/Closes in\s*1[45]s/.test(await p.$eval('.wr-count', e => e.textContent)), 'countdown shows ~15s: ' + await p.$eval('.wr-count', e => e.textContent));
  ok((await p.$eval('.window[data-window-id="wrapped"] iframe', f => f.src)).includes('/wrapped/?embed=1'), 'window shows the Wrapped experience');
  await p.clock.runFor(16000);
  ok(!(await p.evaluate(() => window.windowManager.windows.has('wrapped'))), 'closes by itself after 15 s');
  ok(await p.$eval('.desktop-icon[data-window="wrapped"]', e => e.offsetParent !== null), 'icon stays on the desktop');
  // same visit: reload does not reopen
  await p.reload({ waitUntil: 'domcontentloaded' }); await desk(p); await p.clock.runFor(3000);
  ok(!(await p.evaluate(() => window.windowManager.windows.has('wrapped'))), 'does not reopen in the same visit');
  // icon still opens it manually
  await p.dblclick('.desktop-icon[data-window="wrapped"]'); await p.clock.runFor(500);
  ok(await p.evaluate(() => window.windowManager.windows.has('wrapped')), 'double-click icon opens the window');
  ok(!(await p.$eval('.wr-count', e => e.textContent)), 'manual open has no countdown');
  await ctx.close();
  // interaction keeps it open; close button works any time
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage();
  await p.clock.install({ time: new Date(2026, 11, 20, 10, 0, 0) });
  await p.goto('http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' }); await desk(p); await p.clock.runFor(2500);
  await p.click('.wr-count button'); await p.clock.runFor(20000);
  ok(await p.evaluate(() => window.windowManager.windows.has('wrapped')), '"Keep open" stops the countdown');
  await p.click('.window[data-window-id="wrapped"] .win-close'); await p.clock.runFor(500);
  ok(!(await p.evaluate(() => window.windowManager.windows.has('wrapped'))), 'close button closes it');
  await ctx.close();
  // 31 Dec 23:59 still opens; 1 Jan does not
  for (const [d, want, label] of [[new Date(2026, 11, 31, 23, 59, 0), true, '31 Dec 23:59 still opens'], [new Date(2027, 0, 1, 0, 0, 5), false, '1 Jan: no auto-open'], [new Date(2027, 1, 14, 12, 0, 0), false, 'February: no auto-open']]) {
    ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage();
    await p.clock.install({ time: d }); await p.goto('http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' }); await desk(p); await p.clock.runFor(2500);
    ok((await p.evaluate(() => window.windowManager.windows.has('wrapped'))) === want, label);
    if (!want) ok(await p.$eval('.desktop-icon[data-window="wrapped"]', e => e.offsetParent !== null), label + ', icon still on desktop');
    await ctx.close();
  }
  // deep link wins over promo
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage();
  await p.clock.install({ time: new Date(2026, 11, 10) }); await p.goto('http://127.0.0.1:8765/?open=cinema', { waitUntil: 'domcontentloaded' }); await desk(p); await p.clock.runFor(3000);
  ok(!(await p.evaluate(() => window.windowManager.windows.has('wrapped'))), '?open=cinema link does not also pop Wrapped');
  await ctx.close();
  // mobile
  ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); p = await ctx.newPage();
  await p.clock.install({ time: new Date(2026, 11, 10) }); await p.goto('http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' }); await desk(p); await p.clock.runFor(2500);
  const r = await p.$eval('.window[data-window-id="wrapped"]', e => { const x = e.getBoundingClientRect(); return [x.left, x.right, innerWidth]; });
  ok(r[0] >= -1 && r[1] <= r[2] + 1, 'mobile: window fits the screen ' + r.map(Math.round));
  ok(await p.$eval('.window[data-window-id="wrapped"] .win-close', e => e.getBoundingClientRect().width > 0), 'mobile: close button visible');
  await p.screenshot({ path: require('os').tmpdir() + '/wrapped-promo-mob.png' });
  ok(errs.length === 0, 'no page errors');
  console.log(`\n${pass} passed, ${fail} failed`); await b.close();
})();
