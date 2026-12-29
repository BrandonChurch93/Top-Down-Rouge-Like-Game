import { afterEach, expect, it, vi } from 'vitest';
import { createCore, SETTINGS } from '../../src/app/core';
import { exportCodeHand } from '../../src/app/export-code';
import { importCodeHand } from '../../src/app/import-code';
import { createSaves } from '../../src/app/save/index';
import { BOX_CONTROL, IMPORT } from '../../src/ui/binders/import_save';
import { SEED, windowOf } from './helpers';
import { shutDoor } from './stand-ins';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it.each(['denied', 'stalled'])('allows a manual round trip without storage, clipboard %s, and requires confirmation', async failure => {
  const page = async () => {
    const saves = createSaves({ door: shutDoor(new Map()).door });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
    return { core, saves };
  };
  const first = await page(), next = await page();
  expect((await first.saves.changeAccount(a => { a.gold = 77; a.rides = 1; })).saved).toBe(false);
  vi.useFakeTimers();
  const wait = failure === 'stalled' ? 2000 : 0;
  const denied = async () => { throw new Error('Clipboard denied'); };
  let finishWrite!: () => void;
  let finishRead!: (text: string) => void;
  vi.stubGlobal('navigator', { clipboard: failure === 'denied' ? { writeText: denied, readText: denied } : {
    writeText: () => new Promise<void>(resolve => { finishWrite = resolve; }),
    readText: () => new Promise<string>(resolve => { finishRead = resolve; }),
  } });
  // Only the native controls are stand-ins. No clipboard, file or browser profile is used.
  type Control = { value: string; disabled: boolean; oninput?: () => void; onclick?: () => void };
  const fields: Control[] = [], buttons: Control[] = [];
  vi.stubGlobal('document', {
    body: { append() {} },
    createElement(tag: string) {
      const element = { value: '', disabled: false, append() {}, focus() {}, select() {}, setSelectionRange() {},
        addEventListener() {}, setAttribute() {}, showModal() {}, close() {}, remove() {} };
      if (tag === 'textarea') fields.push(element);
      if (tag === 'button') buttons.push(element);
      return element;
    },
  });
  const output = exportCodeHand(first.core);
  const give = vi.spyOn(output, 'give');
  first.core.onExport = give;
  first.core.act(SETTINGS);
  first.core.act('menu.settings.group_save');
  expect(first.core.act('menu.settings.export')).toBe('screen');
  await vi.advanceTimersByTimeAsync(wait);
  expect(output.active()).toBe(true);
  expect(await give.mock.results[0]!.value).toBe(true);
  const code = fields[0]!.value;
  expect(await output.give(code)).toBe(false);
  expect(code).toBe(first.saves.exportCode());
  if (failure === 'stalled') {
    finishWrite();
    await vi.advanceTimersByTimeAsync(0);
    expect(fields).toHaveLength(1);
    expect(fields[0]!.value).toBe(code);
  }
  output.destroy();
  expect(fields[0]!.value).toBe('');

  next.core.act(SETTINGS);
  next.core.act('menu.settings.group_save');
  next.core.act('menu.settings.import');
  const input = importCodeHand(next.core);
  const pending = input.press(BOX_CONTROL, false);
  await vi.advanceTimersByTimeAsync(wait);
  expect(input.active()).toBe(true);
  await pending;
  const field = fields[1]!;
  field.value = code;
  field.oninput!();
  if (failure === 'stalled') {
    finishRead('late clipboard contents');
    await vi.advanceTimersByTimeAsync(0);
    expect(next.core.view()).toMatchObject({ pasted: '', facts: null });
    expect(field.value).toBe(code);
  }
  expect(buttons[2]!.disabled).toBe(false);
  buttons[2]!.onclick!();
  expect(field.value).toBe('');
  expect(next.core.view()).toMatchObject({ facts: { gold: 77 } });
  expect(next.saves.account().gold).toBe(0);
  next.core.act(IMPORT);
  expect(next.saves.account().gold).toBe(77);
});

it('does not open a late manual panel after leaving either screen', async () => {
  const saves = createSaves({ door: shutDoor(new Map()).door });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  vi.useFakeTimers();
  const stalled = () => new Promise<never>(() => {});
  vi.stubGlobal('navigator', { clipboard: { writeText: stalled, readText: stalled } });
  const output = exportCodeHand(core), input = importCodeHand(core);
  core.act(SETTINGS);
  core.act('menu.settings.group_save');
  const write = output.give(saves.exportCode());
  core.act('menu.settings.import');
  const read = input.press(BOX_CONTROL, true);
  core.act('back');
  output.destroy();
  await vi.advanceTimersByTimeAsync(2000);
  expect(await write).toBe(false);
  await read;
  expect(input.active() || output.active()).toBe(false);
});
