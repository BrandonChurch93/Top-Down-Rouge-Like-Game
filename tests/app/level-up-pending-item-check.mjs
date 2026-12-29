// node tests/app/level-up-pending-item-check.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  const requests = [];
  await page.route('**/items/spiked_flail.webp*', route => { requests.push(route); });
  await page.goto(site.resolvedUrls.local[0] + '?mode=live', { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    await window.showcase.ready;
    game.seedNextRun(5);
    game.pressControl('menu.title.ride');
  });
  await page.waitForFunction(() => game.core.state()?.clock.tick > 1);
  await page.evaluate(async () => {
    const { resumeSim, buildModules } = await import('/src/sim/index.ts');
    const state = game.core.state();
    const { modules, ctx } = resumeSim(state, buildModules());
    modules.cards.gainXp(state, ctx, modules.cards.xpForNextLevel(state, ctx), 'gem');
  });
  const card = await page.waitForFunction(() => {
    const state = game.core.state(), hand = state.run.overlay;
    if (hand?.kind !== 'hand' || state.run.gateTick < hand.inputFrom) return false;
    const index = hand.cards.findIndex(c => c.item === 'spiked_flail' && c.isNew);
    const button = game.controls().find(c => c.id === 'card:' + index && c.enabled);
    if (!button) return false;
    const canvas = document.getElementById('stage'), rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + rect.width * (button.x + button.width / 2) / canvas.width,
      y: rect.top + rect.height * (button.y + button.height / 2) / canvas.height,
      tick: state.clock.tick,
    };
  });
  const { x, y, tick } = await card.jsonValue();
  assert.equal(requests.length, 1);
  await page.mouse.click(x, y);
  await page.waitForFunction(before => {
    const state = game.core.state();
    return !state.run.overlay && state.clock.tick > before &&
      state.build.weapons.some(w => w.item === 'spiked_flail' && w.rank === 1);
  }, tick);
  assert.equal(requests.length, 1, 'The pick must not wait for a retry');
  const hasTile = async () => {
    const { committedKit } = await import('/src/ui/paint.ts');
    return !!committedKit().texture('assets/items/spiked_flail.webp');
  };
  assert.equal(await page.evaluate(hasTile), false);
  await requests[0].continue();
  await page.waitForFunction(hasTile);
  assert.equal(requests.length, 1);
  console.log('Live Ride and first pick resumed combat with the Flail tile pending; one request recovered.');
} finally {
  await browser?.close();
  await site.close();
}
