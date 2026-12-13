// THE FIELD OF EVERY LAND OVER A WHOLE LEVEL (the map's row B1, work/PHASE-2-MAP.md l.177: "the field of
// lands 2 to 8 (solids and props by land)", its proof "8 lands ride their level 1 with the field's solids";
// OWED O9). ./lands-ride.test.ts asks the field's clauses for a minute of each land's first level; here the
// same clauses are asked at every tick of that level ridden WHOLE, to its own end, on the modules the game
// holds (src/sim/index.ts, buildModules), at the view a player has: the start names no row, so the field's
// view is the data's own (the whole first levels of tests/sim/integration/land-2-ride.test.ts and its
// fellows ride at a view of 1 by name and hold the bed's guards, not these clauses).
// THE RIDER is the bed's fighter (tests/sim/integration/bed.ts, FightRider: he steers at the nearest body
// and answers a hand, a chest and the prompt), KEPT ALIVE by the contract's own switch of a test
// (RunStart.keptAlive: "the run ends only by its level's own end"), so that the level is ridden to its end
// and not to his death. The seed is the bed's first; the save is not on its first run (a land after the
// first is ridden by a save that cleared the land before).
// ASKED AT EVERY TICK, as in ./lands-ride.test.ts:
//  - no step throws;
//  - the state's solids are of the plan's three classes (BALANCE-feel.md l.321, l.322: Small, Medium, Long),
//    or a solid laid for a time ('barrier': the Sand Ridges of the land that has them, a lord's wall);
//  - the knight's body is in no solid of the level (l.330; a timed solid has its own rule of passing,
//    tests/sim/rider/barriers.test.ts and ridge-ride.test.ts);
//  - every gem, coin and pickup that lies on the ground lies in none of the level's solids the state holds
//    (the free place of a drop: src/sim/field/solids.ts, freePlace). What flies to him is not asked (l.192,
//    l.194: it flies in a straight line, over a rock where one stands between), and so no gem and no coin
//    once the level is cleared: they all fly to him then (the fly-in of the Victory; MEASURED Dec 12, 2026,
//    land 2: asked there, 418 times a gem was over a rock on its way in the level's last ticks).
// AND OVER THE RIDE: it ends by the level's own end before the cap; solids were seen, of more than one of
// the plan's classes, and more of them than at the start (the window is his own); drops lay on the ground.
// WHAT THE MEASURE'S HAND DOES, and nothing else: once a second of the ride it asks the field to lay a gem
// of the smallest worth at the middle of the level's solid nearest the knight, as a body killed against it
// would, so that the clause of the drops is asked on every land whatever his kills come to.
// THE CAP OF STEPS is this file's own and no number of the game: a few of the level's own lengths; a ride
// that has not cleared by then is red.
// A FILE A LAND, so that two lands ride side by side and a red names its land; a file reads its land's
// number from its own name, and the first test of each holds that every land of the data has its file.
// No number of the game is typed here.
import { readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { PROP_CLASSES, buildModules, createSim, levelId, solidGap, solidsOf, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, Solid, SolidClass, State, Vec } from '../../../src/sim/index';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/maps';
import { cellSide } from '../../../src/sim/field/solids';
import { BED_SEEDS, FightRider, data, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from '../rider/ride-limit';

const TWO = 1 + 1;
/** The cap of a ride, in the level's own lengths: the test's own bound (the header). */
const CAP_LENGTHS = TWO * TWO;
/** The most faults kept of one ride, in the order they were met: a ride that is wrong is wrong on many ticks. */
const MOST_FAULTS = TWO * TWO;
const BODY = settingNumber('rider_body_radius_L');
const CLASSES: readonly SolidClass[] = [...PROP_CLASSES, 'barrier'];
/** The level's own end. */
const CLEAR: NonNullable<State['run']['end']>['route'] = 'clear';

const DIR = 'tests/sim/field';
const FILE = /^lands-level-(\d+)\.test\.ts$/;
/** The lands that have a file of this ride, by their numbers, as the folder holds them. */
export const RIDDEN_LANDS: number[] = readdirSync(DIR).map((f) => FILE.exec(f)?.[1]).filter((n): n is string => n !== undefined).map(Number);

/** The number of the land a file of this ride is named for (the file's own URL or path). */
export function landOfFile(url: string): number {
  const found = FILE.exec(url.slice(url.lastIndexOf('/') + 1));
  if (found === null) throw new Error(`${url} is no file of a land's whole level`);
  return Number(found[1]);
}

/** What a whole level's ride showed of the field. */
export interface LandRide {
  steps: number;
  cap: number;
  /** A step threw: its words; else null. */
  thrown: string | null;
  /** The run's named end, or null where the cap of steps came first. */
  end: { route: string; tick: number } | null;
  /** The first few faults, in the order they were met. */
  faults: string[];
  faultCount: number;
  /** The classes of the solids seen. */
  classes: SolidClass[];
  /** How many of the level's own solids the state held after the first step, and how many over the ride. */
  atStart: number;
  seen: number;
  /** The gems the hand laid; the most things that lay on the ground on one tick. */
  laid: number;
  drops: number;
  /** The map's shape at the start. */
  shape: string;
}

/**
 * Ride the first level of a land of the data whole, kept alive, and watch the field at every tick. `row`:
 * a row of the field's view given by the ride's start; not given, the data's own.
 */
export function rideLand(land: (typeof levels)[number], seed: number = BED_SEEDS[0], row?: number): LandRide {
  const id = levelId({ land: land.number, level: land.levels[0]!.level });
  const landStart: RunStart = { ...start, level: id, firstRun: false, keptAlive: true, ...(row === undefined ? {} : { fieldZoomStart: row }) };
  const sim = createSim(landStart, seed, 'computer', buildModules());
  const state = sim.state;
  const small = ((side: number): number => Number.EPSILON * side * side * side * side)(cellSide(sim.ctx));
  const rider = new FightRider();
  const second = ticksOf(1);
  const ride: LandRide = {
    steps: 0, cap: ticksOf(data.level(id).lengthS) * CAP_LENGTHS, thrown: null, end: null, faults: [], faultCount: 0,
    classes: [], atStart: -1, seen: 0, laid: 0, drops: 0, shape: mapShape(state),
  };
  const seenClasses = new Set<SolidClass>();
  const seenIds = new Set<number>();
  const fault = (line: string): void => {
    ride.faultCount += 1;
    if (ride.faults.length < MOST_FAULTS) ride.faults.push(line);
  };
  while (state.run.end === null && ride.steps < ride.cap) {
    let inputs: InputBody[];
    try {
      // The hand: once a second of the ride's steps, where no hand, chest or prompt is open.
      if (ride.steps % second === 0 && state.run.overlay === null) {
        const here = state.rider.pos;
        const far = (q: Solid): number => solidGap(q.shape, here.x, here.y);
        const nearest = solidsOf(state).filter((q) => q.class !== 'barrier').sort((p, q) => far(p) - far(q) || p.id - q.id)[0];
        if (nearest !== undefined) {
          sim.modules.field.place(state, sim.ctx, { kind: 'gem', pos: { x: nearest.shape.x, y: nearest.shape.y }, xp: settingNumber('xp_fodder') });
          ride.laid += 1;
        }
      }
      inputs = rider.inputs(state);
      sim.step(inputs);
    } catch (error) {
      ride.thrown = `step ${ride.steps}, tick ${state.clock.tick}: ${(error as Error).message}`;
      break;
    }
    ride.steps += 1;
    const solids = solidsOf(state);
    // What flies is listed by its id in the field's own part (src/sim/field/index.ts, FieldOwn).
    const own = state.field.own as unknown as { flyGems: readonly number[]; flyCoins: readonly number[] };
    const flyGems = new Set(own.flyGems);
    const flyCoins = new Set(own.flyCoins);
    // At the level's own end every gem and coin flies to him (src/sim/field/index.ts, settle: the fly-in of
    // the Victory), listed or not.
    const lying = state.run.phase === 'live';
    const things: readonly { pos: Vec }[] = [
      ...state.field.gems.filter((g) => lying && !flyGems.has(g.id)),
      ...state.field.coins.filter((c) => lying && !flyCoins.has(c.id)),
      ...state.field.pickups,
    ];
    const here = state.rider.pos;
    for (const s of solids) {
      if (!CLASSES.includes(s.class)) fault(`tick ${state.clock.tick}: solid ${s.id} is of the class ${s.class}`);
      seenClasses.add(s.class);
      if (s.class === 'barrier') continue;
      seenIds.add(s.id);
      const gap = solidGap(s.shape, here.x, here.y, BODY);
      if (!(gap >= -small)) fault(`tick ${state.clock.tick}: the knight is ${-gap} L in solid ${s.id}`);
      for (const t of things) {
        const off = solidGap(s.shape, t.pos.x, t.pos.y);
        if (!(off >= -small)) fault(`tick ${state.clock.tick}: a drop lies ${-off} L in solid ${s.id}`);
      }
    }
    ride.drops = Math.max(ride.drops, things.length);
    if (ride.atStart < 0) ride.atStart = seenIds.size;
  }
  if (state.run.end !== null) ride.end = { route: state.run.end.route, tick: state.run.end.tick };
  ride.classes = [...seenClasses];
  ride.seen = seenIds.size;
  return ride;
}

/** The tests of one land: the file is named for the land's number (landOfFile). */
export function landLevel(url: string): void {
  // The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
  vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });
  const number = landOfFile(url);

  describe(`the field over the whole first level of land ${number}, on the real modules, at the data's own view`, () => {
    const land = levels.find((l) => l.number === number);

    it('the land is one of the data; every land of the data has its file and no file is of another; the field and the rider are the real ones', () => {
      expect(land).toBeDefined();
      expect([...RIDDEN_LANDS].sort((a, b) => a - b)).toEqual(levels.map((l) => l.number).sort((a, b) => a - b));
      expect(realModules()).toContain('field');
      expect(realModules()).toContain('rider');
      expect(start.fieldZoomStart).toBeUndefined();
    });

    it(`land ${number}, its first level to its own end: no throw; at every tick the solids are of the plan's classes, the knight is in none, and no drop lies in one`, () => {
      const ride = rideLand(land!);
      expect(ride.shape).toBe(OPEN_FIELD);
      expect(ride.thrown).toBeNull();
      expect([ride.faultCount, ride.faults]).toEqual([0, []]);
      // The level's own end, before the cap.
      expect(ride.end?.route).toBe(CLEAR);
      expect(ride.steps).toBeLessThan(ride.cap);
      // Solids were seen, of more than one of the plan's classes, and more of them than the state held after
      // the first tick: the field went with him.
      expect(PROP_CLASSES.filter((c) => ride.classes.includes(c)).length).toBeGreaterThan(1);
      expect(ride.atStart).toBeGreaterThan(0);
      expect(ride.seen).toBeGreaterThan(ride.atStart);
      expect(ride.laid).toBeGreaterThan(0);
      expect(ride.drops).toBeGreaterThan(0);
      // What the ride was, for the one who reads the log; no clause.
      console.log(`land ${number}: ${ride.steps} steps of a cap of ${ride.cap}; ended ${ride.end?.route} at tick ${ride.end?.tick}; solids ${ride.atStart} at the start, ${ride.seen} over the ride, classes ${[...ride.classes].sort().join(' ')}; ${ride.laid} gems laid by the hand; at most ${ride.drops} things on the ground`);
    });
  });
}
