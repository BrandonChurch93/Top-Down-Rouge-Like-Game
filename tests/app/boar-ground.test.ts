import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { buildModules, ticksOf, type Modules } from '../../src/sim';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { CONTINUE as REVEAL } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { COMMITTED } from '../../src/ui/kit-register';
import { composed, SEED, windowOf } from './helpers';

it('leaves the Giant Boar reveal and rides LA2.1 while the shared LA1 painting is pending', async ({ onTestFinished }) => {
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(a => { a.clears.LA1 = [1, 2, 3, 4, 5, 6, 7, 8, 9]; });
  const modules = (): Modules => {
    const all = buildModules(), boss = all.boss;
    return { ...all, boss: { ...boss, move(s, ctx) {
      boss.move(s, ctx);
      const fight = s.boss;
      if (fight?.stage !== 'fight') return;
      const body = s.enemies.find(e => e.id === fight.enemyId && e.targetable && !e.gone);
      if (body) boss.damage(s, ctx, body, { enemyId: body.id, amount: body.maxHp, weapon: s.meta.start.loadout.starter, crit: false });
    } } };
  };
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules });
  core.rideAt('LA1.10');
  const state = core.state()!;
  state.fightsDone = [0, 1];
  state.clock.wave = ticksOf(core.data.level('LA1.10').fights[2]!.atS) - 1;
  for (let i = 0; !state.run.end && i < ticksOf(60); i++) core.step();
  expect(core.screen().id).toBe('victory');
  core.act(CONTINUE);
  expect(core.screen().id).toBe('mount_won');
  const ground = composed(core).items.flatMap(i => i.kind !== 'text' && i.art?.fit === 'cover' ? [i.art.address] : [])[0]!;
  expect(ground).toBe('assets/pictures/land1.webp');
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  let requests = 0;
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (address === ground) { requests++; await pending; }
      return Texture.EMPTY;
    },
    async unload() {},
  }, true, () => core.layout().family, true, true, null, () => core.screen().id);
  try {
    await kit.rest!();
    await kit.hold!('menus');
    expect(kit.takePicture!(ground)).toBeUndefined();
    expect(requests).toBe(1);
    core.act(REVEAL);
    expect(core.screen().id).toBe('world_map');
    kit.ask!(ground);
    const free = async (wait: Promise<void>) => {
      expect(await Promise.race([wait.then(() => true), new Promise(resolve => setTimeout(() => resolve(false), 0))])).toBe(true);
    };
    await free(kit.hold!('menus'));
    for (const id of ['menu.map.enter', 'menu.land.start', RIDE_OUT]) expect(core.act(id)).not.toBe('none');
    await free(kit.asked!('launch'));
    await free(kit.hold!('run', []));
    expect(core.state()!.meta.start.level).toBe('LA2.1');
    release();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.texture(ground)).toBeUndefined();
    expect(requests).toBe(1);
  } finally { release(); }
});
