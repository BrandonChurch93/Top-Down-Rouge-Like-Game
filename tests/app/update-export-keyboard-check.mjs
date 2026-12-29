// node tests/app/update-export-keyboard-check.mjs
// Disposable player origin. No real profile, clipboard write or exported code leaves the page.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'stale-title-export',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;', 'await game.ready; window.game = game; window.hasRun = () => saves.hasRun();');
    },
    transformIndexHtml: { order: 'pre', handler(html) {
      return html.replace('/src/app/main.ts', '/tools/local-play/player.mjs')
        .replace('data-list=""', `data-list='{"page":1,"first":{"assets/game-old.js":1},"beyond":{}}'`);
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
    const fetch = window.fetch;
    window.fetch = (url, options) => url === './index.html'
      ? Promise.resolve(new Response('{"first":{"assets/game-new.js":1}}')) : fetch(url, options);
  });
  await page.goto(site.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({ state: 'detached' });
  await page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
  const backup = page.getByRole('button', { name: 'Export progress' });
  await backup.waitFor();
  const press = async (...keys) => { for (const key of keys) await page.keyboard.press(key); };
  const focused = () => backup.evaluate(b => b === document.activeElement);
  await press('Tab', 'Tab', 'Tab');
  assert.equal(await focused(), true);
  for (const exit of ['Close', 'Escape']) {
    await press('Enter');
    const field = page.locator('dialog[open] textarea');
    await field.waitFor();
    assert.equal(await field.evaluate(e => e === document.activeElement && e.readOnly &&
      e.selectionStart === 0 && e.selectionEnd > 0 && e.selectionEnd === e.value.length), true);
    if (exit === 'Close') {
      await press('Tab', 'Tab');
      const focusedButton = name => page.getByRole('button', { name, exact: true }).evaluate(b => b === document.activeElement);
      assert.equal(await focusedButton('DOWNLOAD'), true);
      await press('Tab');
      assert.equal(await focusedButton('CLOSE'), true);
      await press('Enter');
    } else await press('Escape');
    await field.waitFor({ state: 'detached' });
    assert.equal(await focused(), true);
  }
  await press('Shift+Tab', 'Shift+Tab', 'Enter');
  const discard = page.getByRole('button', { name: 'Discard and reload' });
  assert.equal(await discard.isVisible(), true);
  await press('Escape');
  assert.equal(await discard.isVisible(), false);
  assert.equal(await backup.isVisible(), true);

  await press('Escape');
  await page.evaluate(() => window.game.pressControl('menu.title.ride'));
  await page.waitForFunction(() => window.game.core.screen().id === 'hud');
  await page.keyboard.down('d');
  await page.waitForFunction(() => window.game.core.state().rider.steer.x > 0);
  await page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
  await backup.waitFor();
  await press('Tab', 'Tab', 'Tab', 'Enter');
  await page.locator('dialog[open] textarea').waitFor();
  await page.waitForFunction(() => window.game.core.screen().id === 'pause');
  const tick = () => page.evaluate(() => window.game.core.state().clock.tick);
  const paused = await tick();
  await page.keyboard.up('d');
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  assert.equal(await tick(), paused);
  await press('Escape', 'Escape');
  assert.equal(await backup.isVisible(), false);
  assert.equal(await tick(), paused);
  await press('Escape');
  await page.waitForFunction(t => window.game.core.state().clock.tick > t, paused);
  assert.equal(await page.evaluate(() => window.game.core.state().rider.steer.x), 0);

  // Browsers can dispatch a trusted click without giving the button focus.
  await page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
  await backup.waitFor();
  await backup.evaluate(button => {
    button.addEventListener('mousedown', event => event.preventDefault(), { once: true });
    button.addEventListener('focusin', () => { button.dataset.focused = 'yes'; });
  });
  await backup.click();
  await page.locator('dialog[open] textarea').waitFor();
  assert.equal(await backup.getAttribute('data-focused'), null);
  assert.equal(await page.evaluate(() => window.game.core.screen().id), 'pause');
  const copying = await tick();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  assert.equal(await tick(), copying);
  await press('Escape');
  await page.getByRole('button', { name: 'Dismiss' }).click();
  assert.equal(await tick(), copying);
  await press('Escape');
  await page.waitForFunction(t => window.game.core.state().clock.tick > t, copying);

  // The notice can arrive while the canvas still owns a destructive selection.
  for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn']) {
    await page.waitForFunction(id => window.game.controls().some(c => c.id === id && c.enabled), id);
    await page.evaluate(id => window.game.pressControl(id), id);
  }
  await page.waitForFunction(() => window.game.screen().id === 'end_run_confirm' && window.game.controls().length > 0);
  const endSelected = () => page.evaluate(() => window.game.screen().id === 'end_run_confirm'
    && window.game.focus() === 'run.pause.leave_end_btn' && window.hasRun());
  for (let n = 0; n < 5 && !await endSelected(); n++) await press('ArrowDown');
  assert.ok(await endSelected());
  await page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
  await backup.waitFor();
  assert.ok(await page.evaluate(() => document.activeElement === document.body));
  for (const key of ['Enter', 'Space']) {
    await press(key);
    assert.ok(await endSelected(), key);
    assert.ok(await backup.isVisible());
  }
  await press('Tab', 'Tab');
  assert.ok(await page.getByRole('button', { name: 'Dismiss' }).evaluate(b => b === document.activeElement));
  await press('Space');
  assert.equal(await backup.isVisible(), false);
  assert.ok(await endSelected());
  await press('ArrowUp');
  assert.notEqual(await page.evaluate(() => window.game.focus()), 'run.pause.leave_end_btn');
} finally {
  await browser?.close();
  await site.close();
}
