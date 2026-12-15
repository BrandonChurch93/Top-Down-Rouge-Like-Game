// A WHOLE LEVEL RIDDEN AT A START VALUE (kit/addenda/032, rule 7: "Each value rides before it is offered. The
// door offers a value only where a test has ridden a whole level at it on each of the four judged windows
// and has held that the ride ends, that the field value never falls and that it ends at 1.00. The rider
// field builder's."; the lead's mail of Dec 5, 2026, 1:35 PM MT, (2): "through the start line, not through
// the setting").
//
// THE FOUR JUDGED WINDOWS are read from the judged rides the repo carries (judged/*.json) of the level of a
// first Ride (JUDGED_LEVEL): the start of each (its level, its window with the HUD's parts, its cap row) and
// its seed, of the seed that all four windows have a ride of on that level. THE VALUES are the rows of the data's list, fieldZoomChoices(data); a data that holds no
// list yet (addendum 032 is not in src/data at this cut) rides the contract's stand-in list
// (tests/sim/contract/field-zoom-data.ts: two closer rows and the window itself, none typed), and a data
// that does not hold the rule's own numbers yet rides the bed's other numbers with the start at 1.00
// (field-zoom-bed.ts). THE RIDER is the bed's, who reads the state as a player reads the screen
// (tests/sim/integration/bed.ts, EveryTickRider): a stored ride's inputs are another ride's steering once
// the start differs, and steer blind. HE IS THE BED'S GATHERER (EveryTickRider with `gathers`: the kiter who
// turns to the nearest gem while no body stands within his look), by the lead's ruling rf55 of Dec 10, 2026,
// 7:49 PM MT: "the whole-level rides of field-zoom-level may ride the gatherer in place of the kiter, that
// bed alone, no other". WHY: rule 7 asks that the ride ENDS, and a level ends by its fights. The kiter seeks
// no gem and flees every body in his look; whether he grows strong enough to fell the first giant is the
// luck of what he rides over, not a thing of the view. On the enemies' builder's head of row O2253 (a
// pack's flankers take sides in turn) the kiter of the wide window at a start of 1 came to the ring with two
// experience, never drew a second weapon, and the giant stood at step 288,000 (floor reader 2's halving and
// the enemies' builder's probes, his mail of 7:42 PM MT: STATED); the game was not at fault. A rider who
// gathers as a player does ends the level on every window and value (MEASURED, Dec 10, 2026, 7:44 to 7:56
// PM MT, on that head joined with the fifth round's cut: 20 rides of 20). What the test was written for
// stands whole: the level is ridden to its own end at every value on every judged window, and every clause
// of the view is asked of every tick as before; no expect is moved. HE IS KEPT ALIVE by the contract's own switch of a test
// (RunStart.keptAlive: "the knight's health never falls under 1, so there is no death and no revive prompt,
// and the run ends only by its level's own end"), so that the level is ridden WHOLE: a ride that dies in
// the first fight ends before the clock's floor is full and says nothing of the level's later half
// (MEASURED, Dec 5, 2026, with addendum 031's numbers and no switch: the bed's rider died in the first ring
// with the field's value at 0.979 on the sideways phone at a start of 0.75).
// THE CAP OF STEPS is this file's own, the bed's cap a few times over: kept alive, a rider whose build came
// out weak is slow in a ring, where the wave clock stands (MEASURED, Dec 5, 2026, addendum 031's numbers,
// the iPad at 0.83: the first boss fell at about tick 87,000 and the level cleared at tick 116,970, over
// the bed's cap of twice the level's ticks; on the sideways phone at 0.75 the level cleared 522 ticks under
// that cap). PICK (kit/addenda/032-the-start-values-a-ride-may-carry.md, rule 7, "that the ride ends": it
// names no bound): four of the bed's caps; a ride that has not cleared by then is red.
// A RING ENDS THE CLOSE VIEW (kit/addenda/033-a-ring-ends-the-close-view.md, rule 7: "Each value rides again.
// The rides of addendum 032, rule 7, are ridden on the rule as changed before a door offers a value"): the
// same whole levels hold besides that a closer start stands at 1.00 by the camera's first tick of the
// level's first ring (the tick after the state first shows it), and that from the end of that ring's ease
// to the level's end no tick shows a zoom under 1.00. ONE EXPECT OF 032's RIDES IS MOVED BY IT: "no tick
// showed closer than the field's value" held on every tick; rule 3 of 033 ("The view shown does not step
// with the field value: the ease into the ring starts from the zoom shown on the tick before") makes the
// view stand under the value through the first ring's ease and nowhere else, and that is what is held now:
// none outside that ease, and inside it fewer ticks than the ease has.
// No number of the game is typed here.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE, fieldZoomChoices, firstRideStart } from '../../../src/sim/contract/index';
import type { CapRowName, ReplayFile, RunStart, SimData, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, stepSeconds } from '../../../src/sim/index';
import { CHOICES, withFieldZoom } from '../contract/field-zoom-data';
import { CAP_STEPS, EveryTickRider } from '../integration/bed';
import { MADE, MADE_HOLDS, OTHER, WINDOWS, dataWith, ticks } from './field-zoom-bed';
import { LEVEL_LIMIT_MS } from './ride-limit';

const TWO = 1 + 1;
/** The ticks of the ring's ease. */
const EASE = ticks(MADE.number('boss_camera_ease_s'));
/** The cap of steps of a level ridden kept alive: four of the bed's caps (the header's PICK). */
export const LEVEL_CAP_STEPS = CAP_STEPS * TWO * TWO;

/** A judged window: the start of its judged ride, its cap row and the seed. */
export interface Judged { name: string; file: string; start: RunStart; capRow: CapRowName; seed: number }

const DIR = 'judged';
const WINDOW = /-seed-(\d+)-(.+)\.json$/;

/**
 * The level these tests mean: the level of a first Ride, the first level of the first land (LA1.1), read
 * from the data by the contract's own start and typed nowhere. The lead's order of Dec 6, 2026, 9:08 AM MT:
 * "JUDGED is ONE ride a window, and it is the ride of the level the test means, named by its level (LA1.1),
 * not by what sorts first; a new judged level must not move it again."
 */
export const JUDGED_LEVEL = firstRideStart().level;

/**
 * The judged windows: ONE ride a window, of the level JUDGED_LEVEL (read from the ride's own start, not from
 * its file's name), of the seed that every window has a ride of on that level (the least such seed). A
 * judged ride of another level is not read: the repo may carry as many as it likes.
 */
export const JUDGED: Judged[] = (() => {
  const all = readdirSync(DIR).filter((f) => WINDOW.test(f)).sort().map((f) => {
    const m = WINDOW.exec(f)!;
    const ride = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')) as ReplayFile;
    return { name: m[2]!, file: `${DIR}/${f}`, start: ride.start, capRow: ride.capRow, seed: ride.seed };
  }).filter((j) => j.start.level === JUDGED_LEVEL);
  const names = [...new Set(all.map((j) => j.name))];
  const seeds = [...new Set(all.map((j) => j.seed))].sort((a, b) => a - b);
  const seed = seeds.find((s) => names.every((n) => all.some((j) => j.name === n && j.seed === s)));
  // One a window: were two files of one window, level and seed ever carried, the first by its name is taken.
  return names.map((n) => all.find((j) => j.name === n && j.seed === seed)).filter((j): j is Judged => j !== undefined);
})();

/** The data the levels are ridden under: the made data's own numbers of the rule where it holds them, and its own list where it holds one. */
export const LEVEL_DATA: SimData = (() => {
  const numbers = MADE_HOLDS ? MADE : dataWith({ ...OTHER, start: ZOOM_NONE });
  return fieldZoomChoices(numbers).length > 0 ? numbers : withFieldZoom({ choices: [...CHOICES] }, numbers);
})();
/** True where the list ridden is the data's own (addendum 032 in src/data), false where it is the stand-in. */
export const LIST_IS_MADE = fieldZoomChoices(MADE).length > 0;
/** The values a ride may give. */
export const VALUES: readonly number[] = fieldZoomChoices(LEVEL_DATA);

/** What a ring fight's start showed. */
export interface RingStart { tick: number; waveS: number; field: number }
/** What a whole level's ride showed. */
export interface LevelRide {
  /** The steps ridden. */
  steps: number;
  /** A step threw: its words; else null. */
  thrown: string | null;
  /** The run's named end, or null where the cap of steps came first. */
  end: { route: string; tick: number } | null;
  /** The field's value at the state's first tick, before any step. */
  first: number;
  /** The field's value after the last step. */
  last: number;
  /** The ticks at which the field's value was under the tick before's. */
  fell: number[];
  /** The ticks at which the field's value was under the start value or over 1.00. */
  out: number[];
  /**
   * The ticks at which the zoom shown was under the field's value (a ring only widens), but for the ticks of
   * the first ring's ease: there the value has stepped to 1.00 and the view shown eases after it (addendum
   * 033, rule 3: "The view shown does not step with the field value"), which `eased` counts.
   */
  under: number[];
  /** The ticks of the first ring's ease at which the zoom shown was under the field's value. */
  eased: number;
  /** The tick at which the field's value first stood at 1.00; -1 where it never did. */
  fullAt: number;
  /** The ticks, after it stood at 1.00, at which the camera kept a key of the rule. */
  keyed: number[];
  /** The start of every ring fight of the ride. */
  rings: RingStart[];
  /** The ticks, from the end of the first ring's ease on, at which the zoom shown was under 1.00 (addendum 033). */
  closer: number[];
}

/**
 * Ride the level of a judged window at a start value given through the start's line, kept alive, to the
 * run's end or this file's cap of steps.
 */
export function rideLevel(j: Judged, value: number, data: SimData = LEVEL_DATA): LevelRide {
  const sim = createSim({ ...j.start, fieldZoomStart: value, keptAlive: true }, j.seed, j.capRow, buildModules(), { data });
  const state = sim.state;
  const rider = new EveryTickRider(j.seed, true);
  const cam = (state.rider.own as unknown as { cam: { field?: number; crowd?: number } }).cam;
  const fieldOf = (): number => cam.field ?? ZOOM_NONE;
  const ride: LevelRide = { steps: 0, thrown: null, end: null, first: fieldOf(), last: fieldOf(), fell: [], out: [], under: [], fullAt: fieldOf() >= ZOOM_NONE ? 0 : -1, keyed: [], rings: [], closer: [], eased: 0 };
  const ease = EASE;
  let inRing = false;
  while (state.run.end === null && ride.steps < LEVEL_CAP_STEPS) {
    try {
      sim.step(rider.inputs(state));
    } catch (error) {
      ride.thrown = `step ${ride.steps}, tick ${state.clock.tick}: ${(error as Error).message}`;
      break;
    }
    ride.steps += 1;
    const field = fieldOf();
    const tick = state.clock.tick;
    if (field < ride.last) ride.fell.push(tick);
    if (field < value || field > ZOOM_NONE) ride.out.push(tick);
    if (ride.fullAt >= 0 && ('field' in cam || 'crowd' in cam)) ride.keyed.push(tick);
    if (ride.fullAt < 0 && field >= ZOOM_NONE) ride.fullAt = tick;
    ride.last = field;
    const ring = state.boss !== null && state.boss.ring !== null && state.boss.stage !== 'dead';
    if (ring && !inRing) ride.rings.push({ tick, waveS: state.clock.wave * stepSeconds(), field });
    inRing = ring;
    if (state.view.zoom < field) {
      // The camera sees a ring on the tick after the state first shows it, and its ease is over that many ticks on.
      if (ride.rings.length > 0 && tick > ride.rings[0]!.tick && tick < ride.rings[0]!.tick + ease) ride.eased += 1;
      else ride.under.push(tick);
    }
    if (ride.rings.length > 0 && tick >= ride.rings[0]!.tick + ease && state.view.zoom < ZOOM_NONE) ride.closer.push(tick);
  }
  if (state.run.end !== null) ride.end = { route: state.run.end.route, tick: state.run.end.tick };
  return ride;
}

/** The level's own end. */
const CLEAR: NonNullable<State['run']['end']>['route'] = 'clear';

/** The test files of this folder that ride a judged window, by the window's name (read by field-zoom-ridden.test.ts too). */
const FILE = /^field-zoom-level-(.+)\.test\.ts$/;
export const RIDDEN_WINDOWS: string[] = readdirSync('tests/sim/rider').map((f) => FILE.exec(f)?.[1]).filter((n): n is string => n !== undefined);

/**
 * The tests of one judged window, a file a window so that the rides of two windows may run side by side:
 * one test a value, each a whole level.
 */
export function levelTests(name: string): void {
  // The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
  vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

  describe(`a whole level at every value a ride may give, on the judged window ${name} (addendum 032, rule 7)`, () => {
    const judged = JUDGED.find((j) => j.name === name);

    it('the window is a judged one; every judged window has its file, and they are as many as the plan\'s windows; the list holds the window itself and a closer row', () => {
      expect(judged).toBeDefined();
      expect([...RIDDEN_WINDOWS].sort()).toEqual(JUDGED.map((j) => j.name).sort());
      expect(JUDGED.length).toBe(WINDOWS.length);
      expect(VALUES).toContain(ZOOM_NONE);
      expect(VALUES.some((v) => v < ZOOM_NONE)).toBe(true);
      for (const v of VALUES) expect(v > 0 && v <= ZOOM_NONE).toBe(true);
    });

    for (const value of VALUES) {
      it(`a start of ${value}${LIST_IS_MADE ? '' : ' (a stand-in row: the data holds no list yet)'}: the ride ends by a named end, the field's value never falls and it ends at 1.00`, () => {
        const ride = rideLevel(judged!, value);
        expect(ride.thrown).toBeNull();
        // The ride ends: by the level's own end (he is kept alive), before the cap of steps.
        expect(ride.end).not.toBeNull();
        expect(ride.end!.route).toBe(CLEAR);
        // It started at the value given, never fell, never left the way from it to 1.00, and no tick showed
        // closer than it, but in the first ring's ease, where the view eases after the value's step (addendum
        // 033, rule 3) and never for more ticks than that ease has.
        expect(ride.first).toBe(value);
        expect(ride.fell).toEqual([]);
        expect(ride.out).toEqual([]);
        expect(ride.under).toEqual([]);
        expect(ride.eased).toBeLessThan(EASE);
        if (value >= ZOOM_NONE) expect(ride.eased).toBe(0);
        // It ends at 1.00: it came there within the ride, and from that tick on the camera keeps no key of the rule.
        expect(ride.fullAt).toBeGreaterThanOrEqual(0);
        expect(ride.last).toBe(ZOOM_NONE);
        expect(ride.keyed).toEqual([]);
        // A closer row asked something: it was not at 1.00 from the first tick.
        if (value < ZOOM_NONE) expect(ride.fullAt).toBeGreaterThan(0);
        // A ring ends the close view (addendum 033, rules 1 and 4): the level has a ring, the value stands at
        // 1.00 by the camera's first tick of the first of them, and no tick after its ease shows closer than 1.00.
        expect(ride.rings.length).toBeGreaterThan(0);
        expect(ride.fullAt).toBeLessThanOrEqual(ride.rings[0]!.tick + 1);
        expect(ride.closer).toEqual([]);
      });
    }
  });
}
