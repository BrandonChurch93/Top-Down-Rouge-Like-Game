// node tools/modes-check.mjs: opens each mode of the page once and says what it saw.
// Not a gate: a quick look that live, autopilot and probe start, and that an unknown mode fails loudly.
import { ensureBuilt, launch, serveDist } from './browser.mjs';

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
try {
  for (const q of ['', '?mode=live', '?mode=autopilot', '?mode=capture&window=wide', '?mode=probe', '?mode=nonsense', '?mode=capture&window=nowhere']) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(`${site.url}${q}`);
    const r = await page.evaluate(async () => {
      const wait = (ms) => new Promise((done) => setTimeout(done, ms));
      let state = 'ready';
      let why = '';
      try { await Promise.race([window.showcase.ready, wait(8000).then(() => { throw new Error('not ready after 8 s'); })]); } catch (e) { state = 'fault'; why = String(e.message ?? e); }
      if (state !== 'ready') return { state, why, box: document.querySelector('#fault')?.textContent ?? '' };
      const before = window.showcase.info();
      await wait(1500);
      const after = window.showcase.info();
      return { state, mode: after.mode, window: after.window, drawnBefore: before.drawn ?? null, drawnAfter: after.drawn ?? null, probe: after.mode === 'probe' ? window.showcase.probe() : null };
    });
    const expectFault = /nonsense|nowhere/.test(q);
    const ok = expectFault ? r.state === 'fault' && r.box.length > 0 : r.state === 'ready';
    if (!ok) bad++;
    console.log(`modes: ${ok ? 'PASS' : 'FAIL'}  "${q || '(no mode)'}": ${JSON.stringify(r).slice(0, 420)}${faults.length ? `  page faults: ${faults.join(' | ').slice(0, 200)}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
process.exit(bad ? 1 : 0);
