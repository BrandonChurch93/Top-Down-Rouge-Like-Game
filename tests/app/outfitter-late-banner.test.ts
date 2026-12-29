import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { COMMITTED } from '../../src/ui/kit-register';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { composed, windowOf, SEED } from './helpers';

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
