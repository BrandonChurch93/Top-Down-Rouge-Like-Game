import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { weaponLines } from '../../../src/world/effects/index';
import { ANY, register, unregister } from '../../../src/world/index';
import { recorder } from '../../scenes/level/run';
import { fusionRow } from '../../sim/weapons/helper';
import { made, put, step } from '../../sim/weapons/made_loop';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID } from '../../../src/sim/index';

it('points both Stormward impacts along the moving relay after turning away from laid iron', () => {
  const id = 'stormward_snares', iron = 'iron_snares', rank = settingNumber('rank_cap');
  const run = made('LA1.5', { id: iron, rank, form: 'base' });
  const { state, ctx } = run.sim;
  state.build.weapons.push({ item: 'thunder_bell', rank, form: 'base', since: 0, own: {} });
  run.modules.weapons.rebuild(state, ctx);
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === id)!.painter;
  register('shape', id, ANY, paint);
  try {
    const scene = new SceneModel();
    const tick = (inputs: Parameters<typeof run.sim.step>[0] = []) => {
      const { events } = run.sim.step(inputs);
      scene.tick(state, events);
      return events;
    };
    const armed = (weapon: string) => state.shapes.filter(s => s.weapon === weapon && s.phase === 'armed').at(-1);
    for (let i = 0; i < ctx.ticks(2) && !armed(iron); i++) tick();
    const placed = armed(iron)!;
    run.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    tick();
    for (let i = 0; i < ctx.ticks(5); i++) {
      const chest = state.run.overlay;
      if (chest?.kind !== 'chest') break;
      if (state.run.gateTick < chest.inputFrom) tick();
      else if (chest.stage === 'reveal') tick([{ type: 'skip' }]);
      else if (chest.stage === 'choice') tick([{ type: 'prompt', prompt: 'chestChoice', choice: id }]);
      else tick([{ type: 'prompt', prompt: 'chestCollect' }]);
    }
    for (let i = 0; i < ctx.ticks(2) && !armed(id); i++) tick([{ type: 'steer', x: 0, y: STEER_GRID }]);
    expect(armed(iron)?.id).toBe(placed.id);
    const trap = armed(id)!.shape;
    if (trap.kind !== 'circle') throw Error('No Stormward trap');
    const foe = (x: number, y: number) => put(run, 'enemy_la1_boar_raider', { x: trap.x + x, y: trap.y + y }, 100);
    const caught = foe(.45, 0), first = foe(2.3, .3), next = foe(3.8, 1);
    foe(2.4, -1.9);
    const hops = [first, next];
    let snaps = 0, origin = caught;
    const start = { ...first.pos };
    for (let i = 0; i < ctx.ticks(.5); i++) {
      const events = tick([{ type: 'steer', x: -STEER_GRID, y: 0 }]);
      snaps += events.filter(e => e.type === 'weaponFired' && e.beat === 'snap').length;
      for (const e of events) {
        if (e.type !== 'weaponFired' || e.weapon !== id || e.beat !== 'jump') continue;
        const target = hops.shift()!;
        expect(e.from).toEqual(origin.pos);
        if (origin === first) expect(e.from).not.toEqual(start);
        const hit = events.find(h => h.type === 'enemyHit' && h.weapon === id && h.id === target.id);
        expect(hit).toMatchObject({ pos: e.pos });
        const rows = scene.list(state, 1);
        const rec = recorder();
        for (const item of rows) {
          if (item.look === id && (item.state === 'jump' || item.state === 'snap')) {
            paint(asWorldItem(item), { ...rec.sink, now: state.clock.tick });
          }
        }
        const links = rec.pictures.filter(p => !p.add && p.frame === 'fx-bell/bolt');
        expect(links).toHaveLength(1);
        const link = links[0]!;
        expect([link.x, link.y]).toEqual([e.pos.x, e.pos.y]);
        expect(link.x + link.sy * Math.sin(link.rot)).toBeCloseTo(origin.pos.x);
        expect(link.y - link.sy * Math.cos(link.rot)).toBeCloseTo(origin.pos.y);
        const spark = rows.find(r => r.kind === 'spark' && r.x === e.pos.x && r.y === e.pos.y);
        expect(spark?.angle).toBeCloseTo(Math.atan2(e.pos.y - origin.pos.y, e.pos.x - origin.pos.x));
        origin = target;
      }
    }
    expect(snaps).toBe(1);
    expect(hops).toHaveLength(0);
  } finally { unregister('shape', id, ANY); }
});

it('links the first fused trap to a lethal catch, then leaves that contact for the nearest foe', () => {
  const id = 'stormward_snares', cap = settingNumber('rank_cap');
  const run = made('LA1.5', { id: 'thunder_bell', rank: cap, form: 'base' });
  const { state, ctx } = run.sim;
  state.build.weapons.push({ item: 'iron_snares', form: 'base', rank: cap, since: state.clock.tick, own: {} });
  const recipe = run.modules.weapons.readyRecipes(state, ctx).find(r => r.into === id)!;
  run.modules.weapons.applyRecipe(state, ctx, recipe);
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === id)!.painter;
  register('shape', id, ANY, paint);
  try {
    const scene = new SceneModel();
    const armed = () => state.shapes.find(s => s.weapon === id && s.phase === 'armed')?.shape;
    for (let i = 0; i < ctx.ticks(5) && !armed(); i++) scene.tick(state, step(run));
    const trap = armed();
    if (trap?.kind !== 'circle') throw Error('No new trap');
    const foe = 'enemy_la1_boar_raider';
    const caught = put(run, foe, { x: trap.x, y: trap.y - .55 }, .001);
    const near = put(run, foe, { x: trap.x, y: trap.y - 2.3 }, 100);
    put(run, foe, { x: trap.x, y: trap.y - 4.1 }, 100);
    const links: number[][] = [];
    let death = false;
    for (let i = 0; i < ctx.ticks(.5); i++) {
      const events = step(run);
      scene.tick(state, events);
      if (events.some(e => e.type === 'enemyKilled' && e.id === caught.id)) death = true;
      for (const item of scene.list(state, 1)) {
        if (item.look !== id || item.stateSince !== state.clock.tick) continue;
        const rec = recorder();
        paint(asWorldItem(item), { ...rec.sink, now: state.clock.tick });
        const line = rec.pictures.find(p => p.frame === 'fx-bell/bolt' && p.rot !== 0);
        if (line) links.push([line.x + line.sy * Math.sin(line.rot), line.y - line.sy * Math.cos(line.rot), line.x, line.y]);
      }
      const hit = events.find(e => e.type === 'enemyHit' && e.weapon === id && e.id === near.id);
      if (hit?.type !== 'enemyHit') continue;
      expect(death).toBe(true);
      expect(links).toHaveLength(2);
      const [snap, jump] = links;
      expect(snap![0]).toBeCloseTo(trap.x);
      expect(snap![1]).toBeCloseTo(trap.y);
      expect(snap![2]).toBeCloseTo(caught.pos.x);
      expect(snap![3]).toBeCloseTo(caught.pos.y);
      expect(jump![0]).toBeCloseTo(snap![2]!);
      expect(jump![1]).toBeCloseTo(snap![3]!);
      expect(jump!.slice(2)).toEqual([hit.pos.x, hit.pos.y]);
      return;
    }
    throw Error('No jump from the catch');
  } finally { unregister('shape', id, ANY); }
});

it('keeps a Stormward jump across the saddle under the knight and Ram warning', () => {
  const id = 'stormward_snares';
  const run = made('LA1.5', { id, rank: fusionRow(id).rank, form: 'fusion' });
  const { state, ctx } = run.sim;
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === id)!.painter;
  register('shape', id, ANY, paint);
  try {
    const scene = new SceneModel();
    const { x, y } = state.rider.pos;
    const ram = put(run, 'enemy_la1_battering_rammer', { x, y: y - 2.9 }, 100);
    for (let i = 0; i < ctx.ticks(3); i++) {
      scene.tick(state, step(run));
      if (state.hazards.some(h => h.ownerId === ram.id && h.phase === 'tell') &&
          state.shapes.some(s => s.weapon === id && s.phase === 'armed')) break;
    }
    put(run, 'enemy_la1_boar_raider', { x: x - .8, y: y - .5 }, 100);
    const target = put(run, 'enemy_la1_boar_raider', { x: x + .85, y: y - .8 }, 100);
    for (let i = 0; i < ctx.ticks(.5); i++) {
      const events = step(run);
      scene.tick(state, events);
      const hit = events.find(e => e.type === 'enemyHit' && e.weapon === id && e.id === target.id);
      if (hit?.type !== 'enemyHit') continue;
      const items = scene.list(state, 1);
      const jump = items.find(o => o.look === id && o.state === 'jump' && o.stateSince === state.clock.tick &&
        o.x === hit.pos.x && o.y === hit.pos.y)!;
      const rec = recorder();
      paint(asWorldItem(jump), { ...rec.sink, now: state.clock.tick });
      const bolt = rec.pictures.find(p => p.frame === 'fx-bell/bolt')!;
      expect([bolt.x, bolt.y]).toEqual([hit.pos.x, hit.pos.y]);
      expect(bolt.x + bolt.sy * Math.sin(bolt.rot)).toBeLessThan(x - .5);
      expect(bolt.x).toBeGreaterThan(x);
      const lane = state.hazards.find(h => h.ownerId === ram.id && h.phase === 'tell')!;
      const line = items.findIndex(o => o.kind === 'hazard' && o.id === lane.id && o.line);
      expect(items.indexOf(jump)).toBeGreaterThan(items.findIndex(o => o.kind === 'enemy' && o.id === target.id));
      expect(items.indexOf(jump)).toBeLessThan(line);
      expect(items.indexOf(jump)).toBeLessThan(items.findIndex(isKnight));
      return;
    }
    throw Error('No jump across the rider');
  } finally { unregister('shape', id, ANY); }
});
