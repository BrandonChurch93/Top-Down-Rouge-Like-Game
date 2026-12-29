import { afterEach, expect, it, vi } from 'vitest';
import { createCore, SETTINGS } from '../../src/app/core';
import { exportCodeHand } from '../../src/app/export-code';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { words } from '../../src/ui/words';
import { SEED, windowOf } from './helpers';
import { shutDoor } from './stand-ins';

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

it.each(['saved', 'cannotSave'] as const)('Settings offers Download after copying without changing %s status', async status => {
  const saves = createSaves({ door: status === 'saved' ? memoryDoor() : shutDoor(new Map()).door });
  await saves.open();
  await saves.changeAccount(account => { account.gold = 83; account.rides = 1; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.act(SETTINGS);
  core.act('menu.settings.group_save');
  const code = saves.exportCode();
  expect(saves.status()).toBe(status);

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
  const hand = exportCodeHand(core);
  const give = vi.spyOn(hand, 'give');
  core.onExport = give;
  expect(core.act('menu.settings.export')).toBe('screen');
  expect(await give.mock.results[0]!.value).toBe(true);
  expect(writeText).toHaveBeenCalledWith(code);
  expect(hand.active()).toBe(true);
  expect(appended.some(el => el.textContent === words('menu.save.export_done'))).toBe(true);
  expect(appended.some(el => el.tagName === 'textarea')).toBe(false);
  expect(createObjectURL).not.toHaveBeenCalled();
  const download = appended.find(el => el.textContent === words('menu.save.export_download'));
  download!.onclick!({} as PointerEvent);
  expect(click).toHaveBeenCalledOnce();
  expect(await createObjectURL.mock.calls[0]![0].text()).toBe(code);
  hand.destroy();
  expect(saves.status()).toBe(status);
  expect(core.banner()).toBe(status === 'saved' ? null : 'storage');
});
