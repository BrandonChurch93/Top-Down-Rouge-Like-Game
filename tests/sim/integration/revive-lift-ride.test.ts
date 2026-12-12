// THE THUMB UNDER THE REVIVE PROMPT, ON THE REAL LOOP (row O1940 of work/OWED.md: hand-lift-ride.test.ts and
// chest-lift-ride.test.ts hold the thumb under a hand and under a chest, and both name "the revive prompt"
// NOT HELD). The plan, game-plan/GAME-PLAN-exact-rules.md l.93 (G1): "If a charge remains, freeze instead and
// show Rise again or Fall"; l.95 (G2): "Rise again spends a `revive_charges` use and restores `revive_health`
// of maximum. Rise where the knight fell." A player with the Revive bought falls RIDING, and on a phone the
// thumb that steered is the thumb that taps Rise again. What the page tells the rules there is the page's
// (READ, src/app/game.ts, `ground`: a screen that is none of the ride's is no ride; src/app/inputs/keyboard.ts,
// `steerOn`: off the ride a steer of nought; held for a hand by tests/app/page-check.mjs). What no file held
// is what the RULES make of those words at the prompt where every module is the real one. Held here on the
// bed's first level, by the bed's knight who rides at the nearest body with the Revive bought and is NOT
// kept alive, until he falls with the charge left, beside the knight of whose thumb the rules were NEVER
// TOLD (the same ride, and no word under the prompt). One clause a test:
//   l.95 (G2), the rise is no part of the thumb: on the tick the ride is back the health, the most and the
//     charges left of every knight are the never-told knight's, one charge is spent, and he has health;
//   game-plan/GAME-PLAN-systems.md l.22, "The horse stops when the thumb lifts", and l.91, "With no input he
//     stands still. HIS (spine): he does not ride on by himself (D2)": the knight whose thumb lifted under
//     the prompt is at rest rider_stop_s after the prompt opened, counted in the world's steps, and stands
//     where he halted; THE RED CONTROL: the knight the rules were never told of rides on at every such
//     step, risen and with no thumb on the glass, so it is the word under the prompt that halts him;
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1, "On the tick the steering falls silent
//     after a ride, rider.dir is set to the way he had rider_stop_s before his last steering sample. From
//     that tick on he keeps it while he stands": from the ride's coming back on his way is the way he had
//     rider_stop_s before the prompt opened, at every step (he rides at a body that moves, so his way turns
//     on most steps: the count of the beds where the way he keeps is not the way of his last step is said);
//   a steer under the prompt that is taken back under it is no ride (the plan's l.93: "freeze"): the knight
//     whose thumb rolled a quarter turn under the prompt before it lifted is the knight whose thumb lifted,
//     to the bit, at every step and at the ride's end;
//   the page's lean again when the ride comes back: the knight whose thumb never left rides on: from his
//     time to full ride after the ride is back his velocity and his way are the never-told knight's on
//     every tick that knight rides the velocity he has at that time (open ground), and he is at rest on none;
//   AS BUILT, no rule of the plan: what the prompt costs the thumb that never left is less than one step of
//     his ride;
//   and the bed's guards on every such ride.
// THE DEATH IS THE BED'S AND NO RULE: no line of the plan says the bed's knight falls on its first level.
// The clauses are asked of every bed whose never-told knight met the prompt, the count is said, and the
// file is red where no bed of it met one: it then holds nothing, and says so by that clause.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE), on both seeds of the bed.
// HELD IN A FILE OF ITS OWN: a turn in the last steps before the fall (MEASURED Dec 11, 2026, on this bed: a
// knight who turns a quarter in the steps before the never-told knight's fall does not fall there:
// revive-turn-lift-ride.test.ts, whose fall is the stage's).
// NOT HELD HERE: "Rise where the knight fell" and the push (the rider's own files);
// Fall; a prompt met at a standstill; the side his picture shows (rule 5); a hand or a chest that waits
// behind the prompt; what the app says under the prompt; a real thumb.
// No number of the game is typed: the times are settings and the level's row, the ways are the rider's own
// steers, the seeds are the bed's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import * as bed from './bed';
import { BED_SEEDS, CAP_STEPS, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
/** The bed's rider of this file, taken by name so that the file runs where he does not yet wait for the prompt. */
type Hand = BedRider & { openAt: number; backAt: number; lean: Steer | null; told: number };
const HandRider = (bed as unknown as { HandRider: new (tells: boolean, under: (lean: Steer) => readonly Steer[], held: boolean, turnAt: number, seen: (state: State) => void, over: 'revive') => Hand }).HandRider;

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
/** The rolls of a thumb under the prompt: the least, one step, and the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The start of every ride of this file: the Revive bought, and the knight NOT kept alive. */
const BOUGHT: RunStart = { ...start, purchases: { ...start.purchases, revive: true } };
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', BOUGHT],
  ['a view of 1', { ...BOUGHT, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;
/** No steer under the prompt but the page's one word. */
const NO_ROLL = (): readonly Steer[] => [];
/** A quarter turn off the lean, for so many askings. */
const rollOf = (steps: number) => (lean: Steer): readonly Steer[] => Array.from({ length: steps }, (): Steer => ({ type: 'steer', x: -lean.y, y: lean.x }));

/** What a world's tick of a ride showed, read at the first asking on it, before the step that follows. */
interface Seen { tick: number; dir: string; vel: string; x: number; y: number; hp: number; most: number; left: number }
/** What a ride of this file met; `endCall` is the asking the watch's last tick was first read at, NONE where it was not. */
interface Met { name: string; openAt: number; backAt: number; gates: number; lean: Steer | null; told: number; rows: Map<number, Seen>; endCall: number; hash: string; faults: number; firstFault: string; ridden: number }

/** One ride on the real modules, to `cap` askings. */
function rideOf(name: string, seed: number, st: RunStart, tells: boolean, under: (lean: Steer) => readonly Steer[], held: boolean, cap: number): Met {
  const rows = new Map<number, Seen>();
  let gates = NONE;
  let calls = NONE;
  let endCall = NONE;
  const rider: Hand = new HandRider(tells, under, held, NO_TICK, (state) => {
    const r = state.rider;
    calls += ONCE;
    if (rider.openAt !== NO_TICK && rider.backAt === NO_TICK && state.run.overlay !== null) gates += ONCE;
    if (!rows.has(state.clock.tick)) rows.set(state.clock.tick, { tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, x: r.pos.x, y: r.pos.y, hp: r.hp, most: r.maxHp, left: r.reviveLeft });
    if (endCall === NONE && rider.backAt !== NO_TICK && state.clock.tick === rider.backAt + WATCH) endCall = calls;
  }, 'revive');
  const run = bedRun(name, seed, rider, { start: st, capSteps: cap });
  return { name, openAt: rider.openAt, backAt: rider.backAt, gates, lean: rider.lean, told: rider.told, rows, endCall, hash: run.hash, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** The knights of one bed: the never-told, the lifted, the rolled (one a roll of ROLLS) and the held. */
interface Bed { name: string; never: Met; lifted: Met; rolled: Met[]; held: Met }

/** The rides of this file, ridden once at the first asking: `all` the never-told knights, `met` the beds whose never-told knight met the prompt and was watched after it. */
let ridden: { all: Met[]; met: Bed[] } | null = null;
function beds(): { all: Met[]; met: Bed[] } {
  if (ridden === null) {
    const all: Met[] = [];
    const met: Bed[] = [];
    for (const [view, st] of VIEWS) {
      for (const seed of BED_SEEDS) {
        const name = `${view}, seed ${seed}`;
        // The never-told knight rides the bed's whole bound: where he falls is not known before he does.
        const never = rideOf(`${name}, never told`, seed, st, false, NO_ROLL, false, CAP_STEPS);
        all.push(never);
        if (never.endCall === NONE) continue;
        // The others ride to the asking the never-told knight's watch ended at: the same ride to the prompt.
        const cap = never.endCall;
        met.push({
          name,
          never,
          lifted: rideOf(`${name}, lifted under the prompt`, seed, st, true, NO_ROLL, false, cap),
          rolled: ROLLS.map((steps) => rideOf(`${name}, rolled ${steps} under the prompt and lifted`, seed, st, true, rollOf(steps), false, cap)),
          held: rideOf(`${name}, held through the prompt`, seed, st, true, NO_ROLL, true, cap),
        });
      }
    }
    ridden = { all, met };
  }
  return ridden;
}
/** The knights who rode beside the never-told knight. */
const told = (b: Bed): Met[] => [b.lifted, ...b.rolled, b.held];
const everyRide = (b: Bed): Met[] => [b.never, ...told(b)];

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

/** The first tick a knight who was told a nought under the prompt is at rest: his time to a halt after the prompt opened (the world's first step after it is the nought's). */
const restFrom = (m: Met): number => m.openAt + STOP;

describe('the thumb under the Revive prompt, on the real loop: lifted he rises and halts on the way he rode, held he rides on', () => {
  it('the rides are whole: a bed of this file met the prompt; in each that did every knight fell riding on his bed\'s one tick, said what his thumb did, and was watched after the rise', () => {
    const { all, met } = beds();
    expect(all.length).toBe(VIEWS.length * BED_SEEDS.length);
    // The file holds nothing where no knight of the bed falls: red here, by the bed and by no rule.
    expect(met.length, 'no never-told knight of this file met the Revive prompt and was watched after it').toBeGreaterThan(NONE);
    for (const b of met) {
      for (const m of everyRide(b)) {
        expect([m.openAt, m.backAt, m.gates], m.name).toEqual([b.never.openAt, b.never.backAt, b.never.gates]);
        expect(m.lean, m.name).toEqual(b.never.lean);
        expect(m.openAt, m.name).not.toBe(NO_TICK);
        expect(m.backAt, m.name).toBeGreaterThan(m.openAt);
        expect(m.lean, m.name).not.toBeNull();
        // He was riding when the prompt opened, and had ridden past the look back.
        expect(at(m, m.openAt).vel, m.name).not.toBe(AT_REST);
        expect(m.openAt, m.name).toBeGreaterThan(STOP);
        // He was watched to the end.
        expect(m.rows.has(m.backAt + WATCH), m.name).toBe(true);
      }
      for (const m of told(b)) expect(m.ridden, m.name).toBe(b.never.endCall);
      expect(b.never.told, b.name).toBe(NONE);
      expect(b.lifted.told, b.name).toBe(ONCE);
      expect(b.held.told, b.name).toBe(ONCE);
      expect(b.rolled.map((m) => m.told), b.name).toEqual(ROLLS.map((steps) => steps + ONCE));
      // The rolls had room under the prompt: more askings under it than the longest roll and its nought.
      expect(b.never.gates, b.name).toBeGreaterThan(STOP + ONCE);
    }
    console.log(`  the thumb under the Revive prompt: ${met.length} of ${all.length} beds (${VIEWS.length} views, ${BED_SEEDS.length} seeds) met the prompt, ${met.reduce((n, b) => n + everyRide(b).length, NONE)} rides; the prompt opened on the world's ticks ${met.map((b) => b.never.openAt).join(', ')} and stood ${met.map((b) => b.never.gates).join(', ')} askings`);
  });

  it('l.95 (G2), the rise is no part of the thumb: on the tick the ride is back the health, the most and the charges left of every knight are the never-told knight\'s; one charge is spent and he has health', () => {
    for (const b of beds().met) {
      const [fell, rose] = [at(b.never, b.never.openAt), at(b.never, b.never.backAt)];
      expect(fell.hp, b.name).toBeLessThanOrEqual(NONE);
      expect(rose.hp, b.name).toBeGreaterThan(NONE);
      expect(rose.left, b.name).toBe(fell.left - ONCE);
      for (const m of told(b)) {
        const row = at(m, m.backAt);
        expect([row.hp, row.most, row.left], m.name).toEqual([rose.hp, rose.most, rose.left]);
      }
    }
  });

  it('l.22 and l.91: the knight whose thumb lifted under the prompt is at rest rider_stop_s after it opened and stands where he halted; the knight the rules were never told of rides on (the red control)', () => {
    for (const b of beds().met) {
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

  it('addendum 046, rule 1: from the ride\'s coming back on his way is the way he had rider_stop_s before the prompt opened, at every step', () => {
    let turned = NONE;
    const { met } = beds();
    for (const b of met) {
      const kept = at(b.lifted, b.lifted.openAt - STOP).dir;
      for (const tick of ticksFrom(b.lifted, b.lifted.backAt)) expect(at(b.lifted, tick).dir, `${b.name}, tick ${tick}`).toBe(kept);
      if (kept !== at(b.lifted, b.lifted.openAt).dir) turned += ONCE;
    }
    console.log(`  the kept way under the Revive prompt: in ${turned} of ${met.length} beds the way he keeps is not the way of his last step before the prompt (the body he rode at had moved in the look back)`);
  });

  it('a steer under the prompt that is taken back under it is no ride: the knight whose thumb rolled a quarter turn before it lifted is the knight whose thumb lifted, to the bit', () => {
    for (const b of beds().met) {
      for (const m of b.rolled) {
        expect(m.hash, m.name).toBe(b.lifted.hash);
        expect([...m.rows.values()], m.name).toEqual([...b.lifted.rows.values()]);
      }
    }
  });

  it('the page\'s lean again when the ride comes back: the knight whose thumb never left rides on: from his time to full ride after the ride is back his velocity and his way are the never-told knight\'s on every tick that knight rides the velocity he has at that time, and he is at rest on none', () => {
    for (const b of beds().met) {
      // The velocity the never-told knight rides at the held knight's time to full ride, and the ticks of the
      // watch on which he rides it: open ground. (Not the velocity he fell at: on a bed of this file he fell
      // slower than he rode, and rides on at his full ride.)
      const ticks = ticksFrom(b.held, b.held.backAt + ACCEL);
      const rides = at(b.never, b.held.backAt + ACCEL).vel;
      const open = ticks.filter((tick) => at(b.never, tick).vel === rides);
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

  it('AS BUILT, no rule of the plan: what the prompt costs the thumb that never left is less than one step of his ride', () => {
    const costs: number[] = [];
    for (const b of beds().met) {
      const end = b.held.backAt + WATCH;
      const [far, before, behind] = [at(b.never, end), at(b.never, end - ONCE), at(b.held, end)];
      const step = hypot(far.x - before.x, far.y - before.y);
      const lost = hypot(far.x - behind.x, far.y - behind.y);
      expect(step, b.name).toBeGreaterThan(NONE);
      expect(lost, b.name).toBeLessThan(step);
      costs.push(lost / step);
    }
    console.log(`  held through the Revive prompt: he is ${costs.map((c) => c.toFixed(TWO)).join(', ')} of a step of his ride behind the never-told knight, a bed`);
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    const { all, met } = beds();
    for (const m of all) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
    for (const b of met) for (const m of told(b)) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
  });
});
