// THE THUMB UNDER THE FIRST CHEST, ON THE REAL LOOP. "Touch opens it with no separate Open press"
// (game-plan/GAME-PLAN-exact-rules.md l.47, D1) and "On touch freeze the fight" (l.51, D3): a chest opens
// under a knight who RIDES, the thumb down, and the plan asks the first chest of the first run "about two
// minutes" in (game-plan/BALANCE.md l.60). On a phone the thumb that steered is the thumb that collects.
// hand-lift-ride.test.ts holds the thumb under the first hand and names the chest NOT HELD; it is held
// here, on the bed's first level, by a knight who rides at the nearest body until the run's first chest
// opens under him (he fells the level's first elite at his horse's feet and its chest drops in his touch;
// the hands that come before it he answers and rides on; he turns about over the bodies he fights, a new
// way on most steps: no player's ride, and a hard bed for the kept way), beside the knight of whose thumb
// the rules were NEVER TOLD (the same ride, and no word under the chest). Where a level earned on the
// chest's tick opens its hand on the chest's closing (l.79, F1: "Resolve a revive, then an eligible touched
// chest, then the earned card queue before letting combat proceed"), his thumb is under both, and the
// ride is back after the last: the rides say which rewards they met.
// What the app tells the rules under a HAND is held by the app's own check (tests/app/page-check.mjs, "the
// finger on the stick through a hand: no steer off the ride, the steer again when the ride comes back").
// That it says the same under a chest no file holds that I know of, and this file does not: here the three
// thumbs the app could tell of (lifted, rolled and lifted, never left) are ridden, whatever it tells.
// One clause a test:
//   game-plan/GAME-PLAN-exact-rules.md l.79, F1, "No new world ticks run while a reward overlay is open":
//     every asking under the chest, through its reveal and its summary, and under a hand that follows it,
//     stands on the world's tick the chest opened on, and the ride is back on the tick after;
//   game-plan/GAME-PLAN-systems.md l.22, "The horse stops when the thumb lifts", and l.91, "With no input he
//     stands still. HIS (spine): he does not ride on by himself (D2)": the knight whose thumb lifted under
//     the chest is at rest rider_stop_s after the ride is back, and stands where he halted; THE RED
//     CONTROL: the knight the rules were never told of rides on at every such step;
//   kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1, "On the tick the steering falls silent
//     after a ride, rider.dir is set to the way he had rider_stop_s before his last steering sample. From
//     that tick on he keeps it while he stands": from the ride's coming back on his way is the way he had
//     rider_stop_s before the chest opened, at every step;
//   a steer under a chest that is taken back under it is no ride: the knight whose thumb rolled a quarter
//     turn under the chest before it lifted is the knight whose thumb lifted, to the bit;
//   the lean again when the ride comes back (the app's word under a hand): the knight whose thumb never
//     left rides on: from his time to full ride after the ride is back his velocity and his way are the
//     never-told knight's on every tick that knight still rides the velocity he rode in on (open ground:
//     at a solid the rules slide each knight where he meets it, and among bodies they slow each knight
//     where he meets them), and he is at rest on none. A BED WITH NO OPEN GROUND IS NOT ASKED THE FIRST
//     PART (row O3210 of work/OWED.md, Dec 11, 2026; floor reader 8's line: seek the bed's next seed
//     where no more are left than his time to a halt has steps): where the never-told knight rides the velocity he
//     rode in on on no more ticks of the watch than his time to a halt, he is among bodies for the watch,
//     and the knight a part of a step behind him meets each body on another tick. Such a bed is printed
//     and left to the bed's other seed: of each view a bed at the least has open ground and is asked,
//     and that he is at rest on no tick is asked of every bed;
//   AS BUILT, no rule of the plan: what the chest costs the thumb that never left is less than one step of
//     his ride, WHERE HE HAD NOT TURNED ABOUT IN THE LOOK BACK (the same row). The nought he is told under
//     the chest takes one step from him, and on that step he rides the way he kept
//     (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1: the way he had rider_stop_s before
//     his last steer; this file's rider turns about over the bodies he fights). Where that way lies with
//     his lean the step is a short one forward and the claim holds. Where it lies against his lean (he had
//     turned about within rider_stop_s of the chest) the step takes him BACK, and he is nearer two steps
//     behind than one: that bed's cost is printed and not asked. Of each view a bed at the least is asked;
//   and the bed's guards on every such ride.
// THE ROW OF THE DATA: the clauses of this file are no clauses of the view, but the ride differs with the
// view, so what a bed meets differs with the row of field_zoom_start the data holds. SEEN RED before the
// two guards above, on a lay with a row of the data's list other than the stored one: the row next under
// a view of 1 (field_zoom_start laid at it in the working tree for the run, no file of it kept), the bed
// "the data's own start", the bed's second seed: the never-told knight rode the velocity he rode in on on
// fewer ticks of the watch than his time to a halt has steps, and the knight whose thumb never left was
// nearer two steps behind him than one, having turned about in the look back (the figures are in the
// head's own record). Green at the stored row before and after.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE), on each of the bed's seeds.
// NOT HELD HERE: a chest with a
// recipe's choice (the first chest of a first run has none ready); a chest he rides to across the field;
// a turn in the last steps before the chest (hand-lift-ride holds the look back under a hand); the revive
// prompt; what the app says under a chest; a real thumb.
// No number of the game is typed: the times are settings and the level's row, the ways are the rider's own
// steers, the seed is the bed's, and every count is of what the rides met.
import { beforeAll, describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import * as bed from './bed';
import { BED_SEEDS, bedRun, level, start } from './bed';
import type { BedRider } from './bed';
import { BED_MS, rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
/** The reward the knight of this file waits for. */
const OVER = 'chest';
/** The bed's rider of this file, taken by name so that the file runs where he does not yet wait for a chest. */
type Hand = BedRider & { openAt: number; backAt: number; lean: Steer | null; told: number };
const HandRider = (bed as unknown as { HandRider: new (tells: boolean, under: (lean: Steer) => readonly Steer[], held: boolean, turnAt: number, seen: (state: State) => void, over: typeof OVER) => Hand }).HandRider;

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;

/** The bed's seeds, each ridden at each view. */
const SEEDS = BED_SEEDS;
/** His time to a halt, in his steps: the look back of the let-go's rule too (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His time to full ride, in his steps. */
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
/** The steps a ride is watched after the ride is back: twice his time to a halt and to full ride. A bound, not a figure of the rule. */
const WATCH = TWO * (STOP + ACCEL);
/** The steps of the never-told knight's ride: twice the time of the level's first elite, in which its chest opens. A bound, not a figure of the rule. */
const SCOUT_STEPS = TWO * ticksOf(level.eliteTimesS[NONE]!);
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;
/** No steer under the chest but the app's one word. */
const NO_ROLL = (): readonly Steer[] => [];
/** A quarter turn off the lean, for one asking. */
const ROLL = (lean: Steer): readonly Steer[] => [{ type: 'steer', x: -lean.y, y: lean.x }];

/** What a world's tick of a ride showed, read at the first asking on it, before the step that follows. */
interface Seen { tick: number; dir: string; vel: string; x: number; y: number }
/** What a ride of this file met: `kinds` the rewards that stood open under his thumb, in their order, `stages` the chest's, `under` the world's ticks of the askings under them, `backStep` the step the ride was back on. */
interface Met { name: string; openAt: number; backAt: number; backStep: number; kinds: string[]; stages: string[]; under: number[]; lean: Steer | null; told: number; rows: Map<number, Seen>; hash: string; faults: number; firstFault: string; ridden: number }

/** One ride on the real modules, to so many steps. */
function rideOf(name: string, seed: number, st: RunStart, steps: number, tells: boolean, under: (lean: Steer) => readonly Steer[], held: boolean): Met {
  const rows = new Map<number, Seen>();
  const underTicks: number[] = [];
  const stages: string[] = [];
  const kinds: string[] = [];
  let backStep = NO_TICK;
  const rider: Hand = new HandRider(tells, under, held, NO_TICK, (state) => {
    const r = state.rider;
    const open = state.run.overlay;
    // The asking the reward opens on is his first under it: openAt is still to be set by the rider.
    if (rider.backAt === NO_TICK && open !== null && (rider.openAt !== NO_TICK || open.kind === OVER)) {
      if (kinds.at(-ONCE) !== open.kind) kinds.push(open.kind);
      underTicks.push(state.clock.tick);
      if (open.kind === OVER && stages.at(-ONCE) !== open.stage) stages.push(open.stage);
    }
    if (rider.openAt !== NO_TICK && backStep === NO_TICK && open === null) backStep = state.run.gateTick;
    if (!rows.has(state.clock.tick)) rows.set(state.clock.tick, { tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, x: r.pos.x, y: r.pos.y });
  }, OVER);
  const run = bedRun(name, seed, rider, { start: st, capSteps: steps });
  return { name, openAt: rider.openAt, backAt: rider.backAt, backStep, kinds, stages, under: underTicks, lean: rider.lean, told: rider.told, rows, hash: run.hash, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** The knights of one bed: the never-told, the lifted, the rolled and the held. */
interface Bed { name: string; view: string; steps: number; never: Met; lifted: Met; rolled: Met; held: Met }

/** The rides of this file, ridden once at the first asking. */
let ridden: Bed[] | null = null;
function beds(): Bed[] {
  if (ridden === null) {
    ridden = VIEWS.flatMap(([view, st]) => SEEDS.map((seed): Bed => {
      const name = `${view}, seed ${seed}`;
      const never = rideOf(`${name}, never told`, seed, st, SCOUT_STEPS, false, NO_ROLL, false);
      // The knights after him ride to the end of the watch and no farther: the steps to the ride's coming back, and the watch.
      if (never.backStep === NO_TICK) throw new Error(`${never.name}: no chest opened and closed under him in ${SCOUT_STEPS} steps (the rewards he met: "${never.kinds.join(', ')}")`);
      const steps = never.backStep + WATCH + TWO;
      return {
        name,
        view,
        steps,
        never,
        lifted: rideOf(`${name}, lifted under the chest`, seed, st, steps, true, NO_ROLL, false),
        rolled: rideOf(`${name}, rolled under the chest and lifted`, seed, st, steps, true, ROLL, false),
        held: rideOf(`${name}, held through the chest`, seed, st, steps, true, NO_ROLL, true),
      };
    }));
  }
  return ridden;
}
const everyRide = (b: Bed): Met[] => [b.never, b.lifted, b.rolled, b.held];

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

/** The first tick a knight who was told a nought under the chest is at rest: his time to a halt after it opened (the world's first step after it is the nought's). */
const restFrom = (m: Met): number => m.openAt + STOP;

describe('the thumb under the first chest, on the real loop: lifted he halts on the way he rode, held he rides on', () => {
  // The rides are ridden here, under the bed's own limit: alone they take a good share of a ride's limit,
  // and a loaded machine must not make a clause of the thumb fail by the clock.
  beforeAll(() => {
    beds();
  }, BED_MS);

  it('the rides are whole: every knight met the run\'s first chest riding, on his bed\'s one tick, said what his thumb did, and was watched after it', () => {
    const BEDS = beds();
    expect(BEDS.length).toBe(VIEWS.length * SEEDS.length);
    for (const b of BEDS) {
      expect(b.never.ridden, b.name).toBe(SCOUT_STEPS);
      for (const m of everyRide(b)) {
        expect(m.kinds[NONE], m.name).toBe(OVER);
        expect([m.openAt, m.backAt, m.backStep, m.under.length, m.kinds, m.stages], m.name).toEqual([b.never.openAt, b.never.backAt, b.never.backStep, b.never.under.length, b.never.kinds, b.never.stages]);
        expect(m.lean, m.name).toEqual(b.never.lean);
        expect(m.openAt, m.name).not.toBe(NO_TICK);
        expect(m.backAt, m.name).toBeGreaterThan(m.openAt);
        expect(m.lean, m.name).not.toBeNull();
        // He was riding when the chest opened, and had ridden past the look back.
        expect(at(m, m.openAt).vel, m.name).not.toBe(AT_REST);
        expect(m.openAt, m.name).toBeGreaterThan(STOP);
        // He was watched to the end.
        expect(m.rows.has(m.backAt + WATCH), m.name).toBe(true);
      }
      for (const m of [b.lifted, b.rolled, b.held]) expect(m.ridden, m.name).toBe(b.steps);
      expect(b.never.told, b.name).toBe(NONE);
      expect(b.lifted.told, b.name).toBe(ONCE);
      expect(b.held.told, b.name).toBe(ONCE);
      expect(b.rolled.told, b.name).toBe(TWO);
      // The roll had room under the chest: more askings under it than the roll and its nought.
      expect(b.never.under.length, b.name).toBeGreaterThan(TWO);
    }
    console.log(`  the thumb under the first chest: ${BEDS.length} beds (${VIEWS.length} views, the seeds ${SEEDS.join(' and ')}), ${BEDS.reduce((n, b) => n + everyRide(b).length, NONE)} rides; the chest opened on the world's ticks ${BEDS.map((b) => b.never.openAt).join(', ')}, the ride was back on the steps ${BEDS.map((b) => b.never.backStep).join(', ')}, after ${BEDS.map((b) => b.never.under.length).join(', ')} askings under ${BEDS.map((b) => `${b.never.kinds.join(' then ')} (the chest's ${b.never.stages.join(' and ')})`).join('; ')}`);
  });

  it('F1: no world tick runs while a reward is open: every asking under the chest, and under a hand that follows it, stands on the tick the chest opened on, and the ride is back on the tick after', () => {
    for (const b of beds()) {
      for (const m of everyRide(b)) {
        expect(m.under.length, m.name).toBeGreaterThan(ONCE);
        expect(m.under.filter((tick) => tick !== m.openAt), m.name).toEqual([]);
        expect(m.backAt, m.name).toBe(m.openAt + ONCE);
      }
    }
  });

  it('l.22 and l.91: the knight whose thumb lifted under the chest is at rest rider_stop_s after the ride is back and stands where he halted; the knight the rules were never told of rides on (the red control)', () => {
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

  it('addendum 046, rule 1: from the ride\'s coming back on his way is the way he had rider_stop_s before the chest opened', () => {
    for (const b of beds()) {
      const kept = at(b.lifted, b.lifted.openAt - STOP).dir;
      for (const tick of ticksFrom(b.lifted, b.lifted.backAt)) expect(at(b.lifted, tick).dir, `${b.lifted.name}, tick ${tick}`).toBe(kept);
    }
  });

  it('a steer under the chest that is taken back under it is no ride: the knight whose thumb rolled a quarter turn before it lifted is the knight whose thumb lifted, to the bit', () => {
    for (const b of beds()) {
      expect(b.rolled.hash, b.rolled.name).toBe(b.lifted.hash);
      expect([...b.rolled.rows.values()], b.rolled.name).toEqual([...b.lifted.rows.values()]);
    }
  });

  it('the lean again when the ride comes back: the knight whose thumb never left rides on: from his time to full ride after the ride is back his velocity and his way are the never-told knight\'s on every tick that knight still rides the velocity he rode in on, and he is at rest on none', () => {
    const BEDS = beds();
    /** The beds asked, a view; and the beds with no open ground, as they are printed. */
    const asked = new Map<string, number>();
    const crowded: string[] = [];
    for (const b of BEDS) {
      // The velocity the never-told knight rode in on, and the ticks of the watch on which he still rides it:
      // open ground. Where a solid stands in his way the rules slide each knight where he meets it, and the
      // knight who lost a part of a step meets it elsewhere (seen on the bed's second seed under a chest).
      const rodeIn = at(b.never, b.never.openAt).vel;
      const ticks = ticksFrom(b.held, b.held.backAt + ACCEL);
      const open = ticks.filter((tick) => at(b.never, tick).vel === rodeIn);
      // And he rides on every tick of the watch, on open ground, at a solid or among bodies: asked of every bed.
      for (const tick of ticks) expect(at(b.held, tick).vel, `${b.name}, tick ${tick}`).not.toBe(AT_REST);
      // A bed with no open ground (the head: his time to a halt or fewer such ticks) is left to the bed's other seed.
      if (open.length <= STOP) {
        crowded.push(`${b.name} (${open.length} of ${ticks.length} ticks)`);
        continue;
      }
      asked.set(b.view, (asked.get(b.view) ?? NONE) + ONCE);
      for (const tick of open) {
        const row = at(b.held, tick);
        const twin = at(b.never, tick);
        expect([row.vel, row.dir], `${b.name}, tick ${tick}`).toEqual([twin.vel, twin.dir]);
      }
    }
    console.log(`  the lean again: ${[...asked.values()].reduce((n, k) => n + k, NONE)} beds of ${BEDS.length} asked on open ground${crowded.length === NONE ? '' : `; with no open ground, and left to the bed's other seed: ${crowded.join('; ')}`}`);
    // The claim is empty of no view: a bed of each has open ground.
    for (const [view] of VIEWS) expect(asked.get(view) ?? NONE, `${view}: the beds with open ground`).toBeGreaterThan(NONE);
  });

  it('AS BUILT, no rule of the plan: what the chest costs the thumb that never left is less than one step of his ride', () => {
    const costs: string[] = [];
    /** The beds asked, a view. */
    const asked = new Map<string, number>();
    for (const b of beds()) {
      const end = b.held.backAt + WATCH;
      const [far, before, behind] = [at(b.never, end), at(b.never, end - ONCE), at(b.held, end)];
      const step = hypot(far.x - before.x, far.y - before.y);
      const lost = hypot(far.x - behind.x, far.y - behind.y);
      expect(step, b.name).toBeGreaterThan(NONE);
      // The way he kept under the chest (the lifted knight's from the ride's coming back: addendum 046, rule 1,
      // held above) against his lean: with it, or against it where he had turned about in the look back.
      const [keptX, keptY] = at(b.lifted, b.lifted.backAt).dir.split(',').map(Number);
      const lean = b.never.lean!;
      const about = keptX! * lean.x + keptY! * lean.y <= NONE;
      costs.push(`${(lost / step).toFixed(TWO)}${about ? ' (he had turned about in the look back: not asked)' : ''}`);
      if (about) continue;
      asked.set(b.view, (asked.get(b.view) ?? NONE) + ONCE);
      expect(lost, b.name).toBeLessThan(step);
    }
    console.log(`  held through a chest: he is ${costs.join(', ')} of a step of his ride behind the never-told knight, a bed`);
    // The claim is empty of no view: a bed of each had not turned about.
    for (const [view] of VIEWS) expect(asked.get(view) ?? NONE, `${view}: the beds that had not turned about in the look back`).toBeGreaterThan(NONE);
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    for (const b of beds()) for (const m of everyRide(b)) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
  });
});
