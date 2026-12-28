import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { weaponLines } from '../../../src/world/effects/index';
import { register, unregister } from '../../../src/world/index';
import { data, level } from '../../sim/integration/bed';

it('centres the first Frostfire bands on the moving rider and shatters at contact after a live Pyre', () => {
  const pyre = 'pyre_nova', horn = 'frost_horn', fusion = 'frostfire_maelstrom';
  const start = firstRideStart();
  const modules = buildModules();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [pyre], loadout: { ...start.loadout, starter: horn } },
    1, 'computer', { ...modules, enemies: { ...modules.enemies, move() {} } });
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  const scene = new SceneModel();
  for (const id of [pyre, horn]) {
    for (let i = Number(id === horn); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  cards.grant(state, ctx, partnerRelic(horn));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  const step = (angle: number) => {
    const { events } = sim.step([{ type: 'steer', x: Math.round(1000 * Math.cos(angle)), y: Math.round(1000 * Math.sin(angle)) }]);
    scene.tick(state, events);
    return events;
  };
  const live = () => state.shapes.some(q => q.weapon === pyre && q.phase === 'live');
  for (let i = 0; i < ctx.ticks(1) && !live(); i++) step(0);
  expect(live()).toBe(true);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === fusion)!);
  const target = enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: state.rider.pos.x - 1.2, y: state.rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const painter = weaponLines(key => frames[key]).find(line => line.look === fusion)!.painter;
  register('shape', fusion, 'fusion', painter);
  try {
    const ticks = ctx.ticks(data.number('w_pyre_hit_s'));
    let bursts = 0;
    for (let i = 0; i < ticks * 2; i++) {
      const events = step(2 * Math.PI * i / ticks);
      const rows = scene.list(state, 0.5);
      const rider = rows.find(row => row.kind === 'rider')!;
      const shape = state.shapes.find(q => q.weapon === fusion && q.phase === 'live' && q.shape.kind === 'ring')!;
      const ring = rows.find(row => row.look === fusion && row.id === shape.id && row.endAt === undefined)!;
      if (shape.shape.kind !== 'ring') throw new Error('Missing band');
      expect(ring.what).toBe(i < ticks ? 'ice' : 'fire');
      expect([ring.x, ring.y]).toEqual([rider.x, rider.y]);
      expect([ring.size2, ring.size]).toEqual([shape.shape.rInner, shape.shape.rOuter]);
      const painted = (item: typeof ring) => {
        let drawn = 0;
        painter(item, { now: state.clock.tick, add() {}, picture() { drawn++; } });
        expect(drawn).toBeGreaterThan(0);
      };
      painted(ring);
      for (const e of events) {
        if (e.type !== 'weaponFired' || e.weapon !== fusion || e.beat !== 'shatter') continue;
        const hit = events.find(h => h.type === 'enemyHit' && h.id === target.id && h.weapon === fusion);
        expect(hit).toMatchObject({ pos: e.pos });
        const burst = rows.find(row => row.look === fusion && row.state === 'shatter')!;
        expect([burst.x, burst.y]).toEqual([e.pos.x, e.pos.y]);
        painted(burst);
        bursts++;
      }
    }
    expect(bursts).toBe(1);
  } finally {
    unregister('shape', fusion, 'fusion');
  }
});
