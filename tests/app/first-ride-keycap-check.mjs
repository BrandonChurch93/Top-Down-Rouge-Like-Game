// node tests/app/first-ride-keycap-check.mjs
// Fresh local profile. Start and steer with the keyboard, not the tool's
// pressControl shortcut (which can bypass a real Ride's pending artwork).
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null, hmr: false },
  plugins: [{
    name: 'first-ride-keycap',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;', 'await game.ready; window.game = game;');
    },
    transformIndexHtml: { order: 'pre', handler: html => html.replace('/src/app/main.ts', '/tools/local-play/player.mjs') },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage({ viewport: { width: 1024, height: 576 } });
  const held = [];
  await page.route('**/kit/key.square.webp*', route => { held.push(route); });
  await page.goto(site.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.game?.laid() === 'title/first_ride' && !document.getElementById('boot'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => game.screen().id === 'teach_captions' && game.core.state()?.clock.tick > 0);
  assert.equal(held.length, 1, 'the WASD cap should still be pending during the lesson');
  const before = await page.evaluate(() => {
    const { clock, rider } = game.core.state();
    return { tick: clock.tick, x: rider.pos.x };
  });
  await page.keyboard.down('d');
  await page.waitForFunction(({ tick, x }) => {
    const state = game.core.state();
    return state.clock.tick > tick && state.rider.pos.x > x && game.screen().id === 'hud';
  }, before);
  await page.keyboard.up('d');
  assert.equal(held.length, 1, 'no replacement request before steering');
  await held[0].continue();
  console.log('First Ride entered the lesson and D moved the rider into play before the WASD keycap arrived.');
} finally {
  await browser?.close();
  await site.close();
}
