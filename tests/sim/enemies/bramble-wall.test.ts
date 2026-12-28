import { expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { num } from '../../../src/sim/enemies/reads';

function atWall(form: 'regular' | 'elite', room?: number) {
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
    body: bodyId(data, 'LA2', 'Bramble Pod'), pos, form, hpMult: 1, hp: null, slot: -1,
  });
  if (room !== undefined) state.meta.capRow = { ...state.meta.capRow, ordinary: state.enemies.length - 1 + room };
  modules.enemies.kill(state, ctx, pod.id, null);
  return { sim, state, ctx, modules, rider, pod };
}

it('LA2.3: all three marked Briarlings rise beside the courtyard wall, pursue and take lethal hits', () => {
  const { sim, state, ctx, modules, rider, pod } = atWall('regular');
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

it.each([1, 3, 4])('Backlog Brood with %i slots announces only children it can deliver and releases their places', room => {
  const first = Math.min(room, 3);
  const { sim, state, modules, pod } = atWall('elite', first);
  const seed = state.hazards.find(h => h.ownerId === pod.id && h.own['hand'] === 'splitter.seed')!;
  const circles = () => state.hazards.filter(h => h.ownerId === pod.id && h.own['hand'] === 'splitter.birth');
  const count = () => state.enemies.filter(e => e.parent === pod.id).length;
  const reserved = () => modules.enemies.promisedBirths!(state);
  expect(circles()).toHaveLength(first);
  const promised = reserved();
  let cues = 0;
  const advance = (until: number) => {
    const ticks = until - state.clock.tick;
    for (let i = 0; i < ticks; i++) {
      const { events } = sim.step([]);
      cues += events.filter(e => e.type === 'attackBeat' && e.id === pod.id && e.attack === seed.attack).length;
    }
  };
  advance(seed.endAt - 1);
  expect(reserved()).toBe(0);
  // A free place at the second cue, not a place held across the silent gap.
  if (room > first) state.meta.capRow = { ...state.meta.capRow, ordinary: state.meta.capRow.ordinary + 1 };
  advance(seed.endAt);
  expect(count()).toBe(first);
  expect(circles()).toHaveLength(room - first);
  expect(cues).toBe(room - first);
  expect(promised).toBe(first);
  expect(reserved()).toBe(room - first);
  if (room > first) advance(circles()[0]!.endAt);
  expect(count()).toBe(room);
  expect(reserved()).toBe(0);
  expect(state.hazards.some(h => h.ownerId === pod.id)).toBe(false);
});
