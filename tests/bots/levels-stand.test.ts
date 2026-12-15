// Row O1042 of work/OWED.md, the locked ring's stand count: how long the rider of the levels' ride stays at one
// place while a ring is locked. The measure is the riders' own, as work/reports/riders_builder.md has it since
// Dec 4, 2026 ("8. The locked ring's stand count on the OLD rider": "in each ride, the longest he stayed within
// 0.5 L of one place while a ring was locked", and the rides that hold "a stay of 600 ticks or more"). It was
// taken by a scratch probe that is gone; this file asks that the levels' own ride (bots/levels-ride.ts) takes
// it in every ride and that its table says it, so that every renewal of bots/out/levels.md answers the row.
// The runs are made up (tests/bots/doubles.ts): the place of the rider and the ring are the test's own scene;
// the double moves no rider, so he stands where the test lays him.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { ticksAtRate } from '../../src/sim/contract/index';
import type { CapRowName, RunStart, SimData, State } from '../../src/sim/contract/index';
import type { SimApi } from '../../bots/command';
import { MODEL_FILE, readModelSeeds } from '../../bots/plan';
import { LEVELS_RIDER, bar, everyLevel, levelRide, levelsSetup, printLevels, rideWindows } from '../../bots/levels-ride';
import type { LevelRide, WindowRule } from '../../bots/levels-ride';
import { DoubleSim, appRule } from './doubles';
import { data, read } from './files';
import { LOOP_MS } from './limits';

const hz = data.stepHz;
const first = everyLevel(data)[0]!;
const seedFrom = readModelSeeds(read(MODEL_FILE)).value.from;
const rule: WindowRule = appRule();
const window = rideWindows(simIndex, { read }, data, rule)[0]!;
const r = data.number('boss_arena_radius_L');

/** The measure of the row, in its own words: the half length a stay keeps within, and the seconds of a long stay (600 ticks of the rules' clock as the record counts them). */
const WITHIN_L = 0.5;
const LONG_S = 10;
const LONG = LONG_S * hz;
/** The made-up run: a second before the ring, the long stay and a tick of it more or less, and two seconds after. */
const BEFORE = hz;
const TICKS = BEFORE + LONG + 2 * hz;

/** What a ride tells of its stays, as it is written into a share of the rides (JSON) and read back. */
interface Stand {
  /** The longest stay, in ticks. */
  longest: number;
  /** The stays of the long time or more. */
  long: number;
  /** The ticks ridden with a ring locked. */
  locked: number;
}

type Place = { x: number; y: number };
const HERE: Place = { x: 0, y: 0 };
/** A place a stay cannot hold with `HERE`: twice the half length off. */
const THERE: Place = { x: 2 * WITHIN_L, y: 0 };
/** He rides on: a new place every tick, each a whole stay's reach from the last. */
const riding = (t: number): Place => ({ x: 0, y: 2 * WITHIN_L * (t + 1) });

/** One ride of a made-up run: the ring as `locked` says at each tick, the rider where `place` lays him. */
function ridden(place: (t: number) => Place, locked: (t: number) => boolean | null, run: { data: SimData; ticks: number } = { data, ticks: TICKS }, paused: (step: number) => boolean = () => false): { ride: LevelRide; stand: Stand | undefined; text: string } {
  const made: SimApi = {
    buildData: () => run.data, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
    stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
    createSim: (start: RunStart, seed: number, capRow: CapRowName, _modules: unknown, options?: { data?: SimData }) => pausing(new DoubleSim(start, seed, capRow, {
      ticks: run.ticks,
      route: 'clear',
      each(state: State) {
        const t = state.clock.tick;
        const at = place(t);
        state.rider.pos.x = at.x;
        state.rider.pos.y = at.y;
        const ring = locked(t);
        // A fight with no body yet (enemyId under 0, as in its warning): the rider's mind reads the ring alone.
        state.boss = ring === null ? null : { fight: 0, last: false, card: 'test', enemyId: -1, stage: ring ? 'fight' : 'warning', warningUntil: 0, ring: { x: 0, y: 0, r, locked: ring }, open: false, openUntil: 0, own: {} };
      },
    }, options?.data), paused),
  };
  const ride = levelRide(levelsSetup(made, { read }, LEVELS_RIDER, undefined, 'abc1234', rule), first, window, seedFrom);
  const said = JSON.parse(JSON.stringify(ride)) as { stand?: Stand };
  return { ride, stand: said.stand, text: tableOf([ride], run.data) };
}

const tableOf = (rides: LevelRide[], of: SimData = data): string =>
  printLevels({ rides, levels: [first], windows: [window], data: of, rider: LEVELS_RIDER, seedFrom, seeds: 1, buildCommit: '', rules: '', eventTypes: [], windowRule: rule });

/** The ring locks after the first second and stays locked. */
const lockedAfter = (t: number): boolean | null => (t < BEFORE ? null : true);
/** He stands at `HERE` for `ticks` ticks from the ring's locking, and rides on before and after. */
const stands = (ticks: number) => (t: number): Place => (t >= BEFORE && t < BEFORE + ticks ? HERE : riding(t));

const HEAD = '## The longest stay at one place inside a locked ring (row O1042)';

describe("the locked ring's stand count in the levels' ride (row O1042)", () => {
  it('counts a stay of the long time inside a locked ring: one long stay, the longest of that length, and the ticks ridden in the ring', () => {
    const { ride, stand } = ridden(stands(LONG), lockedAfter);
    expect(ride.thrown).toBeNull();
    expect(stand).toEqual({ longest: LONG, long: 1, locked: TICKS - BEFORE });
  }, LOOP_MS);

  it('counts a stay one tick short as no long stay, and one tick over as one', () => {
    expect(ridden(stands(LONG - 1), lockedAfter).stand).toEqual({ longest: LONG - 1, long: 0, locked: TICKS - BEFORE });
    expect(ridden(stands(LONG + 1), lockedAfter).stand).toEqual({ longest: LONG + 1, long: 1, locked: TICKS - BEFORE });
  }, LOOP_MS);

  it('holds a walk within the half length of the place the stay began at as the same stay, and a step out of it as a new one', () => {
    // To and fro inside the half length, the whole long time: one stay.
    const near: Place = { x: WITHIN_L / 2, y: 0 };
    const within = ridden((t) => (t >= BEFORE && t < BEFORE + LONG ? (t % 2 === 0 ? HERE : near) : riding(t)), lockedAfter);
    expect(within.stand).toEqual({ longest: LONG, long: 1, locked: TICKS - BEFORE });
    // Half the long time at one place and half at another out of its reach: two stays, neither long.
    const half = LONG / 2;
    const moved = ridden((t) => (t >= BEFORE && t < BEFORE + half ? HERE : t >= BEFORE + half && t < BEFORE + LONG ? THERE : riding(t)), lockedAfter);
    expect(moved.stand).toEqual({ longest: half, long: 0, locked: TICKS - BEFORE });
    // A slow walk out of the reach, every step of it inside the reach of the step before: the place of a stay is the place it began at, so he begins a new stay as he leaves its reach.
    const pace = (2 * WITHIN_L) / 3;
    const held = Math.floor(WITHIN_L / pace) + 1;
    const walked = ridden((t) => (t >= BEFORE && t < BEFORE + LONG ? { x: pace * (t - BEFORE), y: 0 } : riding(t)), lockedAfter);
    expect(walked.stand).toEqual({ longest: held, long: 0, locked: TICKS - BEFORE });
  }, LOOP_MS);

  it('counts no stay with no ring and with a ring that is not locked, and a ring that opens ends the stay', () => {
    // He stands the whole ride: no fight at all, then a ring through its warning only.
    expect(ridden(() => HERE, () => null).stand).toEqual({ longest: 0, long: 0, locked: 0 });
    expect(ridden(() => HERE, () => false).stand).toEqual({ longest: 0, long: 0, locked: 0 });
    // He stands the long time at one place, and the ring is open for one tick at its middle: two stays.
    const half = LONG / 2;
    const opened = ridden(stands(LONG), (t) => (t < BEFORE ? null : t === BEFORE + half ? false : true));
    expect(opened.stand).toEqual({ longest: half, long: 0, locked: TICKS - BEFORE - 1 });
  }, LOOP_MS);

  it("says it in the levels' table: a section of its own, a line a window, the level and seed of the longest stay", () => {
    const long = ridden(stands(LONG), lockedAfter);
    const lines = long.text.split('\n');
    expect(lines.filter((l) => l === HEAD)).toHaveLength(1);
    expect(lines).toContain(bar([window.name, 1, 1, 1, 1, LONG, `${first}, seed ${seedFrom}`, TICKS - BEFORE]));
    // The measure is said in the table's own words, with its two numbers.
    const said = lines.slice(lines.indexOf(HEAD)).join('\n');
    expect(said).toContain(`${WITHIN_L} L`);
    expect(said).toContain(`${LONG_S} s (${LONG} ticks)`);
    // No long stay: the line says none, and the longest stay still.
    const short = ridden(stands(LONG - 1), lockedAfter);
    expect(short.text.split('\n')).toContain(bar([window.name, 1, 1, 0, 0, LONG - 1, `${first}, seed ${seedFrom}`, TICKS - BEFORE]));
  }, LOOP_MS);

  it('says of a ride that carries no count (a share of rides written before this count) that it was not counted, and counts it as no stay', () => {
    const { ride } = ridden(stands(LONG), lockedAfter);
    const old = JSON.parse(JSON.stringify(ride)) as LevelRide & { stand?: Stand };
    delete old.stand;
    const lines = tableOf([old]).split('\n');
    expect(lines.filter((l) => l === HEAD)).toHaveLength(1);
    expect(lines).toContain(bar([window.name, 1, 0, '-', '-', '-', '-', '-']));
  }, LOOP_MS);

  // Floor reader 9's word on the cure (Dec 13, 2026): a long stay is counted at the tick the run EQUALS the long
  // time in ticks, so a rate that makes no whole number of them would count no stay as long, and say nothing.
  it("turns the long time to whole ticks by the rules' own rounding (LR86, src/sim/contract/ticks.ts): at a rate that makes no whole number of them a long stay is still counted, and never one shorter than written", () => {
    // At the data's own rate the rounding is the record's count.
    expect(ticksAtRate(LONG_S, hz)).toBe(LONG);
    // A made-up rate, no number of the game: a quarter of a tick a second over the data's.
    const odd = hz + 1 / 4;
    expect(Number.isInteger(LONG_S * odd)).toBe(false);
    const long = ticksAtRate(LONG_S, odd);
    expect(long - 1).toBeLessThan(LONG_S * odd);
    const run = { data: { ...data, stepHz: odd }, ticks: BEFORE + long + 2 * hz };
    const stood = ridden(stands(long), lockedAfter, run);
    expect(stood.ride.thrown).toBeNull();
    expect(stood.stand).toEqual({ longest: long, long: 1, locked: run.ticks - BEFORE });
    expect(stood.text).toContain(`${LONG_S} s (${long} ticks)`);
    // One tick short of the rounded time is no long stay.
    expect(ridden(stands(long - 1), lockedAfter, run).stand).toEqual({ longest: long - 1, long: 0, locked: run.ticks - BEFORE });
  }, LOOP_MS);

  // Row O4265 of the mappers' list, its third lack: a stay is counted by the ticks of the world alone.
  it('counts no step under a pause: a stay one tick short of the long time with a second of pause inside it is no long stay, and the ticks locked are the ticks of the world', () => {
    // A second of steps under a pause, from the step behind the one the stay began on.
    let under = 0;
    const paused = (step: number): boolean => {
      const now = step > BEFORE && step <= BEFORE + hz;
      if (now) under++;
      return now;
    };
    const { ride, stand } = ridden(stands(LONG - 1), lockedAfter, undefined, paused);
    expect(ride.thrown).toBeNull();
    expect(under).toBe(hz);
    expect(stand).toEqual({ longest: LONG - 1, long: 0, locked: TICKS - BEFORE });
  }, LOOP_MS);
});

/** The double with the steps `paused` names made steps under a pause: held as the double holds one (tests/bots/doubles.ts: no tick of the world), and let go behind the step, so the rider's mind sees no pause to answer. A step it does not name is the double's own, untouched. */
function pausing(sim: DoubleSim, paused: (step: number) => boolean): DoubleSim {
  const step = sim.step.bind(sim);
  sim.step = (...given) => {
    const hold = paused(sim.steps);
    if (hold) sim.state.run.pause = { stage: 'menu' };
    const out = step(...given);
    if (hold) sim.state.run.pause = null;
    return out;
  };
  return sim;
}
