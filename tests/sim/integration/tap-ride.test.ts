// A TAP FROM A STANDSTILL ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rules 3
// and 7; row O1854 of work/OWED.md, marked for the first ten minutes of level 1). The let-go's rule looks
// back rider_stop_s, and its known cost is the flick out of a ride (rule 7). What it must not cost is the
// tap: a player who stands and taps a way, to turn his knight and his blade without riding off, in the
// first seconds of a level. The rider's own file holds it on a fixture whose one module is the rider
// (tests/sim/rider/let-go.test.ts, clause (c)); tests/sim/integration/let-go-ride.test.ts names rule 3 NOT
// HELD HERE. Held here where every module is the real one, on the bed's first level, each tap beside two
// knights: its TWIN, who rode the tap's way from the first, stood the same steps and tapped the same way
// for the same steps; and the knight who NEVER TAPPED, who rode the tapper's way, stood and stood on. One
// clause a test:
//   rule 3, "Kept as built: a tap from a standstill turns him to the tap": from the step after the tap's
//     first on, through his let-go and while he stands, his way is the twin's to the bit;
//   rule 3, "Kept as built: ... the first ride of a run": the knight who stood from the run's first step
//     and whose first ride is the tap stands the twin's way from the tap on, and his weapon strikes as the
//     twin's (the plan's l.92: "Each run starts facing right ... so the first forward attack goes where the
//     player expects": before it his way is the way of the run's start, the same for every such knight);
//   the plan's l.92 (game-plan/GAME-PLAN-systems.md), "Facing is the last direction ridden; he keeps it
//     while standing still. Forward weapons use it": every weapon's shape born after the tap's let-go has
//     the form and the aim of the twin's shape of the same id;
//   the readers (the addendum, What is UNKNOWN: "the Pack Flanker and the director's heading read his
//     speed, else rider.dir"): when he stands again the contract's wayForward of the state is the twin's;
//   game-plan/BALANCE-feel.md l.519, facing_flip_deadzone, "Horizontal input needed to flip 3/4 sprite left
//     or right": from a tap with a part sideways on, the side his picture shows is the twin's;
//   rule 7, "No tap is lost", and THE RED CONTROL: the knight who never tapped keeps the ride's way and his
//     weapon strikes there; no tapper stands his way, and no tapper's weapon strikes as his does: so the
//     clauses above are held by the tap and not by a knight who would have stood so anyway;
//   and the bed's guards on every such ride.
// THE TAPS: the least, one step, and the whole look back, rider_stop_s: the two ends of what the let-go's
// rule could take for a roll. THE STANDSTILL: he stands as long as he rode, more than his time to a halt
// and the look back together (rule 3: "what the rider remembers for this rule is gone once he has stood
// rider_stop_s"); the first test asks that he stood so.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// NOT ASKED: the side after a tap straight up or down (he keeps the side he has: a marked pick of the
// rider's, held by his tests/sim/rider/face-told.test.ts; counted and said here).
// NOT HELD HERE, each held in a file of this folder: rule 3's "the first ride after a carry"
// (carry-ride.test.ts); rule 6, the told side (told-lift-ride.test.ts); a tap inside the dead zone of his
// picture (tap-deadzone-ride.test.ts). NOT HELD in any: a real thumb.
// No number of the game is typed: the times are settings, the ways are sums of the steer's own grid, the
// seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf, wayForward } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import * as bed from './bed';
import { BED_SEEDS, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
/** The bed's rider of this file, taken by name so that the file runs where he is not yet. */
type Tap = BedRider & { letGoAt: number; tapAt: number; tapLetGoAt: number };
const TapRider = (bed as unknown as { TapRider: new (way: Steer, ride: number, stand: number, tap: Steer | null, taps: number, seen?: (state: State) => void) => Tap }).TapRider;

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The look back of the let-go's rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before he lets go: twice his time to full ride and to a halt. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps he stands before the tap: as long as he rode, so he has halted and stood past the look back. */
const STAND = RIDE;
/** The steps of a ride of this file: half the time of the first caption, in which his weapon strikes after the tap. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) / TWO;
/** The eight ways of the grid: each a sum of whole parts of STEER_GRID. */
const WAYS: readonly Steer[] = [-STEER_GRID, NONE, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })))
  .filter((s) => s.x !== NONE || s.y !== NONE);
/** The two taps of a ride's way: a quarter turn off it, and straight back. */
const TURNS: readonly (readonly [string, (way: Steer) => Steer])[] = [
  ['a quarter turn', (way) => ({ type: 'steer', x: -way.y, y: way.x })],
  ['a half turn', (way) => ({ type: 'steer', x: -way.x, y: -way.y })],
];
/** The lengths of a tap: the least, one step, and the whole look back. */
const TAPS: readonly number[] = [ONCE, STOP];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;
/** The steer of a thumb that is off the glass. */
const REST: Steer = { type: 'steer', x: NONE, y: NONE };

/** What one step of a ride showed, read before the step that follows it. */
interface Seen { tick: number; dir: string; vel: string; facing: number; fwd: string }
/** A weapon's shape as it was first seen. */
interface Born { id: number; from: number; weapon: string; form: string; kind: string; aim: string }
/** What a ride of this file met. */
interface Met { name: string; letGoAt: number; tapAt: number; tapLetGoAt: number; steps: Seen[]; shapes: Born[]; faults: number; firstFault: string; ridden: number }

/** The aim of a shape: every field of it that is no place, as written. */
function aimOf(shape: object): string {
  const { x: _x, y: _y, x0: _x0, y0: _y0, x1: _x1, y1: _y1, ...rest } = shape as Record<string, unknown>;
  return JSON.stringify(rest);
}

/**
 * One ride on the real modules: `way` for RIDE steps, a let-go, STAND steps, `tap` for `taps` steps (none
 * where `tap` is null), a let-go, and he stands. Where `way` is null he rides no step before the tap and
 * stands the ride's steps too: the knight whose first ride of the run is the tap, tapping on the same step.
 */
function rideOf(view: string, st: RunStart, way: Steer | null, tap: Steer | null, taps: number): Met {
  const steps: Seen[] = [];
  const shapes: Born[] = [];
  let newest = NONE;
  const rider = new TapRider(way ?? REST, way === null ? NONE : RIDE, way === null ? RIDE + STAND : STAND, tap, taps, (state) => {
    const r = state.rider;
    const fwd = wayForward(state);
    steps.push({ tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, facing: r.facing, fwd: `${fwd.x},${fwd.y}` });
    for (const s of state.shapes) {
      if (s.id <= newest) continue;
      newest = s.id;
      shapes.push({ id: s.id, from: s.from, weapon: s.weapon, form: `${s.form} ${s.phase}`, kind: s.shape.kind, aim: aimOf(s.shape) });
    }
  });
  const name = `${view}, ${way === null ? 'no ride' : `the way ${way.x},${way.y}`}, ${tap === null ? 'no tap' : `a tap to ${tap.x},${tap.y} for ${taps}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: st, capSteps: STEPS });
  return { name, letGoAt: rider.letGoAt, tapAt: rider.tapAt, tapLetGoAt: rider.tapLetGoAt, steps, shapes, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** A tap beside its two knights: the twin who rode the tap's way from the first, and the knight who never tapped. */
interface Trio { name: string; tap: Steer; tapper: Met; twin: Met; never: Met }

/** A first ride of a run that is a tap, beside the twin who rode the tap's way before it. */
interface First { name: string; tap: Steer; first: Met; twin: Met }

/** Every tap of a view of `taps` steps, and every first ride of a run that is such a tap. */
function tapsOf(view: string, st: RunStart, taps: number): { trios: Trio[]; firsts: First[] } {
  const twins = new Map(WAYS.map((way) => [`${way.x},${way.y}`, rideOf(view, st, way, way, taps)] as const));
  const trios: Trio[] = [];
  const firsts: First[] = [];
  for (const way of WAYS) {
    const never = rideOf(view, st, way, null, taps);
    for (const [, turned] of TURNS) {
      const tap = turned(way);
      const tapper = rideOf(view, st, way, tap, taps);
      trios.push({ name: tapper.name, tap, tapper, twin: twins.get(`${tap.x},${tap.y}`)!, never });
    }
    const first = rideOf(view, st, null, way, taps);
    firsts.push({ name: first.name, tap: way, first, twin: twins.get(`${way.x},${way.y}`)! });
  }
  return { trios, firsts };
}

/** The steps of a ride from the tap on: the step after the one its first sample was asked on, and all after. */
function fromTap(m: Met): Seen[] {
  return m.steps.filter((s) => s.tick > m.tapAt);
}

/** The steps of a ride after the tap's let-go. */
function after(m: Met): Seen[] {
  return m.steps.filter((s) => s.tick > m.tapLetGoAt);
}

/** The shapes of a ride born after the tap's let-go. */
function bornAfter(m: Met): Born[] {
  return m.shapes.filter((s) => s.from > m.tapLetGoAt);
}

/** The rides of this file, ridden once at the first asking. */
let ridden: { trios: Trio[]; firsts: First[] } | null = null;
function all(): { trios: Trio[]; firsts: First[] } {
  if (ridden === null) {
    const each = VIEWS.flatMap(([view, st]) => TAPS.map((taps) => tapsOf(view, st, taps)));
    ridden = { trios: each.flatMap((e) => e.trios), firsts: each.flatMap((e) => e.firsts) };
  }
  return ridden;
}
const rides = (): Trio[] => all().trios;

describe('addendum 046, rules 3 and 7, on the real loop: a tap from a standstill turns the knight and his weapon to the tap', () => {
  it('the rides are whole: every tapper rode, stood at rest past the look back, tapped on his two knights\' step, was watched after it, and a weapon struck after it', () => {
    const TRIOS = rides();
    expect(TRIOS.length).toBe(VIEWS.length * TAPS.length * WAYS.length * TURNS.length);
    for (const { name, tapper, twin, never } of TRIOS) {
      for (const m of [tapper, twin, never]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.letGoAt, m.name).not.toBe(NO_TICK);
        expect(m.tapAt, m.name).toBeGreaterThan(m.letGoAt);
        expect(m.tapLetGoAt, m.name).toBeGreaterThan(m.tapAt);
        // A standstill: at the asking of the tap's first sample, and for the look back and a step before it, he is at rest.
        const before = m.steps.filter((s) => s.tick <= m.tapAt).slice(-(STOP + TWO));
        expect(before.length, m.name).toBe(STOP + TWO);
        expect(before.map((s) => s.vel), m.name).toEqual(before.map(() => AT_REST));
      }
      expect([twin.letGoAt, twin.tapAt, twin.tapLetGoAt], name).toEqual([tapper.letGoAt, tapper.tapAt, tapper.tapLetGoAt]);
      expect([never.letGoAt, never.tapAt, never.tapLetGoAt], name).toEqual([tapper.letGoAt, tapper.tapAt, tapper.tapLetGoAt]);
      expect(after(tapper).length, name).toBeGreaterThan(STOP);
      expect(after(tapper).map((s) => s.tick), name).toEqual(after(twin).map((s) => s.tick));
      expect(bornAfter(twin).length, name).toBeGreaterThanOrEqual(TWO);
      // The tap had a way to turn him from: as he stands before it his way is not the twin's.
      const at = tapper.steps.findIndex((s) => s.tick === tapper.tapAt);
      expect(tapper.steps[at]!.dir, name).not.toBe(twin.steps[at]!.dir);
    }
    const struck = TRIOS.map((t) => bornAfter(t.twin).length);
    console.log(`  the tap on the real loop: ${TRIOS.length} taps of ${TAPS.join(' and ')} steps at ${VIEWS.length} views, each beside its twin and the knight who never tapped; he rides ${RIDE} steps and stands ${STAND}, the ride is ${STEPS} steps; shapes born after the tap's let-go ${Math.min(...struck)} to ${Math.max(...struck)} a ride`);
  });

  it('rule 3: from the step after the tap\'s first on, through his let-go and while he stands, his way is the way of the twin who rode the tap\'s way from the first, to the bit', () => {
    for (const { name, tapper, twin } of rides()) expect(fromTap(tapper).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(fromTap(twin).map((s) => `${s.tick}: ${s.dir}`));
  });

  it('the plan\'s l.92: every weapon\'s shape born after the tap\'s let-go has the form and the aim of the twin\'s shape of the same id', () => {
    for (const { name, tapper, twin } of rides()) expect(bornAfter(tapper), name).toEqual(bornAfter(twin));
  });

  it('rule 3: the first ride of a run, however short, turns him to its way, and his weapon strikes as the twin\'s who rode that way before', () => {
    const FIRSTS = all().firsts;
    expect(FIRSTS.length).toBe(VIEWS.length * TAPS.length * WAYS.length);
    const before = new Set<string>();
    let turned = NONE;
    for (const { name, first, twin } of FIRSTS) {
      expect(first.ridden, name).toBe(STEPS);
      expect([first.tapAt, first.tapLetGoAt], name).toEqual([twin.tapAt, twin.tapLetGoAt]);
      // He never rode before it: at every step up to the tap's first he is at rest, the way of the run's start.
      const still = first.steps.filter((s) => s.tick <= first.tapAt);
      expect(still.length, name).toBeGreaterThan(STOP);
      expect(still.map((s) => s.vel), name).toEqual(still.map(() => AT_REST));
      for (const s of still) before.add(s.dir);
      expect(fromTap(first).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(fromTap(twin).map((s) => `${s.tick}: ${s.dir}`));
      expect(bornAfter(first), name).toEqual(bornAfter(twin));
      if (!before.has(fromTap(first)[NONE]!.dir)) turned += ONCE;
    }
    // One way for every knight who has not ridden: the run's start.
    expect(before.size).toBe(ONCE);
    // And the taps had a way to turn him from: all but the taps along the start's own way.
    expect(turned).toBe(FIRSTS.length - VIEWS.length * TAPS.length);
    console.log(`  the first ride of a run: ${FIRSTS.length} taps of ${TAPS.join(' and ')} steps; before them every knight stands the way ${[...before].join(' ')}; ${turned} turned him, ${FIRSTS.length - turned} lay along the way he stood`);
  });

  it('the readers: when he stands again the way forward that the Pack Flanker\'s line and the director\'s heading read of a standing knight is the twin\'s', () => {
    for (const { name, tapper, twin } of rides()) {
      const last = after(tapper).length - ONCE;
      expect(after(tapper)[last]!.vel, name).toBe(AT_REST);
      expect(after(twin)[last]!.vel, name).toBe(AT_REST);
      expect(after(tapper)[last]!.fwd, name).toBe(after(twin)[last]!.fwd);
    }
  });

  it('facing_flip_deadzone: from a tap with a part sideways on, the side his picture shows is the twin\'s', () => {
    const TRIOS = rides();
    const sideways = TRIOS.filter((t) => t.tap.x !== NONE);
    const straight = TRIOS.filter((t) => t.tap.x === NONE);
    expect(sideways.length).toBeGreaterThan(straight.length);
    for (const { name, tapper, twin } of sideways) expect(fromTap(tapper).map((s) => s.facing), name).toEqual(fromTap(twin).map((s) => s.facing));
    // NOT ASKED (the rider's marked pick, held by his own file): after a tap straight up or down he keeps the side he has.
    const kept = straight.filter((t) => fromTap(t.tapper).every((s, i) => s.facing === fromTap(t.never)[i]!.facing));
    console.log(`  the side at a tap: the twin's in all ${sideways.length} taps with a part sideways; of the ${straight.length} taps straight up or down, ${kept.length} keep the side of the knight who never tapped (the rider's pick, not asked here)`);
  });

  it('rule 7 and THE RED CONTROL: the knight who never tapped keeps the ride\'s way and his weapon strikes there; no tap is lost, and no tapper\'s weapon strikes as his does', () => {
    const TRIOS = rides();
    let lost = NONE;
    for (const { name, tapper, never } of TRIOS) {
      // The knight who never tapped stands the way he stood before the tap's step, to the ride's end.
      const at = never.steps.findIndex((s) => s.tick === never.tapAt);
      expect(new Set(never.steps.slice(at).map((s) => s.dir)).size, name).toBe(ONCE);
      const last = after(tapper).length - ONCE;
      if (after(tapper)[last]!.dir === after(never)[last]!.dir) lost += ONCE;
      const mine = bornAfter(tapper);
      const his = bornAfter(never);
      expect(mine.map((s) => s.id), name).toEqual(his.map((s) => s.id));
      // Not shape for shape: after a quarter turn that also turns his side, a cut on his other hand may lie
      // where a cut of the other's lies. The two strike two ways, so the lists part.
      expect(mine.map((s) => s.aim), name).not.toEqual(his.map((s) => s.aim));
    }
    console.log(`  no tap is lost: ${lost} of ${TRIOS.length} taps left him the way of the knight who never tapped`);
    expect(lost).toBe(NONE);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    for (const { name, tapper, twin, never } of rides()) {
      for (const m of [tapper, twin, never]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
    for (const { name, first } of all().firsts) expect([name, first.faults, first.firstFault], name).toEqual([name, NONE, '']);
  });
});
