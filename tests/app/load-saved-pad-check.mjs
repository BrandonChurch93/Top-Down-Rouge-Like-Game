// node tests/app/load-saved-pad-check.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true },
  server: { host: '127.0.0.1', watch: null } });
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.route('**/prompt', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
  await page.goto(site.resolvedUrls.local[0] + 'prompt');
  await page.evaluate(async () => {
    const { loadSavedPrompt } = await import('/src/app/load-saved-prompt.ts');
    window.promptUI = loadSavedPrompt();
  });

  const { createCore } = await site.ssrLoadModule('/src/app/core.ts');
  const { windowOf, quietField, SEED } = await site.ssrLoadModule('/tests/app/helpers.ts');
  const { faultyDoor, lastingStore } = await site.ssrLoadModule('/tests/app/save/kit.ts');
  const { browser: tabs, openPage, until } = await site.ssrLoadModule('/tests/app/save/web.ts');
  const web = tabs(), store = lastingStore();
  async function save(gold) {
    const other = await openPage(store.door(), web.tab());
    await other.saves.changeAccount(wallet => { wallet.gold = gold; });
    other.tab.end();
  }
  await save(1);
  const door = faultyDoor(store.door());
  door.failWrites = true;
  const { saves } = await openPage(door, web.tab());
  await saves.changeAccount(wallet => { wallet.gold = 2; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField,
    confirmLoadSaved: screen => page.evaluate(id => window.promptUI.ask(id), screen) });
  await save(3);
  core.act('menu.title.ride');
  for (let i = 0; i < 1200 && core.screen().id !== 'hud'; i++) core.step();
  core.act('pause');
  core.step();
  assert.equal(core.screen().id, 'pause');
  const ride = core.state();
  door.failWrites = false;
  core.act('menu.save.retry');
  assert.equal((await saves.retry()).why, 'moved');
  core.act('menu.save.load_saved');
  await page.locator('dialog.load-saved').waitFor();
  await page.keyboard.press('ArrowRight');
  const result = await page.evaluate(() => {
    const ui = window.promptUI;
    const sample = (button, index = 0, id = 'same') => ({ index, id, connected: true, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === button })) });
    const [cancel, load] = document.querySelectorAll('dialog button');
    const focused = button => ui.active() && document.activeElement === button;
    ui.poll(sample(), {});
    const keyboard = focused(load);
    ui.disconnect({ ...sample(null, 1), connected: false });
    const unrelated = focused(load);
    ui.poll(undefined, {});
    const lost = focused(cancel);
    ui.poll(sample(), {});
    ui.poll(sample(15), {});
    ui.poll(sample(), {});
    const armed = focused(load);
    // No empty sample between the old pad and its replacement of the same model.
    ui.disconnect({ ...sample(), connected: false });
    ui.disconnect(sample(0));
    ui.poll(sample(0), {});
    const protectedRide = focused(cancel);
    ui.poll(sample(), {});
    ui.poll(sample(15), {});
    const navigated = focused(load);
    ui.disconnect(sample(0));
    ui.poll(sample(0), {});
    const arrival = focused(cancel);
    ui.poll(sample(), {});
    ui.poll(sample(15), {});
    ui.poll(sample(0, 0, 'replacement'), {});
    const replaced = focused(cancel);
    ui.poll(sample(null, 0, 'replacement'), {});
    ui.poll(sample(1, 0, 'replacement'), {});
    return { keyboard, unrelated, lost, armed, protectedRide, navigated, arrival, replaced, closed: !ui.active() };
  });
  for (const [step, passed] of Object.entries(result)) assert.equal(passed, true, step);
  await until(() => !core.shut('run.pause.resume'), 'Back released Pause');
  core.step();
  assert.equal(core.state(), ride);
  assert.equal(saves.account().gold, 2);
  assert.equal(core.saveChanged(), true);

  const dialog = page.locator('dialog.load-saved');
  // Let switching tabs really blur the page instead of emulating permanent focus.
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
  await page.keyboard.down('Enter');
  core.act('menu.save.load_saved');
  await dialog.waitFor();
  await page.keyboard.press('ArrowRight');
  await page.evaluate(() => {
    window.samplePad = button => window.promptUI.poll({ index: 0, id: 'same', axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === button })) }, {});
    window.samplePad();
  });
  const other = await context.newPage();
  await other.bringToFront();
  assert.equal(await page.evaluate(() => document.hasFocus()), false);
  await page.evaluate(() => window.samplePad(0));
  assert.equal(await dialog.isVisible(), true, 'background Confirm must not answer the prompt');
  await page.bringToFront();
  await page.evaluate(() => window.samplePad(0));
  await page.keyboard.down('Enter'); // Repeat of the opening key.
  await page.keyboard.up('Enter');
  const safe = () => dialog.evaluate(el => document.activeElement === el.querySelector('button'));
  assert.equal(await safe(), true);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.down('Space');
  await other.close();
  const next = await context.newPage();
  await next.bringToFront();
  assert.equal(await page.evaluate(() => document.hasFocus()), false);
  await page.bringToFront();
  await page.keyboard.up('Space');
  assert.equal(await safe(), true);
  assert.equal(core.state(), ride);
  assert.equal(saves.account().gold, 2);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await dialog.waitFor({ state: 'detached' });
  await until(() => saves.status() === 'saved' && !core.shut('run.pause.settings'), 'fresh confirmation');
  core.step();
  assert.equal(core.screen().id, 'main_menu');
  assert.equal(saves.account().gold, 3);
} finally {
  await browser?.close();
  await site.close();
}
