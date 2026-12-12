// A BODY THAT FLEES ALONG THE RING'S WALL AND MEETS A PROP THE WALL LEAVES IT NO ROOM TO PASS (role.ts,
// fleeStep; the keeper's row O3339, found by the lords' builder on a real ride of LA5.7: the stronger sled
// stood turning to and fro beside a long prop for over a thousand ticks).
//
// THE PLAN:
//   game-plan/ENEMIES-bosses.md l.541: "How it flees: it runs at Run, always away from the rider, curving
//     along the inside of the ring wall so it never corners itself."
//   game-plan/ENEMIES-bosses.md l.144: a way out is at least "`way_out_clear_L` ... between two solids": a
//     prop may stand that far from a ring's wall, which is less than some Runners are wide.
//
// WHAT STOOD (MEASURED by this file, red first): along the wall the body met the prop, took the side of the
// wall, was held there by the wall and turned to the prop's other side, as roundSolids rules. Two strides
// on it had left the wall, so its wish was no longer the ride along the wall but the straight way from the
// rider; that way did not meet the prop, the turn round the prop was let go, the straight way brought it
// back to the wall, and the wall's ride back to the prop: for ever, inside a fifth of an L.
//
// WHAT IS HELD, on the rule itself (fleeStep, stride by stride, as the Runner, the Marksman and the
// Bombardier all call it), for the Runner of every land and form of the data, the prop on either hand of
// the body, the rider standing still at six places behind it:
//   (A) not idle: the grounds are made, and in some of them the way between the prop and the wall is
//       narrower than the body is wide.
//   (B) the body is over the prop on no stride and outside the wall on none; in every stretch as long as
//       the time from one burst to the next it comes farther from where the stretch began than it is wide
//       (the lords' builder's measure, tests/lands/la5/sled-never-cornered.test.ts); and it comes past the
//       prop: to the far side of the prop's line, farther from that line than it is wide.
//   (C) what a flight carries can be saved (it lies in the role's bag).
// And on the Runner's own move (the role's fixture, tick by tick, from the lock to the gate):
//   (D) THE GATE AFTER SUCH A ROUND (runner.ts, toGate; l.542 "it rides for it"): a long prop lying along
//       the wall, `way_out_clear_L` inside it, at each place of a lattice round the ring, the rider
//       standing still: when its escape time is out the Runner comes through its gate, wherever it was
//       rounding the prop as the gate unbarred, and lies over the prop on no tick. WHAT STOOD (MEASURED by
//       (D), red first, with the cure of fleeStep in and the line of toGate out; and on the real loop by
//       runner-ring.test.ts, LA5.5): the ride for the gate kept the round of the flight, a turn the wall
//       had turned once already, for another way; it stood beside the prop until the level ended.
//
// PICK (l.541 names no measure of "corners itself"): the two measures of (B). A body that only came far
// enough in a stretch could still ride to and fro before the prop for ever; one that comes past it cannot.
//
// The ground is made from the plan's own names; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { solidCapsule, solidGap } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { levels } from '../../../src/data/index';
import { longSize } from '../../../src/sim/field/solids';
import { fleeStep, footingOf, noRound } from '../../../src/sim/boss/role';
import type { Flight } from '../../../src/sim/boss/role';
import { runner, runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import { at, rideTo, roleFixture, tick } from './role-helpers';

/** The time limit of every test of this file, in the machine's milliseconds: a named number of its own. No number of the game. */
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** No measure of the game: the rounding two bodies that touch may differ by. */
const TOUCH = 1e-9;
const NONE = 0;
const ONE = 1;
/** The stretches ridden: no measure of the game. */
const STRETCHES = 3;
/** The places of (D)'s lattice round the ring: no measure of the game. */
const PLACES = 32;
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Every land and form in which the data has a Runner. */
const RUNNERS: { land: number; strong: boolean; name: string }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    for (const f of lv.fights) {
      if (f.role !== 'Runner' || f.lord === true || f.giantOf !== undefined) continue;
      const strong = f.strongerForm === true;
      if (RUNNERS.some((r) => r.land === land.number && r.strong === strong)) continue;
      RUNNERS.push({ land: land.number, strong, name: `${f.cardName ?? 'the Runner'} of land ${land.number}${strong ? ', stronger form' : ''}` });
    }
  }
}

/** Where the still rider stands: how far round the wall behind the body (in half turns) and how far out from the ring's middle (in the ring's radius). */
const RIDERS: [name: string, turn: number, out: number][] = [
  ['a sixth of a half turn behind, half way out', 1 / 6, 1 / 2],
  ['a quarter behind, a third of the way out', 1 / 4, 1 / 3],
  ['a third behind, two thirds of the way out', 1 / 3, 2 / 3],
  ['half a half turn behind, half way out', 1 / 2, 1 / 2],
  ['two thirds behind, a third of the way out', 2 / 3, 1 / 3],
  ['three quarters behind, two thirds of the way out', 3 / 4, 2 / 3],
];
/** The hand of the body the prop stands on: the angle from the prop's line to the body grows, or falls. */
const HANDS: [name: string, hand: number][] = [
  ['the angle growing', ONE],
  ['the angle falling', -ONE],
];

/**
 * The ground: the land's Runner in its ring (the role's fixture, for the ring, the body's size and the
 * footing), one long prop on the line from the ring's middle outward at the angle nought, its outer end's
 * edge `way_out_clear_L` inside the wall; the body on the wall, two of the prop's depths and two of its own
 * widths along the wall from the prop's line; the rider farther round the same way, so the body's way from
 * him is along the wall toward the prop.
 */
function made(land: number, strong: boolean, hand: number, riderTurn: number, riderOut: number) {
  const f = roleFixture(runner, 'Runner', strong, land);
  const ring = f.fight.ring!;
  const mid: Vec = { x: ring.x, y: ring.y };
  const r = f.body.radius;
  const wide = r + r;
  const clear = f.data.number('way_out_clear_L');
  const long = longSize();
  const outerEnd = ring.r - clear;
  const prop: Solid = { id: ONE, class: 'long', shape: solidCapsule(mid.x + outerEnd - long.length / 2, mid.y, long.length, long.depth, NONE) };
  f.state.field.solids = [prop];
  const most = ring.r - r;
  const off = ((long.depth + long.depth + wide + wide) / most) * hand;
  const start = at(mid, off, most);
  const rider = at(mid, off + riderTurn * Math.PI * hand, ring.r * riderOut);
  // The stride of a body at Run, and the strides of the time from one burst to the next.
  const stride = (f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz;
  const stretch = f.ctx.ticks(f.data.number('runner.burst_every_s'));
  return { f, ring, mid, r, wide, clear, prop, start, rider, stride, stretch, hand };
}

/** The flight ridden by the rule alone, stride by stride: every place, and the least room to the prop and the most way out from the middle. */
function ridden(m: ReturnType<typeof made>): { seen: Vec[]; leastGap: number; mostOut: number; last: Flight } {
  const footing = footingOf(m.f.state);
  let flight: Flight = { x: m.start.x, y: m.start.y, head: NONE, turn: ONE, wall: false, round: noRound() };
  const seen: Vec[] = [];
  let leastGap = Infinity;
  let mostOut = NONE;
  for (let i = NONE; i < m.stretch * STRETCHES; i += ONE) {
    flight = fleeStep(m.ring, m.r, m.rider, flight, m.stride, footing);
    seen.push({ x: flight.x, y: flight.y });
    leastGap = Math.min(leastGap, solidGap(m.prop.shape, flight.x, flight.y, m.r));
    mostOut = Math.max(mostOut, far(flight, m.mid));
  }
  return { seen, leastGap, mostOut, last: flight };
}

/**
 * (D)'s ground and ride: the land's Runner on its fixture, a long prop lying ALONG the wall at the angle
 * `place`, its outer edge `way_out_clear_L` inside the wall; the body on the wall, the prop's length and two
 * of its own widths along the wall from the prop's middle; the rider standing still farther round the same
 * way. Ridden by the role's own move until it is through its gate, or for twice its escape time and one
 * ride round the whole ring at Run. What is read: whether it came through, the least room to the prop, and
 * whether the round it kept on the tick before its gate unbarred was one the wall had turned.
 */
function toTheGate(land: number, strong: boolean, hand: number, place: number, riderTurn: number, riderOut: number): { through: boolean; leastGap: number; turnedAtGate: boolean } {
  const f = roleFixture(runner, 'Runner', strong, land);
  const ring = f.fight.ring!;
  const mid: Vec = { x: ring.x, y: ring.y };
  const r = f.body.radius;
  const wide = r + r;
  const long = longSize();
  const middle = at(mid, place, ring.r - f.data.number('way_out_clear_L') - long.depth / 2);
  const prop: Solid = { id: ONE, class: 'long', shape: solidCapsule(middle.x, middle.y, long.length, long.depth, place + Math.PI / 2) };
  f.state.field.solids = [prop];
  const most = ring.r - r;
  const off = ((long.length + wide + wide) / most) * hand;
  const start = at(mid, place + off, most);
  f.body.pos = { x: start.x, y: start.y };
  f.body.prev = { x: start.x, y: start.y };
  const rider = at(mid, place + off + riderTurn * Math.PI * hand, ring.r * riderOut);
  // Set twice: the rider's place before is his place now, he stands.
  rideTo(f, rider);
  rideTo(f, rider);
  const own = runnerOwn(f.fight);
  const kit = runnerKit(f.data, land);
  const cap = f.ctx.ticks(kit.escapeS) * 2 + Math.ceil((2 * Math.PI * ring.r) / (kit.runLs / f.data.stepHz));
  let leastGap = Infinity;
  let turnedAtGate = false;
  for (let i = NONE; i < cap && !own.escaped; i += ONE) {
    const fled = own.phase !== 'gate';
    const turned = own.round.turn !== NONE && own.round.turned;
    tick(f);
    if (fled && own.phase === 'gate') turnedAtGate = turned;
    leastGap = Math.min(leastGap, solidGap(prop.shape, f.body.pos.x, f.body.pos.y, r));
  }
  return { through: own.escaped, leastGap, turnedAtGate };
}

/** The least the body came from where a stretch began, over every stretch of the ride. */
function leastRange(seen: readonly Vec[], stretch: number): number {
  let least = Infinity;
  for (let i = NONE; i + stretch <= seen.length; i += ONE) {
    let range = NONE;
    for (let j = i; j < i + stretch; j += ONE) range = Math.max(range, far(seen[j]!, seen[i]!));
    least = Math.min(least, range);
  }
  return least;
}

describe('ENEMIES-bosses.md l.541: a body that flees along the ring\'s wall "never corners itself" at a prop the wall leaves it no room to pass (role.ts, fleeStep)', () => {
  it('(A) not idle: the data has Runners, the grounds are made, and in some the way between the prop and the wall is narrower than the body is wide', () => {
    expect(RUNNERS.length).toBeGreaterThan(ONE);
    const grounds = RUNNERS.map((who) => made(who.land, who.strong, ONE, ONE / 2, ONE / 2));
    for (const m of grounds) {
      expect(m.f.state.field.solids).toHaveLength(ONE);
      expect(m.ring.r - (m.prop.shape.x + longSize().length / 2)).toBeCloseTo(m.clear, 9);
      expect(solidGap(m.prop.shape, m.start.x, m.start.y, m.r)).toBeGreaterThan(m.wide);
    }
    expect(grounds.filter((m) => m.clear < m.wide).length).toBeGreaterThan(NONE);
  });

  it('(D) not idle: in some ride of its lattice the gate unbars while the Runner keeps a round the wall has turned', () => {
    const who = RUNNERS[NONE]!;
    let turned = NONE;
    for (const [, hand] of HANDS) {
      for (let k = NONE; k < PLACES; k += ONE) {
        for (const [, turn, out] of RIDERS.filter((_r, i) => i % 2 === ONE)) {
          if (toTheGate(who.land, who.strong, hand, (k * 2 * Math.PI) / PLACES, turn, out).turnedAtGate) turned += ONE;
        }
      }
    }
    expect(turned).toBeGreaterThan(NONE);
  });

  describe.each(RUNNERS)('$name', (who) => {
    describe.each(HANDS)('the prop on its hand of %s', (_hand, hand) => {
      it.each(RIDERS)('(B) the rider standing %s: it is over the prop and outside the wall on no stride, is held in no stretch, and comes past the prop', (_name, turn, out) => {
        const m = made(who.land, who.strong, hand, turn, out);
        const got = ridden(m);
        expect(got.leastGap, 'the least room between the body and the prop').toBeGreaterThanOrEqual(-TOUCH);
        expect(got.mostOut, 'the farthest it stood from the ring\'s middle').toBeLessThanOrEqual(m.ring.r - m.r + TOUCH);
        expect(leastRange(got.seen, m.stretch), 'the least it came from where a stretch began, against its own width').toBeGreaterThan(m.wide);
        // Past the prop: on the far side of the prop's line (the line through the ring's middle at the angle
        // nought) from where it began, farther from the line than it is wide.
        const past = got.seen.some((p) => (p.y - m.mid.y) * m.hand < -m.wide && p.x > m.mid.x);
        expect(past, 'it came to the far side of the prop\'s line').toBe(true);
      });
    });

    it(`(D) a long prop along the wall at each of ${PLACES} places round the ring, on either hand, the rider standing still at three places: its escape time out, it comes through its gate, and lies over the prop on no tick`, () => {
      const held: string[] = [];
      let leastGap = Infinity;
      for (const [handName, hand] of HANDS) {
        for (let k = NONE; k < PLACES; k += ONE) {
          for (const [riderName, turn, out] of RIDERS.filter((_r, i) => i % 2 === ONE)) {
            const got = toTheGate(who.land, who.strong, hand, (k * 2 * Math.PI) / PLACES, turn, out);
            if (!got.through) held.push(`place ${k} of ${PLACES}, ${handName}, the rider ${riderName}`);
            leastGap = Math.min(leastGap, got.leastGap);
          }
        }
      }
      expect(held, `not through its gate:\n${held.join('\n')}`).toEqual([]);
      expect(leastGap, 'the least room between the body and the prop').toBeGreaterThanOrEqual(-TOUCH);
    });

    it('(C) what the flight carries beside the prop can be saved', () => {
      const m = made(who.land, who.strong, ONE, ONE / 2, ONE / 2);
      const got = ridden(m);
      expect(JSON.parse(JSON.stringify(got.last))).toEqual(got.last);
    });
  });
});
