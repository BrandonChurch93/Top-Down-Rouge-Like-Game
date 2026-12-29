// node tests/app/title-resume-chest-check.mjs [private screenshot path]
// node tests/app/title-resume-chest-check.mjs --closed
// A fresh player tab, not a replay or an already-open reward.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const closed = process.argv[2] === '--closed';
const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null, hmr: false },
  plugins: [{
    name: 'title-resume-chest-check',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;',
        'await game.ready; window.game = game; window.readRun = () => saves.run().state;');
    },
    transformIndexHtml: { order: 'pre', handler: html => html.replace('/src/app/main.ts', '/tools/local-play/player.mjs') },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const profile = await browser.newContext({ hasTouch: closed, viewport: { width: 1280, height: 720 } });
  async function press(page, id) {
    await page.waitForFunction(id => window.game && !document.getElementById('boot') &&
      game.controls().some(c => c.id === id && c.enabled), id);
    const point = await page.evaluate(id => {
      const button = game.controls().find(c => c.id === id && c.enabled);
      const canvas = document.getElementById('stage'), rect = canvas.getBoundingClientRect();
      return [rect.x + rect.width * (button.x + button.width/2) / canvas.width,
        rect.y + rect.height * (button.y + button.height/2) / canvas.height];
    }, id);
    if (closed) await page.touchscreen.tap(...point);
    else await page.mouse.click(...point);
  }
  const url = site.resolvedUrls.local[0], first = await profile.newPage();
  await first.goto(url, { waitUntil: 'domcontentloaded' });
  await press(first, 'menu.title.ride');
  await first.waitForFunction(() => {
    const s = game.core.state();
    return s && s.clock.tick > 95 && s.enemies.length && !s.run.overlay;
  });
  if (closed) await first.evaluate(async () => {
    // Stage only the drop. Save before contact; reveal, rewards and input all run live.
    const { buildModules, SimCtx } = await import('/src/sim/index.ts');
    const state = game.core.state(), modules = buildModules();
    modules.chests.drop(state, new SimCtx(state, game.core.data, modules), { ...state.rider.pos }, 'elite');
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
  });
  await first.goto('about:blank');
  await first.close();

  const next = await profile.newPage(), held = [];
  const painting = closed ? /\/chest\.front\.closed\.webp(?:\?|$)/ : /\/chest\.front\.open\.webp(?:\?|$)/;
  let replies = 0;
  next.on('response', response => { if (painting.test(response.url())) replies++; });
  await next.route(painting, route => { held.push(route); });
  await next.goto(url, { waitUntil: 'domcontentloaded' });
  await next.waitForFunction(() => window.game?.laid() === 'title/returning_main');
  const saved = await next.evaluate(() => {
    const s = window.readRun();
    return { tick: s.clock.tick, enemies: s.enemies.length, overlay: s.run.overlay, chests: s.field.chests.length };
  });
  assert(saved.tick > 95 && saved.enemies > 0 && saved.overlay === null);
  assert.equal(saved.chests, Number(closed));
  await press(next, 'menu.title.resume');
  await next.waitForFunction(() => game.core.state()?.run.pause, null, { timeout: closed ? 10_000 : 30_000 });
  if (closed) {
    const width = async () => {
      const { committedKit } = await import('/src/ui/paint.ts');
      return committedKit().texture('assets/ui/kit/chest.front.closed.webp')?.width;
    };
    assert.equal(await next.evaluate(width), 320);
    await press(next, 'run.pause.resume');
    await press(next, 'run.chest.skip');
    await next.waitForFunction(() => game.controls().some(c => c.id === 'run.chest.collect' && c.enabled));
    const before = await next.evaluate(() => {
      const s = game.core.state();
      return { gold: s.gold.collected, tick: s.clock.tick, places: s.run.overlay.places };
    });
    assert(before.places.length > 0);
    await press(next, 'run.chest.collect');
    await next.waitForFunction(({ gold, tick }) => {
      const s = game.core.state();
      return !s.run.overlay && s.clock.tick > tick && s.gold.collected > gold && s.gold.lines.chest_gold > 0;
    }, before);
    assert.equal(replies, 0);
    assert(held.length > 0);
    await held.at(-1).continue();
    await next.waitForFunction(async () => {
      const { committedKit } = await import('/src/ui/paint.ts');
      return committedKit().texture('assets/ui/kit/chest.front.closed.webp')?.width === 860;
    });
    console.log('Touch Collect paid the first chest before its full closed painting arrived.', before);
  } else {
    assert.equal(held.length, 0, 'Title must not start a future reveal before Resume');
    const start = await next.evaluate(() => {
      const s = game.core.state();
      return { tick: s.clock.tick, x: s.rider.pos.x };
    });
    assert.equal(start.tick, saved.tick);
    await press(next, 'run.pause.resume');
    await next.keyboard.down('KeyD');
    await next.waitForFunction(({ tick, x }) => {
      const s = game.core.state();
      return !s.run.pause && !s.run.overlay && s.clock.tick > tick + 30 && s.rider.pos.x > x;
    }, start);
    await next.keyboard.up('KeyD');
    assert.equal(held.length, 1, 'the live ride starts the reveal download without waiting for it');
    assert.equal(replies, 0);
    if (process.argv[2]) await next.screenshot({ path: process.argv[2] });
    console.log('Title Resume restored combat and steering with the open chest pending.', saved);
  }
} finally {
  await browser?.close();
  await site.close();
}
