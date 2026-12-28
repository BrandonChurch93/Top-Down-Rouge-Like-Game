import { expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { WorldBoot } from '../../src/app/world';
import { buildModules, ticksOf, type Modules } from '../../src/sim/index';
import { RIDE_OUT, tileControl, type LoadoutView } from '../../src/ui/binders/loadout';
import { CONTINUE as REVEAL } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { LAND_REFUSED, TRY_AGAIN } from '../../src/ui/land-refused';
import { leave, SHARED } from '../../src/world/index';
import { PACKER } from '../../src/world/sheets/pack';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, windowOf } from './helpers';

it('LA1 Lord victory → equip reward → LA2 land failure → retry starts at zero with one settlement', async () => {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  await saves.changeAccount(a => { a.clears.LA1 = [1, 2, 3, 4, 5, 6, 7, 8, 9]; });
  const modules = (): Modules => {
    const all = buildModules();
    const fire = all.weapons.fire;
    // Shorten combat with large hits, not a fabricated victory or reward.
    return { ...all, weapons: { ...all.weapons, fire(s, ctx) {
      fire(s, ctx);
      const boss = s.boss;
      if (!boss || boss.stage !== 'fight') return;
      const body = s.enemies.find(e => e.id === boss.enemyId);
      if (body) ctx.modules.enemies.damage(s, ctx, {
        enemyId: body.id, weapon: s.meta.start.loadout.starter, amount: body.maxHp, crit: false,
      });
    } } };
  };
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules });
  core.rideAt('LA1.10');
  const victory = core.state()!;
  const row = core.data.level(victory.meta.start.level);
  victory.fightsDone = [0, 1];
  victory.clock.wave = ticksOf(row.fights[2]!.atS) - 1;
  for (let i = 0; i < ticksOf(60) && victory.run.end === null; i++) core.step();
  expect(core.screen().id).toBe('victory');
  expect(victory.run.end?.route).toBe('clear');
  await saves.retry();
  const mount = victory.stats.lordKilled!.mount!;
  expect(mount).toBeTruthy();
  const { gold, receipts } = structuredClone(saves.account());
  expect(Object.values(receipts).map(r => r.mount_awarded_id)).toEqual([mount]);
  expect(gold).toBeGreaterThan(0);
  expect(core.act(CONTINUE)).toBe('screen');
  expect(core.screen().id).toBe('mount_won');
  expect(core.act(REVEAL)).toBe('screen');
  expect(core.screen()).toEqual({ id: 'world_map', moment: 'fog_lifting' });
  for (const id of ['menu.map.enter', 'menu.land.start', tileControl('mount', mount)]) {
    expect(core.act(id), id).not.toBe('none');
  }
  expect(core.view() as LoadoutView).toMatchObject({ level: 'LA2.1', mount });
  await saves.retry();
  const rides = saves.rides();
  const world = new WorldBoot();
  let online = false;
  const attempts: boolean[] = [];
  vi.stubGlobal('document', {});
  // The actual sheet loader imports Pixi even for an empty manifest. Node 20
  // has fetch but no navigator for Pixi's browser detection.
  if (typeof navigator === 'undefined') vi.stubGlobal('navigator', { userAgent: '' });
  vi.stubGlobal('fetch', async (url: string) => {
    const pack = url.split('/').at(-2);
    if (pack === 'la2') {
      attempts.push(online);
      if (!online) throw new TypeError('offline');
    }
    return Response.json({ packer: PACKER, pack, frames: {}, parts: {}, looks: [], sheets: [] });
  });
  try {
    let answer = Promise.resolve();
    core.onLandAsk = id => {
      expect(id).toBe('LA2.1');
      answer = world.ask(id).then(ok => core.landAnswer(ok));
    };
    expect(core.act(RIDE_OUT)).toBe('screen');
    await answer;
    expect(core.screen().id).toBe(LAND_REFUSED);
    expect(saves.rides()).toBe(rides);
    expect(saves.account()).toMatchObject({ receipts, gold });
    expect(core.wantedStart()?.loadout.mount).toBe(mount);
    online = true;
    expect(core.act(TRY_AGAIN)).toBe('screen');
    await answer;
    expect(attempts).toEqual([false, false, true]);
    expect(core.screen().id).toBe('hud');
    const started = core.state()!;
    expect(started.meta.start).toMatchObject({ level: 'LA2.1', loadout: { mount } });
    expect(started.clock).toMatchObject({ tick: 0, wave: 0 });
    await saves.retry();
    const disk = createSaves({ door: memoryDoor(new Map(map)) });
    const { run } = await disk.open();
    expect(disk.rides()).toBe(rides + 1);
    expect(disk.account().receipts).toEqual(receipts);
    expect(disk.account().gold).toBe(gold);
    expect(disk.account().unlocks.mounts).toContain(mount);
    expect(disk.account().pending).toEqual([]);
    expect(run).toMatchObject({ kind: 'ready', state: { meta: { start: { level: 'LA2.1', loadout: { mount } } }, clock: { wave: 0 } } });
    core.step();
    expect(started.clock.tick).toBeGreaterThan(0);
    console.log({ mount, gold, attempts, start: started.meta.start.level, rides: disk.rides() });
  } finally {
    leave('la2');
    leave(SHARED);
    vi.unstubAllGlobals();
  }
}, RIDES_LOOP_MS);
