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
  const page = await browser.newPage({ acceptDownloads: false });
  let downloads = 0;
  page.on('download', () => { downloads++; });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Denied', 'SecurityError'); } });
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText() { throw new DOMException('Denied', 'NotAllowedError'); },
    } });
    window.button = -1;
    window.connected = true;
    Object.defineProperty(navigator, 'getGamepads', { value: () => window.connected ? [{
      connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === window.button, value: Number(i === window.button) })),
    }] : [] });
  });
  await page.goto(site.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({ state: 'detached' });
  const hold = (button, connected = true) => page.evaluate(async ([value, present]) => {
    window.connected = present;
    window.button = value;
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  }, [button, connected]);
  const A = 0, B = 1, RIGHT = 15, RELEASE = -1;
  const press = async id => {
    await page.waitForFunction(id => game.controls().some(k => k.id === id && k.enabled), id);
    assert.equal(await page.evaluate(id => game.pressControl(id), id), true, id);
  };
  for (const id of ['menu.title.ride', 'pause', 'run.pause.settings', 'menu.settings.group_save', 'menu.settings.export']) await press(id);
  const dialog = page.locator('dialog.manual-export[open]');
  await dialog.waitFor();
  await hold(RELEASE);
  const focused = item => item.evaluate(el => document.activeElement === el);
  assert.ok(await focused(dialog.locator('textarea')), 'manual export starts on the code field');
  for (const name of ['SELECT ALL', 'DOWNLOAD']) {
    await hold(RIGHT);
    await hold(RELEASE);
    assert.ok(await focused(dialog.getByRole('button', { name, exact: true })), `Right focuses ${name}`);
  }
  assert.equal(downloads, 0);
  const requested = page.waitForEvent('download', { timeout: 5000 });
  await hold(A);
  assert.match((await requested).suggestedFilename(), /\.txt$/i);
  // Reconnect with Confirm still down on Download. It must not count as a second press.
  await hold(A, false);
  await hold(A);
  await hold(RELEASE);
  assert.ok(await focused(dialog.getByRole('button', { name: 'CLOSE' })), 'reconnect resets focus without activating Close');
  await hold(B);
  assert.equal(await dialog.isVisible(), false, 'fresh Back closes manual export');
  await hold(B);
  await hold(RELEASE);
  assert.equal(await page.evaluate(() => game.screen().id), 'settings', 'Back must not fall through to Pause');
  assert.equal(downloads, 1, 'held Confirm across reconnect must not download again');

  // Playwright evaluation can grant transient activation. Have the browser boundary
  // reject the picker as it would for a controller without a trusted click.
  await page.reload();
  await page.locator('#boot').waitFor({ state: 'detached' });
  for (const id of ['settings', 'menu.settings.group_save', 'menu.settings.import']) await press(id);
  await page.evaluate(() => game.pressControl('paste_box'));
  const entry = page.locator('dialog.manual-import[open]');
  await entry.waitFor();
  await hold(RELEASE);
  await hold(RIGHT);
  await hold(RELEASE);
  const open = entry.getByRole('button', { name: 'OPEN FILE' });
  assert.ok(await focused(open), 'skip disabled Continue');
  await entry.locator('input[type=file]').evaluate(input => {
    input.showPicker = () => { throw new DOMException('Denied', 'NotAllowedError'); };
  });
  await hold(A);
  await hold(RELEASE);
  const prompt = await entry.locator('p').innerText();
  assert.match(prompt, /click/i);
  assert.match(prompt, /\bEnter\b/i);
  assert.ok(await focused(open), 'Enter can retry the blocked chooser');
  assert.ok(await entry.getByRole('button', { name: 'CONTINUE' }).isDisabled());
} finally {
  await browser?.close();
  await site.close();
}
