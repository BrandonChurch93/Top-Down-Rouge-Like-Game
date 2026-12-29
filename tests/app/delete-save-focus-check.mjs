// node tests/app/delete-save-focus-check.mjs [--keys|--pad]
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null, hmr: false },
  plugins: [{
    name: 'delete-save-focus',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs'))
        return code.replace('await game.ready;', 'await game.ready; Object.assign(window, { game, saves });');
    },
    transformIndexHtml: { order: 'pre', handler: html => html.replace('/src/app/main.ts', '/tools/local-play/player.mjs') },
  }],
});
let browser;
async function check() {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.AudioContext = undefined;
    window.button = -1;
    Object.defineProperty(navigator, 'getGamepads', { value: () => window.button === 'gone' ? [] : [{
      connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === window.button, value: Number(i === window.button) })),
    }] });
  });
  await page.goto(site.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.game && !document.getElementById('boot'));
  await page.evaluate(() => saves.changeAccount(wallet => { wallet.gold = 37; }));
  const hold = button => page.evaluate(async value => {
    window.button = value;
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  }, button);
  const press = async id => {
    await page.waitForFunction(id => game.controls().some(c => c.id === id && c.enabled), id);
    assert.equal(await page.evaluate(id => game.pressControl(id), id), true, id);
  };
  const arm = async () => {
    await press('menu.common.continue');
    await page.waitForFunction(() => game.controls().some(c => c.id === 'menu.save.delete_btn' && c.enabled));
    if (await page.evaluate(() => game.focus() !== 'menu.save.delete_btn')) await hold(15);
    await hold(-1);
    assert.equal(await page.evaluate(() => game.focus()), 'menu.save.delete_btn');
  };
  await press('settings');
  if (process.argv.includes('--keys')) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
    const open = async () => {
      await press('menu.common.continue');
      await page.waitForFunction(() => game.controls().some(c => c.id === 'menu.save.delete_btn' && c.enabled));
      if (await page.evaluate(() => game.focus() !== 'menu.save.delete_btn')) await page.keyboard.press('ArrowRight');
      assert.equal(await page.evaluate(() => game.focus()), 'menu.save.delete_btn');
    };
    const gold = () => page.evaluate(() => saves.account().gold);
    const interrupt = async key => {
      await open();
      await page.keyboard.down(key);
      assert.equal(await gold(), 37);
      const tab = await context.newPage();
      await tab.bringToFront();
      assert.equal(await page.evaluate(() => document.hasFocus()), false);
      await page.bringToFront();
      await page.keyboard.up(key);
      await tab.close();
      assert.equal(await gold(), 37);
      assert.deepEqual(await page.evaluate(() => game.screen()), { id: 'delete_save', moment: 'step1' });
    };
    await press('menu.settings.group_save');
    await press('menu.settings.delete');
    await interrupt('Enter');
    await interrupt('Space');
    await page.keyboard.press('Escape');
    await page.evaluate(async () => {
      const { ROW, ownKeys, codeCap } = await import('/src/app/inputs/keyboard.ts');
      const { slotControl } = await import('/src/ui/binders/remap_keys.ts');
      const core = game.core;
      core.act('menu.settings.group_controls');
      core.act('menu.settings.key_bindings.label');
      const slot = ownKeys()[ROW.pause].findIndex(cap => cap !== codeCap('Escape'));
      core.act(slotControl(ROW.pause, slot));
      core.heard(codeCap('Space'));
      if (core.bindings().keyboard?.[ROW.pause]?.[slot] !== codeCap('Space')) throw Error('Pause binding not set');
      core.act('back');
    });
    await press('menu.settings.group_save');
    await press('menu.settings.delete');
    await interrupt('Space');
    await open();
    await page.keyboard.down('Enter');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.up('Enter');
    assert.equal(await gold(), 37);
    assert.equal(await page.evaluate(() => game.focus()), 'menu.common.cancel');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.down('Space');
    assert.equal(await gold(), 37);
    await page.keyboard.up('Space');
    assert.equal(await page.evaluate(() => game.screen().id), 'title');
    assert.equal(await gold(), 0);
    return;
  }
  for (const id of ['menu.settings.group_save', 'menu.settings.delete']) await press(id);
  await arm();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
  const other = await context.newPage();
  await other.bringToFront();
  assert.equal(await page.evaluate(() => document.hasFocus()), false);
  await hold(0);
  await hold(-1);
  await hold(0);
  await page.bringToFront();
  await hold(0);
  await hold(-1);
  assert.equal(await page.evaluate(() => saves.account().gold), 37);
  assert.deepEqual(await page.evaluate(() => game.screen()), { id: 'delete_save', moment: 'step1' });
  await arm();
  await hold(0);
  assert.equal(await page.evaluate(() => saves.account().gold), 37);
  await hold('gone');
  await hold(0);
  await hold(-1);
  assert.equal(await page.evaluate(() => saves.account().gold), 37);
  assert.equal(await page.evaluate(() => game.focus()), 'menu.save.delete_btn');
  // The same device can disappear and return between two samples.
  await hold(0);
  await page.evaluate(() => window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'), {
    gamepad: { index: 0, id: 'Xbox Wireless Controller', connected: false },
  })));
  await hold(-1);
  assert.equal(await page.evaluate(() => saves.account().gold), 37);
  await hold(0);
  assert.equal(await page.evaluate(() => saves.account().gold), 37);
  await hold(-1);
  assert.equal(await page.evaluate(() => game.screen().id), 'title');
  assert.equal(await page.evaluate(() => saves.account().gold), 0);
  if (process.argv.includes('--pad')) return;

  // The second profile buys a weapon, then imports its pre-purchase campaign.
  await page.evaluate(async () => {
    await saves.changeAccount(wallet => { wallet.rides = 1; wallet.gold = 500; });
    await saves.retry();
  });
  await page.reload();
  await page.waitForFunction(() => window.game && !document.getElementById('boot'));
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
  const price = await page.evaluate(async () => {
    window.original = saves.exportCode();
    const { itemOf } = await import('/src/ui/binders/store.ts');
    return itemOf('knight_lance').price;
  });
  const switchAway = async () => {
    const tab = await context.newPage();
    await tab.bringToFront();
    assert.equal(await page.evaluate(() => document.hasFocus()), false);
    await hold(0);
    await hold(-1);
    await hold(0);
    await page.bringToFront();
    await hold(-1);
    await tab.close();
  };
  const armBuy = async () => {
    await press('menu.store.buy');
    await page.waitForFunction(() => game.controls().some(c => c.id === 'menu.store.buy.confirm' && c.enabled));
    if (await page.evaluate(() => game.focus() !== 'menu.store.buy.confirm')) await hold(15);
    await hold(-1);
    assert.equal(await page.evaluate(() => game.focus()), 'menu.store.buy.confirm');
  };
  for (const id of ['menu.title.main_menu', 'menu.main.store', 'menu.store.item.knight_lance']) await press(id);
  await armBuy();
  await switchAway();
  assert.equal(await page.evaluate(() => saves.account().gold), 500);
  assert.equal(await page.evaluate(() => game.screen().id), 'store');
  await armBuy();
  await page.evaluate(() => {
    const child = document.createElement('button');
    document.body.append(child);
    child.focus();
    child.remove();
  });
  assert.equal(await page.evaluate(() => game.focus()), 'menu.store.buy.confirm');
  await hold(0);
  await hold(-1);
  assert.equal(await page.evaluate(() => saves.account().gold), 500 - price);
  await page.keyboard.press('Escape');
  for (const id of ['settings', 'menu.settings.group_save', 'menu.settings.import']) await press(id);
  assert.equal(await page.evaluate(() => game.core.paste(window.original)), true);
  await press('menu.common.continue');
  await page.waitForFunction(() => game.screen().moment === 'preview_valid');
  await switchAway();
  assert.equal(await page.evaluate(() => saves.account().gold), 500 - price);
  assert.equal(await page.evaluate(() => {
    const view = game.core.view();
    return view.pasted === window.original && view.facts === null;
  }), true);
  await press('menu.common.continue');
  await press('menu.save.import_btn');
  assert.equal(await page.evaluate(() => saves.account().gold), 500);
}
try {
  await check();
} finally {
  await browser?.close();
  await site.close();
}
