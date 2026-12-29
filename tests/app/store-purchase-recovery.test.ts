import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { SEED, composed, windowOf } from './helpers';
import { turn, until } from './save/web';

it('keeps a blocked Store purchase usable and recoverable on an upright phone', async () => {
  const disk = new Map<string, string>(), door = memoryDoor(disk);
  const saves = createSaves({ door });
  await saves.open();
  await saves.changeAccount(a => { a.gold = 1000; a.rides = 1; });
  const core = createCore({ window: windowOf('phoneUpright'), seed: SEED, saves });
  for (const id of ['menu.title.main_menu', 'menu.main.store', 'menu.store.item.knight_lance', 'menu.store.buy'])
    expect(core.act(id), id).not.toBe('none');
  await saves.retry();
  const write = door.write;
  door.write = async () => { throw new Error('Storage full'); };
  expect(core.act('menu.store.buy.confirm')).not.toBe('none');
  await turn();
  expect(saves.status()).toBe('cannotSave');
  expect(saves.account().gold).toBe(800);
  expect(saves.account().unlocks.weapons).toContain('knight_lance');
  const page = composed(core);
  const labels = page.items.flatMap(t => t.kind === 'text' ? [t.text] : []);
  expect(labels).toEqual(expect.arrayContaining(['800', "Knight's Lance", 'OWNED', 'Unsaved gear & gold work here']));
  const retry = 'menu.save.retry', send = 'menu.save.export_btn';
  for (const id of [retry, send]) {
    const control = page.controls.find(c => c.id === id)!;
    expect(control.enabled).toBe(true);
    expect(control.unseen).not.toBe(true);
    expect(control.hit.height).toBeGreaterThanOrEqual(120);
  }
  const backup = saves.exportCode(), codes: string[] = [];
  core.onExport = code => { codes.push(code); };
  core.act(send);
  expect(codes).toEqual([backup]);
  door.write = write;
  core.act(retry);
  await until(() => saves.status() === 'saved', 'Retry saved the Store purchase');
  expect(core.banner()).toBeNull();
  const reopened = createSaves({ door: memoryDoor(new Map(disk)) });
  await reopened.open();
  expect(reopened.exportCode()).toBe(backup);
});
