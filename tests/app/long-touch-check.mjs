// node tests/app/long-touch-check.mjs
// Headless Chromium emits the native menu request but does not draw the OS popup.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'long-touch',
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, hasTouch: true, isMobile: true });
  const cdp = await page.context().newCDPSession(page);
  await page.goto(site.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({ state: 'detached' });
  await page.evaluate(() => {
    window.addEventListener('contextmenu', e => {
      if (e.isTrusted && e.target.id === 'stage') window.menuBlocked = e.defaultPrevented;
    });
    game.pressControl('menu.title.ride');
  });
  await page.waitForFunction(() => game.screen().id === 'hud');
  const touch = (type, x) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: x ? [{ id: 1, x, y: 540 }] : [],
  });
  const state = () => page.evaluate(async () => {
    for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
    return { screen: game.screen().id, steer: game.core.state().rider.steer, blocked: window.menuBlocked };
  });
  await touch('touchStart', 250);
  await page.waitForTimeout(800);
  await touch('touchMove', 390);
  await page.mouse.click(390, 540, { button: 'right' });
  const drag = await state();
  assert.equal(drag.blocked, true);
  assert.ok(drag.steer.x > 0);
  await touch('touchEnd');
  assert.deepEqual((await state()).steer, { x: 0, y: 0 });
  const [x, y] = await page.evaluate(() => {
    const b = game.controls().find(k => k.id === 'pause');
    const canvas = document.querySelector('#stage'), r = canvas.getBoundingClientRect();
    return [r.left + (b.x + b.width/2)*r.width/canvas.width, r.top + (b.y + b.height/2)*r.height/canvas.height];
  });
  await page.touchscreen.tap(x, y);
  assert.equal((await state()).screen, 'pause');
} finally {
  await browser?.close();
  await site.close();
}
