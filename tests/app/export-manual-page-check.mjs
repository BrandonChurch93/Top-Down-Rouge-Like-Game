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
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Denied', 'SecurityError'); },
  }));
  await page.goto(site.resolvedUrls.local[0] + '?mode=capture&window=phoneUpright&scene=game&save=page');
  const before = await page.evaluate(async () => {
    await window.showcase.ready;
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(value) { window.attempted = value; throw new DOMException('Denied', 'NotAllowedError'); },
    } });
    window.addEventListener('copy', event => {
      event.preventDefault();
      const field = document.activeElement;
      window.complete = field instanceof HTMLTextAreaElement && field.readOnly &&
        !!window.attempted && field.value.slice(field.selectionStart, field.selectionEnd) === window.attempted;
    });
    for (const id of ['menu.title.ride', 'pause', 'run.pause.settings', 'menu.settings.group_save', 'menu.settings.export']) {
      await game.draw();
      if (id === 'menu.settings.export') {
        const stage = document.getElementById('stage');
        stage.tabIndex = 0;
        stage.focus();
      }
      if (!game.pressControl(id)) throw Error(id);
      showcase.advance(75);
      await game.draw();
    }
    return game.state().clock.tick;
  });
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ timeout: 4000 });
  const checkDownload = async () => {
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 5000 }),
      dialog.getByRole('button', { name: 'DOWNLOAD' }).tap(),
    ]);
    const filename = download.suggestedFilename();
    assert.match(filename, /^Dusk-Knight-campaign-\d{4}-\d{2}-\d{2}-\d{6}\.txt$/);
    assert.equal(await download.failure(), null);
    // Return a boolean instead of a code, even when the assertion fails.
    assert.equal(await page.evaluate(text => !!text && text === window.attempted,
      readFileSync(await download.path(), 'utf8')), true, 'download must match the attempted copy');
    await download.delete();
    const help = await dialog.locator('#manual-code-help').innerText();
    assert.ok(help.includes('Download requested') && help.includes(filename));
    assert.equal(await page.evaluate(() => game.state().clock.tick), before);
  };
  const checkScope = async () => {
    const note = await dialog.locator('#manual-code-help').innerText();
    assert.match(note, /code and \.txt file.*campaign progress, not an unfinished ride/);
    assert.match(note, /gear on the title screen → Save → Import Save Code/);
    assert.match(note, /Importing replaces the save on this device/);
    assert.match(note, /Keep both private/);
    assert.equal(await dialog.evaluate(el => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth), true);
    return note;
  };
  assert.match(await checkScope(), /Automatic copy failed.*choose Copy/);
  assert.equal(await page.evaluate(() => game.screen().moment.includes('export_done')), false);
  const field = dialog.locator('textarea');
  const status = dialog.getByRole('status');
  const select = dialog.getByRole('button', { name: 'SELECT ALL' });
  assert.equal(await status.innerText(), 'Full code selected');
  const reselect = async touch => {
    await field.evaluate(el => el.setSelectionRange(2, 5));
    await page.waitForFunction(() => document.querySelector('dialog [role=status]').dataset.full === 'false');
    if (touch) await select.tap();
    else {
      await select.focus();
      await page.keyboard.press('Enter');
    }
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await status.innerText(), 'Full code selected');
    assert.equal(await field.evaluate(el => document.activeElement === el && el.selectionStart === 0 &&
      el.selectionEnd === el.value.length && el.value.length > 5), true);
    assert.doesNotMatch(await dialog.innerText(), /copied|saved/i);
  };
  await reselect(true);
  await reselect(true);
  // A panned phone keyboard leaves the layout viewport unchanged. The note
  // must still show a line, and no action should require scrolling the panel.
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => {
    Object.defineProperties(visualViewport, {
      height: { configurable: true, value: 180 },
      offsetTop: { configurable: true, value: 44 },
    });
    visualViewport.dispatchEvent(new Event('resize'));
  });
  const reachable = () => dialog.evaluate(el => {
    const note = el.querySelector('p');
    const top = visualViewport.offsetTop;
    return note.clientHeight >= parseFloat(getComputedStyle(note).lineHeight) &&
      [...el.querySelectorAll('textarea,button')].every(control => {
        const r = control.getBoundingClientRect();
        return r.top >= top && r.bottom <= top + visualViewport.height &&
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === control;
      });
  });
  assert.ok(await reachable(), 'manual code, instructions and actions fit above the keyboard');
  // A failed file request should hand the complete code back to native Copy.
  await field.evaluate(el => {
    el.setSelectionRange(2, 5);
    const create = URL.createObjectURL;
    URL.createObjectURL = blob => {
      if (!blob.type?.startsWith('text/plain')) return create.call(URL, blob);
      URL.createObjectURL = create;
      throw new DOMException('Denied', 'SecurityError');
    };
  });
  await dialog.getByRole('button', { name: 'DOWNLOAD' }).tap();
  assert.match(await dialog.locator('#manual-code-help').innerText(), /^Download unavailable\. Choose Copy/);
  assert.equal(await status.innerText(), 'Full code selected');
  await page.keyboard.press('ControlOrMeta+c');
  assert.equal(await page.evaluate(() => window.complete), true);
  assert.ok(await reachable(), 'blocked download leaves selection and Close accessible');
  await page.evaluate(() => { window.complete = false; });
  await reselect(true);
  await page.keyboard.press('ControlOrMeta+c');
  assert.equal(await page.evaluate(() => window.complete), true);
  assert.ok(await reachable(), 'selecting the full code must not push Download or Close offscreen');
  await page.evaluate(() => {
    window.complete = false;
    delete visualViewport.height;
    delete visualViewport.offsetTop;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await page.setViewportSize({ width: 1280, height: 720 });
  await checkScope();
  await reselect(false);
  await page.keyboard.press('ControlOrMeta+c');
  assert.equal(await page.evaluate(() => window.complete), true);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.evaluate(() => { window.complete = false; });
  await page.keyboard.press('ArrowRight');
  await dialog.getByRole('button').first().click();
  await page.keyboard.press('ControlOrMeta+c');
  assert.equal(await page.evaluate(() => window.complete), true);
  await checkDownload();
  await dialog.getByRole('button', { name: 'CLOSE' }).tap();
  await page.locator('dialog.manual-export').waitFor({ state: 'detached', timeout: 3000 });
  assert.equal(await page.evaluate(() => document.activeElement.id), 'stage');
  assert.equal(await page.evaluate(() => game.screen().id), 'settings');
  await page.evaluate(() => {
    navigator.clipboard.writeText = async value => { if (!value) throw Error('empty'); window.attempted = value; };
    if (!game.pressControl('menu.settings.export')) throw Error('Export unavailable');
  });
  await dialog.waitFor({ timeout: 4000 });
  assert.match(await checkScope(), /^Save code copied\./);
  assert.equal(await dialog.locator('textarea').count(), 0);
  await checkDownload();
  await dialog.getByRole('button', { name: 'CLOSE' }).click();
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
