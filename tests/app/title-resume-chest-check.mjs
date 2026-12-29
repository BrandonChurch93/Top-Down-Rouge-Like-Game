// node tests/app/title-resume-chest-check.mjs [private screenshot path]
// A fresh player tab, not a replay or an already-open reward.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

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
  const profile = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  async function press(page, id) {
    await page.waitForFunction(id => window.game && !document.getElementById('boot') &&
      game.controls().some(c => c.id === id && c.enabled), id);
    const point = await page.evaluate(id => {
      const button = game.controls().find(c => c.id === id && c.enabled);
      const canvas = document.getElementById('stage'), rect = canvas.getBoundingClientRect();
      return [rect.x + rect.width * (button.x + button.width/2) / canvas.width,
        rect.y + rect.height * (button.y + button.height/2) / canvas.height];
    }, id);
    await page.mouse.click(...point);
  }
  const url = site.resolvedUrls.local[0], first = await profile.newPage();
  await first.goto(url, { waitUntil: 'domcontentloaded' });
  await press(first, 'menu.title.ride');
  await first.waitForFunction(() => {
    const s = game.core.state();
    return s && s.clock.tick > 95 && s.enemies.length && !s.run.overlay;
  });
  await first.goto('about:blank');
  await first.close();

  const next = await profile.newPage(), held = [];
  const open = /\/chest\.front\.open\.webp(?:\?|$)/;
  let replies = 0;
  next.on('response', response => { if (open.test(response.url())) replies++; });
  await next.route(open, route => { held.push(route); });
  await next.goto(url, { waitUntil: 'domcontentloaded' });
  await next.waitForFunction(() => window.game?.laid() === 'title/returning_main');
  const saved = await next.evaluate(() => {
    const s = window.readRun();
    return { tick: s.clock.tick, enemies: s.enemies.length, overlay: s.run.overlay, chests: s.field.chests.length };
  });
  assert(saved.tick > 95 && saved.enemies > 0 && saved.overlay === null && !saved.chests);
  await press(next, 'menu.title.resume');
  await next.waitForFunction(() => game.core.state()?.run.pause);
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
} finally {
  await browser?.close();
  await site.close();
}
