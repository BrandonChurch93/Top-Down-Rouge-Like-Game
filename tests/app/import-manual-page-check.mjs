// node tests/app/import-manual-page-check.mjs [--cancel|--pad|--keys|--remap]
// A touch tap, a denied read and a missing API. Only synthetic data and a
// temporary browser download; neither a real clipboard nor a real profile.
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
    name: 'import-test-config',
    resolveId(id) { if (id === 'virtual:showcase-config') return '\0' + id; },
    load(id) {
      if (id === '\0virtual:showcase-config') return 'export default ' + JSON.stringify({ ...view, hashes: {}, versions: {} });
    },
  }],
});
let browser;
async function check() {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const controller = process.argv.includes('--pad');
  const remap = process.argv.includes('--remap');
  const keyboard = remap || process.argv.includes('--keys');
  const cancel = controller || keyboard || process.argv.includes('--cancel');
  const page = await browser.newPage(cancel ? {} : { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  await page.goto(site.resolvedUrls.local[0] + `?mode=capture&window=${cancel ? 'wide' : 'phoneUpright'}&scene=game&save=page`);
  await page.evaluate(async () => {
    await window.showcase.ready;
    // Headless touch has no OS keyboard. Shrink just the visual viewport,
    // leaving the layout viewport and dvh at their pre-keyboard height.
    const full = visualViewport.height;
    window.keyboard = height => {
      Object.defineProperty(visualViewport, 'height', { configurable: true, value: height ?? full });
      visualViewport.dispatchEvent(new Event('resize'));
    };
    const { createSaves, memoryDoor } = await import('/src/app/save/index.ts');
    const fixture = createSaves({ door: memoryDoor() });
    await fixture.open();
    await fixture.changeAccount(a => { a.gold = 77; a.rides = 1; });
    window.backupFixture = () => game.core.onExport(fixture.exportCode());
    window.insertFixture = () => {
      const data = new DataTransfer();
      data.setData('text/plain', fixture.exportCode());
      const event = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
      // A synthetic paste lacks the native default edit. Perform that edit
      // only when the canvas did not steal the paste from the field.
      if (document.activeElement.dispatchEvent(event))
        document.execCommand('insertText', false, data.getData('text/plain'));
    };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      async readText() { throw new DOMException('Denied', 'NotAllowedError'); },
    } });
  });
  const press = id => page.evaluate(async id => {
    await game.draw();
    if (!game.pressControl(id)) throw Error(id);
    showcase.advance(75);
    await game.draw();
  }, id);
  const panel = page.getByRole('dialog');
  const center = id => page.evaluate(async id => {
    await game.draw();
    const box = game.controls().find(c => c.id === id);
    const canvas = document.querySelector('canvas'), r = canvas.getBoundingClientRect();
    return [r.left + (box.x + box.width / 2) * r.width / canvas.width,
      r.top + (box.y + box.height / 2) * r.height / canvas.height];
  }, id);
  const tapBox = async (paste = true) => {
    const [x, y] = await center('paste_box');
    await page.touchscreen.tap(x, y);
    await panel.waitFor({ timeout: 4000 });
    if (!paste) return;
    await panel.locator('textarea').tap();
    await page.evaluate(() => window.keyboard(300));
    await page.evaluate(() => window.insertFixture());
    assert.equal(await panel.evaluate(el => [...el.querySelectorAll('textarea,button')].every(control => {
      const r = control.getBoundingClientRect();
      return r.top >= visualViewport.offsetTop && r.bottom <= visualViewport.offsetTop + visualViewport.height
        && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === control;
    })), true, 'paste, Continue, Open File and Cancel must be reachable above the keyboard');
  };
  await press('settings');
  if (remap) await page.evaluate(async () => {
    const { ROW, ownKeys, codeCap } = await import('/src/app/inputs/keyboard.ts');
    const { slotControl } = await import('/src/ui/binders/remap_keys.ts');
    const core = game.core;
    core.setAttached({ keyboard: true });
    core.act('menu.settings.group_controls');
    core.act('menu.settings.key_bindings.label');
    const slot = ownKeys()[ROW.pause].findIndex(cap => cap !== codeCap('Escape'));
    core.act(slotControl(ROW.pause, slot));
    core.heard(codeCap('Space'));
    if (core.bindings().keyboard?.[ROW.pause]?.[slot] !== codeCap('Space')) throw Error('Pause binding not set');
    core.act('back');
    await game.draw();
  });
  await press('menu.settings.group_save');
  if (cancel) {
    const enterCode = async () => {
      await page.mouse.click(...await center('paste_box'));
      await panel.waitFor({ timeout: 4000 });
      await page.evaluate(() => window.insertFixture());
    };
    await press('menu.settings.import');
    await enterCode();
    const blur = () => page.evaluate(() => {
      window.dispatchEvent(new Event('blur'));
      window.dispatchEvent(new Event('focus'));
    });
    if (keyboard) {
      await panel.getByRole('button', { name: 'CONTINUE' }).click();
      const hold = async key => {
        await page.evaluate(() => game.draw());
        const selected = () => page.evaluate(() => game.focus() === 'menu.save.import_btn');
        for (let n = 0; n < 4 && !await selected(); n++) await page.keyboard.press('ArrowDown');
        assert.ok(await selected());
        await page.keyboard.down(key);
        assert.ok(await page.evaluate(() => game.screen().id === 'import_save' && game.core.view().facts?.gold === 77));
      };
      for (const key of remap ? ['Space'] : ['Enter', 'Space']) {
        await hold(key);
        await blur();
        await page.keyboard.down(key);
        await page.keyboard.up(key);
        assert.ok(await page.evaluate(() => game.screen().id === 'import_save' && !game.core.view().facts));
        await press('menu.common.continue');
      }
      await hold('Enter');
      await page.keyboard.press('Escape');
      await page.keyboard.up('Enter');
      assert.equal(await page.evaluate(() => game.screen().id), 'settings');
      await press('menu.settings.import');
      await enterCode();
      await panel.getByRole('button', { name: 'CONTINUE' }).click();
      const key = remap ? 'Space' : 'Enter';
      await hold(key);
      await page.keyboard.up(key);
      assert.equal(await page.evaluate(() => game.screen().id), 'title');
      return;
    }
    if (controller) {
      await panel.getByRole('button', { name: 'CONTINUE' }).click();
      await page.evaluate(() => game.draw());
      const sample = button => page.evaluate(async button => {
        navigator.getGamepads = () => button === 'gone' ? [] : [{
          index: 0, id: 'Xbox', mapping: 'standard', connected: true, axes: [0, 0, 0, 0],
          buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === button, value: Number(i === button) })),
        }];
        showcase.advance(60);
        await game.draw();
        return game.screen().id;
      }, button);
      const hold = async () => {
        await sample(null);
        if (!await page.evaluate(() => game.focus() === 'menu.save.import_btn')) {
          await sample(15);
          await sample(null);
        }
        assert.equal(await page.evaluate(() => game.focus()), 'menu.save.import_btn');
        assert.equal(await sample(0), 'import_save');
        assert.equal(await page.evaluate(() => game.core.view().facts?.gold), 77);
      };
      await hold();
      await sample('gone');
      await sample(0);
      assert.equal(await sample(null), 'import_save');
      // The same model can return to the same slot between two samples.
      await hold();
      await page.evaluate(() => window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'), {
        gamepad: { index: 0, id: 'Xbox', connected: false },
      })));
      assert.equal(await sample(null), 'import_save');
      await hold();
      await blur();
      assert.equal(await sample(null), 'import_save');
      assert.ok(await page.evaluate(() => !game.core.view().facts));
      await press('menu.common.continue');
      await hold();
      assert.equal(await sample(null), 'title');
      return;
    }
    const key = page.keyboard;
    const open = panel.getByRole('button', { name: 'OPEN FILE' });
    const chooser = page.waitForEvent('filechooser', { timeout: 5000 });
    await open.focus();
    await open.evaluate(b => b.addEventListener('click', () => b.dataset.clicks = String(Number(b.dataset.clicks || 0) + 1)));
    await key.down('Enter');
    await (await chooser).setFiles([]);
    await blur();
    await key.down('Enter');
    assert.equal(await open.getAttribute('data-clicks'), '1');
    await panel.getByRole('button', { name: 'CONTINUE' }).focus();
    await key.down('Enter');
    assert.ok(await panel.isVisible());
    await key.up('Enter');
    await key.down('Enter');
    const preview = () => page.evaluate(() => game.screen().id === 'import_save' && game.core.view().facts?.gold === 77);
    assert.ok(await preview());
    await blur();
    await key.down('Enter');
    await key.up('Enter');
    const entry = () => page.evaluate(() => game.screen().id === 'import_save' && !game.core.view().facts);
    assert.ok(await entry());
    await press('menu.common.continue');
    const at = await center('menu.save.import_btn');
    const down = async () => {
      await page.mouse.move(...at);
      await page.mouse.down();
      assert.ok(await preview());
    };
    await down();
    await blur();
    await page.mouse.up();
    assert.ok(await entry());
    await press('menu.common.continue');
    await down();
    await key.press('Escape');
    await page.mouse.up();
    assert.equal(await page.evaluate(() => game.screen().id), 'settings');
    await press('menu.settings.import');
    await enterCode();
    await panel.getByRole('button', { name: 'CONTINUE' }).click();
    await page.evaluate(() => game.draw());
    await down();
    await page.mouse.move(1, 1);
    await page.mouse.move(...at);
    await page.mouse.up();
    assert.ok(await preview());
    await page.evaluate(() => window.addEventListener('pointerdown', e => { window.mouseId = e.pointerId; }, { once: true }));
    await down();
    await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointercancel', {
      pointerType: 'mouse', pointerId: window.mouseId, isPrimary: true,
    })));
    await page.mouse.up();
    assert.ok(await preview());
    await page.mouse.click(...at);
    assert.equal(await page.evaluate(() => game.screen().id), 'title');
    return;
  }
  await page.evaluate(() => window.backupFixture());
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 5000 }),
    panel.getByRole('button', { name: 'DOWNLOAD' }).tap(),
  ]);
  assert.match(download.suggestedFilename(), /^Dusk-Knight-campaign-\d{4}-\d{2}-\d{2}-\d{6}\.txt$/);
  const backup = readFileSync(await download.path());
  await download.delete();
  await panel.getByRole('button', { name: 'CLOSE' }).tap();
  await press('menu.settings.import');
  await tapBox();
  assert.equal(await panel.locator('textarea').evaluate(el => getComputedStyle(el).webkitTextSecurity), 'disc');
  // On a small landscape phone the keyboard can leave only a sliver of
  // the layout viewport. The field and all three actions must still fit.
  await page.setViewportSize({ width: 480, height: 320 });
  await page.evaluate(() => {
    Object.defineProperty(visualViewport, 'offsetTop', { configurable: true, value: 38 });
    window.keyboard(118);
  });
  assert.equal(await panel.evaluate(el => {
    const v = visualViewport;
    return el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight &&
      [...el.querySelectorAll('textarea,button')].every(control => {
        const r = control.getBoundingClientRect();
        return r.width > 0 && r.height >= 40 && r.left >= 0 && r.right <= v.width &&
          r.top >= v.offsetTop && r.bottom <= v.offsetTop + v.height &&
          document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === control;
      });
  }), true);
  await panel.getByRole('button').last().tap();
  await page.evaluate(() => { delete visualViewport.offsetTop; });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.evaluate(() => window.keyboard());
  assert.equal(await page.evaluate(() => game.core.view().pasted === '' && !game.core.view().facts), true);
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); });
  const openFile = async buffer => {
    const [picker] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 4000 }),
      panel.getByRole('button', { name: 'OPEN FILE' }).tap(),
    ]);
    await picker.setFiles({ name: download.suggestedFilename(), mimeType: 'text/plain', buffer });
  };
  for (const action of ['menu.common.cancel', 'menu.save.import_btn']) {
    const fromFile = action === 'menu.save.import_btn';
    await tapBox(!fromFile);
    const proceed = panel.getByRole('button', { name: 'CONTINUE' });
    if (fromFile) {
      await openFile(Buffer.from('Not a campaign'));
      await panel.getByText(/Can’t read this backup/).waitFor({ timeout: 3000 });
      assert.equal(await proceed.isDisabled(), true);
      await openFile(backup);
      await panel.getByText(/Backup ready/).waitFor({ timeout: 3000 });
      assert.equal(await proceed.isEnabled(), true);
      assert.equal(await panel.locator('textarea').evaluate(el =>
        !!el.value && getComputedStyle(el).webkitTextSecurity === 'disc'), true);
      assert.equal(await page.evaluate(() => !game.core.view().pasted && !game.core.view().facts), true);
    }
    await proceed.tap({ timeout: 3000 });
    await page.evaluate(() => window.keyboard());
    assert.equal(await page.evaluate(() => game.core.view().facts?.gold), 77);
    assert.equal(await page.locator('textarea').count(), 0);
    await press(action);
    if (action === 'menu.common.cancel') {
      assert.equal(await page.evaluate(() => game.screen().id), 'settings');
      await press('menu.settings.import');
    }
  }
  assert.equal(await page.evaluate(() => game.screen().id), 'title');
}
try {
  await check();
} finally {
  await browser?.close();
  await site.close();
}
