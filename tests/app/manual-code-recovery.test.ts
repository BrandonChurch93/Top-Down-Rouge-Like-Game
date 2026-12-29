import { afterEach, expect, it, vi } from 'vitest';
import { createCore, SETTINGS } from '../../src/app/core';
import { BACKUP_LIMIT, campaignText, downloadCampaign } from '../../src/app/campaign-file';
import { codePanel } from '../../src/app/code-panel';
import { exportCodeHand } from '../../src/app/export-code';
import { importCodeHand } from '../../src/app/import-code';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { browser, turn, until } from './save/web';
import { newRide } from './save/kit';
import { BOX_CONTROL, IMPORT } from '../../src/ui/binders/import_save';
import { SEED, windowOf } from './helpers';
import { shutDoor } from './stand-ins';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

// Only native controls are stand-ins. Tests never read a real profile or clipboard.
function controls() {
  const nodes: Record<string, HTMLInputElement[]> = {};
  let focused: unknown;
  vi.stubGlobal('document', {
    body: { append() {} },
    get activeElement() { return focused; },
    createElement(tag: string) {
      const element = { value: '', disabled: false, append() {}, focus() { focused = this; }, select() {}, setSelectionRange() {},
        addEventListener() {}, setAttribute() {}, showModal() {}, close() {}, remove() {},
        click(this: HTMLButtonElement) { if (!this.disabled) this.onclick?.({ isTrusted: false } as PointerEvent); } };
      (nodes[tag] ??= []).push(element as unknown as HTMLInputElement);
      return element;
    },
  });
  return {
    last: (tag: string) => nodes[tag]!.at(-1)!,
    help: () => nodes.span![0]!.textContent,
    count: (tag: string) => nodes[tag]?.length ?? 0,
    button: (label: string) => nodes.button!.slice().reverse().find(node => node.textContent === label)!,
    async choose(file: Pick<File, 'size' | 'text'>) {
      const picker = nodes.input!.at(-1)!;
      Object.assign(picker, { files: [file] });
      await picker.onchange!(new Event('change'));
    },
  };
}

async function page() {
  const saves = createSaves({ door: shutDoor(new Map()).door });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  return { core, saves };
}

it.each(['denied', 'stalled'])('allows a manual round trip without storage, clipboard %s, and requires confirmation', async failure => {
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
  const ui = controls();
  const output = exportCodeHand(first.core);
  const give = vi.spyOn(output, 'give');
  first.core.onExport = give;
  first.core.act(SETTINGS);
  first.core.act('menu.settings.group_save');
  expect(first.core.act('menu.settings.export')).toBe('screen');
  await vi.advanceTimersByTimeAsync(wait);
  expect(output.active()).toBe(true);
  expect(await give.mock.results[0]!.value).toBe(true);
  const code = ui.last('textarea').value;
  expect(await output.give(code)).toBe(false);
  expect(code).toBe(first.saves.exportCode());
  if (failure === 'stalled') {
    finishWrite();
    await vi.advanceTimersByTimeAsync(0);
    expect(ui.count('textarea')).toBe(1);
    expect(ui.last('textarea').value).toBe(code);
  }
  output.destroy();
  expect(ui.last('textarea').value).toBe('');

  next.core.act(SETTINGS);
  next.core.act('menu.settings.group_save');
  next.core.act('menu.settings.import');
  const input = importCodeHand(next.core);
  const pending = input.press(BOX_CONTROL, false);
  await vi.advanceTimersByTimeAsync(wait);
  expect(input.active()).toBe(true);
  await pending;
  const field = ui.last('textarea');
  field.value = code;
  field.oninput!(new Event('input') as InputEvent);
  if (failure === 'stalled') {
    finishRead('late clipboard contents');
    await vi.advanceTimersByTimeAsync(0);
    expect(next.core.view()).toMatchObject({ pasted: '', facts: null });
    expect(field.value).toBe(code);
  }
  const nextButton = ui.button('CONTINUE');
  expect(nextButton.disabled).toBe(false);
  nextButton.onclick!({} as PointerEvent);
  expect(field.value).toBe('');
  expect(next.core.view()).toMatchObject({ facts: { gold: 77 } });
  expect(next.saves.account().gold).toBe(0);
  next.core.act(IMPORT);
  expect(next.saves.account().gold).toBe(77);
});

it('offers a file alongside a good clipboard, clears damaged files and waits for both confirmations', async () => {
  const from = await page(), to = await page();
  await from.saves.changeAccount(a => { a.gold = 77; a.rides = 1; });
  await to.saves.changeAccount(a => { a.gold = 12; a.rides = 1; });
  const code = from.saves.exportCode(), suggestion = to.saves.exportCode();
  const ui = controls();
  vi.stubGlobal('navigator', { clipboard: { readText: async () => suggestion } });
  to.core.act(SETTINGS);
  to.core.act('menu.settings.group_save');
  to.core.act('menu.settings.import');
  const input = importCodeHand(to.core);
  await input.press(BOX_CONTROL, true);
  const field = ui.last('textarea'), next = ui.button('CONTINUE');
  expect(field.value).toBe(suggestion);
  expect(ui.button('OPEN FILE').onclick).toBeTypeOf('function');
  expect(to.core.view()).toMatchObject({ pasted: '', facts: null });
  await ui.choose(new Blob([code.slice(0, -1)]));
  expect(field.value).toBe('');
  expect(next.disabled).toBe(true);
  const wrapped = new Blob(['\ufeff ', code.slice(0, 40), '\r\n', code.slice(40)]);
  await ui.choose(wrapped);
  expect(field.value).toBe(code);
  const read = vi.fn(async () => code);
  await ui.choose({ size: BACKUP_LIMIT + 1, text: read });
  expect(read).not.toHaveBeenCalled();
  expect(field.value).toBe('');
  expect(next.disabled).toBe(true);
  await ui.choose(wrapped);
  expect(ui.last('input').value).toBe('');
  expect(next.disabled).toBe(false);
  expect(to.core.view()).toMatchObject({ pasted: '', facts: null });
  next.onclick!({} as PointerEvent);
  expect(to.core.view()).toMatchObject({ facts: { gold: 77 } });
  expect(to.saves.account().gold).toBe(12);
  to.core.act(IMPORT);
  expect(to.saves.account().gold).toBe(77);
});

it('explains a file access failure without previewing the previous backup', async () => {
  const { core, saves } = await page();
  const backup = saves.exportCode();
  await saves.changeAccount(a => { a.gold = 83; a.rides = 1; });
  const original = saves.exportCode();
  const ui = controls();
  vi.stubGlobal('navigator', { clipboard: { readText: async () => '' } });
  core.act(SETTINGS);
  core.act('menu.settings.group_save');
  core.act('menu.settings.import');
  const input = importCodeHand(core);
  await input.press(BOX_CONTROL, true);
  await ui.choose(new Blob([backup]));
  const next = ui.button('CONTINUE');
  expect(next.disabled).toBe(false);
  await ui.choose({ size: backup.length, text: async () => { throw new DOMException('Offline', 'NotReadableError'); } });
  expect(ui.help()).toMatch(/access.*download.*paste/i);
  expect(ui.last('textarea').value).toBe('');
  expect(next.disabled).toBe(true);
  next.click();
  expect(input.active()).toBe(true);
  expect(core.view()).toMatchObject({ pasted: '', facts: null });
  await ui.choose(new Blob([backup]));
  next.click();
  expect(core.view()).toMatchObject({ facts: { gold: 0 } });
  expect(saves.exportCode()).toBe(original);
});

it('does not apply a pending file to a campaign taken over by a second tab', async () => {
  const web = browser(), disk = new Map<string, string>();
  const first = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  const second = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await first.open();
  const old = first.exportCode();
  await first.changeAccount(a => { a.gold = 83; a.rides = 1; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves: first });
  await second.open();
  const ui = controls();
  vi.stubGlobal('navigator', { clipboard: { readText: async () => '' } });
  core.act(SETTINGS);
  core.act('menu.settings.group_save');
  core.act('menu.settings.import');
  const entry = first.exportCode();
  expect(core.paste(entry)).toBe(true);
  const input = importCodeHand(core);
  await input.press(BOX_CONTROL, true);
  let finish!: (text: string) => void;
  const reading = ui.choose({ size: old.length, text: () => new Promise<string>(resolve => { finish = resolve; }) });
  await second.takeOver();
  expect(first.status()).toBe('elsewhere');
  await second.changeAccount(a => { a.gold = 700; });
  expect((await second.beginRun(newRide().saved())).saved).toBe(true);
  const kept = new Map(disk);
  finish(old);
  await reading;
  ui.button('CONTINUE').click();
  expect(core.act(IMPORT)).toBe('none');
  await turn();
  expect(disk).toEqual(kept);
  expect(second.canResume()).toBe(true);
  expect(core.view()).toMatchObject({ pasted: entry, facts: null });
  expect(core.act('menu.save.take_over')).not.toBe('none');
  await until(() => first.canResume(), 'the new campaign returned');
  await turn();
  expect(core.act(IMPORT)).toBe('none');
  expect(first.account().gold).toBe(700);
  expect(first.canResume()).toBe(true);
  expect(core.view()).toMatchObject({ pasted: entry, facts: null });
});

it('does not expose unrelated clipboard contents or let a late file replace typing, another file or Cancel', async () => {
  const { saves } = await page();
  const code = saves.exportCode();
  expect(campaignText('unrelated clipboard words')).toBe('');
  const ui = controls(), preview = vi.fn();
  const { dismiss } = codePanel({ initial: '', preview }, vi.fn());
  const field = ui.last('textarea');
  let resolve!: (value: string) => void;
  const slow = () => ui.choose({ size: code.length, text: () => new Promise<string>(done => { resolve = done; }) });
  const first = slow();
  field.value = 'typing';
  field.oninput!(new Event('input') as InputEvent);
  resolve(code);
  await first;
  expect(field.value).toBe('typing');
  const second = slow();
  await ui.choose(new Blob([code]));
  resolve('invalid');
  await second;
  expect(field.value).toBe(code);
  const third = slow();
  dismiss();
  resolve(code);
  await third;
  expect(field.value).toBe('');
  expect(preview).not.toHaveBeenCalled();
});

function pad(pressed: number[] = [], stick = 0, index = 0, id = 'test') {
  return { connected: true, id, index, mapping: 'standard', timestamp: 0, axes: [stick, 0, 0, 0],
    buttons: Array.from({ length: 17 }, (_, i) => {
      const down = pressed.includes(i);
      return { pressed: down, touched: down, value: down ? 1 : 0 };
    }) } as unknown as Gamepad; // This stand-in has no browser haptics.
}

it('uses a fresh direction and Confirm inside the dialog, never a held or replaced controller', () => {
  const ui = controls(), closed = vi.fn();
  const panel = codePanel({ copy: 'example', copied: true }, closed);
  const download = ui.button('DOWNLOAD'), close = ui.button('CLOSE');
  const request = vi.fn();
  download.onclick = request;
  const poll = (buttons: number[] = [], stick = 0) => panel.poll(pad(buttons, stick), {});
  expect(document.activeElement).toBe(close);
  poll([0], -1);
  poll([0], -1);
  expect(closed).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(close);
  poll(); poll([0], -1); // Navigation wins over a simultaneous Confirm.
  expect(document.activeElement).toBe(download);
  expect(request).not.toHaveBeenCalled();
  poll(); poll([0]); poll([0]);
  expect(request).toHaveBeenCalledOnce();
  poll(); panel.disconnect(pad([], 0, 1));
  expect(document.activeElement).toBe(download);
  panel.disconnect(pad()); poll([0]);
  expect(document.activeElement).toBe(close);
  expect(closed).not.toHaveBeenCalled();
  poll(); poll([14]);
  panel.poll(pad([0], 0, 0, 'replacement'), {});
  expect(document.activeElement).toBe(close);
  panel.poll(undefined, {});
  poll([1]);
  expect(closed).not.toHaveBeenCalled();
  poll(); poll([0, 1, 14]);
  expect(request).toHaveBeenCalledOnce();
  expect(closed).toHaveBeenCalledOnce();
});

it('skips disabled Continue, explains a blocked chooser and lets Nintendo Confirm reach preview only', async () => {
  const { core, saves } = await page();
  const { saves: source } = await page();
  await source.changeAccount(profile => { profile.gold = 77; profile.rides = 1; });
  const ui = controls();
  vi.stubGlobal('navigator', { userActivation: { isActive: false } });
  core.act(SETTINGS);
  core.act('menu.settings.group_save');
  core.act('menu.settings.import');
  const input = importCodeHand(core);
  await input.press(BOX_CONTROL, false);
  const panel = input.panel()!;
  const poll = (...buttons: number[]) => panel.poll(pad(buttons), { prompts: 'nintendo' });
  expect(document.activeElement).toBe(ui.last('textarea'));
  poll(1); poll(); poll(15); poll(15);
  expect(document.activeElement).toBe(ui.button('OPEN FILE'));
  const open = vi.fn(() => { throw new DOMException('No gesture', 'NotAllowedError'); });
  ui.last('input').showPicker = open;
  poll(); poll(1); poll(1);
  expect(open).toHaveBeenCalledOnce();
  expect(ui.help()).toMatch(/click or tap Open File, or press Enter/i);
  expect(ui.button('CONTINUE').disabled).toBe(true);
  expect(input.active()).toBe(true);
  expect(document.activeElement).toBe(ui.button('OPEN FILE'));
  await ui.choose(new Blob([source.exportCode()]));
  expect(document.activeElement).toBe(ui.button('CONTINUE'));
  poll(1);
  expect(input.active()).toBe(true);
  poll(); poll(1); poll(1);
  expect(input.active()).toBe(false);
  expect(core.view()).toMatchObject({ facts: { gold: 77 } });
  expect(saves.account().gold).toBe(0);
  core.act(IMPORT);
  expect(saves.account().gold).toBe(77);
});

it('downloads only the campaign code, releasing the local URL after the click', async () => {
  const code = (await page()).saves.exportCode();
  vi.useFakeTimers();
  const link = { download: '', href: '', click: vi.fn(), remove: vi.fn() };
  vi.setSystemTime(new Date(2026, 0, 2, 3, 4, 5));
  vi.stubGlobal('document', { createElement: () => link });
  const createObjectURL = vi.fn((_file: Blob) => 'blob:local-test');
  const revokeObjectURL = vi.fn();
  vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
  const parent = { append: vi.fn() } as unknown as HTMLElement;
  expect(downloadCampaign(code, parent)).toBe('Dusk-Knight-campaign-2026-01-02-030405.txt');
  expect(link.download).toBe('Dusk-Knight-campaign-2026-01-02-030405.txt');
  expect(await createObjectURL.mock.calls[0]![0].text()).toBe(code);
  expect(link.click).toHaveBeenCalledOnce();
  expect(link.remove).toHaveBeenCalledOnce();
  expect(revokeObjectURL).not.toHaveBeenCalled();
  vi.runAllTimers();
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:local-test');
  expect(downloadCampaign('x'.repeat(BACKUP_LIMIT + 1), parent)).toBeNull();
  expect(createObjectURL).toHaveBeenCalledOnce();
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
