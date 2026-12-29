// node tests/app/export-manual-page-check.mjs
// Use a temporary browser profile. Neither the attempted write nor the
// player's Copy command touches the host clipboard or prints the code.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { runtimeView } from '../../src/core/config.mjs';
import { findBrowser } from '../../tools/browser.mjs';

const view = runtimeView(JSON.parse(readFileSync('config/showcase.json')));
const site = await createServer({
  configFile: false, server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'export-test-config',
    resolveId(id) { if (id === 'virtual:showcase-config') return '\0' + id; },
    load(id) {
      if (id === '\0virtual:showcase-config') return 'export default ' + JSON.stringify({ ...view, hashes: {}, versions: {} });
    },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await page.goto(site.resolvedUrls.local[0] + '?mode=capture&window=wide&scene=game&save=page');
  const before = await page.evaluate(async () => {
    await window.showcase.ready;
    let attempted;
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(value) { attempted = value; throw new DOMException('Denied', 'NotAllowedError'); },
    } });
    window.addEventListener('copy', event => {
      event.preventDefault();
      const field = document.activeElement;
      window.complete = field instanceof HTMLTextAreaElement && field.readOnly &&
        !!attempted && field.value.slice(field.selectionStart, field.selectionEnd) === attempted;
    });
    for (const id of ['menu.title.ride', 'pause', 'run.pause.settings', 'menu.settings.group_save', 'menu.settings.export']) {
      await game.draw();
      if (!game.pressControl(id)) throw Error(id);
      showcase.advance(75);
      await game.draw();
    }
    return game.state().clock.tick;
  });
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ timeout: 4000 });
  assert.match(await dialog.locator('#manual-code-help').innerText(), /Codes exclude saved runs/);
  assert.equal(await page.evaluate(() => game.screen().moment.includes('export_done')), false);
  await page.keyboard.press('ControlOrMeta+c');
  assert.equal(await page.evaluate(() => window.complete), true);
  await page.evaluate(() => { window.complete = false; });
  await page.keyboard.press('ArrowRight');
  await dialog.getByRole('button').first().click();
  await page.keyboard.press('ControlOrMeta+c');
  assert.equal(await page.evaluate(() => window.complete), true);
  await dialog.getByRole('button').last().click();
  await page.locator('dialog.manual-export').waitFor({ state: 'detached', timeout: 3000 });
  assert.equal(await page.evaluate(() => game.screen().id), 'settings');
  await page.keyboard.press('Escape');
  assert.deepEqual(await page.evaluate(async () => {
    showcase.advance(75);
    await game.draw();
    return [game.screen().id, game.state().clock.tick, document.querySelector('textarea') === null];
  }), ['pause', before, true]);
} finally {
  await browser?.close();
  await site.close();
}
