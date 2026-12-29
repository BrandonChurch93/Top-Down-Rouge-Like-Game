// node tests/app/manual-code-pad-check.mjs
// Real player and native dialog; disposable browser, no clipboard access.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'manual-code-pad',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;', 'await game.ready; window.game = game;');
    },
    transformIndexHtml: { order: 'pre', handler(html) {
      return html.replace('/src/app/main.ts', '/tools/local-play/player.mjs');
    } },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Denied', 'SecurityError'); } });
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText() { throw new DOMException('Denied', 'NotAllowedError'); },
    } });
    window.button = -1;
    Object.defineProperty(navigator, 'getGamepads', { value: () => [{
      connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === window.button, value: Number(i === window.button) })),
    }] });
  });
  await page.goto(site.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({ state: 'detached' });
  const hold = button => page.evaluate(async value => {
    window.button = value;
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  }, button);
  for (const id of ['menu.title.ride', 'pause', 'run.pause.settings', 'menu.settings.group_save', 'menu.settings.export']) {
    await page.waitForFunction(id => game.controls().some(k => k.id === id && k.enabled), id);
    assert.equal(await page.evaluate(id => game.pressControl(id), id), true, id);
  }
  const dialog = page.locator('dialog.manual-export[open] textarea');
  await dialog.waitFor();
  await hold(0);
  assert.equal(await dialog.isVisible(), true);
  await hold(-1);
  await hold(1);
  assert.equal(await dialog.isVisible(), false, 'fresh Back closes manual export');
  assert.equal(await page.evaluate(() => game.screen().id), 'settings');
  await hold(-1);
  await hold(1);
  assert.equal(await page.evaluate(() => game.screen().id), 'pause');
} finally {
  await browser?.close();
  await site.close();
}
