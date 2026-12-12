// THE THUMB UNDER THE FIRST HAND OF LEVEL UP, ON THE REAL LOOP. The plan asks the first card "8 to 17 s into
// a run" (game-plan/BALANCE.md l.59), so a player meets this in the first seconds of every run: he rides, the
// hand opens over his ride, and on a phone the thumb that steered is the thumb that picks. What the app tells
// the rules there is held by the app's own check (tests/app/page-check.mjs, "the finger on the stick through
// a hand: no steer off the ride, the steer again when the ride comes back": a steer of nought when the hand
// opens, nothing under it, and the lean again when the ride is back where the finger never left). What no
// file held is what the RULES make of those words where every module is the real one. Held here on the bed's
// first level, by a knight who rides at the nearest body until the run's first hand opens, beside the knight
// of whose thumb the rules were NEVER TOLD (the same ride, and no word under the hand). One clause a test:
//   game-plan/GAME-PLAN-systems.md l.22, "The horse stops when the thumb lifts", and l.91, "With no input he
//     stands still. HIS (spine): he does not ride on by himself (D2)": the knight whose thumb lifted under the
//     hand is at rest rider_stop_s after the ride is back, and stands where he halted; THE RED CONTROL: the
//     knight the rules were never told of rides on at every such step, so it is the word under the hand that
//     halts him;
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1, "On the tick the steering falls silent
//     after a ride, rider.dir is set to the way he had rider_stop_s before his last steering sample. From
//     that tick on he keeps it while he stands": from the ride's coming back on his way is the way he had
//     rider_stop_s before the hand opened, at every step; and so that the clause has a way to keep, the
//     knight who TURNED a quarter in the last steps before the hand: where the hand opened within
//     rider_stop_s of his turn he keeps the way he rode before it, and where it opened later he keeps the
//     turn (the rider's clause (b), "a turn of more than rider_stop_s steps is kept, as built");
//   a steer under a hand that is taken back under it is no ride (no step of the world runs under a hand: the
//     plan's B1, quoted by kit/addenda/037-level-up-is-a-moment.md, rule 13, "No live step of the field
//     stands between two hands"): the knight whose thumb rolled a quarter turn under the hand before it
//     lifted is the knight whose thumb lifted, to the bit, at every step and at the run's end;
//   the app's "the steer again when the ride comes back": the knight whose thumb never left rides on:
//     from his time to full ride after the ride is back his velocity and his way are the never-told
//     knight's on every tick that knight still rides the velocity he rode in on (open ground: at a solid
//     the rules slide each knight where he meets it), and he is at rest on none;
//   AS BUILT, no rule of the plan: what the hand costs the thumb that never left is less than one step of
//     his ride (the rules hear a nought and a lean where the thumb did nothing);
//   and the bed's guards on every such ride.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE), on both seeds of the bed.
// NOT HELD HERE: the app's own words (its check holds them); the moment the app plays over the hand; the
// side his picture shows (rule 5); what his weapon strikes after the hand (let-go-ride holds the rule on a
// ride with no hand); a chest and the revive prompt; a real thumb.
// HELD IN A FILE OF ITS OWN: a hand that follows a hand (hand-chain-lift-ride.test.ts).
// No number of the game is typed: the times are settings, the ways are the rider's own steers, the seeds are
// the bed's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import * as bed from './bed';
import { BED_SEEDS, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
/** The bed's rider of this file, taken by name so that the file runs where he is not yet. */
type Hand = BedRider & { openAt: number; backAt: number; lean: Steer | null; told: number };
const HandRider = (bed as unknown as { HandRider: new (tells: boolean, under: (lean: Steer) => readonly Steer[], held: boolean, turnAt: number, seen: (state: State) => void) => Hand }).HandRider;

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;

/** His time to a halt, in his steps: the look back of the let-go's rule too (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His time to full ride, in his steps. */
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
/** The steps a ride is watched after the ride is back: twice his time to a halt and to full ride. A bound, not a figure of the rule. */
const WATCH = TWO * (STOP + ACCEL);
/** The steps of a ride of this file: the time of the first caption four times over, in which the first hand opens. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) * TWO * TWO;
/** The rolls of a thumb under the hand: the least, one step, and the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The turns before the hand, in steps before the tick the never-told knight's hand opened on: the least, the whole look back, and one more. */
const TURNS: readonly number[] = [ONCE, STOP, STOP + ONCE];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;
/** No steer under the hand but the app's one word. */
const NO_ROLL = (): readonly Steer[] => [];
/** A quarter turn off the lean, for so many askings. */
const rollOf = (steps: number) => (lean: Steer): readonly Steer[] => Array.from({ length: steps }, (): Steer => ({ type: 'steer', x: -lean.y, y: lean.x }));

/** What a world's tick of a ride showed, read at the first asking on it, before the step that follows. */
interface Seen { tick: number; dir: string; vel: string; x: number; y: number }
/** What a ride of this file met. */
interface Met { name: string; openAt: number; backAt: number; gates: number; lean: Steer | null; told: number; turnAt: number; rows: Map<number, Seen>; hash: string; faults: number; firstFault: string; ridden: number }

/** One ride on the real modules, to STEPS steps; `turnAt` is NO_TICK for the knight who rides at the body to the hand. */
function rideOf(name: string, seed: number, st: RunStart, tells: boolean, under: (lean: Steer) => readonly Steer[], held: boolean, turnAt: number = NO_TICK): Met {
  const rows = new Map<number, Seen>();
  let gates = NONE;
  const rider: Hand = new HandRider(tells, under, held, turnAt, (state) => {
    const r = state.rider;
    if (rider.openAt !== NO_TICK && rider.backAt === NO_TICK && state.run.overlay !== null) gates += ONCE;
    if (!rows.has(state.clock.tick)) rows.set(state.clock.tick, { tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, x: r.pos.x, y: r.pos.y });
  });
  const run = bedRun(name, seed, rider, { start: st, capSteps: STEPS });
  return { name, openAt: rider.openAt, backAt: rider.backAt, gates, lean: rider.lean, told: rider.told, turnAt, rows, hash: run.hash, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** The knights of one bed: the never-told, the lifted, the rolled (one a roll of ROLLS), the held, and the turned (one a turn of TURNS, each lifted under the hand). */
interface Bed { name: string; never: Met; lifted: Met; rolled: Met[]; held: Met; turned: Met[] }

/** The rides of this file, ridden once at the first asking. */
let ridden: Bed[] | null = null;
function beds(): Bed[] {
  if (ridden === null) {
    ridden = VIEWS.flatMap(([view, st]) => BED_SEEDS.map((seed): Bed => {
      const name = `${view}, seed ${seed}`;
      const never = rideOf(`${name}, never told`, seed, st, false, NO_ROLL, false);
      return {
        name,
        never,
        lifted: rideOf(`${name}, lifted under the hand`, seed, st, true, NO_ROLL, false),
        rolled: ROLLS.map((steps) => rideOf(`${name}, rolled ${steps} under the hand and lifted`, seed, st, true, rollOf(steps), false)),
        held: rideOf(`${name}, held through the hand`, seed, st, true, NO_ROLL, true),
        turned: TURNS.map((steps) => rideOf(`${name}, turned ${steps} before the hand and lifted under it`, seed, st, true, NO_ROLL, false, never.openAt - steps)),
      };
    }));
  }
  return ridden;
}
/** The knights who rode at the body to the hand: they meet it on one tick. */
const straight = (b: Bed): Met[] => [b.never, b.lifted, ...b.rolled, b.held];
const everyRide = (b: Bed): Met[] => [...straight(b), ...b.turned];

/** The row of a ride on a world's tick. */
function at(m: Met, tick: number): Seen {
  const row = m.rows.get(tick);
  if (row === undefined) throw new Error(`${m.name}: no asking on the world's tick ${tick}`);
  return row;
}

/** The ticks from `from` to the end of the watch after the ride is back. */
function ticksFrom(m: Met, from: number): number[] {
  const out: number[] = [];
  for (let tick = from; tick <= m.backAt + WATCH; tick += ONCE) out.push(tick);
  return out;
}

/** The first tick a knight who was told a nought under the hand is at rest: his time to a halt after the hand opened (the world's first step after it is the nought's). */
const restFrom = (m: Met): number => m.openAt + STOP;

describe('the thumb under the first hand of Level Up, on the real loop: lifted he halts on the way he rode, held he rides on', () => {
  it('the rides are whole: every knight met the run\'s first hand riding, on his bed\'s one tick, said what his thumb did, and was watched after it', () => {
    const BEDS = beds();
    expect(BEDS.length).toBe(VIEWS.length * BED_SEEDS.length);
    for (const b of BEDS) {
      for (const m of straight(b)) {
        expect([m.openAt, m.backAt, m.gates], m.name).toEqual([b.never.openAt, b.never.backAt, b.never.gates]);
        expect(m.lean, m.name).toEqual(b.never.lean);
      }
      for (const m of everyRide(b)) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.openAt, m.name).not.toBe(NO_TICK);
        expect(m.backAt, m.name).toBeGreaterThan(m.openAt);
        expect(m.lean, m.name).not.toBeNull();
        // He was riding when the hand opened, and had ridden past the look back.
        expect(at(m, m.openAt).vel, m.name).not.toBe(AT_REST);
        expect(m.openAt, m.name).toBeGreaterThan(STOP);
        // He was watched to the end: the hand came early enough in the ride's bound.
        expect(m.rows.has(m.backAt + WATCH), m.name).toBe(true);
      }
      expect(b.never.told, b.name).toBe(NONE);
      expect(b.lifted.told, b.name).toBe(ONCE);
      expect(b.held.told, b.name).toBe(ONCE);
      expect(b.rolled.map((m) => m.told), b.name).toEqual(ROLLS.map((steps) => steps + ONCE));
      expect(b.turned.map((m) => m.told), b.name).toEqual(TURNS.map(() => ONCE));
      // A turned knight's hand opened after his turn began: he turned before it and not under it.
      for (const m of b.turned) expect(m.openAt, m.name).toBeGreaterThan(m.turnAt);
      // The rolls had room under the hand: more askings under it than the longest roll and its nought.
      expect(b.never.gates, b.name).toBeGreaterThan(STOP + ONCE);
    }
    console.log(`  the thumb under the first hand: ${BEDS.length} beds (${VIEWS.length} views, ${BED_SEEDS.length} seeds), ${BEDS.reduce((n, b) => n + everyRide(b).length, NONE)} rides of ${STEPS} steps; the hand opened on the world's ticks ${BEDS.map((b) => b.never.openAt).join(', ')} and the ride was back on ${BEDS.map((b) => b.never.backAt).join(', ')}, after ${BEDS.map((b) => b.never.gates).join(', ')} askings under it`);
  });

  it('l.22 and l.91: the knight whose thumb lifted under the hand is at rest rider_stop_s after the ride is back and stands where he halted; the knight the rules were never told of rides on (the red control)', () => {
    for (const b of beds()) {
      const ticks = ticksFrom(b.lifted, restFrom(b.lifted));
      expect(ticks.length, b.name).toBeGreaterThan(STOP);
      const halted = at(b.lifted, restFrom(b.lifted));
      for (const tick of ticks) {
        const row = at(b.lifted, tick);
        expect(row.vel, `${b.name}, tick ${tick}`).toBe(AT_REST);
        expect([row.x, row.y], `${b.name}, tick ${tick}`).toEqual([halted.x, halted.y]);
        expect(at(b.never, tick).vel, `${b.name}, tick ${tick}`).not.toBe(AT_REST);
      }
      // And not before: on the step before it he still moves.
      expect(at(b.lifted, restFrom(b.lifted) - ONCE).vel, b.name).not.toBe(AT_REST);
    }
  });

  it('addendum 046, rule 1: from the ride\'s coming back on his way is the way he had rider_stop_s before the hand opened; a turn in the look back is not kept, a longer one is (the red control)', () => {
    let short = NONE;
    let long = NONE;
    for (const b of beds()) {
      for (const m of [b.lifted, ...b.turned]) {
        const kept = at(m, m.openAt - STOP).dir;
        for (const tick of ticksFrom(m, m.backAt)) expect(at(m, tick).dir, `${m.name}, tick ${tick}`).toBe(kept);
      }
      for (const m of b.turned) {
        // His turn showed from the tick after its first asking: the last way before it, and the turn's way when the hand opened.
        const [before, turn, kept] = [at(m, m.turnAt).dir, at(m, m.openAt).dir, at(m, m.backAt).dir];
        expect(turn, m.name).not.toBe(before);
        if (m.openAt - m.turnAt <= STOP) {
          // The way he keeps is a way of before the turn (the look back reaches before it), and not the turn's.
          short += ONCE;
          expect(m.openAt - STOP, m.name).toBeLessThanOrEqual(m.turnAt);
          expect(kept, m.name).not.toBe(turn);
        } else {
          long += ONCE;
          expect(kept, m.name).toBe(turn);
        }
      }
    }
    // The clause had a way to keep and a turn to keep: both sorts were met.
    expect(short).toBeGreaterThan(NONE);
    expect(long).toBeGreaterThan(NONE);
    console.log(`  the kept way under a hand: ${short} turned knights met the hand within the look back of their turn and kept the way before it; ${long} met it later and kept the turn`);
  });

  it('a steer under the hand that is taken back under it is no ride: the knight whose thumb rolled a quarter turn before it lifted is the knight whose thumb lifted, to the bit', () => {
    for (const b of beds()) {
      for (const m of b.rolled) {
        expect(m.hash, m.name).toBe(b.lifted.hash);
        expect([...m.rows.values()], m.name).toEqual([...b.lifted.rows.values()]);
      }
    }
  });

  it('the app\'s "the steer again when the ride comes back": the knight whose thumb never left rides on: from his time to full ride after the ride is back his velocity and his way are the never-told knight\'s on every tick that knight still rides the velocity he rode in on, and he is at rest on none', () => {
    for (const b of beds()) {
      // The velocity the never-told knight rode in on, and the ticks of the watch on which he still rides it:
      // open ground. Where a solid stands in his way the rules slide each knight where he meets it, and the
      // knight who lost a part of a step meets it elsewhere (seen on the bed's second seed under a chest).
      const rodeIn = at(b.never, b.never.openAt).vel;
      const ticks = ticksFrom(b.held, b.held.backAt + ACCEL);
      const open = ticks.filter((tick) => at(b.never, tick).vel === rodeIn);
      expect(open.length, b.name).toBeGreaterThan(STOP);
      for (const tick of open) {
        const row = at(b.held, tick);
        const twin = at(b.never, tick);
        expect([row.vel, row.dir], `${b.name}, tick ${tick}`).toEqual([twin.vel, twin.dir]);
      }
      // And he rides on every tick of the watch, on open ground or at a solid.
      for (const tick of ticks) expect(at(b.held, tick).vel, `${b.name}, tick ${tick}`).not.toBe(AT_REST);
    }
  });

  it('AS BUILT, no rule of the plan: what the hand costs the thumb that never left is less than one step of his ride', () => {
    const costs: number[] = [];
    for (const b of beds()) {
      const end = b.held.backAt + WATCH;
      const [far, before, behind] = [at(b.never, end), at(b.never, end - ONCE), at(b.held, end)];
      const step = hypot(far.x - before.x, far.y - before.y);
      const lost = hypot(far.x - behind.x, far.y - behind.y);
      expect(step, b.name).toBeGreaterThan(NONE);
      expect(lost, b.name).toBeLessThan(step);
      costs.push(lost / step);
    }
    console.log(`  held through a hand: he is ${costs.map((c) => c.toFixed(TWO)).join(', ')} of a step of his ride behind the never-told knight, a bed`);
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    for (const b of beds()) for (const m of everyRide(b)) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
  });
});
