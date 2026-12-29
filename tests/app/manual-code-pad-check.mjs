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
  const context = await browser.newContext({ acceptDownloads: false });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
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
  const away = async () => {
    await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
    const other = await context.newPage();
    await other.bringToFront();
    assert.equal(await page.evaluate(() => document.hasFocus()), false);
    return async () => {
      await page.bringToFront();
      await other.close();
      assert.equal(await page.evaluate(() => document.hasFocus()), true);
    };
  };
  const returnToField = await away();
  await page.evaluate(value => { window.button = value; }, B);
  await returnToField();
  await hold(B);
  await hold(RELEASE);
  assert.ok(await dialog.locator('textarea').evaluate(el =>
    document.activeElement === el && el.selectionStart === 0 && el.selectionEnd === el.value.length && !!el.value),
    'returning with Back held preserves manual selection');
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
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), open.click()]);
  const returnToPicker = await away();
  await returnToPicker();
  await chooser.setFiles({ name: 'invalid.txt', mimeType: 'text/plain', buffer: Buffer.from('invalid') });
  await entry.getByText(/can.t read this backup/i).waitFor({ timeout: 3000 });

  // Drive the real panel without a game clock: a suspended tab gets no polls
  // at all between the last neutral sample and returning with Confirm held.
  await page.route('**/panel', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' }));
  await page.goto(site.resolvedUrls.local[0] + 'panel');
  await page.evaluate(async () => {
    const { codePanel } = await import('/src/app/code-panel.ts');
    const panel = codePanel({ copy: 'synthetic', copied: false }, () => {});
    window.sample = value => {
      window.button = value;
      panel.poll(navigator.getGamepads()[0], {});
    };
  });
  const sample = button => page.evaluate(value => window.sample(value), button);
  for (const button of [RELEASE, RIGHT, RELEASE, RIGHT, RELEASE]) await sample(button);
  const download = dialog.getByRole('button', { name: 'DOWNLOAD' });
  assert.ok(await focused(download));
  await download.evaluate(el => { el.dataset.activations = '0'; el.addEventListener('click', () => el.dataset.activations++); });
  const resume = await away();
  await resume();
  await sample(A);
  await sample(RELEASE);
  assert.equal(await download.getAttribute('data-activations'), '0', 'held Confirm on return must not download');
  const background = await away();
  for (const button of [A, RELEASE, RIGHT, RELEASE, B]) await sample(button);
  await background();
  assert.ok(await focused(download), 'background inputs must not move focus or close the panel');
  assert.equal(downloads, 1);
} finally {
  await browser?.close();
  await site.close();
}
