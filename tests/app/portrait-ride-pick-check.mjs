// node tests/app/portrait-ride-pick-check.mjs
// A fresh card tap must work while the first hand holds a waiting left thumb.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'portrait-ride-pick',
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
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 393, height: 852 } });
  const session = await page.context().newCDPSession(page);
  const touch = (type, id, x, y) => session.send('Input.dispatchTouchEvent', {
    type: 'touch' + type, touchPoints: [{ id, x, y }],
  });
  await page.goto(site.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
  await page.locator('#boot').waitFor({ state: 'detached', timeout: 60000 });
  await page.evaluate(() => game.pressControl('menu.title.ride'));
  await page.waitForFunction(() => game.core.screen().moment === 'teach_ride');
  const tap = async (id, pointer) => {
    const [x, y] = await page.evaluate(id => {
      const c = game.controls().find(c => c.id === id && c.enabled);
      return [c.x + c.width / 2, c.y + c.height / 2];
    }, id);
    await touch('Start', pointer, x, y);
    await touch('End', pointer, x, y);
  };
  await page.waitForFunction(() => game.controls().some(c => c.id === 'pause' && c.enabled));
  await tap('pause', 8);
  await page.waitForFunction(() => game.controls().some(c => c.id === 'run.pause.resume' && c.enabled));
  // Hold the right thumb below the pause buttons, then resume with the other hand.
  await touch('Start', 1, 340, 829);
  await tap('run.pause.resume', 9);
  await page.waitForFunction(() => !game.core.state().run.pause);
  await touch('Move', 1, 244, 719);
  await page.waitForFunction(() => game.core.state().rider.facing === -1);
  assert.deepEqual(await page.evaluate(() => [game.core.screen().moment, game.core.state().rider.steer,
    game.core.ui().lessonsSeen.includes('run.teach.ride')]), ['teach_ride', { x: 0, y: 0 }, false]);
  await touch('End', 1, 244, 719);
  // Bring the first pickup into the movement lesson; use the real pickup, hand and card handlers.
  await page.evaluate(() => {
    const s = game.core.state();
    s.field.gems.push({ id: s.nextId.gem++, pos: { ...s.rider.pos }, xp: game.core.data.number('xp_first'), tier: 0 });
  });
  await page.waitForFunction(() => game.core.ui().handMoment?.name === 'rest' &&
    game.controls().some(c => c.id === 'card:1' && c.enabled));
  await touch('Start', 2, 25, 738);
  await touch('Move', 2, 100, 700);
  await tap('card:1', 3);
  await page.waitForFunction(() => !game.core.state().run.overlay, null, { timeout: 5000 });
  await page.waitForFunction(() => game.core.screen().moment === 'teach_ride');
  await touch('Move', 2, 155, 735);
  await page.waitForFunction(() => game.core.state().rider.pos.x > 0 && game.core.screen().id === 'hud');
  await touch('Start', 5, 330, 650);
  await touch('Move', 5, 254, 620);
  await page.waitForFunction(() => {
    const r = game.core.state().rider;
    return r.steer.x > 0 && r.facing === -1 && game.core.ui().lessonsSeen.includes('run.teach.ride');
  });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  console.log('First aim, held-left pick, resumed steering and independent aim passed.');
} finally {
  await browser?.close();
  await site.close();
}
