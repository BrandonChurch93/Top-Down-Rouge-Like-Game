// node tests/app/la4-found-check.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'return-to-wastes',
    transform(code, id) {
      if (id.endsWith('/src/app/main.ts')) return code.replace('await saves.open();', `
        await saves.open();
        await saves.changeAccount(a => {
          a.rides = 32;
          for (const land of ['LA1','LA2','LA3']) a.clears[land] = [1,2,3,4,5,6,7,8,9,10];
          a.clears.LA4 = [1,2];
        });`);
    },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path, args: ['--enable-unsafe-swiftshader'] });
  for (const take of [true, false]) {
    const page = await browser.newPage();
    page.setDefaultTimeout(30000);
    let pending;
    await page.route('**/assets/items/cinder_hatchets.webp*', route => { pending = route; });
    await page.goto(site.resolvedUrls.local[0] + '?mode=live', { waitUntil: 'domcontentloaded' });
    page.on('pageerror', e => console.error(e.message));
    await page.evaluate(() => window.showcase.ready);
    const click = async id => {
      const point = await page.waitForFunction(key => {
        const b = game.controls().find(c => c.enabled && c.id === key);
        if (!b) return false;
        const canvas = document.getElementById('stage'), rect = canvas.getBoundingClientRect();
        return [rect.left + rect.width * (b.x+b.width/2)/canvas.width,
          rect.top + rect.height * (b.y+b.height/2)/canvas.height];
      }, id);
      await page.mouse.click(...await point.jsonValue());
      console.log(id, await page.evaluate(() => game.core.screen().id));
    };
    for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.land.LA4', 'menu.map.enter', 'seal_3', 'menu.land.start',
      'menu.loadout.ride_out']) await click(id);
    await page.waitForFunction(() => game.core.state()?.clock.tick > 2);
    assert.equal(await page.evaluate(() => game.core.state().meta.start.loan), 'cinder_hatchets');
    const cards = await page.evaluate(async () => {
      const { resumeSim, buildModules } = await import('/src/sim/index.ts');
      const c = game.core, s = c.state(), { modules, ctx } = resumeSim(s, buildModules());
      modules.cards.gainXp(s, ctx, modules.cards.xpForNextLevel(s, ctx), 'gem');
      c.step();
      return s.run.overlay.cards.map(card => card.item);
    });
    assert.ok(cards.includes('cinder_hatchets'));
    const index = cards.findIndex(id => (id === 'cinder_hatchets') === take);
    await page.waitForFunction(i => game.shownTexts().includes('Found') &&
      game.shownTexts().includes('Cinder Hatchets') &&
      game.controls().some(c => c.id === 'card:' + i && c.enabled) &&
      game.core.ui().handMoment?.name !== 'entrance', index);
    assert.ok(pending);
    const tick = await page.evaluate(() => game.core.state().clock.tick);
    await click('card:' + index);
    await page.waitForFunction(t => !game.core.state().run.overlay && game.core.state().clock.tick > t + 5, tick);
    const items = await page.evaluate(() => {
      const b = game.core.state().build;
      return [...b.weapons, ...b.relics].map(slot => slot.item);
    });
    assert.equal(items.includes('cinder_hatchets'), take);
    assert.ok(items.includes(cards[index]));
    if (take) await page.waitForFunction(() => game.core.state().build.weapons.some(
      slot => slot.item === 'cinder_hatchets' && slot.own.hatchets?.length));
    console.log(take ? 'Took Cinder Hatchets and fired' : 'Chose another card and resumed', items);
    await pending.continue();
    await page.close();
  }
} finally {
  await browser?.close();
  await site.close();
}
