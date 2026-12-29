import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { BODY } from '../../src/ui/binders/g2/portraits';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { EQUIP, mountControl } from '../../src/ui/binders/stable';
import { addressOf, COMMITTED } from '../../src/ui/kit-register';
import { composed, quietField, SEED, windowOf } from './helpers';

it.for([
  { mount: 'mount_giant_boar', late: 'Stable body, backdrop and Loadout plinth' },
  { mount: 'mount_gryphon', late: 'portrait' },
])('equips $mount and rides with late $late', async ({ mount }, { onTestFinished }) => {
  vi.stubEnv('LOCAL_PLAY', 'true');
  onTestFinished(() => { vi.unstubAllEnvs(); });
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(a => {
    a.rides = 10;
    a.doors.push('stable');
    a.unlocks.mounts.push(mount);
    a.fresh.push(mount);
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  const stall = addressOf(COMMITTED.parts['art.stall.' + core.layout().family]!.file);
  const plinth = addressOf(COMMITTED.parts['plinth']!.file);
  const body = addressOf(COMMITTED.parts[BODY + mount]!.file);
  let showBody!: () => void;
  const bodyPending = new Promise<void>(resolve => { showBody = resolve; });
  onTestFinished(() => showBody());
  const delayed = new Set(mount === 'mount_gryphon'
    ? [addressOf(COMMITTED.parts['portrait.' + mount]!.file)] : [stall, plinth]);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  const requested = new Set<string>();
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (mount === 'mount_giant_boar' && address === body) await bodyPending;
      if (delayed.has(address)) { requested.add(address); await pending; }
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
    const rest = kit.rest!();
    core.act('menu.main.stable');
    expect(core.screen().id).toBe('stable');
    expect(kit.lacks!([stall, plinth, body])).toEqual([body]);
    await free(kit.hold!('menus'));
    expect(requested).toEqual(delayed);
    for (const id of [mountControl(mount), EQUIP, 'back', 'level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT]) {
      if (id === EQUIP && mount === 'mount_giant_boar') {
        await free(kit.take!([body]));
        expect(kit.lacks!([body])).toEqual([]);
        expect(kit.texture(body)).toBeUndefined();
        const head = addressOf(COMMITTED.parts['portrait.' + mount]!.file);
        expect(kit.stallHead!(body)).toBe(head);
        expect(kit.texture(head)).toBeDefined();
      } else if (id === EQUIP) expect(kit.texture(body)).toBeDefined();
      if (id === RIDE_OUT) {
        expect(core.view()).toMatchObject({ mount });
        await free(kit.short!());
        await free(rest);
      }
      expect(composed(core).controls.some(c => c.id === id && c.enabled), id).toBe(true);
      expect(core.act(id), id).not.toBe('none');
      if (id === EQUIP && mount === 'mount_giant_boar') {
        showBody();
        await new Promise(resolve => setTimeout(resolve, 0));
        expect(kit.texture(body)).toBeDefined();
      }
    }
    await free(kit.hold!('run', []));
    expect(core.state()!.meta.start.loadout.mount).toBe(mount);
    release();
    await new Promise(resolve => setTimeout(resolve, 0));
    for (const address of delayed) expect(kit.texture(address)).toBeUndefined();
  } finally { release(); }
});
