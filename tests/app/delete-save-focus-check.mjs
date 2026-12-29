// node tests/app/delete-save-focus-check.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null, hmr: false },
  plugins: [{
    name: 'delete-save-focus',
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
  await page.evaluate(() => saves.changeAccount(wallet => { wallet.gold = 37; }));
  const hold = button => page.evaluate(async value => {
    window.button = value;
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  }, button);
  const press = async id => {
    await page.waitForFunction(id => game.controls().some(c => c.id === id && c.enabled), id);
    assert.equal(await page.evaluate(id => game.pressControl(id), id), true, id);
  };
  const arm = async () => {
    await press('menu.common.continue');
    await page.waitForFunction(() => game.controls().some(c => c.id === 'menu.save.delete_btn' && c.enabled));
    if (await page.evaluate(() => game.focus() !== 'menu.save.delete_btn')) await hold(15);
    await hold(-1);
    assert.equal(await page.evaluate(() => game.focus()), 'menu.save.delete_btn');
  };
  for (const id of ['settings', 'menu.settings.group_save', 'menu.settings.delete']) await press(id);
  await arm();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
  const other = await context.newPage();
  await other.bringToFront();
  assert.equal(await page.evaluate(() => document.hasFocus()), false);
  await hold(0);
  await hold(-1);
  await hold(0);
  await page.bringToFront();
  await hold(0);
  await hold(-1);
  assert.equal(await page.evaluate(() => saves.account().gold), 37);
  assert.deepEqual(await page.evaluate(() => game.screen()), { id: 'delete_save', moment: 'step1' });
  await arm();
  await hold(0);
  assert.equal(await page.evaluate(() => game.screen().id), 'title');
  assert.equal(await page.evaluate(() => saves.account().gold), 0);
} finally {
  await browser?.close();
  await site.close();
}
