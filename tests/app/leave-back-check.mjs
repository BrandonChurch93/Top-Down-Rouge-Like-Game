// node tests/app/leave-back-check.mjs — real Back navigation in a disposable browser profile.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null, hmr: false },
  plugins: [{
    name: 'leave-back',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code
        .replace('door: webDoor(', 'door: window.door = webDoor(')
        .replace('await game.ready;', 'await game.ready; Object.assign(window, { game, saves });');
    },
    transformIndexHtml: { order: 'pre', handler: html => html.replace('/src/app/main.ts', '/tools/local-play/player.mjs') },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage();
  await page.addInitScript(() => { window.AudioContext = undefined; });
  const dialogs = [];
  page.on('dialog', async dialog => {
    dialogs.push(dialog.type());
    await dialog.dismiss();
  });
  const open = async () => {
    await page.goto(site.resolvedUrls.local[0]);
    await page.waitForFunction(() => window.game && !document.getElementById('boot'));
  };
  const press = async id => {
    await page.waitForFunction(id => game.controls().some(c => c.id === id && c.enabled), id);
    assert.equal(await page.evaluate(id => game.pressControl(id), id), true);
  };
  const prior = 'data:text/html,Before';
  await page.goto(prior);
  await open();
  await press('menu.title.ride');
  await page.waitForFunction(() => game.core.state()?.clock.tick > 10 && !saves.hasPendingWrites());
  await page.keyboard.down('d');
  await page.waitForFunction(() => game.core.state().clock.tick > 35);
  await page.keyboard.up('d');
  await page.evaluate(() => {
    const write = door.write;
    const wait = new Promise(resolve => { window.release = resolve; });
    door.write = async (...args) => {
      window.writing = true;
      await wait;
      return write(...args);
    };
  });
  await press('pause');
  await page.waitForFunction(() => window.writing);
  await press('run.pause.leave');
  await press('run.pause.leave_save_btn');
  assert.equal(await page.evaluate(() => navigator.userActivation.hasBeenActive), true);
  const tick = await page.evaluate(() => game.core.state().clock.tick);
  await page.goBack({ waitUntil: 'commit', timeout: 2500 }).catch(error => {
    if (!dialogs.length) throw error;
  });
  if (page.url() === prior) {
    await open();
    const stored = await page.evaluate(() => saves.run().state?.clock.tick);
    assert.fail(`Back left without warning: paused at ${tick}, reopened at ${stored}`);
  }
  assert.deepEqual(dialogs, ['beforeunload']);
  await page.evaluate(() => release());
  await page.waitForFunction(() => game.screen().id === 'main_menu' && !saves.hasPendingWrites());
  await page.goBack();
  assert.equal(page.url(), prior);
  assert.deepEqual(dialogs, ['beforeunload'], 'successful leave must not trap Back');
  await open();
  assert.equal(await page.evaluate(() => saves.run().state.clock.tick), tick);
  console.log('Back protected the outstanding Leave checkpoint and exited normally after success:', tick);
} finally {
  await browser?.close();
  await site.close();
}
