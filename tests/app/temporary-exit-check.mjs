// node tests/app/temporary-exit-check.mjs — disposable browser profiles only.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'temporary-exit',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;',
        'await game.ready; window.player = { game, saves };');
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
  const open = async (context, blocked) => {
    const page = await context.newPage();
    await page.addInitScript(deny => {
      window.denied = deny;
      const store = window.localStorage;
      Object.defineProperty(window, 'localStorage', { get() {
        if (window.denied) throw new DOMException('Denied', 'SecurityError');
        return store;
      } });
      const fetch = window.fetch;
      window.fetch = (url, options) => url === './index.html'
        ? Promise.resolve(new Response('{"first":{"assets/game-new.js":1}}')) : fetch(url, options);
    }, blocked);
    await page.goto(site.resolvedUrls.local[0]);
    await page.waitForFunction(() => window.player);
    return page;
  };
  // Test the request itself, even where the browser suppresses native UI.
  const warns = page => page.evaluate(() => !window.dispatchEvent(new Event('beforeunload', { cancelable: true })));
  const context = await browser.newContext();
  const page = await open(context, true);
  assert.equal(await page.evaluate(() => player.saves.status()), 'cannotSave');
  assert.equal(await warns(page), false, 'empty Title');
  await page.evaluate(() => player.saves.changeAccount(a => { a.gold = 17; }));
  assert.equal(await warns(page), true, 'unsaved wallet');
  await page.evaluate(() => { window.denied = false; });
  assert.equal(await page.evaluate(async () => (await player.saves.retry()).saved), true);
  assert.equal(await warns(page), false, 'successful Retry');
  const other = await open(context, false);
  assert.equal(await other.evaluate(() => player.saves.status()), 'elsewhere');
  assert.equal(await warns(other), false, 'read-only tab');
  await other.close();
  const temporary = await open(context, true);
  await temporary.evaluate(async () => {
    await player.saves.changeAccount(a => { a.gold = 19; });
    window.denied = false;
    await player.saves.retry();
  });
  assert.equal(await temporary.evaluate(() => player.saves.status()), 'elsewhere');
  assert.equal(await warns(temporary), true, 'read-only tab retaining a temporary campaign');
  await temporary.close();
  await page.close();

  const ride = await open(await browser.newContext(), true);
  await ride.evaluate(() => player.game.pressControl('menu.title.ride'));
  await ride.waitForFunction(() => player.game.core.state()?.clock.tick > 5);
  assert.equal(await warns(ride), true, 'temporary ride');
  await ride.evaluate(() => { window.denied = false; });
  assert.equal(await ride.evaluate(async () => (await player.saves.retry()).saved), true);
  assert.equal(await warns(ride), false, 'ride saved after Retry');
  await ride.close();

  const update = await open(await browser.newContext(), true);
  await update.evaluate(() => {
    player.saves.changeAccount(a => { a.gold = 23; });
    window.dispatchEvent(new Event('vite:preloadError'));
  });
  const dialogs = [];
  update.on('dialog', async d => { dialogs.push(d.type()); await d.dismiss(); });
  await update.getByRole('button', { name: 'Reload game' }).click();
  assert.equal(await warns(update), true, 'discard not yet confirmed');
  // A real user gesture precedes navigation so Chromium can ask.
  await Promise.all([
    update.waitForEvent('dialog', { timeout: 5000 }),
    update.evaluate(() => window.location.reload()),
  ]);
  assert.deepEqual(dialogs, ['beforeunload']);
  assert.equal(await warns(update), true, 'staying keeps protection');
  await Promise.all([
    update.waitForEvent('framenavigated', { timeout: 5000 }),
    update.getByRole('button', { name: 'Discard and reload' }).click(),
  ]);
  assert.deepEqual(dialogs, ['beforeunload'], 'no second dialog after explicit discard');
} finally {
  await browser?.close();
  await site.close();
}
