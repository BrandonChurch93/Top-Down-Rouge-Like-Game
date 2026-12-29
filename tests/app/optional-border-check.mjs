// node tests/app/optional-border-check.mjs
// Hold only the optional hand border during the first Ride.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null, hmr: false },
  plugins: [{
    name: 'optional-border-check',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;',
        "await game.ready; window.game = game; window.kit = (await import('../../src/ui/paint')).committedKit();");
    },
    transformIndexHtml: { order: 'pre', handler: html => html.replace('/src/app/main.ts', '/tools/local-play/player.mjs') },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = function () {
      if (!this.src.includes('co7-borders.png')) return decode.call(this);
      return new Promise(resolve => { window.releaseBorder = () => resolve(decode.call(this)); });
    };
  });
  await page.goto(site.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.kit && window.releaseBorder &&
    game.controls().some(c => c.enabled && c.id === 'menu.title.ride'));
  const [x, y] = await page.evaluate(() => {
    const c = game.controls().find(b => b.id === 'menu.title.ride' && b.enabled);
    const canvas = document.querySelector('#stage');
    const rect = canvas.getBoundingClientRect();
    return [rect.x + (c.x + c.width / 2) * rect.width / canvas.width,
      rect.y + (c.y + c.height / 2) * rect.height / canvas.height];
  });
  await page.mouse.click(x, y);
  await page.waitForFunction(() => game.core.state()?.clock.tick > 0);
  const start = await page.evaluate(() => game.core.state().rider.pos.x);
  await page.keyboard.down('d');
  await page.waitForFunction(x => game.core.state().rider.pos.x > x + 1, start);
  await page.keyboard.up('d');
  assert.deepEqual(await page.evaluate(() => [game.world().painted, !!kit.cardBorders()]), [true, false]);
  await page.evaluate(() => window.releaseBorder());
  await page.waitForFunction(() => !!kit.cardBorders());
  assert.equal(await page.evaluate(() => game.world().faults.length), 0);
  console.log('First Ride accepted steering before border decode; late border installed.');
} finally {
  await browser?.close();
  await site.close();
}
