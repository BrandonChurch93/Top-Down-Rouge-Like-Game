import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { COMMITTED } from '../../src/ui/kit-register';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { composed, windowOf, SEED } from './helpers';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { nameOf } from '../../src/ui/words';

it('a returning rider can launch with the Winged Helm before its Loadout portraits arrive', async ({ onTestFinished }) => {
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const helm = 'armour_winged_helm';
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(a => { a.rides = 1; a.unlocks.cosmetics.push(helm); a.look.Armour = helm; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start'])
    expect(core.act(id), id).not.toBe('none');
  const page = composed(core);
  const cuts = page.items.flatMap(i => i.kind !== 'text' && i.art?.address.startsWith('assets/outfit/loadout/') ? [i.art.address] : []);
  expect(cuts).toHaveLength(2);
  expect(page.items.some(i => i.kind === 'text' && i.alpha > 0 && i.text === nameOf(helm))).toBe(true);
  expect(page.items.some(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'picture.mount_destrier')).toBe(true);
  expect(page.controls).toContainEqual(expect.objectContaining({ id: RIDE_OUT, enabled: true }));
  expect(core.view()).toMatchObject({ look: { Armour: helm } });
  let finish!: () => void;
  const delayed = new Promise<void>(done => { finish = done; });
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (cuts.includes(address)) await delayed;
      return Texture.EMPTY;
    },
    async unload() {},
  }, true, () => core.layout().family, true, true, null, () => core.screen().id);
  try {
    for (const cut of cuts) kit.ask!(cut);
    const ready = (p: Promise<void>) => Promise.race([p.then(() => true), new Promise(resolve => setTimeout(() => resolve(false), 0))]);
    expect(await Promise.all([ready(kit.asked!('launch')), ready(kit.short!())])).toEqual([true, true]);
    for (const cut of cuts) expect(kit.texture(cut)).toBeUndefined();
    expect(core.act(RIDE_OUT)).not.toBe('none');
    expect(core.ui().look?.Armour).toBe(helm);
  } finally { finish(); await kit.asked!(); }
  for (const cut of cuts) expect(kit.texture(cut)).toBeDefined();
});

it('Ride Out waits for the worn banner but not a spare from the Outfitter grid', async ({ onTestFinished }) => {
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(a => { a.rides = 10; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start',
    'menu.loadout.outfitter', 'menu.store.tab_banners']) expect(core.act(id), id).not.toBe('none');
  const worn = 'assets/outfit/banner_default.webp';
  const spare = 'assets/outfit/banner_charging_boar.webp';
  let wear!: () => void, finish!: () => void;
  const equipped = new Promise<void>(done => { wear = done; });
  const extra = new Promise<void>(done => { finish = done; });
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (address === worn) await equipped;
      if (address === spare) await extra;
      return Texture.EMPTY;
    },
    async unload() {},
  }, true, () => core.layout().family, true, true, null, () => core.screen().id);
  try {
    const grid = composed(core).items.flatMap(item => item.kind !== 'text' && item.art?.outfitTile ? [item.art] : []);
    expect(grid.find(tile => tile.address === worn)?.outfitTile).toBe('worn');
    expect(grid.find(tile => tile.address === spare)?.outfitTile).toBe('spare');
    for (const tile of grid) kit.ask!(tile.address, tile.outfitTile);
    core.act('back');
    expect(core.screen().id).toBe('loadout');
    const free = () => Promise.race([kit.asked!('launch').then(() => true), new Promise(resolve => setTimeout(() => resolve(false), 0))]);
    expect(await free()).toBe(false);
    wear();
    expect(await free()).toBe(true);
    expect(kit.texture(spare)).toBeUndefined();
  } finally { wear(); finish(); await kit.asked!(); }
});

it('Ride Out waits only for the second worn rider cut after two dye equips', async ({ onTestFinished }) => {
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const first = 'dye_azure_and_gold', second = 'dye_royal_purple_and_silver';
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(a => { a.rides = 10; a.unlocks.cosmetics.push(first, second); });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start',
    'menu.loadout.outfitter', 'menu.store.tab_dyes']) expect(core.act(id), id).not.toBe('none');
  const cut = (id: string) => 'assets/outfit/loadout/' + id + '.webp';
  const pending = new Map<string, () => void>();
  const kit = kitOf(COMMITTED, {
    async load(address) {
      await new Promise<void>(done => pending.set(address, done));
      return Texture.EMPTY;
    },
    async unload() {},
  }, true, () => core.layout().family, true, true, null, () => core.screen().id);
  const paint = (id: string) => {
    const layer = composed(core).items.find(item => item.kind !== 'text' && item.art?.address === cut(id));
    expect(layer).toBeDefined();
    kit.ask!(cut(id));
  };
  try {
    for (const id of [first, second]) {
      core.act('menu.outfitter.look.' + id);
      paint(id);
      core.act('menu.outfitter.equip');
      expect(saves.account().look.Dyes).toBe(id);
    }
    core.act('back');
    expect(core.screen().id).toBe('loadout');
    paint(second);
    const launch = kit.asked!('launch').then(() => true);
    const free = () => Promise.race([launch, new Promise(resolve => setTimeout(() => resolve(false), 0))]);
    expect(await free()).toBe(false);
    pending.get(cut(second))!();
    expect(await free()).toBe(true);
    expect(kit.texture(cut(first))).toBeUndefined();
  } finally {
    for (const done of pending.values()) done();
    await kit.asked!();
  }
});
