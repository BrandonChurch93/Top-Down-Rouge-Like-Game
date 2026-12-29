// node tests/app/ride-confirm-focus-check.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null, hmr: false },
  plugins: [{
    name: 'ride-confirm-focus',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs'))
        return code.replace('await game.ready;', 'await game.ready; Object.assign(window, { game, saves });');
    },
    transformIndexHtml: { order: 'pre', handler: html => html.replace('/src/app/main.ts', '/tools/local-play/player.mjs') },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.AudioContext = undefined;
    window.button = -1;
    Object.defineProperty(navigator, 'getGamepads', { value: () => [{
      connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === window.button, value: Number(i === window.button) })),
    }] });
  });
  await page.goto(site.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.game && !document.getElementById('boot'));
  const hold = button => page.evaluate(async value => {
    window.button = value;
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  }, button);
  const press = async id => {
    await page.waitForFunction(id => game.controls().some(c => c.id === id && c.enabled), id);
    assert.equal(await page.evaluate(id => game.pressControl(id), id), true, id);
  };
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
  await press('menu.title.ride');
  await press('pause');
  await page.waitForFunction(() => game.screen().id === 'pause');
  await page.evaluate(() => { window.ride = game.core.state(); });
  const arm = async restart => {
    if (restart) await press('run.pause.restart');
    else {
      await press('run.pause.leave');
      await press('run.pause.leave_end_btn');
    }
    await page.waitForFunction(id => game.screen().id === id, restart ? 'restart_confirm' : 'end_run_confirm');
    await hold(-1);
    await hold(15);
    await hold(-1);
    assert.equal(await page.evaluate(() => game.focus()), restart ? 'run.pause.restart_btn' : 'run.pause.leave_end_btn');
  };
  for (const restart of [true, false]) {
    await arm(restart);
    const other = await context.newPage();
    await other.bringToFront();
    assert.equal(await page.evaluate(() => document.hasFocus()), false);
    await hold(0);
    await hold(-1);
    await hold(0);
    await page.bringToFront();
    await hold(0);
    await hold(-1);
    await other.close();
    const intact = await page.evaluate(() => game.core.state() === window.ride && game.screen().id === 'pause'
      && Object.keys(saves.account().receipts).length === 0);
    assert.ok(intact, restart ? 'Restart must preserve the paused ride' : 'End Run must preserve the paused ride');
  }
  await arm(false);
  await hold(0);
  await page.waitForFunction(() => game.screen().id === 'main_menu');
  assert.deepEqual(await page.evaluate(() => Object.values(saves.account().receipts).map(r => r.route)), ['endRun']);
} finally {
  await browser?.close();
  await site.close();
}
