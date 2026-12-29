import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { deathPainter, weaponLines } from '../../../src/world/effects/index';
import { recorder } from './run';
import { register, unregister } from '../../../src/world/index';
import { data, level } from '../../sim/integration/bed';

it('distinguishes ice, lethal shatter and ordinary fire during the first pair after Pyre', () => {
  const pyre = 'pyre_nova', horn = 'frost_horn', fusion = 'frostfire_maelstrom';
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [pyre], loadout: { ...start.loadout, starter: horn } },
    1, 'computer', buildModules());
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (const id of [pyre, horn]) for (let i = Number(id === horn); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  const scene = new SceneModel();
  const step = () => {
    const { events } = sim.step([]);
    scene.tick(state, events);
    return events;
  };
  const span = ctx.ticks(data.number('w_pyre_hit_s'));
  for (let i = 0; i < ctx.ticks(data.number('w_pyre_windup_s')) + Math.floor(span * .75); i++) step();
  expect(state.shapes.some(s => s.weapon === pyre && s.phase === 'live')).toBe(true);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === fusion)!);
  const spawn = (x: number, y: number, hp: number) => enemies.spawn(state, ctx, {
    body: 'enemy_la1_boar_raider', form: 'regular', hpMult: 1, hp, slot: -1, pos: { x, y },
  });
  const damage = data.number('f_frostfire_damage');
  const shattered = damage * data.number('f_frostfire_shatter_mult');
  const frozen = spawn(-1.5, 0, damage + shattered), ice = spawn(0, 1.5, 1);
  const startX = frozen.pos.x;
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(k => frames[k]).find(l => l.look === fusion)!.painter;
  const death = deathPainter(k => frames[k]);
  const hits: number[][] = [], kills: string[][] = [];
  let shatters = 0;
  let entrant = -1;
  register('shape', fusion, 'fusion', paint);
  try {
    for (let i = 0; i < span * 2; i++) {
      if (i === span) entrant = spawn(-1.5, .9, 500).id;
      const events = step();
      const rows = scene.list(state, 1);
      if (!i) expect(state.shapes.some(s => s.weapon === pyre && s.phase === 'live')).toBe(true);
      for (const e of events) {
        if (e.type === 'enemyHit' && e.weapon === fusion && !e.kind) {
          if (e.id === frozen.id && i < span) expect(e.pos.x).not.toBe(startX);
          hits.push([e.id, e.amount]);
        }
        if (e.type === 'enemyKilled' && e.weapon === fusion) {
          const burst = rows.find(r => r.kind === 'burst' && r.x === e.pos.x && r.y === e.pos.y)!;
          const rec = recorder();
          death(burst, { ...rec.sink, now: state.clock.tick });
          kills.push([...new Set(rec.pictures.filter(p => p.alpha > 0).map(p => p.frame))].sort());
        }
      }
      for (const item of rows.filter(r => r.look === fusion && r.state === 'shatter' && r.stateSince === state.clock.tick)) {
        const rec = recorder();
        paint(item, { ...rec.sink, now: state.clock.tick });
        expect(events).toContainEqual(expect.objectContaining({ type: 'enemyHit', id: frozen.id, pos: { x: item.x, y: item.y } }));
        expect(rec.pictures.some(p => p.frame === 'fx-horn/front-a' && p.alpha > 0)).toBe(true);
        shatters++;
      }
    }
    expect(hits).toEqual([[frozen.id, damage], [ice.id, 1], [frozen.id, shattered], [entrant, damage]]);
    expect(shatters).toBe(1);
    expect(kills).toEqual([['fx-horn/front-a', 'fx-horn/front-b'], ['fx-fireball/blast']]);
  } finally {
    unregister('shape', fusion, 'fusion');
  }
});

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
