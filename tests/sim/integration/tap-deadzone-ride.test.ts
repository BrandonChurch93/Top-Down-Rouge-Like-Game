// A TAP INSIDE THE DEAD ZONE OF HIS PICTURE ON THE REAL LOOP (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md,
// rule 3: "a tap from a standstill turns him to the tap", and rule 7: "No tap is lost"; row O1940 of
// work/OWED.md). His picture has two sides and turns only where the input's part sideways passes
// facing_flip_deadzone (game-plan/BALANCE-feel.md l.263: "Visual facing flips left/right only when horizontal
// input exceeds" it; l.519: "Horizontal input needed to flip 3/4 sprite left or right"). A thumb that taps up
// or down is seldom dead straight: it leans a little to one side. tests/sim/integration/tap-ride.test.ts
// holds the taps of the grid's eight ways and names "a tap inside the dead zone" NOT HELD. Held here where
// every module is the real one, on the bed's first level: the knight rides a way with a part sideways, lets
// go, stands, and taps a way whose part sideways leans AGAINST the side he shows and is the most the dead
// zone holds. Each such tap stands beside three knights: its TWIN, who rode the tap's way from the first,
// stood the same steps and tapped the same; the knight who NEVER TAPPED; and the knight who tapped ONE PART
// OF THE GRID MORE sideways. One clause a test:
//   rule 3, "a tap from a standstill turns him to the tap": from the step after the tap's first on, through
//     his let-go and while he stands, his way is the twin's to the bit, though his picture does not turn;
//   the plan's l.92 (game-plan/GAME-PLAN-systems.md), "Forward weapons use it": every weapon's shape born
//     after the tap's let-go has the form and the aim of the twin's shape of the same id, though the twin
//     shows the other side: the side of his picture is no part of where his weapon strikes;
//   BALANCE-feel.md l.263: from the tap on his picture shows the side he rode with, the side of the knight
//     who never tapped;
//   the same line, and THE CONTROL OF THE EDGE: one part of the grid more sideways and his picture turns
//     on the tap's first step, while his weapon strikes as near the tapper's as that part turns it (not
//     asked: counted and said);
//   the readers (the addendum, What is UNKNOWN): when he stands again the contract's wayForward of the
//     state is the twin's;
//   rule 7, "No tap is lost", and THE RED CONTROL: the knight who never tapped keeps the ride's way; no
//     tapper stands his way, and no tapper's weapon strikes as his does;
//   and the bed's guards on every such ride.
// THE TAPS, each with its part sideways against the side he shows: a steep tap up and a steep tap down (the
// grid's whole part up or down, the dead zone's most sideways), and a light tap level (the dead zone's most
// sideways and nothing else: the least lean a controller's stick sends, src/app/inputs/gamepad.ts, where
// gamepad_deadzone is facing_flip_deadzone's own figure; the first test asks that it is). Each for one step
// and for the whole look back, rider_stop_s.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE).
// NOT HELD HERE: the page's own stick (tests/app holds what it sends); rule 3's first ride after a carry
// (tests/sim/integration/carry-ride.test.ts); a real thumb.
// No number of the game is typed: the times and the dead zone are settings, the ways are sums of the
// steer's own grid, the seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, ZOOM_NONE, ticksOf, wayForward } from '../../../src/sim/index';
import type { InputBody, RunStart } from '../../../src/sim/index';
import { BED_SEEDS, TapRider, bedRun, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The look back of the let-go's rule, in his steps (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The steps he rides before he lets go: twice his time to full ride and to a halt. */
const RIDE = TWO * (ticksOf(settingNumber('rider_accel_s')) + STOP);
/** The steps he stands before the tap: as long as he rode. */
const STAND = RIDE;
/** The steps of a ride of this file: half the time of the first caption. A bound, not a figure of the rule. */
const STEPS = ticksOf(settingNumber('teach_ride_caption_s')) / TWO;
/** The most sideways the dead zone of his picture holds, on the steer's grid: the rider turns him only past it. */
const EDGE = Math.floor(settingNumber('facing_flip_deadzone') * STEER_GRID);
/** The ways of the grid with a part sideways: each a sum of whole parts of STEER_GRID. He shows the side he rides to. */
const WAYS: readonly Steer[] = [-STEER_GRID, STEER_GRID]
  .flatMap((x) => [-STEER_GRID, NONE, STEER_GRID].map((y): Steer => ({ type: 'steer', x, y })));
/** The taps of a way: `side` parts sideways against the side he shows, and up, down or level. */
const LEANS: readonly (readonly [string, number])[] = [['steep up', -STEER_GRID], ['steep down', STEER_GRID], ['light and level', NONE]];
const tapOf = (way: Steer, side: number, lean: number): Steer => ({ type: 'steer', x: -Math.sign(way.x) * side, y: lean });
/** The lengths of a tap: the least, one step, and the whole look back. */
const TAPS: readonly number[] = [ONCE, STOP];
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', { ...start, keptAlive: true }],
  ['a view of 1', { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE }],
];
/** A knight at rest, as his velocity is written here. */
const AT_REST = `${NONE},${NONE}`;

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

/** One ride on the real modules: `way` for RIDE steps, a let-go, STAND steps, `tap` for `taps` steps (none where `tap` is null), a let-go, and he stands. */
function rideOf(view: string, st: RunStart, way: Steer, tap: Steer | null, taps: number): Met {
  const steps: Seen[] = [];
  const shapes: Born[] = [];
  let newest = NONE;
  const rider = new TapRider(way, RIDE, STAND, tap, taps, (state) => {
    const r = state.rider;
    const fwd = wayForward(state);
    steps.push({ tick: state.clock.tick, dir: `${r.dir.x},${r.dir.y}`, vel: `${r.vel.x},${r.vel.y}`, facing: r.facing, fwd: `${fwd.x},${fwd.y}` });
    for (const s of state.shapes) {
      if (s.id <= newest) continue;
      newest = s.id;
      shapes.push({ id: s.id, from: s.from, weapon: s.weapon, form: `${s.form} ${s.phase}`, kind: s.shape.kind, aim: aimOf(s.shape) });
    }
  });
  const name = `${view}, the way ${way.x},${way.y}, ${tap === null ? 'no tap' : `a tap to ${tap.x},${tap.y} for ${taps}`}`;
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: st, capSteps: STEPS });
  return { name, letGoAt: rider.letGoAt, tapAt: rider.tapAt, tapLetGoAt: rider.tapLetGoAt, steps, shapes, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps };
}

/** A tap inside the dead zone beside its three: the twin, the knight who never tapped, and the knight who tapped one part more sideways. */
interface Four { name: string; way: Steer; tap: Steer; tapper: Met; twin: Met; never: Met; over: Met }

/** Every tap of a view of `taps` steps, each beside its three. */
function foursOf(view: string, st: RunStart, taps: number): Four[] {
  const fours: Four[] = [];
  for (const way of WAYS) {
    const never = rideOf(view, st, way, null, taps);
    for (const [, lean] of LEANS) {
      const tap = tapOf(way, EDGE, lean);
      fours.push({ name: '', way, tap, tapper: rideOf(view, st, way, tap, taps), twin: rideOf(view, st, tap, tap, taps), never, over: rideOf(view, st, way, tapOf(way, EDGE + ONCE, lean), taps) });
      fours[fours.length - ONCE]!.name = fours[fours.length - ONCE]!.tapper.name;
    }
  }
  return fours;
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
let ridden: Four[] | null = null;
function rides(): Four[] {
  ridden ??= VIEWS.flatMap(([view, st]) => TAPS.flatMap((taps) => foursOf(view, st, taps)));
  return ridden;
}

describe('addendum 046, rule 3, on the real loop: a tap whose part sideways is inside the dead zone of his picture turns the knight and his weapon, and not his picture', () => {
  it('the rides are whole: the dead zone has room on the grid, every knight rode, stood at rest past the look back and tapped on the same step, and a weapon struck after it', () => {
    const FOURS = rides();
    expect(FOURS.length).toBe(VIEWS.length * TAPS.length * WAYS.length * LEANS.length);
    // The edge is on the grid and inside it, and the least lean a controller's stick sends reaches it.
    expect(EDGE).toBeGreaterThan(NONE);
    expect(EDGE + ONCE).toBeLessThan(STEER_GRID);
    expect(Math.round(settingNumber('gamepad_deadzone') * STEER_GRID)).toBe(EDGE);
    for (const { name, way, tap, tapper, twin, never, over } of FOURS) {
      for (const m of [tapper, twin, never, over]) {
        expect(m.ridden, m.name).toBe(STEPS);
        expect(m.letGoAt, m.name).not.toBe(NO_TICK);
        expect([m.letGoAt, m.tapAt, m.tapLetGoAt], m.name).toEqual([tapper.letGoAt, tapper.tapAt, tapper.tapLetGoAt]);
        expect(m.tapAt, m.name).toBeGreaterThan(m.letGoAt);
        expect(m.tapLetGoAt, m.name).toBeGreaterThan(m.tapAt);
        // A standstill: at the asking of the tap's first sample, and for the look back and a step before it, he is at rest.
        const before = m.steps.filter((s) => s.tick <= m.tapAt).slice(-(STOP + TWO));
        expect(before.map((s) => s.vel), m.name).toEqual(Array.from({ length: STOP + TWO }, () => AT_REST));
      }
      // The tap leans against the side he shows, and he shows the side he rode to.
      const at = tapper.steps.findIndex((s) => s.tick === tapper.tapAt);
      expect(tapper.steps[at]!.facing, name).toBe(Math.sign(way.x));
      expect(Math.sign(tap.x), name).toBe(-Math.sign(way.x));
      // The tap had a way to turn him from: as he stands before it his way is not the twin's.
      expect(tapper.steps[at]!.dir, name).not.toBe(twin.steps[at]!.dir);
      expect(after(tapper).length, name).toBeGreaterThan(STOP);
      expect(after(tapper).map((s) => s.tick), name).toEqual(after(twin).map((s) => s.tick));
      expect(bornAfter(twin).length, name).toBeGreaterThanOrEqual(TWO);
    }
    const struck = FOURS.map((f) => bornAfter(f.twin).length);
    console.log(`  the tap inside the dead zone on the real loop: ${FOURS.length} taps of ${TAPS.join(' and ')} steps at ${VIEWS.length} views, ${EDGE} parts of ${STEER_GRID} sideways against the side he shows, each beside its twin, the knight who never tapped and the knight who tapped ${EDGE + ONCE} parts; he rides ${RIDE} steps and stands ${STAND}, the ride is ${STEPS} steps; shapes born after the tap's let-go: ${Math.min(...struck)} to ${Math.max(...struck)} a ride`);
  });

  it('rule 3: from the step after the tap\'s first on, through his let-go and while he stands, his way is the way of the twin who rode the tap\'s way from the first, to the bit', () => {
    for (const { name, tapper, twin } of rides()) expect(fromTap(tapper).map((s) => `${s.tick}: ${s.dir}`), name).toEqual(fromTap(twin).map((s) => `${s.tick}: ${s.dir}`));
  });

  it('the plan\'s l.92: every weapon\'s shape born after the tap\'s let-go has the form and the aim of the twin\'s shape of the same id, though the twin shows the other side in some', () => {
    const FOURS = rides();
    let other = NONE;
    for (const { name, tapper, twin } of FOURS) {
      expect(bornAfter(tapper), name).toEqual(bornAfter(twin));
      const last = after(tapper).length - ONCE;
      if (after(tapper)[last]!.facing !== after(twin)[last]!.facing) other += ONCE;
    }
    // The clause is held where the two pictures differ: the side is no part of where the weapon strikes.
    expect(other).toBeGreaterThan(NONE);
    console.log(`  the side of his picture is no part of his weapon's aim: in ${other} of ${FOURS.length} taps the twin shows the other side and strikes the same`);
  });

  it('BALANCE-feel.md l.263: from a tap whose part sideways is inside facing_flip_deadzone his picture keeps the side he rode with, the side of the knight who never tapped', () => {
    for (const { name, way, tapper, never } of rides()) {
      expect(fromTap(tapper).map((s) => s.facing), name).toEqual(fromTap(tapper).map(() => Math.sign(way.x)));
      expect(fromTap(tapper).map((s) => s.facing), name).toEqual(fromTap(never).map((s) => s.facing));
    }
  });

  it('THE CONTROL OF THE EDGE: one part of the grid more sideways and his picture turns on the tap\'s first step, and stays turned', () => {
    const FOURS = rides();
    let same = NONE;
    for (const { name, way, tapper, over } of FOURS) {
      expect(fromTap(over).map((s) => s.facing), name).toEqual(fromTap(over).map(() => -Math.sign(way.x)));
      // NOT ASKED: where his weapon strikes, one part of the grid further round.
      if (JSON.stringify(bornAfter(over)) === JSON.stringify(bornAfter(tapper))) same += ONCE;
    }
    console.log(`  one part more sideways: his picture turns in all ${FOURS.length}; his weapon's shapes after the tap are the tapper's own in ${same} (not asked: the way is one part of the grid further round)`);
  });

  it('the readers: when he stands again the way forward that the Pack Flanker\'s line and the director\'s heading read of a standing knight is the twin\'s', () => {
    for (const { name, tapper, twin } of rides()) {
      const last = after(tapper).length - ONCE;
      expect(after(tapper)[last]!.vel, name).toBe(AT_REST);
      expect(after(twin)[last]!.vel, name).toBe(AT_REST);
      expect(after(tapper)[last]!.fwd, name).toBe(after(twin)[last]!.fwd);
    }
  });

  it('rule 7 and THE RED CONTROL: the knight who never tapped keeps the ride\'s way and his weapon strikes there; no tap is lost, and no tapper\'s weapon strikes as his does', () => {
    const FOURS = rides();
    let lost = NONE;
    for (const { name, tapper, never } of FOURS) {
      const at = never.steps.findIndex((s) => s.tick === never.tapAt);
      expect(new Set(never.steps.slice(at).map((s) => s.dir)).size, name).toBe(ONCE);
      const last = after(tapper).length - ONCE;
      if (after(tapper)[last]!.dir === after(never)[last]!.dir) lost += ONCE;
      expect(bornAfter(tapper).map((s) => s.id), name).toEqual(bornAfter(never).map((s) => s.id));
      expect(bornAfter(tapper).map((s) => s.aim), name).not.toEqual(bornAfter(never).map((s) => s.aim));
    }
    console.log(`  no tap is lost: ${lost} of ${FOURS.length} taps left him the way of the knight who never tapped`);
    expect(lost).toBe(NONE);
  });

  it('the bed\'s guards find no fault on any of these rides', () => {
    for (const { name, tapper, twin, never, over } of rides()) {
      for (const m of [tapper, twin, never, over]) expect([name, m.faults, m.firstFault], m.name).toEqual([name, NONE, '']);
    }
  });
});
