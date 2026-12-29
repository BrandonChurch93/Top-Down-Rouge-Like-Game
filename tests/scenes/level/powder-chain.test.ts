import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim';
import { PICKUP } from '../../../src/sim/field';
import { ringPainter } from '../../../src/world/effects';
import { REDUCE_MOTION } from '../../../src/world/effects/rings';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './run';

it('one Powder Keg clears the crowd, clips the edge elite and misses a body beyond the corner', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA1.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const { enemies, field } = ctx.modules;
  state.build.weapons = [];
  const scene = new SceneModel();
  scene.tick(state, sim.step([]).events);
  const v = state.view;
  const spawn = (x: number, y: number, elite = false) => enemies.spawn(state, ctx, {
    body: elite ? 'enemy_la1_ironclad_captain' : 'enemy_la1_boar_raider',
    form: elite ? 'namedElite' : 'regular', slot: -1, hp: null, hpMult: 1, pos: { x, y },
  });
  const crowd = Array.from({ length: 24 }, (_, i) => spawn((i % 8 - 3.5) * .85, 1.5 + Math.floor(i / 8) * .85));
  const right = v.x + v.w / 2, top = v.y - v.h / 2;
  const elite = spawn(right + .1, v.y, true);
  const outside = spawn(right + crowd[0]!.radius * .97, top - crowd[0]!.radius * .97);
  const at = { ...state.rider.pos };
  field.place(state, ctx, { kind: 'pickup', pos: at, pickup: PICKUP.keg, amount: 0 });
  const { events } = sim.step([]);
  scene.tick(state, events);
  const frame = scene.list(state, 0);
  expect(Math.hypot(outside.pos.x - right, outside.pos.y - top)).toBeGreaterThan(outside.radius);
  expect(outside.gone).toBe(false);
  expect(events.filter(e => e.type === 'enemyKilled').map(e => e.id)).toEqual(crowd.map(e => e.id));
  expect(state.field.gems).toHaveLength(crowd.length);
  expect(events.filter(e => e.type === 'enemyHit')).toMatchObject([
    { id: elite.id, weapon: PICKUP.keg, amount: elite.maxHp * .12, crit: false },
  ]);
  const pickups = frame.filter(i => i.kind === 'ring' && i.look === 'pickup');
  expect(pickups).toMatchObject([{ ...at, form: 'keg' }]);
  expect(frame.some(i => i.kind === 'trace')).toBe(false);

  // No weapon sheets: the same collection still has to look like a blast, not gold.
  const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const keg = pickups[0]!;
  hold(pack, []);
  try {
    const paint = ringPainter('pickup', frameInfo);
    const draw = (t: number, flashing: string, flags = keg.flags) => {
      const rec = recorder();
      paint({ ...keg, t, flags }, { ...rec.sink, now: state.clock.tick, flashing });
      return rec.pictures.filter(p => p.alpha > 0);
    };
    const first = draw(keg.t, 'on');
    expect(first).toMatchObject([
      { ...at, frame: 'fx-censer/curls', add: false },
      { ...at, frame: 'fx-fireball/blast', add: true },
    ]);
    expect(draw(.2, 'reduced')[1]!.alpha).toBeLessThan(draw(.2, 'on')[1]!.alpha);
    const still = keg.flags | REDUCE_MOTION;
    const smoke = draw(0, 'off', still);
    expect(smoke).toMatchObject([{ ...at, frame: 'fx-censer/curls', add: false }]);
    expect(draw(.6, 'off', still)).toMatchObject([{ ...at, sx: smoke[0]!.sx, sy: smoke[0]!.sy }]);
    expect(draw(1, 'on')).toEqual([]);
  } finally {
    drop(pack);
  }
});
