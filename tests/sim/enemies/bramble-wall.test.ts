import { expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { num } from '../../../src/sim/enemies/reads';

it('LA2.3: all three marked Briarlings rise beside the courtyard wall, pursue and take lethal hits', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA2.3', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  state.build.weapons = [];
  sim.step([]);
  const wall = state.field.bounds!.y0!;
  const offset = num('Split, Splitter on death', 'childOffset_L');
  // The two outer marks fit a child, not its parent's larger feet.
  const edge = (data.number('enemy_fodder_body_radius_L') + data.number('enemy_medium_body_radius_L')) / 2;
  const pos = { x: state.rider.pos.x, y: wall + edge + offset / 2 };
  const rider = { x: pos.x - Math.sqrt(3), y: pos.y + 1 };
  state.rider.pos = { ...rider };
  state.rider.prev = { ...rider };
  state.view.x = rider.x;
  state.view.y = rider.y;
  sim.step([]);
  const pod = modules.enemies.spawn(state, ctx, {
    body: bodyId(data, 'LA2', 'Bramble Pod'), pos, form: 'regular', hpMult: 1, hp: null, slot: -1,
  });
  modules.enemies.kill(state, ctx, pod.id, null);
  const marks = state.hazards.filter(h => h.ownerId === pod.id && h.own['hand'] === 'splitter.birth');
  expect(marks).toHaveLength(3);
  const points = marks.map(h => {
    if (h.shape.kind !== 'circle') throw new Error('missing birth circle');
    return { x: h.shape.x, y: h.shape.y };
  });
  const remaining = marks[0]!.endAt - state.clock.tick;
  for (let i = 0; i < remaining; i++) sim.step([]);
  const brood = state.enemies.filter(e => e.parent === pod.id);
  expect(brood.map(e => e.pos)).toEqual(points);
  const distance = (p: { x: number; y: number }) => Math.hypot(p.x - rider.x, p.y - rider.y);
  for (let i = 0; i < ctx.ticks(1); i++) sim.step([]);
  for (const [i, child] of brood.entries()) {
    expect(distance(child.pos)).toBeLessThan(distance(points[i]!));
    expect(child.targetable).toBe(true);
    modules.enemies.damage(state, ctx, { enemyId: child.id, amount: child.hp, weapon: null, crit: false });
    expect(child.gone).toBe(true);
  }
});
