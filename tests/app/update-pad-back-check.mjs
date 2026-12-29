// node tests/app/update-pad-back-check.mjs
// Real local player, temporary ride, simulated controller and update.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'update-pad-back',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;', 'await game.ready; window.game = game; window.saves = saves;');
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
    window.button = -1;
    Object.defineProperty(navigator, 'getGamepads', { value: () => [{
      connected: !window.disconnected, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === window.button, value: Number(i === window.button) })),
    }] });
  });
  await page.goto(site.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({ state: 'detached' });
  const hold = button => page.evaluate(async value => {
    window.button = value;
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  }, button);
  const notice = page.locator('body > aside [role=alert]');
  const update = async () => {
    await page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
    await notice.waitFor();
  };
  await page.evaluate(() => game.pressControl('menu.title.ride'));
  await page.waitForFunction(() => game.core.state()?.clock.tick > 10);
  assert.equal(await page.evaluate(() => saves.status()), 'cannotSave');
  await hold(1); // Already down when the notice appears.
  await page.waitForFunction(() => game.screen().id === 'pause');
  await update();
  await hold(1);
  assert.equal(await notice.isVisible(), true);
  const tick = await page.evaluate(() => game.core.state().clock.tick);
  await hold(-1);
  await hold(1);
  assert.equal(await notice.isVisible(), false, 'fresh Back dismisses the notice');
  assert.equal(await page.evaluate(() => game.screen().id), 'pause');
  assert.equal(await page.evaluate(() => game.core.state().clock.tick), tick);
  await hold(-1);
  await hold(1); // Only a separate Back resumes the ride.
  await hold(-1);
  await page.waitForFunction(t => game.core.state()?.clock.tick > t, tick);
  assert.equal(await page.evaluate(() => saves.hasRun()), true);

  await update();
  await hold(-1);
  await hold(1);
  assert.equal(await notice.isVisible(), false);
  assert.equal(await page.evaluate(() => !!game.core.state().run.pause), false);
  await hold(-1);

  // Back belongs to the export dialog first, then to the confirmation.
  await update();
  await page.getByRole('button', { name: 'Export progress' }).click();
  const panel = page.locator('dialog[open]');
  await panel.waitFor();
  await hold(-1);
  await hold(1);
  assert.equal(await panel.isVisible(), false);
  assert.equal(await notice.isVisible(), true);
  await hold(-1);
  await page.getByRole('button', { name: 'Reload game' }).click();
  const discard = page.getByRole('button', { name: /Leave ride and reload/ });
  assert.equal(await discard.isVisible(), true);
  await hold(1);
  assert.equal(await discard.isVisible(), false);
  assert.equal(await notice.isVisible(), true);
  await hold(-1);
  await hold(1);
  assert.equal(await notice.isVisible(), false);
  assert.equal(await page.evaluate(() => game.screen().id), 'pause');
  assert.equal(await page.evaluate(() => saves.hasRun() && saves.status() === 'cannotSave'), true);

  // A visible update question must not confirm END THE RUN underneath.
  await hold(-1);
  for (const id of ['run.pause.leave', 'run.pause.leave_end_btn']) {
    await page.waitForFunction(id => game.controls().some(c => c.enabled && c.id === id), id);
    await page.evaluate(id => game.pressControl(id), id);
  }
  await page.waitForFunction(() => game.screen().id === 'end_run_confirm' && game.controls().length > 0);
  for (let i = 0; i < 5 && !await page.evaluate(() => game.focus() === 'run.pause.leave_end_btn'); i++) {
    await hold(13);
    await hold(-1);
  }
  assert.equal(await page.evaluate(() => game.focus()), 'run.pause.leave_end_btn');
  await update();
  await hold(0);
  await hold(-1);
  assert.equal(await notice.isVisible(), true);
  assert.equal(await page.evaluate(() => game.screen().id), 'end_run_confirm');
  assert.equal(await page.evaluate(() => saves.hasRun()), true);
  await hold(1);
  assert.equal(await notice.isVisible(), false);
  assert.equal(await page.evaluate(() => game.screen().id), 'end_run_confirm');

  await hold(-1);
  await update();
  await page.evaluate(() => { window.dispatchEvent(new Event('blur')); window.button = 1; });
  await hold(1);
  assert.equal(await notice.isVisible(), true, 'focus loss disarms Back');
  await hold(-1);
  await page.evaluate(() => { window.disconnected = true; });
  await hold(1);
  await page.evaluate(() => { window.disconnected = false; });
  await hold(1);
  assert.equal(await notice.isVisible(), true, 'reconnecting with Back held does not dismiss');
  await hold(-1);
  await hold(1);
  assert.equal(await notice.isVisible(), false);
} finally {
  await browser?.close();
  await site.close();
}
