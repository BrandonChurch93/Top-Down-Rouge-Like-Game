// node tests/app/found-presentation-check.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'observe-live-save',
    transform(code, id) {
      if (id.endsWith('/src/app/main.ts')) return code.replace('await saves.open();', 'await saves.open(); window.db = saves;');
    },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path, args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  await page.goto(site.resolvedUrls.local[0] + '?mode=live', { waitUntil: 'domcontentloaded' });
  const early = await page.evaluate(async () => {
    await window.showcase.ready;
    const { resumeSim, buildModules } = await import('/src/sim/index.ts');
    await db.changeAccount(a => { a.rides = 4; a.clears.LA1 = [1, 2, 3, 4]; });
    const c = game.core;
    c.rideAt('LA1.5');
    const s = c.state(), { modules, ctx } = resumeSim(s, buildModules());
    modules.cards.gainXp(s, ctx, modules.cards.xpForNextLevel(s, ctx), 'gem');
    c.step();
    const lights = c.ui().handMoment.parts.cards.map(card => card.light);
    const snapshot = c.away();
    await db.leave(snapshot.state, snapshot.why);
    return { lights, loan: s.meta.start.loan, revealed: db.account().revealed };
  });
  assert.deepEqual(early, { lights: [0, 0, 0], loan: 'pyre_nova', revealed: [] });
  const reopen = async () => {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.showcase.ready);
    return page.evaluate(() => [db.account().revealed, !!db.run().revealedLoan, db.run().state.run.overlay.cards.map(c => c.item)]);
  };
  const [before, credit, cards] = await reopen();
  assert.deepEqual([before, credit], [[], false]);
  const index = cards.indexOf(early.loan);
  assert.ok(index >= 0);
  const press = async id => {
    await page.waitForFunction(key => game.controls().some(c => c.id === key && c.enabled), id);
    await page.evaluate(key => game.pressControl(key), id);
  };
  const resume = async () => {
    for (const key of ['menu.title.main_menu', 'resume_card', 'menu.resume.resume', 'run.pause.resume']) await press(key);
    await page.waitForFunction(() => game.shownTexts().includes('Found') && db.account().revealed.includes('pyre_nova'));
  };
  await resume();
  assert.deepEqual(await reopen(), [[early.loan], true, cards]);
  await resume();
  const card = await page.waitForFunction(i => {
    const s = game.core.state();
    if (s.run.gateTick < s.run.overlay.inputFrom || game.core.ui().handMoment?.name === 'entrance') return false;
    const b = game.controls().find(c => c.id === 'card:' + i && c.enabled);
    if (!b) return false;
    const canvas = document.getElementById('stage'), rect = canvas.getBoundingClientRect();
    return [rect.left + rect.width * (b.x + b.width / 2) / canvas.width,
      rect.top + rect.height * (b.y + b.height / 2) / canvas.height];
  }, index);
  await page.mouse.click(...await card.jsonValue());
  await page.waitForFunction(() => game.core.state().build.weapons.some(w => w.item === 'pyre_nova' && w.rank === 1));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.evaluate(() => window.showcase.ready);
  assert.deepEqual(await page.evaluate(() => [db.account().revealed, db.run().revealedLoan,
    db.run().state.build.weapons.some(w => w.item === 'pyre_nova' && w.rank === 1)]), [['pyre_nova'], true, true]);
  console.log('Unseen loan stayed locked; resumed Found hand revealed and kept the pick and Results credit.');
} finally {
  await browser?.close();
  await site.close();
}
