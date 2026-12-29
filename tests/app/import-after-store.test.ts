import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it.each([
  { readPhase: 'slot', rejectImport: false },
  { readPhase: 'claim', rejectImport: false },
  { readPhase: 'claim', rejectImport: true },
  { readPhase: 'plain slot', rejectImport: true },
])('keeps the accepted backup after a delayed Store $readPhase read (reject import write: $rejectImport)', async ({ readPhase, rejectImport }) => {
  const tab = browser().tab(), disk = new Map<string, string>(), door = memoryDoor(disk);
  const plain = readPhase === 'plain slot';
  const saves = createSaves(plain ? { door } : { door, tabs: tab.tabs });
  await saves.open();
  await saves.changeAccount(a => { a.rides = 1; a.gold = 83; });
  const older = saves.exportCode();
  await saves.changeAccount(a => { a.rides = 2; a.gold = 1000; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  for (const id of ['menu.title.main_menu', 'menu.main.store', 'menu.store.item.knight_lance', 'menu.store.buy'])
    expect(core.act(id), id).not.toBe('none');
  await saves.retry();
  const before = new Map(disk);
  const read = door.read;
  let release!: () => void;
  door.read = async key => {
    if (readPhase === 'claim' && key !== 'claim') return read(key);
    door.read = read;
    await new Promise<void>(resolve => { release = resolve; });
    return read(key);
  };
  expect(core.act('menu.store.buy.confirm')).not.toBe('none');
  await turn();
  expect(release).toBeDefined();
  expect(saves.account().unlocks.weapons).toContain('knight_lance');
  expect(saves.previewCode(older).ok).toBe(true);
  const done = saves.confirmImport(older);
  expect(saves.exportCode()).toBe(older);
  if (rejectImport) {
    const write = door.write;
    let rejected = 0;
    door.write = async (key, text) => {
      if (text.includes('"gold":83,')) {
        rejected++;
        throw new Error('Replacement refused');
      }
      await write(key, text);
    };
    release();
    expect(await done).toEqual({ ok: true, saved: false });
    expect(rejected).toBeGreaterThan(0);
    expect(saves.status()).toBe('cannotSave');
    expect.soft(disk).toEqual(before);
    const codes: string[] = [];
    core.onExport = code => { codes.push(code); };
    core.act('menu.save.export_btn');
    expect(codes).toEqual([older]);
    door.write = write;
    expect(await saves.retry()).toEqual({ saved: true });
    const recovered = createSaves({ door: memoryDoor(new Map(disk)), ...(plain ? {} : { tabs: browser().tab().tabs }) });
    await recovered.open();
    expect(recovered.exportCode()).toBe(older);
    return;
  }
  tab.freeze();
  await turn();
  expect(disk).toEqual(before);
  release();
  await turn();
  const fresh = createSaves({ door: memoryDoor(new Map(disk)), tabs: browser().tab().tabs });
  await fresh.open();
  expect.soft(fresh.account().gold).toBe(83);
  expect.soft(fresh.account().unlocks.weapons).not.toContain('knight_lance');
  expect.soft(fresh.exportCode()).toBe(older);
  await tab.wake();
  expect(await done).toEqual({ ok: true, saved: true });
  const reopened = createSaves({ door: memoryDoor(new Map(disk)), tabs: browser().tab().tabs });
  await reopened.open();
  expect(reopened.exportCode()).toBe(older);
  expect(reopened.hasRun()).toBe(false);
});
