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
  for (const exit of [['Tab', 'Tab', 'Enter'], ['Escape']]) {
    await press('Enter');
    const field = page.locator('dialog[open] textarea');
    await field.waitFor();
    assert.equal(await field.evaluate(e => e === document.activeElement && e.readOnly &&
      e.selectionStart === 0 && e.selectionEnd > 0 && e.selectionEnd === e.value.length), true);
    await press(...exit);
    await field.waitFor({ state: 'detached' });
    assert.equal(await focused(), true);
  }
  await press('Shift+Tab', 'Shift+Tab', 'Enter');
  const discard = page.getByRole('button', { name: 'Discard and reload' });
  assert.equal(await discard.isVisible(), true);
  await press('Escape');
  assert.equal(await discard.isVisible(), false);
  assert.equal(await backup.isVisible(), true);
} finally {
  await browser?.close();
  await site.close();
}
