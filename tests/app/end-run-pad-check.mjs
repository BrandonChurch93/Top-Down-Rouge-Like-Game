// node tests/app/end-run-pad-check.mjs [--end-keys|--abandon-keys]
// Disposable player origin. Only the physical controller is simulated.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'end-run-pad',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs'))
        return code.replace('await game.ready;', 'await game.ready; window.game = game; window.hasRun = () => saves.hasRun();');
    },
    transformIndexHtml: { order: 'pre', handler: html => html.replace('/src/app/main.ts', '/tools/local-play/player.mjs') },
  }],
});
let browser;
async function check() {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage();
  await page.goto(site.resolvedUrls.local[0]);
  await page.locator('#boot').waitFor({ state: 'detached' });
  const press = async id => {
    await page.waitForFunction(id => game.controls().some(c => c.id === id && c.enabled), id);
    await page.evaluate(id => game.pressControl(id), id);
  };
  for (const id of ['menu.title.ride', 'pause']) await press(id);
  const abandon = process.argv.includes('--abandon-keys');
  if (abandon || process.argv.includes('--end-keys')) {
    const target = abandon ? 'menu.abandon.action' : 'run.pause.leave_end_btn';
    const prompt = abandon ? 'abandon_confirm' : 'end_run_confirm';
    const open = async () => {
      if (abandon) await press('menu.resume.abandon');
      else {
        await press('run.pause.leave');
        await press('run.pause.leave_end_btn');
      }
      await page.waitForFunction(id => game.screen().id === id && game.controls().length > 0, prompt);
      const selected = () => page.evaluate(id => game.focus() === id, target);
      for (let n = 0; n < 4 && !await selected(); n++) await page.keyboard.press('ArrowDown');
      assert.ok(await selected());
    };
    if (abandon) for (const id of ['run.pause.leave', 'run.pause.leave_save_btn', 'resume_card']) await press(id);
    const hold = async key => {
      await page.keyboard.down(key);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      assert.ok(await page.evaluate(id => game.screen().id === id && hasRun(), prompt));
    };
    for (const key of ['Enter', 'Space']) {
      await open();
      await hold(key);
      await page.evaluate(() => {
        window.dispatchEvent(new Event('blur'));
        window.dispatchEvent(new Event('focus'));
      });
      await page.keyboard.up(key);
      await page.waitForFunction(id => game.screen().id === id, abandon ? 'resume_panel' : 'pause');
      assert.ok(await page.evaluate(() => hasRun()));
    }
    await open();
    await hold('Enter');
    await page.keyboard.up('Enter');
    await page.waitForFunction(() => game.screen().id === 'main_menu' && !hasRun());
    return;
  }
  for (const id of ['run.pause.leave', 'run.pause.leave_end_btn']) await press(id);
  await page.waitForFunction(() => game.screen().id === 'end_run_confirm' && game.controls().length > 0);
  await page.evaluate(() => {
    window.ride = game.core.state();
    navigator.getGamepads = () => {
      window.samples++;
      return window.button === 'gone' ? [] : [{
        id: 'Xbox', index: 0, mapping: 'standard', connected: true, axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === window.button, value: Number(i === window.button) })),
      }];
    };
  });
  const sample = async button => {
    await page.evaluate(button => { window.button = button; window.samples = 0; }, button);
    await page.waitForFunction(() => window.samples >= 4);
  };
  const intact = () => page.evaluate(() => game.core.state() === window.ride && hasRun() && !window.ride.run.end);
  const holdEnd = async () => {
    await sample(null);
    if (!await page.evaluate(() => game.focus() === 'run.pause.leave_end_btn')) {
      await sample(13);
      await sample(null);
    }
    assert.equal(await page.evaluate(() => game.focus()), 'run.pause.leave_end_btn');
    await sample(0);
    assert.ok(await intact());
    assert.equal(await page.evaluate(() => game.screen().id), 'end_run_confirm');
  };
  await holdEnd();
  await sample('gone');
  await page.waitForFunction(() => game.screen().id === 'controller_lost');
  await sample(0);
  await sample(null);
  assert.ok(await intact());
  await press('run.ctrl.lost_resume');
  await page.waitForFunction(() => game.screen().id === 'end_run_confirm');
  assert.ok(await intact());
  await holdEnd();
  await sample(null);
  await page.waitForFunction(() => game.screen().id === 'main_menu');
  assert.equal(await page.evaluate(() => hasRun()), false);
}
try {
  await check();
} finally {
  await browser?.close();
  await site.close();
}
