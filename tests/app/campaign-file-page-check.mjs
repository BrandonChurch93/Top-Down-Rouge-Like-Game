// node tests/app/campaign-file-page-check.mjs
// A blocked page loses its campaign on reload. Only the downloaded file
// can bring it back; neither the clipboard nor the preview may restore it.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { runtimeView } from '../../src/core/config.mjs';
import { findBrowser } from '../../tools/browser.mjs';

const view = runtimeView(JSON.parse(readFileSync('config/showcase.json')));
const site = await createServer({
  configFile: false, server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'campaign-test-config',
    resolveId(id) { if (id === 'virtual:showcase-config') return '\0' + id; },
    load(id) {
      if (id === '\0virtual:showcase-config') return 'export default ' + JSON.stringify({ ...view, hashes: {}, versions: {} });
    },
  }],
});
const profile = mkdtempSync(join(tmpdir(), 'dk-campaign-'));
let context;
try {
  await site.listen();
  // Block site data in Chromium itself, before the first page opens.
  mkdirSync(join(profile, 'Default'));
  writeFileSync(join(profile, 'Default', 'Preferences'), JSON.stringify({
    profile: { default_content_setting_values: { cookies: 2 } },
  }));
  context = await chromium.launchPersistentContext(profile, {
    executablePath: findBrowser().path, acceptDownloads: true,
    viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  await page.addInitScript(() => {
    window.clip = 'unrelated shopping list';
    window.reads = 0;
    Object.defineProperty(navigator, 'clipboard', { value: {
      async readText() { window.reads++; return window.clip; },
      async writeText(value) { window.clip = value; },
    } });
  });
  await page.goto(site.resolvedUrls.local[0] + '?mode=capture&window=phoneUpright&scene=game&save=page');
  await page.evaluate(async () => {
    await showcase.ready;
    try { void window.localStorage; }
    catch (error) { if (error.name === 'SecurityError') return; throw error; }
    throw Error('Expected Chromium to block storage');
  });
  const press = id => page.evaluate(async id => {
    await game.draw();
    if (!game.pressControl(id)) throw Error(id);
    showcase.advance(75);
    await game.draw();
  }, id);
  const dialog = page.getByRole('dialog');
  const button = name => dialog.getByRole('button', { name });
  const openSave = async action => {
    await press('settings');
    await press('menu.settings.group_save');
    await press(action);
  };
  const tapBox = async () => {
    const [x, y] = await page.evaluate(() => {
      const box = game.controls().find(c => c.id === 'paste_box');
      const canvas = document.querySelector('canvas'), r = canvas.getBoundingClientRect();
      return [r.left + (box.x + box.width / 2) * r.width / canvas.width,
        r.top + (box.y + box.height / 2) * r.height / canvas.height];
    });
    await page.touchscreen.tap(x, y);
    await dialog.waitFor();
  };
  const preview = async () => {
    await button(/continue/i).tap();
    await page.evaluate(async () => { showcase.advance(75); await game.draw(); });
    assert.equal(await page.evaluate(() => game.core.view().facts?.gold), 77);
  };

  // Seed through Import. Reload discards this page's mock clipboard too.
  await page.evaluate(async () => {
    const { createSaves, memoryDoor } = await import('/src/app/save/index.ts');
    const fixture = createSaves({ door: memoryDoor() });
    await fixture.open();
    await fixture.changeAccount(a => { a.gold = 77; a.rides = 1; });
    window.clip = fixture.exportCode();
  });
  await openSave('menu.settings.import');
  await tapBox();
  await preview();
  await press('menu.save.import_btn');
  await openSave('menu.settings.export');
  await dialog.waitFor();
  assert.equal(await dialog.locator('textarea').count(), 0);
  const [download] = await Promise.all([page.waitForEvent('download'), button(/download/i).tap()]);
  const file = join(profile, 'campaign.txt');
  await download.saveAs(file);
  await page.reload();
  await page.evaluate(async () => { await showcase.ready; await game.draw(); });
  const fresh = () => page.evaluate(() => game.controls().some(c => c.id === 'menu.title.ride'));
  assert.ok(await fresh(), 'reload must lose the temporary account');

  const previewFile = async () => {
    await openSave('menu.settings.import');
    await tapBox();
    assert.ok(await page.evaluate(() => window.reads > 0 && !document.querySelector('dialog textarea').value),
      'unrelated clipboard text must not fill the field');
    const [picker] = await Promise.all([page.waitForEvent('filechooser'), button(/open file/i).tap()]);
    await picker.setFiles(file);
    await preview();
  };
  await previewFile();
  await press('menu.common.cancel');
  assert.equal(await page.evaluate(() => game.screen().id), 'settings');
  await press('back');
  assert.ok(await fresh(), 'Cancel must leave the fresh profile intact');
  await previewFile();
  await press('menu.save.import_btn');
  await press('menu.title.main_menu');
  assert.equal(await page.evaluate(() => game.core.view().gold), 77, 'Main must show the restored balance');
} finally {
  await context?.close();
  await site.close();
  rmSync(profile, { recursive: true, force: true });
}
