// A SECOND TELLING INSIDE ONE ROLL, ON THE REAL LOOP (row O1940 of work/OWED.md; named NOT HELD in the sibling
// told-roll-ride.test.ts, "a second telling inside one roll"). THE RULES, kit/addenda/051-at-a-let-go-his-
// picture-goes-back-whole-and-a-tell-is-the-firing.md:
//   rule 1: "At a let-go the side his picture shows is the side it showed on the step the way is taken from
//     (rule 1 of addendum 046: `rider_stop_s` before his last steering sample), with any side told since
//     that step laid over it.";
//   rule 2: "A side told that still stands rules after the let-go as it did before it. The told side is no
//     part of `rider.dir`".
// And kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1: "On the tick the steering falls
// silent after a ride, `rider.dir` is set to the way he had `rider_stop_s` before his last steering sample."
// WHY: "any side told since that step" is one side where one was told. A player whose mouse crosses his
// knight twice inside one flick of his keys tells two, and the rule's words do not say which is laid over.
// AS BUILT (READ, src/sim/rider/index.ts, over `letGo`): "the side of the step looked back at, or the last
// side told on a step since". The sibling file tells one side a ride; the rider's own file (tests/sim/rider/
// let-go.test.ts, (o)) tells one. WHAT NO FILE HELD: two sides told by the input `face`, as the page sends
// it, the second on a sample of the roll itself, every module the real one: the LAST side told is the side
// his picture shows from the let-go on, whichever was told first and whichever side the roll went to.
// THE RIDES are the sibling's, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here
// is of the view; the lead's rule of Dec 5, 2026, 7:56 PM MT). The knight, kept alive, rides to a side,
// then straight up or down for as long; then a thumb rolls toward a side for one step or for the whole look
// back, and lets go. Beside each ride its TWIN, who rode and was told the same on the same samples and
// never rolled. THE TWO TELLINGS, in both orders (the side he did not ride to first and the side he rode to
// second; and the other way about), at samples named by the roll's own:
//   THE SECOND TOLD OVER THE FIRST: the first told on the sample before the roll's first, or on its first;
//     the second told on the roll's last sample with the first still standing;
//   THE FIRST TAKEN AWAY, THEN THE SECOND: the first told on the roll's first sample and taken away on the
//     next; the second told on the roll's last sample;
//   each with the second never taken away (rule 2) and with the second taken away on the sample of the
//   let-go (rule 1). A telling that a roll of so few steps has no samples for is left out, and the count
//   of those ridden is said.
// One clause a test:
//   the rides are whole: both sides were told and taken away on the samples named; on every step the
//     let-go can look back at, up to the roll or the first telling, his picture shows the side he rode to;
//     while a telling stands it is the side of the state and of his picture; the roll was a real one; he
//     stood for longer than the look back;
//   rule 1 (the second taken away) and rule 2 (the second stands): from his let-go on, at every step, his
//     picture shows the side told LAST, whichever was told first and whichever side the roll went to; and
//     so does the twin's;
//   addendum 046, rule 1, and "The told side is no part of `rider.dir`": from his let-go on his way is the
//     twin's to the bit;
//   and the bed's guards on every such ride.
// NOT HELD HERE: what his picture shows inside the roll between two tellings (the rider's R102 (e), on his
// fixture); a third telling; a second telling of the side the first told; a telling by a bearing with no
// side; a roll that is kept; the data's own start; other levels and seeds; a real mouse and a real stick.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
type Side = State['rider']['facing'];

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The two sides of his picture, as the state writes them: names of the state, no number of the game. */
const RIGHT: Side = 1;
const LEFT: Side = -1;
const SIDES: readonly Side[] = [RIGHT, LEFT];
/** The look back of the rule, in his steps (the addenda's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides each way before the roll: twice his time to full ride and to a halt, so each is longer than the look back. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps of a ride of this file: half the time of the first caption. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) / TWO;
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The ways straight up and straight down, and the rolls toward a side: the ways of the grid with a part to it. */
const STRAIGHT: readonly Steer[] = WAYS.filter((s) => s.x === NONE);
function rollsTo(side: Side): Steer[] {
  return WAYS.filter((s) => Math.sign(s.x) === side);
}
/** The rolls that are not kept: the least, one step, and the most, the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/**
 * Two tellings, by the roll's own samples: the roll's first sample is NONE, its last `n - ONCE`, the sample
 * of the let-go `n`, the sample before the roll's first `-ONCE`. `first`: the sample the first side is told
 * on; `away`: the sample it is taken away on, null where the second is told over it; `second`: the sample
 * the second side is told on; `end`: the sample the second is taken away on, null where it stands.
 */
interface Twice { said: string; first: number; away: number | null; second: number; end: number | null }
/** The tellings of a roll of `n` steps, those the roll has the samples for: every sample later than the one before it, the second on a sample of the roll. */
function tellingsOf(n: number): Twice[] {
  const all: Twice[] = [
    { said: 'the first told before the roll, the second told over it on the roll\'s last sample and never taken away', first: -ONCE, away: null, second: n - ONCE, end: null },
    { said: 'the first told before the roll, the second told over it on the roll\'s last sample and taken away at the let-go', first: -ONCE, away: null, second: n - ONCE, end: n },
    { said: 'the first told on the roll\'s first sample, the second told over it on the roll\'s last sample and never taken away', first: NONE, away: null, second: n - ONCE, end: null },
    { said: 'the first told on the roll\'s first sample, the second told over it on the roll\'s last sample and taken away at the let-go', first: NONE, away: null, second: n - ONCE, end: n },
    { said: 'the first told on the roll\'s first sample and taken away on the next, the second told on the roll\'s last sample and never taken away', first: NONE, away: ONCE, second: n - ONCE, end: null },
    { said: 'the first told on the roll\'s first sample and taken away on the next, the second told on the roll\'s last sample and taken away at the let-go', first: NONE, away: ONCE, second: n - ONCE, end: n },
  ];
  return all.filter((t) => t.second > (t.away ?? t.first) && (t.away === null || t.away > t.first) && t.second >= NONE && t.second < n && (t.end === null || t.end > t.second));
}
/** The two orders: which side is told first, the side he did not ride to or the side he rode to. */
const ORDERS = ['the other side first', 'the side he rode to first'] as const;
type Order = (typeof ORDERS)[number];

/** What one step of a ride showed, read before the step that follows it. `told` is the side told then, NONE where none. */
interface Shown { tick: number; dir: string; facing: number; told: number }
/** What a ride met: the world's ticks he was asked on when the first side was told, when it was taken away (NO_TICK where the second was told over it), when the second was told, when that was taken away (NO_TICK where it stands) and when he let go. */
interface Ridden { name: string; firstAt: number; awayAt: number; secondAt: number; endAt: number; letGoAt: number; steps: Shown[]; faults: number; firstFault: string }

/**
 * The knight of this file: the sibling's, with two tellings. He answers a hand, a chest and the prompt as
 * the other riders of the bed do. At his askings with no overlay open he sends `sideways` for RIDE of them
 * and `straight` for RIDE more; then `roll` for `n` (`straight` on, where `roll` is null: the twin), a steer
 * of nought at the next, and no steer ever after. Each side goes out by the input `face` as the page sends
 * it, before the steer of its sample, and is taken away by a `face` with no side.
 */
class ToldTwice implements BedRider {
  private readonly stand = new StandRider();
  private asked = NONE;
  firstAt: number = NO_TICK;
  awayAt: number = NO_TICK;
  secondAt: number = NO_TICK;
  endAt: number = NO_TICK;
  letGoAt: number = NO_TICK;

  constructor(
    private readonly sideways: Steer,
    private readonly straight: Steer,
    private readonly roll: Steer | null,
    private readonly n: number,
    private readonly sides: readonly [Side, Side],
    private readonly telling: Twice,
    private readonly seen: (state: State) => void,
  ) {}

  inputs(state: State): InputBody[] {
    this.seen(state);
    if (state.run.overlay !== null) return this.stand.inputs(state);
    this.asked += ONCE;
    // The sample by the roll's own count: NONE is the roll's first.
    const at = this.asked - TWO * RIDE - ONCE;
    const sent: InputBody[] = [];
    if (at === this.telling.first) {
      this.firstAt = state.clock.tick;
      sent.push({ type: 'face', side: this.sides[NONE] });
    }
    if (at === this.telling.away) {
      this.awayAt = state.clock.tick;
      sent.push({ type: 'face' });
    }
    if (at === this.telling.second) {
      this.secondAt = state.clock.tick;
      sent.push({ type: 'face', side: this.sides[ONCE] });
    }
    if (at === this.telling.end) {
      this.endAt = state.clock.tick;
      sent.push({ type: 'face' });
    }
    if (this.asked <= RIDE) sent.push(this.sideways);
    else if (at < NONE) sent.push(this.straight);
    else if (at < this.n) sent.push(this.roll ?? this.straight);
    else if (at === this.n) {
      this.letGoAt = state.clock.tick;
      sent.push({ type: 'steer', x: NONE, y: NONE });
    }
    return sent;
  }
}

/** The two sides told, in the order named: the first, then the second. */
function sidesOf(rode: Side, order: Order): readonly [Side, Side] {
  const other = SIDES.find((side) => side !== rode)!;
  return order === ORDERS[NONE] ? [other, rode] : [rode, other];
}

/** One ride on the real modules. */
function rideOf(rode: Side, order: Order, straight: Steer, roll: Steer | null, n: number, telling: Twice): Ridden {
  const steps: Shown[] = [];
  const sideways: Steer = { type: 'steer', x: rode * STEER_GRID, y: NONE };
  const sides = sidesOf(rode, order);
  const rider = new ToldTwice(sideways, straight, roll, n, sides, telling, (state) => {
    const r = state.rider;
    steps.push({ tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, facing: r.facing, told: r.faceTold ?? NONE });
  });
  const name = `rode to ${rode}, then the way ${straight.x},${straight.y}; told ${sides[NONE]} then ${sides[ONCE]}: ${telling.said}; ${roll === null ? 'no roll' : `a roll to ${roll.x},${roll.y}`} for ${n}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: START, capSteps: STEPS });
  return { name, firstAt: rider.firstAt, awayAt: rider.awayAt, secondAt: rider.secondAt, endAt: rider.endAt, letGoAt: rider.letGoAt, steps, faults: run.faultCount, firstFault: run.faults[NONE] ?? '' };
}

/** A lift and its twin. `rode`: the side he rode to; `sides`: the sides told, the first and the second; `toward`: the side his roll goes to. */
interface Case { name: string; rode: Side; order: Order; sides: readonly [Side, Side]; toward: Side; n: number; telling: Twice; lift: Ridden; twin: Ridden }

/** The rides of an order, ridden once at the first asking. */
const ridden = new Map<Order, Case[]>();
function casesOf(order: Order): Case[] {
  if (!ridden.has(order)) {
    const cases: Case[] = [];
    for (const rode of SIDES) {
      const sides = sidesOf(rode, order);
      for (const straight of STRAIGHT) {
        for (const n of ROLLS) {
          for (const telling of tellingsOf(n)) {
            const twin = rideOf(rode, order, straight, null, n, telling);
            for (const toward of SIDES) {
              for (const roll of rollsTo(toward)) {
                const lift = rideOf(rode, order, straight, roll, n, telling);
                cases.push({ name: lift.name, rode, order, sides, toward, n, telling, lift, twin });
              }
            }
          }
        }
      }
    }
    ridden.set(order, cases);
  }
  return ridden.get(order)!;
}

/** The steps of a ride from its let-go on. */
function stood(m: Ridden): Shown[] {
  return m.steps.filter((s) => s.tick > m.letGoAt);
}

for (const order of ORDERS) {
  describe(`a second telling inside one roll, ${order}, on the real loop (addendum 051, rules 1 and 2)`, () => {
    it('the rides are whole: both sides were told and taken away on the samples named, his picture showed the side he rode to until the first was told and each told side while it stood, the roll was a real one, and he stood for longer than the look back', () => {
      const CASES = casesOf(order);
      expect(rollsTo(RIGHT).length).toBe(rollsTo(LEFT).length);
      expect(rollsTo(RIGHT).length).toBeGreaterThan(ONCE);
      expect(STOP).toBeGreaterThan(ONCE);
      const tellings = ROLLS.reduce((sum, n) => sum + tellingsOf(n).length, NONE);
      // The longest roll has the samples for a first telling taken away before the second, and for both ends of the second.
      expect(tellingsOf(STOP).some((t) => t.away !== null && t.end === null)).toBe(true);
      expect(tellingsOf(STOP).some((t) => t.away !== null && t.end !== null)).toBe(true);
      expect(tellingsOf(STOP).some((t) => t.away === null && t.end === null)).toBe(true);
      expect(tellingsOf(STOP).some((t) => t.away === null && t.end !== null)).toBe(true);
      expect(CASES.length).toBe(SIDES.length * STRAIGHT.length * tellings * SIDES.length * rollsTo(RIGHT).length);
      console.log(`  ${order}: ${CASES.length} lifts and ${CASES.length / (SIDES.length * rollsTo(RIGHT).length)} twins; ${ROLLS.map((n) => `${tellingsOf(n).length} tellings of a roll of ${n}`).join(', ')}`);
      for (const { name, rode, sides, n, telling, lift, twin } of CASES) {
        expect(sides[NONE]).not.toBe(sides[ONCE]);
        for (const m of [lift, twin]) {
          expect([m.firstAt, m.secondAt, m.letGoAt], m.name).not.toContain(NO_TICK);
          expect(m.awayAt === NO_TICK, m.name).toBe(telling.away === null);
          expect(m.endAt === NO_TICK, m.name).toBe(telling.end === null);
          // The samples named: one step a sample from the first telling on, so the ticks lie as the samples do.
          expect(m.letGoAt - m.firstAt, m.name).toBe(n - telling.first);
          expect(m.secondAt - m.firstAt, m.name).toBe(telling.second - telling.first);
          if (telling.away !== null) expect(m.awayAt - m.firstAt, m.name).toBe(telling.away - telling.first);
          if (telling.end !== null) expect(m.endAt - m.firstAt, m.name).toBe(telling.end - telling.first);
          // The second is told on a sample of the roll itself.
          const rollAt = m.letGoAt - n;
          expect(m.secondAt, m.name).toBeGreaterThanOrEqual(rollAt);
          expect(m.secondAt, m.name).toBeLessThan(m.letGoAt);
          // He rode to a side and straight on: on every step the let-go can look back at, up to the roll's
          // first sample or the first telling, whichever is the earlier, his picture shows the side he rode to.
          const first = Math.min(m.firstAt, rollAt);
          const before = m.steps.filter((s) => s.tick > rollAt - STOP - TWO && s.tick <= first);
          expect(before.length, m.name).toBe(first - rollAt + STOP + TWO);
          expect(before.length, m.name).toBeGreaterThan(STOP);
          for (const s of before) expect([s.tick, s.told, s.facing], m.name).toEqual([s.tick, NONE, rode]);
          // While the first stands it is the side of the state and of his picture; taken away, the state holds none until the second.
          const firstUntil = telling.away === null ? m.secondAt : m.awayAt;
          const underFirst = m.steps.filter((s) => s.tick > m.firstAt && s.tick <= firstUntil);
          expect(underFirst.length, m.name).toBe(firstUntil - m.firstAt);
          for (const s of underFirst) expect([s.tick, s.told, s.facing], m.name).toEqual([s.tick, sides[NONE], sides[NONE]]);
          for (const s of m.steps.filter((x) => x.tick > firstUntil && x.tick <= m.secondAt)) expect([s.tick, s.told], m.name).toEqual([s.tick, NONE]);
          // While the second stands it is the side of the state and of his picture; taken away, the state holds none.
          const last = m.steps[m.steps.length - ONCE]!.tick;
          const until = telling.end === null ? last : m.endAt;
          const underSecond = m.steps.filter((s) => s.tick > m.secondAt && s.tick <= until);
          expect(underSecond.length, m.name).toBe(until - m.secondAt);
          expect(underSecond.length, m.name).toBeGreaterThan(NONE);
          for (const s of underSecond) expect([s.tick, s.told, s.facing], m.name).toEqual([s.tick, sides[ONCE], sides[ONCE]]);
          for (const s of m.steps.filter((x) => x.tick > until)) expect([s.tick, s.told], m.name).toEqual([s.tick, NONE]);
          expect(stood(m).length, m.name).toBeGreaterThan(STOP);
        }
        expect(lift.letGoAt, name).toBe(twin.letGoAt);
        expect(lift.firstAt, name).toBe(twin.firstAt);
        expect(lift.secondAt, name).toBe(twin.secondAt);
        expect(stood(lift).map((s) => s.tick), name).toEqual(stood(twin).map((s) => s.tick));
        // Inside the roll his way is the roll's and not the twin's.
        expect(lift.steps.find((s) => s.tick === lift.letGoAt)!.dir, name).not.toBe(twin.steps.find((s) => s.tick === twin.letGoAt)!.dir);
      }
    });

    it('rule 1, "with any side told since that step laid over it", and rule 2, "A side told that still stands rules after the let-go": from his let-go on, at every step, his picture shows the side told LAST, whichever was told first and whichever side the roll went to', () => {
      const CASES = casesOf(order);
      for (const toward of SIDES) expect(CASES.filter((c) => c.toward === toward).length).toBeGreaterThan(NONE);
      // Both rules are asked: tellings whose second is taken away (rule 1) and tellings whose second stands (rule 2).
      expect(CASES.filter((c) => c.telling.end !== null).length).toBeGreaterThan(NONE);
      expect(CASES.filter((c) => c.telling.end === null).length).toBeGreaterThan(NONE);
      for (const { name, sides, lift, twin } of CASES) {
        for (const s of stood(lift)) expect([s.tick, s.facing], name).toEqual([s.tick, sides[ONCE]]);
        // And so does the twin's, who never rolled and let go on the same step.
        for (const s of stood(twin)) expect([s.tick, s.facing], twin.name).toEqual([s.tick, sides[ONCE]]);
      }
    });

    it('addendum 046, rule 1, and "The told side is no part of `rider.dir`": from his let-go on his way is the twin\'s to the bit', () => {
      for (const { name, lift, twin } of casesOf(order)) {
        expect(stood(lift).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(stood(twin).map((s) => `${s.tick}: ${s.dir}`));
      }
    });

    it('the bed\'s guards find no fault on any of these rides', () => {
      for (const { name, lift, twin } of casesOf(order)) {
        expect([name, lift.faults, lift.firstFault], name).toEqual([name, NONE, '']);
        expect([name, twin.faults, twin.firstFault], name).toEqual([name, NONE, '']);
      }
    });
  });
}
