// A TELLING THAT BEGINS OR ENDS INSIDE THE ROLL, ON THE REAL LOOP (row O2157 of work/OWED.md, what it keeps
// open under my name; named NOT HELD in let-go-ride.test.ts and told-lift-ride.test.ts, "the rider's clause
// (o), on his fixture"). THE RULES, kit/addenda/051-at-a-let-go-his-picture-goes-back-whole-and-a-tell-is-
// the-firing.md:
//   rule 1: "At a let-go the side his picture shows is the side it showed on the step the way is taken from
//     (rule 1 of addendum 046: `rider_stop_s` before his last steering sample), with any side told since
//     that step laid over it.";
//   rule 2: "A side told that still stands rules after the let-go as it did before it. The told side is no
//     part of `rider.dir`".
// And kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1: "On the tick the steering falls
// silent after a ride, `rider.dir` is set to the way he had `rider_stop_s` before his last steering sample."
// The rider's own file holds "a telling since is laid over it" on a fixture whose one module is the rider
// (tests/sim/rider/let-go.test.ts, (o)), with the telling over before the roll begins. The sibling
// let-go-ride.test.ts rides the neighbour on the real loop with the telling taken away long before the
// roll. WHAT NO FILE HELD: a side told by the input `face`, as the page sends it, at a sample of the roll
// itself or taken away at one, every module the real one.
// THE RIDES, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here is of the view; the
// lead's rule of Dec 5, 2026, 7:56 PM MT). The knight, kept alive, rides to a side, then straight up or
// down for as long, so his picture shows the side he rode to on every step the let-go can look back at;
// then a thumb rolls toward a side for one step or for the whole look back, and lets go. Beside each ride
// its TWIN, who rode and was told the same on the same samples and never rolled. The other side is told and
// taken away at samples named by the roll's own:
//   A TELLING THAT ENDS INSIDE THE ROLL: told on the sample before the roll's first; taken away on the
//     roll's first sample, on its last, or on the sample of the let-go;
//   A TELLING THAT BEGINS INSIDE THE ROLL AND IS TAKEN AWAY: told on the roll's first sample and taken away
//     on its last or on the sample of the let-go; told on its last and taken away on the sample of the
//     let-go;
//   A TELLING THAT BEGINS INSIDE THE ROLL AND STANDS: told on the roll's first sample, or on its last, and
//     never taken away.
// One clause a test, and each block of tests is one of the three:
//   the rides are whole: the side was told and (where it is) taken away on the samples named; on every
//     step the let-go can look back at, up to the roll or the telling, his picture shows the side he rode
//     to; while the telling stands it is the side of the state and of his picture; the roll was a real
//     one; he stood for longer than the look back;
//   rule 1 (a telling taken away) or rule 2 (a telling that stands): from his let-go on, at every step,
//     his picture shows the side told, whichever side the roll went to; and so does the twin's;
//   addendum 046, rule 1, and "The told side is no part of `rider.dir`": from his let-go on his way is the
//     twin's to the bit;
//   and the bed's guards on every such ride.
// NOT HELD HERE: what his picture shows inside the roll once the telling is taken away (the rider's R102
// (e), on his fixture); the way forward and the weapon's aim under a telling (told-lift-ride.test.ts); a
// telling by a bearing with no side; a roll that is kept; the data's own start; other levels and seeds; a
// real thumb and a real stick. HELD IN A FILE OF ITS OWN: a second telling inside one roll
// (told-twice-roll-ride.test.ts).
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
 * A telling, by the roll's own samples: the roll's first sample is NONE, its last `n - ONCE`, the sample of
 * the let-go `n`, the sample before the roll's first `-ONCE`. `from`: the sample the side is told on; `to`:
 * the sample it is taken away on, null where it stands.
 */
interface Telling { said: string; from: number; to: number | null }
/** The three kinds, each the tellings of a roll of `n` steps; one that would end on the sample it begins on is no telling and is left out. */
const KINDS: readonly (readonly [string, (n: number) => Telling[]])[] = [
  ['ends inside the roll', (n) => [
    { said: 'told before the roll, taken away on its first sample', from: -ONCE, to: NONE },
    { said: 'told before the roll, taken away on its last sample', from: -ONCE, to: n - ONCE },
    { said: 'told before the roll, taken away at the let-go', from: -ONCE, to: n },
  ]],
  ['begins inside the roll and is taken away', (n) => [
    { said: 'told on the roll\'s first sample, taken away on its last', from: NONE, to: n - ONCE },
    { said: 'told on the roll\'s first sample, taken away at the let-go', from: NONE, to: n },
    { said: 'told on the roll\'s last sample, taken away at the let-go', from: n - ONCE, to: n },
  ]],
  ['begins inside the roll and stands', (n) => [
    { said: 'told on the roll\'s first sample, never taken away', from: NONE, to: null },
    { said: 'told on the roll\'s last sample, never taken away', from: n - ONCE, to: null },
  ]],
];
/** The tellings of a kind for a roll of `n` steps: each pair of samples once. */
function tellingsOf(kind: string, n: number): Telling[] {
  const all = KINDS.find(([said]) => said === kind)![ONCE](n).filter((t) => t.to === null || t.to > t.from);
  return all.filter((t, i) => all.findIndex((o) => o.from === t.from && o.to === t.to) === i);
}

/** What one step of a ride showed, read before the step that follows it. `told` is the side told then, NONE where none. */
interface Shown { tick: number; dir: string; facing: number; told: number }
/** What a ride met. `toldAt`, `awayAt` and `letGoAt`: the world's ticks he was asked on when the side was told, when it was taken away (NO_TICK where it stands) and when he let go. */
interface Ridden { name: string; toldAt: number; awayAt: number; letGoAt: number; steps: Shown[]; faults: number; firstFault: string }

/**
 * The knight of this file. He answers a hand, a chest and the prompt as the other riders of the bed do. At
 * his askings with no overlay open he sends `sideways` for RIDE of them and `straight` for RIDE more; then
 * `roll` for `n` (`straight` on, where `roll` is null: the twin), a steer of nought at the next, and no
 * steer ever after. The side `told` goes out by the input `face` as the page sends it, before the steer of
 * its sample, and is taken away by a `face` with no side, on the samples the telling names.
 */
class ToldRoll implements BedRider {
  private readonly stand = new StandRider();
  private asked = NONE;
  toldAt: number = NO_TICK;
  awayAt: number = NO_TICK;
  letGoAt: number = NO_TICK;

  constructor(
    private readonly sideways: Steer,
    private readonly straight: Steer,
    private readonly roll: Steer | null,
    private readonly n: number,
    private readonly told: Side,
    private readonly telling: Telling,
    private readonly seen: (state: State) => void,
  ) {}

  inputs(state: State): InputBody[] {
    this.seen(state);
    if (state.run.overlay !== null) return this.stand.inputs(state);
    this.asked += ONCE;
    // The sample by the roll's own count: NONE is the roll's first.
    const at = this.asked - TWO * RIDE - ONCE;
    const sent: InputBody[] = [];
    if (at === this.telling.from) {
      this.toldAt = state.clock.tick;
      sent.push({ type: 'face', side: this.told });
    }
    if (at === this.telling.to) {
      this.awayAt = state.clock.tick;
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

/** One ride on the real modules. */
function rideOf(rode: Side, straight: Steer, roll: Steer | null, n: number, telling: Telling): Ridden {
  const steps: Shown[] = [];
  const sideways: Steer = { type: 'steer', x: rode * STEER_GRID, y: NONE };
  const told = SIDES.find((side) => side !== rode)!;
  const rider = new ToldRoll(sideways, straight, roll, n, told, telling, (state) => {
    const r = state.rider;
    steps.push({ tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, facing: r.facing, told: r.faceTold ?? NONE });
  });
  const name = `rode to ${rode}, then the way ${straight.x},${straight.y}; ${told} ${telling.said}; ${roll === null ? 'no roll' : `a roll to ${roll.x},${roll.y}`} for ${n}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: START, capSteps: STEPS });
  return { name, toldAt: rider.toldAt, awayAt: rider.awayAt, letGoAt: rider.letGoAt, steps, faults: run.faultCount, firstFault: run.faults[NONE] ?? '' };
}

/** A lift and its twin. `rode`: the side he rode to; `told`: the side told; `toward`: the side his roll goes to. */
interface Case { name: string; rode: Side; told: Side; toward: Side; n: number; telling: Telling; lift: Ridden; twin: Ridden }

/** The rides of a kind, ridden once at the first asking. */
const ridden = new Map<string, Case[]>();
function casesOf(kind: string): Case[] {
  if (!ridden.has(kind)) {
    const cases: Case[] = [];
    for (const rode of SIDES) {
      const told = SIDES.find((side) => side !== rode)!;
      for (const straight of STRAIGHT) {
        for (const n of ROLLS) {
          for (const telling of tellingsOf(kind, n)) {
            const twin = rideOf(rode, straight, null, n, telling);
            for (const toward of SIDES) {
              for (const roll of rollsTo(toward)) {
                const lift = rideOf(rode, straight, roll, n, telling);
                cases.push({ name: lift.name, rode, told, toward, n, telling, lift, twin });
              }
            }
          }
        }
      }
    }
    ridden.set(kind, cases);
  }
  return ridden.get(kind)!;
}

/** The steps of a ride from its let-go on. */
function stood(m: Ridden): Shown[] {
  return m.steps.filter((s) => s.tick > m.letGoAt);
}

for (const [kind] of KINDS) {
  const stands = KINDS.find(([said]) => said === kind)![ONCE](STOP).every((t) => t.to === null);
  describe(`a telling that ${kind}, on the real loop (addendum 051, rule ${stands ? TWO : ONCE})`, () => {
    it('the rides are whole: the side was told and taken away on the samples named, his picture showed the side he rode to until it was told and the told side while it stood, the roll was a real one, and he stood for longer than the look back', () => {
      const CASES = casesOf(kind);
      expect(rollsTo(RIGHT).length).toBe(rollsTo(LEFT).length);
      expect(rollsTo(RIGHT).length).toBeGreaterThan(ONCE);
      expect(STOP).toBeGreaterThan(ONCE);
      const tellings = ROLLS.reduce((sum, n) => sum + tellingsOf(kind, n).length, NONE);
      expect(tellings).toBeGreaterThan(NONE);
      expect(CASES.length).toBe(SIDES.length * STRAIGHT.length * tellings * SIDES.length * rollsTo(RIGHT).length);
      for (const { name, rode, told, n, telling, lift, twin } of CASES) {
        for (const m of [lift, twin]) {
          expect([m.toldAt, m.letGoAt], m.name).not.toContain(NO_TICK);
          expect(m.awayAt === NO_TICK, m.name).toBe(telling.to === null);
          // The samples named: one step a sample from the telling on, so the ticks lie as the samples do.
          expect(m.letGoAt - m.toldAt, m.name).toBe(n - telling.from);
          if (telling.to !== null) expect(m.awayAt - m.toldAt, m.name).toBe(telling.to - telling.from);
          // He rode to a side and straight on: on every step the let-go can look back at, up to the roll's
          // first sample or the telling, whichever is the earlier, his picture shows the side he rode to.
          const rollAt = m.letGoAt - n;
          const first = Math.min(m.toldAt, rollAt);
          const before = m.steps.filter((s) => s.tick > rollAt - STOP - TWO && s.tick <= first);
          expect(before.length, m.name).toBe(first - rollAt + STOP + TWO);
          expect(before.length, m.name).toBeGreaterThan(STOP);
          for (const s of before) expect([s.tick, s.told, s.facing], m.name).toEqual([s.tick, NONE, rode]);
          // While the telling stands it is the side of the state and of his picture; taken away, the state holds none.
          const last = m.steps[m.steps.length - ONCE]!.tick;
          const until = telling.to === null ? last : m.awayAt;
          const under = m.steps.filter((s) => s.tick > m.toldAt && s.tick <= until);
          expect(under.length, m.name).toBe(until - m.toldAt);
          for (const s of under) expect([s.tick, s.told, s.facing], m.name).toEqual([s.tick, told, told]);
          for (const s of m.steps.filter((x) => x.tick > until)) expect([s.tick, s.told], m.name).toEqual([s.tick, NONE]);
          expect(stood(m).length, m.name).toBeGreaterThan(STOP);
        }
        expect(lift.letGoAt, name).toBe(twin.letGoAt);
        expect(lift.toldAt, name).toBe(twin.toldAt);
        expect(stood(lift).map((s) => s.tick), name).toEqual(stood(twin).map((s) => s.tick));
        // Inside the roll his way is the roll's and not the twin's.
        expect(lift.steps.find((s) => s.tick === lift.letGoAt)!.dir, name).not.toBe(twin.steps.find((s) => s.tick === twin.letGoAt)!.dir);
      }
    });

    it(stands
      ? 'rule 2, "A side told that still stands rules after the let-go as it did before it": from his let-go on, at every step, his picture shows the side told, whichever side the roll went to'
      : 'rule 1, "with any side told since that step laid over it": from his let-go on, at every step, his picture shows the side told, whichever side the roll went to', () => {
      const CASES = casesOf(kind);
      for (const toward of SIDES) expect(CASES.filter((c) => c.toward === toward).length).toBeGreaterThan(NONE);
      for (const { name, told, lift, twin } of CASES) {
        for (const s of stood(lift)) expect([s.tick, s.facing], name).toEqual([s.tick, told]);
        // And so does the twin's, who never rolled and let go on the same step.
        for (const s of stood(twin)) expect([s.tick, s.facing], twin.name).toEqual([s.tick, told]);
      }
    });

    it('addendum 046, rule 1, and "The told side is no part of `rider.dir`": from his let-go on his way is the twin\'s to the bit', () => {
      for (const { name, lift, twin } of casesOf(kind)) {
        expect(stood(lift).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(stood(twin).map((s) => `${s.tick}: ${s.dir}`));
      }
    });

    it('the bed\'s guards find no fault on any of these rides', () => {
      for (const { name, lift, twin } of casesOf(kind)) {
        expect([name, lift.faults, lift.firstFault], name).toEqual([name, NONE, '']);
        expect([name, twin.faults, twin.firstFault], name).toEqual([name, NONE, '']);
      }
    });
  });
}
