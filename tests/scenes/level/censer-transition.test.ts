import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, type InputBody } from '../../../src/sim/index';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects/index';
import { CENSER_FRAME } from '../../../src/world/effects/open';
import { CATHEDRAL_SMOKE } from '../../../src/world/effects/cathedral';
import { recorder } from './run';

it.each(['evolved', 'fusion'])('turns with one Censer aura and the remaining tick clock after %s Collect', form => {
  const start = firstRideStart(), censer = 'censer', ray = 'saints_ray', cathedral = 'cathedral_of_dawn';
  const fusion = form === 'fusion', owner = fusion ? cathedral : censer;
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: censer },
    poolUnlocks: [censer, ray] }, 1, 'computer', buildModules());
  const { ctx, state, data } = sim;
  const { cards, chests, enemies } = ctx.modules;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, censer);
  if (fusion) for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, ray);
  else cards.grant(state, ctx, factsOf(censer)!.relic);
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular', hp: 500, hpMult: 1,
    pos: { x: 0, y: 1 }, slot: -1 });
  foe.stunUntil = ctx.ticks(3);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const lines = weaponLines(k => frames[k]);
  const step = (inputs: InputBody[]) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const ride = (x: number): InputBody[] => [{ type: 'steer', x, y: 0 }, { type: 'face', side: x > 0 ? -1 : 1, x: -x, y: 0 }];
  const first = step(ride(STEER_GRID));
  expect(first.filter(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === censer)).toHaveLength(1);
  const period = Number(state.build.weapons[0]!.own['nextAt']) - state.clock.tick;
  for (let i = 0; i < 6; i++) step(ride(STEER_GRID));
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step(ride(STEER_GRID));
  expect(state.rider.pos.x).toBeGreaterThan(state.rider.prev.x);
  const since = state.clock.tick;
  const remaining = Number(state.build.weapons[0]!.own['nextAt']) - since;
  for (let i = 0; i < ctx.ticks(5); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step([]);
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: fusion ? cathedral : factsOf(censer)!.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[0]).toMatchObject({ item: owner, form });
  const interval = ctx.ticks(data.number(fusion ? 'f_cathedral_tick_s' : 'w_censer_tick_s_evolved') / state.build.derived.attackRateMult);
  const due = since + Math.ceil(remaining * interval / period);
  expect(state.build.weapons[0]!.own['nextAt']).toBe(due);
  const pulses: number[] = [];
  let turned = false;
  const smoke = data.number(fusion ? 'f_cathedral_smoke_damage' : 'w_censer_damage_evolved');
  for (let i = 0; i < interval + 1; i++) {
    const events = step(i < 10 ? ride(-STEER_GRID) : [{ type: 'steer', x: 0, y: 0 }]);
    if (state.rider.pos.x < state.rider.prev.x) turned = true;
    const now = state.clock.tick;
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.id !== foe.id || (e.weapon !== censer && e.weapon !== cathedral)) continue;
      expect(e.weapon).toBe(owner);
      if (e.arrowWay !== undefined) continue; // Star contact, not smoke.
      expect(e.castForm).toBeUndefined();
      expect(e.amount).toBeCloseTo(smoke * state.build.derived.damageMult * (e.crit ? data.number('crit_damage_mult') : 1));
      pulses.push(now);
    }
    const items = scene.list(state, .5);
    const rider = items.find(r => r.kind === 'rider')!;
    const rec = recorder();
    for (const row of items) {
      if (row.kind !== 'shape' || row.shape !== 'circle' || (row.look !== censer && row.look !== cathedral)) continue;
      if (row.endAt === undefined) expect(row).toMatchObject({ look: owner, form, state: 'live' });
      lines.find(l => l.look === row.look)!.painter(row, { ...rec.sink, now: now + .5 });
    }
    expect(rec.pictures.filter(p => p.alpha > 0)).toMatchObject([{ frame: fusion ? CATHEDRAL_SMOKE : CENSER_FRAME, x: rider.x, y: rider.y }]);
  }
  expect(turned).toBe(true);
  expect(pulses).toEqual([due]);
});
