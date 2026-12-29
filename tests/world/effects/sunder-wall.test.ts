import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { boundsOf } from '../../../src/sim/field/maps';
import { buildData, buildModules, createSim, firstRideStart, type InputBody } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { lanceThrust } from '../../../src/world/effects/starters';
import { riderPainter } from '../../../src/world/rider/index';

it.each([false, true])('finishes the outward Lance at the wall before the first inward Sunderlance (already hit: %s)', alreadyHit => {
  const data = buildData(), start = firstRideStart(data);
  const sim = createSim({ ...start, firstRun: false, level: 'LA5.3',
    loadout: { ...start.loadout, starter: 'knight_lance' } }, 1, 'computer', buildModules());
  const { ctx, state } = sim;
  const { cards, chests, enemies } = ctx.modules;
  const lance = factsOf('knight_lance')!;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, 'knight_lance');
  cards.grant(state, ctx, lance.relic);
  const wall = boundsOf(state, ctx)!.y1!;
  state.rider.pos = { x: 0, y: wall - data.number('rider_body_radius_L') };
  state.rider.prev = { ...state.rider.pos };
  state.view.y = state.rider.pos.y;
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la5_glacial_ram', form: 'regular',
    pos: { x: 0, y: wall - 2.4 }, hpMult: 10, hp: null, slot: -1 });
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = riderPainter(key => frames[key]);
  const thrust = lanceThrust(key => frames[key], () => ({ brightness: 1, blood: true }), data.number('w_lance_lane_width_L'));
  let hits = 0;
  const step = (...inputs: InputBody[]) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    for (const e of events) if (e.type === 'enemyHit' && e.id === foe.id && e.weapon === 'knight_lance') {
      expect(state.shapes.some(q => q.weapon === 'knight_lance' && q.phase === 'live')).toBe(true);
      hits++;
    }
  };
  const check = (sign: number) => {
    const rows = scene.list(state, .25);
    const rider = rows.find(q => q.kind === 'rider')!;
    const pictures: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = { now: state.clock.tick + .25, add() {}, picture(...args) { pictures.push(args); } };
    paint(rider, sink);
    const shaft = pictures.find(p => p[0] === 'rider/lance-shaft')!;
    expect(shaft[5] + Math.atan2(-12, 112)).toBeCloseTo(sign * Math.PI / 2);
    const lane = rows.find(q => q.look === 'knight_lance' && q.shape === 'capsule' && q.endAt === undefined)!;
    expect(Math.sign(lane.y2 - lane.y)).toBe(sign);
    if (lane.state === 'live') {
      expect(lane.lanceRider).toBe(rider);
      const hit = state.shapes.find(q => q.id === lane.id)?.shape;
      if (hit?.kind !== 'capsule') throw Error('Missing live collision lane');
      thrust(lane, sink);
      const steel = pictures.find(p => p[0] === 'fx-lance/thrust-body')!;
      expect(steel[5]).toBeCloseTo(Math.atan2(hit.y1 - hit.y0, hit.x1 - hit.x0));
      expect(lane.y2 - lane.y).toBeCloseTo(hit.y1 - hit.y0);
    }
  };
  const turn = { type: 'face', side: -1, x: 0, y: -1000 } as const;
  const outward = { type: 'face', side: 1, x: 0, y: 1000 } as const;
  step({ type: 'steer', x: 0, y: 1000 }, alreadyHit ? turn : outward);
  if (alreadyHit) {
    for (let i = 0; i < 10 && hits === 0; i++) step();
    expect(hits).toBe(1);
  }
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step(outward);
  expect(state.rider.pos.y).toBeCloseTo(wall - data.number('rider_body_radius_L'));
  const chest = state.run.overlay;
  if (chest?.kind !== 'chest') throw Error('Missing chest');
  const held = state.clock.tick;
  const press = (input: InputBody) => {
    while (state.run.gateTick < chest.inputFrom) step();
    step(input);
  };
  if (chest.stage === 'reveal') press({ type: 'skip' });
  check(1);
  step(turn);
  // During wind-up the resting shaft can follow the pointer. The paused
  // lane itself stays outward; once live the painted shaft must agree too.
  const heldLane = state.shapes.find(s => s.weapon === 'knight_lance' && s.shape.kind === 'capsule')!;
  if (heldLane.shape.kind !== 'capsule') throw Error('Missing paused Lance');
  expect(heldLane.shape.y1).toBeGreaterThan(heldLane.shape.y0);
  if (heldLane.phase === 'live') check(1);
  press({ type: 'prompt', prompt: 'chestChoice', choice: lance.evolvedId });
  expect(state.clock.tick).toBe(held);
  expect(hits).toBe(alreadyHit ? 1 : 0);
  press({ type: 'prompt', prompt: 'chestCollect' });
  expect(state.build.weapons[0]!.form).toBe('evolved');
  // Hold against the wall and aim back across the rider. Collect changes
  // the slot immediately, but the active jab still owns its original lane.
  let previous: number | undefined;
  for (let i = 0; i < ctx.ticks(2); i++) {
    step(turn, { type: 'steer', x: 0, y: 1000 });
    const lane = state.shapes.find(s => s.weapon === 'knight_lance' && s.phase === 'live' && s.shape.kind === 'capsule');
    if (!lane) continue;
    if (lane.form === 'base') {
      previous ??= lane.id;
      expect(lane.id).toBe(previous);
      check(1);
      expect(hits).toBe(alreadyHit ? 1 : 0);
      continue;
    }
    expect(previous).toBeDefined();
    expect(lane.form).toBe('evolved');
    expect(lane.id).not.toBe(previous);
    check(-1);
    expect(hits).toBe(alreadyHit ? 2 : 1);
    return;
  }
  throw Error('No new Sunderlance after the committed base jab');
});
