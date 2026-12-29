import { afterEach, expect, it, vi } from 'vitest';
import { createCore, SETTINGS } from '../../src/app/core';
import { exportCodeHand } from '../../src/app/export-code';
import { importCodeHand } from '../../src/app/import-code';
import { createSaves } from '../../src/app/save/index';
import { BOX_CONTROL, IMPORT } from '../../src/ui/binders/import_save';
import { SEED, windowOf } from './helpers';
import { shutDoor } from './stand-ins';

afterEach(() => vi.unstubAllGlobals());

it('lets a mouse user type an exported code without storage or clipboard and requires confirmation', async () => {
  const page = async () => {
    const saves = createSaves({ door: shutDoor(new Map()).door });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
    return { core, saves };
  };
  const first = await page(), next = await page();
  expect((await first.saves.changeAccount(a => { a.gold = 77; a.rides = 1; })).saved).toBe(false);
  const denied = async () => { throw new Error('Clipboard denied'); };
  vi.stubGlobal('navigator', { clipboard: { writeText: denied, readText: denied } });
  // Only the native controls are stand-ins. No clipboard, file or browser profile is used.
  type Control = { value: string; disabled: boolean; oninput?: () => void; onclick?: () => void };
  const fields: Control[] = [], buttons: Control[] = [];
  vi.stubGlobal('document', {
    body: { append() {} },
    createElement(tag: string) {
      const element = { value: '', disabled: false, append() {}, focus() {}, select() {}, setAttribute() {}, showModal() {}, close() {}, remove() {} };
      if (tag === 'textarea') fields.push(element);
      if (tag === 'button') buttons.push(element);
      return element;
    },
  });
  const output = exportCodeHand(first.core);
  first.core.onExport = output.give;
  first.core.act(SETTINGS);
  first.core.act('menu.settings.group_save');
  expect(first.core.act('menu.settings.export')).toBe('screen');
  await Promise.resolve();
  expect(output.active()).toBe(true);
  const code = fields[0]!.value;
  expect(code).toBe(first.saves.exportCode());
  output.destroy();
  expect(fields[0]!.value).toBe('');

  next.core.act(SETTINGS);
  next.core.act('menu.settings.group_save');
  next.core.act('menu.settings.import');
  const input = importCodeHand(next.core);
  await input.press(BOX_CONTROL, false);
  expect(input.active()).toBe(true);
  const field = fields[1]!;
  field.value = code;
  field.oninput!();
  expect(buttons[2]!.disabled).toBe(false);
  buttons[2]!.onclick!();
  expect(field.value).toBe('');
  expect(next.core.view()).toMatchObject({ facts: { gold: 77 } });
  expect(next.saves.account().gold).toBe(0);
  next.core.act(IMPORT);
  expect(next.saves.account().gold).toBe(77);
});
