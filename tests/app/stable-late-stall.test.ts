import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { BODY } from '../../src/ui/binders/g2/portraits';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { EQUIP, mountControl } from '../../src/ui/binders/stable';
import { addressOf, COMMITTED } from '../../src/ui/kit-register';
import { composed, quietField, SEED, windowOf } from './helpers';

it('equips a new Giant Boar and rides while the Stable backdrop is still pending', async ({ onTestFinished }) => {
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const saves = createSaves({ door: memoryDoor(new Map()) });
  const mount = 'mount_giant_boar';
  await saves.open();
  await saves.changeAccount(a => {
    a.rides = 10;
    a.doors.push('stable');
    a.unlocks.mounts.push(mount);
    a.fresh.push(mount);
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  const stall = addressOf(COMMITTED.parts['art.stall.' + core.layout().family]!.file);
  const body = addressOf(COMMITTED.parts[BODY + mount]!.file);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  let requested = false;
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (address === stall) { requested = true; await pending; }
      return Texture.EMPTY;
    },
    async unload() {},
  }, true, () => core.layout().family, true, true, null, () => core.screen().id);
  const free = async (wait: Promise<void>) => {
    expect(await Promise.race([wait.then(() => true), new Promise(resolve => setTimeout(() => resolve(false), 0))]),
      core.screen().id).toBe(true);
  };
  try {
    core.act('menu.title.main_menu');
    core.act('menu.main.stable');
    expect(core.screen().id).toBe('stable');
    expect(kit.lacks!([stall, body])).toEqual([body]);
    await free(kit.rest!());
    await free(kit.hold!('menus'));
    expect(requested).toBe(true);
    for (const id of [mountControl(mount), EQUIP, 'back', 'level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT]) {
      if (id === EQUIP) expect(kit.texture(body)).toBeDefined();
      expect(composed(core).controls.some(c => c.id === id && c.enabled), id).toBe(true);
      expect(core.act(id), id).not.toBe('none');
    }
    await free(kit.hold!('run', []));
    expect(core.state()!.meta.start.loadout.mount).toBe(mount);
    release();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.texture(stall)).toBeUndefined();
  } finally { release(); }
});
