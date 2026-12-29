// node tests/app/victory-pennant-check.mjs
// A silent pennant must not hold Victory or the next level’s loadout.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'victory-pennant',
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
  const page = await browser.newPage();
  let requests = 0;
  await page.route('**/pennant.victory.webp*', () => { requests++; });
  await page.goto(site.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
  await page.locator('#boot').waitFor({ state: 'detached' });
  await page.evaluate(() => game.pressControl('menu.title.ride'));
  await page.waitForFunction(() => game.core.state()?.clock.tick > 0);
  // Advance the first ride to the final warning. The actual kill, clear,
  // settlement and transition still go through the normal game loop.
  await page.evaluate(() => {
    const core = game.core, state = core.state();
    const { fights } = core.data.level(state.meta.start.level);
    state.fightsDone = fights.slice(0, -1).map((_, index) => index);
    state.clock.wave = Math.round(fights.at(-1).atS * core.data.stepHz) - 1;
    for (let i = 0; i < 3600 && !state.run.end; i++) {
      const boss = state.boss;
      if (boss?.stage === 'fight') {
        const body = state.enemies.find(e => e.id === boss.enemyId);
        if (body) {
          body.hp = 1;
          state.rider.pos.x = body.pos.x - 1;
          state.rider.pos.y = body.pos.y;
        }
      }
      core.step();
    }
  });
  await page.waitForFunction(() => game.screen().id === 'victory');
  const point = await page.waitForFunction(() => {
    const live = id => game.controls().find(b => b.id === id && b.enabled);
    const next = live('run.victory.next');
    if (!next || !live('run.result.main_menu') || game.core.ui().resultsRise) return false;
    const canvas = document.getElementById('stage'), rect = canvas.getBoundingClientRect();
    return [rect.x + (next.x + next.width / 2) * rect.width / canvas.width,
      rect.y + (next.y + next.height / 2) * rect.height / canvas.height];
  }, null, { timeout: 8000 });
  assert.equal(requests, 1, 'The original pennant request is still pending');
  if (process.env.VICTORY_PROOF) await page.screenshot({ path: process.env.VICTORY_PROOF });
  await page.mouse.click(...await point.jsonValue());
  await page.waitForFunction(() => game.screen().id === 'loadout'
    && game.controls().some(b => b.id === 'menu.loadout.ride_out' && b.enabled));
  assert.equal(requests, 1, 'Next Level must not wait for the pennant retry');
  console.log('Victory actions enabled; Next Level reached Loadout with the pennant still pending.');
} finally {
  await browser?.close();
  await site.close();
}
