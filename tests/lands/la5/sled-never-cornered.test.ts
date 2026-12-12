// The stronger sled beside a prop near the ring wall (row O3339, the lords' builder's test, the cure the
// boss roles' builder's: src/sim/boss/role.ts and runner.ts are his).
//
// ENEMIES-bosses.md l.541: "How it flees: it runs at Run, always away from the rider, curving along the inside
// of the ring wall so it never corners itself. Every 5.0 s it bursts to Sprint" (`runner.burst_every_s`).
// A prop may stand `way_out_clear_L` from a ring's wall (ENEMIES-bosses.md l.144, "between two solids"; the
// note over nearestFree in src/sim/boss/role.ts: "less than a Runner is wide").
//
// MEASURED, Dec 12, 2026, on a real ride of LA5.7 (the land's ride on d71a93cb, a probe): from tick 31097 to
// tick 32173 the stronger sled turned back and forth inside 0.06 L beside a long prop that stood 1.16 L from
// the ring wall, the rider standing ten L off. MEASURED the same day on made fights on 13e37adf (probes 5 and
// 6): the stand shows wherever the sled comes along the wall on such a prop with a still rider behind it.
//
// PICK (l.541 names no measure of "corners itself"; the fleeing rule's own note in role.ts says "it neither
// stands nor dithers"): a sled that flees is not cornered while, in each stretch as long as the time from one
// burst to the next and fled from end to end, it comes farther from where the stretch began than it is wide.
// Why this and not a ride through the slot: the card names no way round the prop, only that it is not held.
//
// The ground is made from the plan's own names, no number of the game typed: the land's stronger sled in its
// ring (the role's fixture), one long prop on a line through the ring's middle with its outer end
// `way_out_clear_L` from the wall, the sled on the wall a little way off, the rider standing still.
import { describe, expect, it } from 'vitest';
import { solidCapsule } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { longSize } from '../../../src/sim/field/solids';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { at, rideTo, roleFixture, tick } from '../../sim/boss/role-helpers';
import { LAND } from './boss-cards';

const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The fight made: the stronger sled of the land in its ring, on the wall, the rider still; with the prop or with none. */
function made(riderTurn: number, riderOut: number, withProp: boolean) {
  const f = roleFixture(runner, 'Runner', true, LAND);
  const ring = f.fight.ring!;
  const mid: Vec = { x: ring.x, y: ring.y };
  const wide = f.body.radius + f.body.radius;
  const clear = f.data.number('way_out_clear_L');
  const long = longSize();
  // The long prop lies on the line from the ring's middle outward (the angle nought), its outer end's edge
  // `way_out_clear_L` inside the wall.
  const outerEnd = ring.r - clear;
  const prop: Solid = { id: 1, class: 'long', shape: solidCapsule(mid.x + outerEnd - long.length / 2, mid.y, long.length, long.depth, 0) };
  if (withProp) f.state.field.solids = [prop];
  // The sled stands on the wall, two of the prop's depths and two of its own widths along the wall from the
  // prop's line; the rider stands farther round the same way, so the sled's way from him is toward the prop.
  const most = ring.r - f.body.radius;
  const off = (long.depth + long.depth + wide + wide) / most;
  const start = at(mid, off, most);
  f.body.pos = { x: start.x, y: start.y };
  f.body.prev = { x: start.x, y: start.y };
  // Set twice: the rider's place before is his place now, he stands.
  const rider = at(mid, off + riderTurn * Math.PI, ring.r * riderOut);
  rideTo(f, rider);
  rideTo(f, rider);
  return { f, ring, wide, clear, outerEnd, stretch: f.ctx.ticks(f.data.number('runner.burst_every_s')) };
}

/** The least the sled came from where a stretch began, over every stretch it fled from end to end; and how many such stretches there were. */
function leastRange(m: ReturnType<typeof made>): { least: number; from: number; stretches: number } {
  const own = runnerOwn(m.f.fight);
  const seen: { p: Vec; fled: boolean }[] = [];
  for (let i = 0; i < m.stretch * 3; i += 1) {
    tick(m.f);
    seen.push({ p: { x: m.f.body.pos.x, y: m.f.body.pos.y }, fled: own.phase === 'run' });
  }
  let least = Infinity;
  let from = -1;
  let stretches = 0;
  for (let i = 0; i + m.stretch <= seen.length; i += 1) {
    const span = seen.slice(i, i + m.stretch);
    if (!span.every((s) => s.fled)) continue;
    stretches += 1;
    const range = Math.max(...span.map((s) => far(s.p, span[0]!.p)));
    if (range < least) {
      least = range;
      from = i;
    }
  }
  return { least, from, stretches };
}

/** Where the still rider stands: how far round the wall from the sled (in half turns) and how far out from the ring's middle (in the ring's radius). */
const RIDERS: [name: string, turn: number, out: number][] = [
  ['a sixth of a half turn round, half way out', 1 / 6, 1 / 2],
  ['a quarter round, a third of the way out', 1 / 4, 1 / 3],
  ['a third round, two thirds of the way out', 1 / 3, 2 / 3],
  ['half round, half way out', 1 / 2, 1 / 2],
  ['two thirds round, a third of the way out', 2 / 3, 1 / 3],
  ['three quarters round, two thirds of the way out', 3 / 4, 2 / 3],
];

describe('ENEMIES-bosses.md l.541: the stronger sled "never corners itself" beside a prop near the ring wall', () => {
  it('the ground made: the way between the prop and the ring wall is narrower than the sled is wide', () => {
    const m = made(1 / 2, 1 / 2, true);
    expect(m.f.state.field.solids).toHaveLength(1);
    expect(m.ring.r - m.outerEnd).toBeCloseTo(m.clear, 9);
    expect(m.clear, 'way_out_clear_L against the width of the sled').toBeLessThan(m.wide);
  });

  it.each(RIDERS)('with no prop the measure holds: the rider standing %s, the sled rides on', (_name, turn, out) => {
    const m = made(turn, out, false);
    const got = leastRange(m);
    expect(got.stretches, 'stretches it fled from end to end').toBeGreaterThan(0);
    expect(got.least, `the least it came from where a stretch began (the stretch from tick ${got.from})`).toBeGreaterThan(m.wide);
  });

  it.each(RIDERS)('with the prop: the rider standing %s, the sled is not held beside it', (_name, turn, out) => {
    const m = made(turn, out, true);
    const got = leastRange(m);
    expect(got.stretches, 'stretches it fled from end to end').toBeGreaterThan(0);
    expect(got.least, `the least it came from where a stretch began (the stretch from tick ${got.from}), against its own width`).toBeGreaterThan(m.wide);
  });
});
