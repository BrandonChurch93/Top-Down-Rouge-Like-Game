import { afterEach, expect, it, vi } from 'vitest';
import { createCore, SETTINGS } from '../../src/app/core';
import { exportCodeHand } from '../../src/app/export-code';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { words } from '../../src/ui/words';
import { SEED, windowOf } from './helpers';
import { shutDoor } from './stand-ins';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage } from './save/web';

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

function browserControls() {
  // Only browser boundaries are simulated. Inspect the controls actually
  // appended, not just the button constructed before the dialog opens.
  const appended: HTMLElement[] = [];
  const click = vi.fn(), writeText = vi.fn(async (_code: string) => {});
  const createObjectURL = vi.fn((_blob: Blob) => 'blob:settings-export');
  vi.useFakeTimers();
  vi.stubGlobal('URL', { createObjectURL, revokeObjectURL() {} });
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const append = (...nodes: HTMLElement[]) => { appended.push(...nodes); };
  vi.stubGlobal('document', {
    body: { append },
    createElement: (tag: string) => ({
      tagName: tag, append, click, download: '', setAttribute() {}, focus() {}, showModal() {}, close() {}, remove() {},
    }),
  });
  return { appended, click, writeText, createObjectURL };
}

async function checkDownload({ appended, click, writeText, createObjectURL }: ReturnType<typeof browserControls>, code: string) {
  expect(writeText).toHaveBeenCalledWith(code);
  expect(appended.some(el => el.textContent === words('menu.save.export_done'))).toBe(true);
  expect(appended.some(el => el.tagName === 'textarea')).toBe(false);
  expect(createObjectURL).not.toHaveBeenCalled();
  const download = appended.find(el => el.textContent === words('menu.save.export_download'));
  download!.onclick!({} as PointerEvent);
  expect(click).toHaveBeenCalledOnce();
  expect(await createObjectURL.mock.calls[0]![0].text()).toBe(code);
}

it.each(['saved', 'cannotSave'] as const)('Settings offers Download after copying without changing %s status', async status => {
  const saves = createSaves({ door: status === 'saved' ? memoryDoor() : shutDoor(new Map()).door });
  await saves.open();
  await saves.changeAccount(account => { account.gold = 83; account.rides = 1; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.act(SETTINGS);
  core.act('menu.settings.group_save');
  const code = saves.exportCode();
  expect(saves.status()).toBe(status);
  const ui = browserControls();
  const hand = exportCodeHand(core);
  const give = vi.spyOn(hand, 'give');
  core.onExport = give;
  expect(core.act('menu.settings.export')).toBe('screen');
  expect(await give.mock.results[0]!.value).toBe(true);
  expect(hand.active()).toBe(true);
  await checkDownload(ui, code);
  hand.destroy();
  expect(saves.status()).toBe(status);
  expect(core.banner()).toBe(status === 'saved' ? null : 'storage');
});

it('downloads the displaced campaign from the update notice, not the wallet now on screen', async () => {
  const store = lastingStore(), web = browser(), door = faultyDoor(store.door());
  const { saves } = await openPage(door, web.tab());
  await saves.changeAccount(a => { a.gold = 5; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  door.failWrites = true;
  await saves.changeAccount(a => { a.gold = 83; });
  const before = saves.exportCode();
  const other = await openPage(store.door(), web.tab());
  await other.saves.takeOver();
  expect(saves.account().gold).toBe(5);
  expect(saves.temporaryExport()).toBe(before);
  const ui = browserControls(), hand = exportCodeHand(core);
  core.onExport = hand.give;
  await core.onExport(saves.temporaryExport()!);
  await checkDownload(ui, before);
  hand.destroy();
  expect(saves.status()).toBe('elsewhere');
  expect(saves.temporaryExport()).toBe(before);
});

it.each(['saved', 'cannotSave'] as const)('update handoff during a ride with no banner: %s', async status => {
  const saves = createSaves({ door: status === 'saved' ? memoryDoor() : shutDoor(new Map()).door });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.act('menu.title.ride');
  core.step();
  expect(core.state()).not.toBeNull();
  expect(core.banner()).toBeNull();
  const ui = browserControls(), hand = exportCodeHand(core);
  core.onExport = hand.give;
  const code = saves.exportCode();
  await core.onExport(code);
  if (status === 'cannotSave') await checkDownload(ui, code);
  else expect(hand.active()).toBe(false);
  hand.destroy();
  expect(saves.status()).toBe(status);
});
