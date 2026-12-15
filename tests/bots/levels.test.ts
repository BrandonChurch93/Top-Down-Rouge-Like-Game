// The ride of the levels (bots/levels-ride.ts) over a double of the loop: the words of the command, the levels
// and the windows from the data and config/showcase.json, the test rider kept alive and refused by M5's
// command, a throw kept with its file and line while the ride goes on, one line a level with what the ride
// met, the highest count beside each cap, the sound cues counted through the seam, and the record the gate reads.
// The double's world is made up for the test: its lengths and counts are the test's own.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { CAP_ROW_NAMES, levelId, parseLevelId } from '../../src/sim/contract/index';
import type { CapRowName, LevelId, RunStart, SimData, State } from '../../src/sim/contract/index';
import * as botsIndex from '../../bots/index';
import { NO_APP_VIEW } from '../../bots/bar-view';
import { SHOWCASE_FILE, parseArgs } from '../../bots/command';
import type { SimApi } from '../../bots/command';
import { MODEL_FILE, RIDER_NAMES, S_PER_MIN, readModelSeeds } from '../../bots/plan';
import { NO_END_WORDS, STEP_GUARD } from '../../bots/play';
import { show } from '../../bots/table';
import { views } from '../../src/data/index';
import {
  CAP_KINDS, EVENT_FORM, FAMILY_COMPUTER, FAMILY_IPAD, FIGHT_KINDS, LEVELS_RECORD, LEVELS_RIDER, LEVELS_RIDERS, LEVELS_TABLE, NOT_BUILT, NO_ELITE_TIMES, OWN_END, TEST_RIDER, TEST_RIDER_AS,
  NO_END, SAMPLE_FILE, aliveCount, capHolds, capLines, capRowOfFamily, cueReach, everyLevel, fightKind, levelLine, levelsAsked, parseLevelsArgs, planRiderOf, planSampleOf, printLevels, reachedNoEnd, wavesOf, whoseOf,
  gatherRides, levelsCommand, levelsPlan, levelsRecordOf, levelsResult, levelRide, levelRides, levelsSetup, rideWindows, thrownAt,
  cueSums, soundRecordFresh, soundRecordOf, soundSaid,
} from '../../bots/levels-ride';
import type { AliveCount, CueMap, LevelLine, LevelsIo, LevelRide, WindowRule } from '../../bots/levels-ride';
import { DoubleSim, appRule } from './doubles';
import type { DoubleScript } from './doubles';
import { data, read } from './files';
import { LOOP_MS } from './limits';

const hz = data.stepHz;
const levels = everyLevel(data);
const first = levels[0]!;
const second = levels[1]!;
const third = levels[2]!;
const windowsOfFile = Object.entries((JSON.parse(read(SHOWCASE_FILE)) as { windows: Record<string, { width?: number; height?: number }> }).windows)
  .filter(([, w]) => typeof w.width === 'number' && typeof w.height === 'number').map(([name]) => name);
const seedFrom = readModelSeeds(read(MODEL_FILE)).value.from;

/** The line of this file a marked throw stands on, read from the file's own text. */
const lineOfMark = (mark: string): number => read('tests/bots/levels.test.ts').split('\n').findIndex((l) => l.includes(`// ${mark}`)) + 1;

/**
 * The window rule of these tests: the app's own share, view and rule of the bar (tests/bots/doubles.ts; a ride
 * without them throws), with a made-up family: a window whose name holds "phone" is a phone's, "ipad" the
 * iPad's, any other the computer's.
 */
const rule: WindowRule = {
  ...appRule(),
  familyOf: (name) => (/phone/i.test(name) ? 'upright_phone' : /ipad/i.test(name) ? FAMILY_IPAD : FAMILY_COMPUTER),
};

/** A made-up run of a few seconds with a body or two, one of them an event's for a while. */
const TICKS = 4 * hz;
const body = (state: State, id: number, form: State['enemies'][number]['form']) => {
  // On screen, a quarter of the view's width from its middle.
  const at = { x: state.view.x + state.view.w / 4, y: state.view.y };
  // With the two bags every body carries (Enemy.status, Enemy.ai): the ride asks the rules for the births promised while an event's body lives (capKindAt).
  state.enemies.push({ ...({} as State['enemies'][number]), id, owner: 'enemies', form, pos: { ...at }, prev: { ...at }, radius: 0, contact: false, gone: false, status: {}, ai: {} });
};
const script = (more: Partial<DoubleScript> = {}): DoubleScript => ({
  ticks: TICKS,
  route: 'clear',
  lay(state) {
    body(state, 1, 'regular');
    body(state, 2, 'regular');
  },
  each(state, send) {
    const t = state.clock.tick;
    // An event's three bodies come at the first second and leave at the second.
    if (t === hz) for (let i = 0; i < 3; i++) body(state, 10 + i, EVENT_FORM as 'event');
    if (t === 2 * hz) for (const e of state.enemies) if (e.form === EVENT_FORM) e.gone = true;
    // The level's first fight is warned of, locked and killed; an elite arrives in its first slot, twice told.
    if (t === 0) send({ type: 'bossWarning', tick: t, fight: 0, card: 'c' });
    if (t === 1) send({ type: 'ringLocked', tick: t, fight: 0 });
    if (t === 2) send({ type: 'bossKilled', tick: t, fight: 0, card: 'c', last: false });
    if (t === 1 || t === 2) send({ type: 'eliteArrived', tick: t, id: 3, body: 'b', slot: 0 });
    // A hit each tick that would kill a rider no one keeps alive within the run. The double keeps the
    // contract's rule of RunStart.keptAlive as the rider module does: such a hit takes no health under the floor.
    const hit = state.rider.maxHp / (TICKS / 2);
    const floor = state.meta.start.keptAlive === true ? Math.min(state.rider.hp, hit) : 0;
    state.rider.hp = Math.max(floor, state.rider.hp - hit);
    if (state.rider.hp <= 0) throw new Error('the made-up knight is dead');
    if (t % hz === 0) send({ type: 'enemyKilled', tick: t, id: 1, body: 'b', form: 'regular', weapon: null, credit: true, pos: { x: 0, y: 0 } });
  },
  ...more,
});

/** The api of the rules with a double for the loop: each level's double is the test's. */
const api = (make: (start: RunStart, seed: number, capRow: CapRowName, d?: SimData) => DoubleSim): SimApi => ({
  buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
  stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
  createSim: (start, seed, capRow, _modules, options) => make(start, seed, capRow, options?.data),
});
const io = () => {
  const written = new Map<string, string>();
  const seen: LevelRide[] = [];
  const made: LevelsIo = { read, write: (file, text) => void written.set(file, text), progress: (_done, _total, ride) => void seen.push(ride) };
  return { made, written, seen };
};

/** A made-up map of the cues: one at the run's beginning, one for each kill, one the rules can fire and no ride reaches. */
const cues: CueMap = {
  open: (start) => ({ begin: () => [`begin ${start.level}`], event: (event) => (event.type === 'enemyKilled' ? ['kill', 'kill too'] : []) }),
  reachable: ['kill', 'kill too', 'never'],
  list: ['kill', 'never', ...levels.map((id) => `begin ${id}`)],
  from: 'the test',
};

/** The second level throws when its sim is made; the third throws in a step at its first second; every other plays to its end. */
const sims = api((start, seed, capRow, d) => {
  if (start.level === second) throw new Error('the made-up start is refused'); // MARK-START
  return new DoubleSim(start, seed, capRow, script(start.level === third ? {
    each(state) {
      if (state.clock.tick === hz) throw new Error('the made-up step is refused'); // MARK-STEP
    },
  } : {}), d);
});

describe('the words of the ride of the levels', () => {
  it('rides every level in every window by the test rider on one seed when no word is given', () => {
    expect(parseLevelsArgs([])).toEqual({ levels: null, windows: null, rider: LEVELS_RIDER, seeds: 1, out: null, jobs: null, part: null, holds: null });
    expect(LEVELS_RIDER).toBe(TEST_RIDER);
  }, LOOP_MS);

  it('names the test rider apart from the plan\'s riders, and the command of M5\'s table refuses him', () => {
    expect(RIDER_NAMES as readonly string[]).not.toContain(TEST_RIDER);
    expect(LEVELS_RIDERS).toEqual([...RIDER_NAMES, TEST_RIDER]);
    expect(RIDER_NAMES).toContain(TEST_RIDER_AS);
    expect(planRiderOf(TEST_RIDER)).toBe(TEST_RIDER_AS);
    for (const name of RIDER_NAMES) expect(planRiderOf(name)).toBe(name);
    expect(() => parseArgs(['--rider', TEST_RIDER])).toThrow(/--rider takes/);
    expect(parseLevelsArgs(['--rider', TEST_RIDER]).rider).toBe(TEST_RIDER);
  }, LOOP_MS);

  it('reads the levels, a land, the windows, the rider, the seeds and the file, and refuses a word it does not know', () => {
    expect(parseLevelsArgs(['--levels', `${first},${second}`, '--windows', 'a,b', '--rider', RIDER_NAMES[0], '--seeds', '2', '--out', 'x.md']))
      .toEqual({ levels: [first, second], windows: ['a', 'b'], rider: RIDER_NAMES[0], seeds: 2, out: 'x.md', jobs: null, part: null, holds: null });
    expect(parseLevelsArgs(['--jobs', '3', '--part', '1/3'])).toMatchObject({ jobs: 3, part: { index: 1, of: 3 } });
    expect(() => parseLevelsArgs(['--jobs', '0'])).toThrow(/whole number/);
    expect(() => parseLevelsArgs(['--part', '3/3'])).toThrow(/index below the count/);
    const land = parseLevelId(levels[levels.length - 1]!).land;
    const ofLand = levelsAsked(parseLevelsArgs(['--land', String(land)]), data);
    expect(ofLand).toEqual(levels.filter((id) => parseLevelId(id).land === land));
    expect(ofLand.length).toBeGreaterThan(0);
    expect(() => parseLevelsArgs(['--land', String(land), '--levels', first])).toThrow(/do not go together/);
    expect(() => parseLevelsArgs(['--levels', 'first'])).toThrow();
    expect(() => parseLevelsArgs(['--rider', 'some'])).toThrow(/is one of/);
    expect(() => parseLevelsArgs(['--seeds', '0'])).toThrow(/whole number/);
    expect(() => parseLevelsArgs(['--check'])).toThrow(/no word of the ride of the levels/);
    expect(() => parseLevelsArgs(['--out'])).toThrow(/needs a value/);
  }, LOOP_MS);

  it('names every level of the data once, in the data\'s order, and refuses a level the data does not hold', () => {
    const count = data.tables.levels.reduce((n, land) => n + land.levels.length, 0);
    expect(levels.length).toBe(count);
    expect(new Set(levels).size).toBe(count);
    expect(levelsAsked(parseLevelsArgs([]), data)).toEqual(levels);
    const beyond = levelId({ land: data.tables.levels.length + 1, level: 1 });
    expect(() => levelsAsked(parseLevelsArgs(['--levels', beyond]), data)).toThrow(/holds no level/);
  }, LOOP_MS);
});

describe('the windows of the ride', () => {
  it('rides every window of config/showcase.json with the cap row of the family the window rule gives it', () => {
    const windows = rideWindows(simIndex, { read }, data, rule);
    expect(windows.map((w) => w.name)).toEqual(windowsOfFile);
    for (const w of windows) {
      expect(w.capRow).toBe(capRowOfFamily(rule.familyOf(w.name, { width: 0, height: 0 })));
      expect(w.view.w).toBeGreaterThan(0);
      expect(w.view.h).toBeGreaterThan(0);
    }
    // Every row of the contract is ridden by a window of the file.
    for (const row of CAP_ROW_NAMES) expect(windows.some((w) => w.capRow === row)).toBe(true);
  }, LOOP_MS);

  it('gives the three rows of the plan to the families: no touch, computer; the iPad, ipad; any other, phone', () => {
    expect(capRowOfFamily(FAMILY_COMPUTER)).toBe('computer');
    expect(capRowOfFamily(FAMILY_IPAD)).toBe('ipad');
    expect(capRowOfFamily('upright_phone')).toBe('phone');
    expect(capRowOfFamily('sideways_phone')).toBe('phone');
    for (const family of [FAMILY_COMPUTER, FAMILY_IPAD, 'upright_phone']) expect(CAP_ROW_NAMES).toContain(capRowOfFamily(family));
  }, LOOP_MS);

  it('refuses to make the windows, a setup or a plan when no window rule is handed in, or one without the app\'s view and its rule of the bar', () => {
    // Before, such a ride fell without a word to the row Computer and the ground under the plan's share.
    const none = undefined as unknown as WindowRule;
    const { viewOf: _view, bar: _bar, ...bare } = rule;
    void _view;
    void _bar;
    const { bar: _barAlone, ...noBar } = rule;
    void _barAlone;
    for (const handed of [none, bare as WindowRule, noBar as WindowRule]) {
      expect(() => rideWindows(simIndex, { read }, data, handed)).toThrow(NO_APP_VIEW);
      expect(() => levelsSetup(sims, { read }, LEVELS_RIDER, cues, '', handed)).toThrow(NO_APP_VIEW);
      expect(() => levelsPlan(parseLevelsArgs(['--levels', first]), sims, { read }, { windowRule: handed })).toThrow(NO_APP_VIEW);
      expect(() => levelsCommand(parseLevelsArgs(['--levels', first]), sims, io().made, { windowRule: handed, cues })).toThrow(NO_APP_VIEW);
    }
    expect(() => levelsPlan(parseLevelsArgs(['--levels', first]), sims, { read }, undefined as unknown as { windowRule: WindowRule })).toThrow(NO_APP_VIEW);
    // A setup that lost its rule after it was made: the ride names it as its throw, and steps no run.
    const whole = levelsSetup(sims, { read }, LEVELS_RIDER, cues, '', rule);
    const lost = levelRide({ ...whole, windowRule: none }, first, rideWindows(simIndex, { read }, data, rule)[0]!, seedFrom);
    expect(lost.thrown!.message).toContain(NO_APP_VIEW);
    expect(lost.end).toBeNull();
  }, LOOP_MS);
});

describe('a throw', () => {
  it('is kept with its words and the file and line of the first frame in the repo\'s own code', () => {
    let caught: unknown;
    try {
      throw new Error('made up'); // MARK-HERE
    } catch (error) {
      caught = error;
    }
    expect(thrownAt(caught)).toEqual({ message: 'made up', file: 'tests/bots/levels.test.ts', line: lineOfMark('MARK-HERE') });
  }, LOOP_MS);

  it('passes over the frames of node_modules and reads a path of the loader with its query', () => {
    const error = new Error('deep');
    error.stack = ['Error: deep', '    at run (/repo/node_modules/vite/dist/x.js:9:9)', '    at fight (/repo/src/sim/boss/index.ts?t=12:34:5)', '    at step (/repo/src/sim/loop/sim.ts:7:1)'].join('\n');
    expect(thrownAt(error)).toEqual({ message: 'deep', file: 'src/sim/boss/index.ts', line: 34 });
    error.stack = 'Error: deep\n    at run (node:internal/x:1:1)';
    expect(thrownAt(error)).toEqual({ message: 'deep', file: null, line: null });
    expect(thrownAt('a word')).toEqual({ message: 'a word', file: null, line: null });
  }, LOOP_MS);
});

describe('one ride', () => {
  const setup = levelsSetup(sims, { read }, LEVELS_RIDER, cues, 'abc1234', rule);
  const window = rideWindows(simIndex, { read }, data, rule)[0]!;

  it('rides a level to its end: the end, the counts, the cues and the highest count beside each cap', () => {
    const ride = levelRide(setup, first, window, seedFrom);
    expect(ride.thrown).toBeNull();
    expect(ride.end!.route).toBe('clear');
    expect(ride.seed).toBe(seedFrom);
    expect(ride.end!.steps).toBe(TICKS);
    expect(ride.waveS).toBe(TICKS / hz);
    // Two bodies; three more of an event from the first second to the second.
    expect(ride.most).toEqual({ ordinary: 2, event: 5 });
    expect(ride.mostAlive).toBe(5);
    expect(ride.mostAliveS).toBe((hz + 1) / hz);
    expect(ride.mostOnScreen).toBe(5);
    expect(ride.events['enemyKilled']).toBe(TICKS / hz);
    expect(ride.events['runEnded']).toBe(1);
    expect(ride.cues).toEqual({ [`begin ${first}`]: 1, kill: TICKS / hz, 'kill too': TICKS / hz });
    // What of the level the ride met: its ticks, its first fight warned of, locked and killed, one elite slot once.
    expect(ride.ticks).toBe(TICKS);
    expect(ride.fights).toEqual({ warned: [0], met: [0], killed: [0] });
    expect(ride.eliteSlots).toEqual([0]);
  }, LOOP_MS);

  it('says keptAlive in the start of the test rider and of no other (CONTRACT 3, RunStart.keptAlive)', () => {
    const starts: RunStart[] = [];
    const spy: SimApi = {
      ...sims,
      createSim: (start, ...rest) => {
        starts.push(start);
        return sims.createSim!(start, ...rest);
      },
    };
    levelRide(levelsSetup(spy, { read }, LEVELS_RIDER, cues, '', rule), first, window, seedFrom);
    levelRide(levelsSetup(spy, { read }, TEST_RIDER_AS, cues, '', rule), first, window, seedFrom);
    expect(starts.length).toBe(2);
    expect(starts[0]!.keptAlive).toBe(true);
    expect('keptAlive' in starts[1]!).toBe(false);
  }, LOOP_MS);

  it('keeps the test rider alive through a run that kills a rider of the plan, and names that throw of the double', () => {
    const plain = levelRide(levelsSetup(sims, { read }, TEST_RIDER_AS, cues, '', rule), first, window, seedFrom);
    expect(plain.thrown!.message).toBe('the made-up knight is dead');
    expect(plain.ticks).toBeLessThan(TICKS);
    expect(levelRide(setup, first, window, seedFrom).end!.route).toBe(OWN_END);
  }, LOOP_MS);

  it('keeps a throw of the start and a throw of a step, with what the ride had counted', () => {
    const atStart = levelRide(setup, second, window, seedFrom);
    expect(atStart.end).toBeNull();
    expect(atStart.thrown).toEqual({ message: 'the made-up start is refused', file: 'tests/bots/levels.test.ts', line: lineOfMark('MARK-START') });
    expect(atStart.events).toEqual({});
    const inStep = levelRide(setup, third, window, seedFrom);
    expect(inStep.end).toBeNull();
    expect(inStep.thrown).toEqual({ message: 'the made-up step is refused', file: 'tests/bots/levels.test.ts', line: lineOfMark('MARK-STEP') });
    expect(inStep.waveS).toBe(1);
    expect(inStep.cues).toEqual({ [`begin ${third}`]: 1 });
    // Its two laid bodies were counted before the throw; no body of an event came.
    expect(inStep.most).toEqual({ ordinary: 2, event: null });
  }, LOOP_MS);

  it('says so when the tree gives no loop', () => {
    const { createSim: _none, ...bare } = sims;
    void _none;
    expect(levelRide(levelsSetup(bare, { read }, LEVELS_RIDER, undefined, '', rule), first, window, seedFrom).thrown!.message).toMatch(/no createSim/);
  }, LOOP_MS);
});

describe('the ride of the levels', () => {
  const asked: LevelId[] = [first, second, third, levels[levels.length - 1]!];
  const run = () => {
    const files = io();
    const result = levelsCommand(parseLevelsArgs(['--levels', asked.join(','), '--out', LEVELS_TABLE]), sims, files.made, { buildCommit: 'abc1234', rules: 'The rules of the test.', windowRule: rule, cues });
    return { ...files, result };
  };
  const { result, written, seen } = run();
  const lines = result.text.split('\n');

  it('goes on after a throw: every level is ridden in every window, and the throws are counted', () => {
    expect(result.rides.length).toBe(asked.length * windowsOfFile.length);
    expect(seen.length).toBe(result.rides.length);
    expect(result.levels).toEqual(asked);
    expect(result.thrown).toBe(2 * windowsOfFile.length);
    expect(result.levelsEnded).toBe(asked.length - 2);
    for (const r of result.rides) expect(r.end === null).toBe(r.level === second || r.level === third);
    expect(written.get(LEVELS_TABLE)).toBe(result.text);
    expect(result.pass).toBe(false);
  }, LOOP_MS);

  it('prints one line a level: its own end with what the ride met, or `not built` with what throws, its file and line and whose it is', () => {
    for (const id of asked) expect(lines.filter((l) => l.startsWith(`| ${id} |`)).length).toBe(1);
    const cells = (id: LevelId) => lines.find((l) => l.startsWith(`| ${id} |`))!.split(' | ');
    const head = lines.find((l) => l.startsWith('| Level |'))!.split(' | ');
    const cell = (id: LevelId, name: string) => cells(id)[head.findIndex((h) => h.replace(/^\| /, '') === name)]!;
    const facts = data.level(first);
    const kinds = facts.fights.map(fightKind);
    expect(cell(first, 'Seed')).toBe(String(seedFrom));
    expect(cell(first, 'The end')).toMatch(/^the level's own: clear at /);
    expect(cell(first, 'Ticks')).toBe(String(TICKS));
    expect(cell(first, 'Waves met')).toBe(`${wavesOf(facts.lengthS, TICKS / hz).met} of ${wavesOf(facts.lengthS, TICKS / hz).of}`);
    expect(cell(first, 'Elites met')).toBe(facts.eliteTimesS.length === 0 ? NO_ELITE_TIMES : `1 of ${facts.eliteTimesS.length}`);
    // The double locks and kills the level's first fight alone.
    for (const [kind, name] of [['giant', 'Giants'], ['boss', 'Boss'], ['lord', 'Lord']] as const) {
      const of = kinds.filter((k) => k === kind).length;
      const met = kinds[0] === kind ? 1 : 0;
      expect(cell(first, name)).toBe(of === 0 ? 'none in the level' : of === 1 ? (met === 1 ? 'met' : 'not met') : `${met === of ? 'met' : 'not met'}, ${met} of ${of}`);
    }
    expect(cell(first, 'Fights won')).toBe(`1 of ${facts.fights.length}`);
    expect(cell(first, 'Throws')).toBe('0');
    expect(cell(first, 'Sound events fired')).toBe(`3 cues, ${1 + 2 * (TICKS / hz)} times`);
    expect(cell(second, 'The end')).toBe(`${NOT_BUILT} (throws at 0:00)`);
    expect(cell(second, 'Throws')).toBe(`${windowsOfFile.length} of ${windowsOfFile.length} rides`);
    const threw = lines.find((l) => l.startsWith(`| ${second} |`))!;
    expect(threw).toContain(`the made-up start is refused (tests/bots/levels.test.ts l.${lineOfMark('MARK-START')}); ${whoseOf('tests/bots/levels.test.ts')}`);
    expect(lines.find((l) => l.startsWith(`| ${third} |`))).toContain(`the made-up step is refused (tests/bots/levels.test.ts l.${lineOfMark('MARK-STEP')})`);
    expect(result.text).toContain(`${asked.length - 2} of ${asked.length} levels reach their own end (${OWN_END}) in every ride`);
    expect(result.text).toContain(`the TEST RIDER \`${TEST_RIDER}\``);
    // The throws are gathered by their place, with whose the file is.
    expect(lines.filter((l) => l.startsWith('| tests/bots/levels.test.ts l.')).length).toBe(2);
  }, LOOP_MS);

  it('names an end that is not the level\'s own, in the line and under the throws', () => {
    const dies = api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script({ route: 'death' }), d));
    const died = levelsCommand(parseLevelsArgs(['--levels', first]), dies, io().made, { windowRule: rule, cues });
    expect(died.lines[0]).toMatchObject({ level: first, end: 'death', ownEnd: false, error: null, throws: 0 });
    expect(died.lines[0]!.named).toMatch(/^another end: death at /);
    expect(died.text.split('\n').find((l) => l.startsWith(`| ${first} |`))).toContain('| another end: death at ');
    expect(died.text).toContain(`The rides that end another way than the level's own (${windowsOfFile.length}): ${first} in ${windowsOfFile[0]}, death at `);
    expect(died.levelsEnded).toBe(0);
    expect(died.pass).toBe(false);
  }, LOOP_MS);

  it('reads a fight\'s kind from the data: the lord by its flag, a giant by its row, every other a boss; and whose a file is', () => {
    const all = levels.flatMap((id) => data.level(id).fights);
    for (const kind of FIGHT_KINDS) expect(all.some((f) => fightKind(f) === kind)).toBe(true);
    for (const f of all) expect(fightKind(f)).toBe(f.row.lord === true ? 'lord' : f.row.giantOf !== undefined || f.row.who.startsWith('Giant') ? 'giant' : 'boss');
    expect(whoseOf('src/sim/boss/index.ts')).toContain('boss');
    expect(whoseOf('src/sim/enemies/bodies.ts')).toContain('enemies');
    expect(whoseOf('src/sim/loop/sim.ts')).toContain('loop');
    expect(whoseOf(null)).toContain('not known');
    expect(whoseOf('elsewhere/x.ts')).toBe('the owner of elsewhere/x.ts');
  }, LOOP_MS);

  it('counts a wave as a minute of the wave clock, met when the clock ran into it', () => {
    const lengthS = data.level(first).lengthS;
    const all = wavesOf(lengthS, lengthS);
    expect(all.met).toBe(all.of);
    expect(wavesOf(lengthS, 0).met).toBe(0);
    expect(wavesOf(lengthS, 1).met).toBe(1);
    expect(wavesOf(lengthS, lengthS + 1).met).toBe(all.of);
    expect(all.of).toBe(Math.ceil(lengthS / S_PER_MIN));
  }, LOOP_MS);

  it('prints each window beside its cap row and the six caps beside the highest count (M6)', () => {
    for (const name of windowsOfFile) {
      const row = capRowOfFamily(rule.familyOf(name, { width: 0, height: 0 }));
      const line = lines.find((l) => l.startsWith(`| ${name} | ${row} (cap_${row}, cap_event_${row}) |`))!;
      expect(line).toContain(`| ${data.capRow(row).ordinary} | ${data.capRow(row).event} | 5 |`);
    }
    expect(result.caps.length).toBe(CAP_ROW_NAMES.length * CAP_KINDS.length);
    for (const c of result.caps) {
      expect(c.cap).toBe(data.capRow(c.row)[c.kind]);
      expect(c.highest).toBe(c.kind === 'event' ? 5 : 2);
      expect(c.level).toBe(first);
      // No body of a boss and no part in the made-up run: the director's count is every body.
      expect(c).toMatchObject({ laid: c.highest, laidLevel: first, laidWindow: c.window, ofBoss: 0, parts: 0 });
      expect(capHolds(c)).toBe('yes');
      expect(lines.some((l) => l.startsWith(`| ${c.row} | ${c.kind === 'ordinary' ? `cap_${c.row}` : `cap_event_${c.row}`} | ${c.cap} | ${c.highest} |`))).toBe(true);
    }
  }, LOOP_MS);

  it('says a cap is not measured when no ride of its row saw a step of its kind, and FAIL when the count of the director passes it', () => {
    const none = capLines([], data);
    expect(none.every((c) => c.highest === null && c.level === null && c.laid === null && c.laidLevel === null && c.laidWindow === null)).toBe(true);
    expect(none.every((c) => capHolds(c) === 'not measured')).toBe(true);
    const row = CAP_ROW_NAMES[0];
    const over: LevelRide = { ...result.rides[0]!, capRow: row, most: { ordinary: data.capRow(row).ordinary + 1, event: null }, mostDirector: { ordinary: data.capRow(row).ordinary + 1, event: null } };
    const text = printLevels({ rides: [over], levels: [over.level], windows: rideWindows(simIndex, { read }, data, rule).filter((w) => w.name === over.window), data, rider: LEVELS_RIDER, seedFrom, seeds: 1, buildCommit: '', rules: '', eventTypes: [], windowRule: rule });
    expect(text).toContain(`| ${row} | cap_${row} | ${data.capRow(row).ordinary} | ${data.capRow(row).ordinary + 1} | ${over.level}, ${over.window} | 0 | ${data.capRow(row).ordinary + 1} | ${over.level}, ${over.window} | FAIL |`);
    expect(text).toContain(`| ${row} | cap_event_${row} | ${data.capRow(row).event} | not seen | - | - | not seen | - | not measured |`);
    expect(text).toContain('No map of the sound cues was handed to the ride');
  }, LOOP_MS);

  // The lead's mail of Dec 3, 2026, 8:41 PM MT: the two counts of M6 on a made state, a cap's own number of
  // bodies of the enemies and one body of a boss beside them. The cap is read from the data.
  describe('the two counts of M6: the bodies the director counts and every body alive', () => {
    // The row the count was first seen over its cap on (LA7.10, the phone held sideways): the phone's.
    const window = rideWindows(simIndex, { read }, data, rule).find((w) => w.capRow === 'phone')!;
    const cap = data.capRow(window.capRow).ordinary;
    const owned = (state: State, id: number, owner: State['enemies'][number]['owner'], form: State['enemies'][number]['form']) => {
      body(state, id, form);
      state.enemies[state.enemies.length - 1]!.owner = owner;
    };
    /** One ride of a level over a state the test lays, with what the count says of that state as it was laid. */
    const laid = (lay: (state: State) => void) => {
      const seen: AliveCount[] = [];
      const made = api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script({
        lay(state) {
          lay(state);
          seen.push(aliveCount(state));
        },
        each() {},
      }), d));
      const ride = levelRide(levelsSetup(made, { read }, LEVELS_RIDER, undefined, 'abc1234', rule), first, window, seedFrom);
      const line = capLines([ride], data).find((c) => c.row === window.capRow && c.kind === 'ordinary')!;
      const text = printLevels({ rides: [ride], levels: [ride.level], windows: [window], data, rider: LEVELS_RIDER, seedFrom, seeds: 1, buildCommit: '', rules: '', eventTypes: [], windowRule: rule });
      return { ride, counted: seen[0]!, line, text };
    };
    const regulars = (state: State, n: number) => {
      for (let i = 0; i < n; i++) body(state, i + 1, 'regular');
    };

    it('reads a cap of regulars and one body of a boss as the cap by the director, which holds, and prints every body alive beside it', () => {
      const { ride, counted, line, text } = laid((state) => {
        regulars(state, cap);
        owned(state, cap + 1, 'boss', 'boss');
      });
      expect(counted).toEqual({ alive: cap + 1, director: cap, ofBoss: 1, parts: 0, kind: 'ordinary', onScreen: cap + 1 });
      expect(ride.end!.route).toBe('clear');
      expect(ride.most).toEqual({ ordinary: cap + 1, event: null });
      expect(ride.mostDirector).toEqual({ ordinary: cap, event: null });
      expect(ride.beside).toEqual({ ordinary: { ofBoss: 1, parts: 0 }, event: null });
      expect(ride.mostAliveBeside).toEqual({ ofBoss: 1, parts: 0 });
      expect(line).toMatchObject({ highest: cap + 1, cap, laid: cap, ofBoss: 1, parts: 0, level: first, laidLevel: first, laidWindow: window.name });
      // The manager's BUILD-41B, 2 (b) (the lead's mail of Dec 4, 2026, 1:12 AM MT): the director's count is judged; OVER BY THE LETTER is dropped.
      expect(capHolds(line)).toBe('yes');
      expect(text).toContain(`| ${window.capRow} | cap_${window.capRow} | ${cap} | ${cap + 1} | ${first}, ${window.name} | 1 | ${cap} | ${first}, ${window.name} | yes |`);
      expect(text).not.toContain('OVER BY THE LETTER');
      // The window's own line: every body alive, the boss's among them, the director's count, and the verdict by the director's count.
      const own = text.split('\n').find((l) => l.startsWith(`| ${window.name} |`))!;
      expect(own).toContain(`| ${cap + 1} | 1 | ${cap} |`);
      expect(own.trim().endsWith('| within the ordinary cap |')).toBe(true);
    }, LOOP_MS);

    it('reads one regular over the cap as a plain FAIL, a boss beside it or not', () => {
      const { counted, line, text } = laid((state) => {
        regulars(state, cap + 1);
        owned(state, cap + 2, 'boss', 'boss');
      });
      expect(counted).toMatchObject({ alive: cap + 2, director: cap + 1, ofBoss: 1, parts: 0 });
      expect(capHolds(line)).toBe('FAIL');
      expect(text).toContain(`| ${cap + 2} | ${first}, ${window.name} | 1 | ${cap + 1} | ${first}, ${window.name} | FAIL |`);
      expect(capHolds(laid((state) => regulars(state, cap + 1)).line)).toBe('FAIL');
      // The window's own line says the same of the director's count.
      expect(text.split('\n').find((l) => l.startsWith(`| ${window.name} |`))!.trim().endsWith('| over the ordinary cap, within the event cap |')).toBe(true);
    }, LOOP_MS);

    it('reads a cap of regulars alone as held, and a body that is gone as no body', () => {
      const { counted, line } = laid((state) => {
        regulars(state, cap);
        owned(state, cap + 1, 'boss', 'boss');
        state.enemies[state.enemies.length - 1]!.gone = true;
      });
      expect(counted).toMatchObject({ alive: cap, director: cap, ofBoss: 0, parts: 0 });
      expect(capHolds(line)).toBe('yes');
    }, LOOP_MS);

    it('names a part of the enemies beside the director\'s count: it stands in no cap of the director', () => {
      const { ride, counted, line } = laid((state) => {
        regulars(state, cap);
        owned(state, cap + 1, 'enemies', 'part');
        owned(state, cap + 2, 'boss', 'part');
      });
      expect(counted).toMatchObject({ alive: cap + 2, director: cap, ofBoss: 1, parts: 1 });
      expect(ride.beside.ordinary).toEqual({ ofBoss: 1, parts: 1 });
      expect(line).toMatchObject({ highest: cap + 2, laid: cap });
      expect(capHolds(line)).toBe('yes');
    }, LOOP_MS);

    it('counts under the event cap while a body of an event lives', () => {
      const { ride, counted } = laid((state) => {
        regulars(state, cap);
        owned(state, cap + 1, 'enemies', EVENT_FORM as 'event');
        owned(state, cap + 2, 'boss', 'helper');
      });
      expect(counted).toMatchObject({ alive: cap + 2, director: cap + 1, ofBoss: 1, parts: 0, kind: 'event' });
      expect(ride.most).toEqual({ ordinary: null, event: cap + 2 });
      expect(ride.mostDirector).toEqual({ ordinary: null, event: cap + 1 });
      expect(ride.beside).toEqual({ ordinary: null, event: { ofBoss: 1, parts: 0 } });
    }, LOOP_MS);
  });

  it('prints the count of every sound cue fired, the cues not reached and the cues the list lacks (M10)', () => {
    const ended = result.rides.filter((r) => r.end !== null).length;
    expect(lines).toContain(`| kill | ${ended * (TICKS / hz)} | ${ended} |`);
    expect(lines).toContain(`| begin ${first} | ${windowsOfFile.length} | ${windowsOfFile.length} |`);
    // A ride that threw in a step keeps the cue of its beginning; one that threw at its start has none.
    expect(lines).toContain(`| begin ${third} | ${windowsOfFile.length} | ${windowsOfFile.length} |`);
    expect(lines.some((l) => l.startsWith(`| begin ${second} |`))).toBe(false);
    expect(result.text).toContain('not reached by any ride (1): never.');
    expect(result.text).toContain('Fired and not named by the list (1; there must be none): kill too. M10 FAILS.');
    expect(result.cuesOutside).toEqual(['kill too']);
  }, LOOP_MS);

  it('reads the reach of the cues through the sound owner\'s function when it is handed in, and fails on a cue outside the list alone', () => {
    const owners: CueMap = { ...cues, reach: (counts) => ({ notReached: ['owner says never'], outside: Object.keys(counts).filter((cue) => cue === 'kill') }) };
    expect(cueReach({ kill: 1, other: 1 }, owners)).toEqual({ notReached: ['owner says never'], outside: ['kill'] });
    expect(cueReach({ kill: 1 }, undefined)).toEqual({ notReached: null, outside: null });
    // Every level to its own end and every cue in the list: the ride passes; one cue outside: it fails.
    const whole = api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script(), d));
    const inList: CueMap = { ...cues, list: [...cues.list!, 'kill too'] };
    const good = levelsCommand(parseLevelsArgs(['--levels', first]), whole, io().made, { windowRule: rule, cues: inList });
    expect(good.levelsEnded).toBe(1);
    expect(good.cuesOutside).toEqual([]);
    expect(good.pass).toBe(true);
    const bad = levelsCommand(parseLevelsArgs(['--levels', first]), whole, io().made, { windowRule: rule, cues });
    expect(bad.levelsEnded).toBe(1);
    expect(bad.pass).toBe(false);
  }, LOOP_MS);

  it('prints the count of every event of the rules, also one that never fired', () => {
    for (const name of simIndex.EVENT_TYPES) expect(lines.filter((l) => l.startsWith(`| ${name} |`)).length).toBe(1);
    expect(lines).toContain(`| bossWarning | ${result.rides.filter((r) => r.end !== null).length} | ${result.rides.filter((r) => r.end !== null).length} |`);
  }, LOOP_MS);

  it('gives the gate its record: every level once with its line, the cues, the cues outside the list and the six caps', () => {
    const record = JSON.parse(levelsRecordOf(result, { commit: 'c', tree: 't', dataHash: data.hash, table: LEVELS_TABLE })) as {
      commit: string; pass: boolean; levels: LevelLine[]; cues: Record<string, number>; cuesOutside: string[];
      caps: ({ row: string; kind: string; highest: number | null; cap: number; level: string | null; window: string | null; laid: number | null; laidLevel: string | null; laidWindow: string | null } & Record<string, unknown>)[]; rides: unknown[];
    };
    expect(LEVELS_RECORD.startsWith('out/')).toBe(true);
    expect(record.commit).toBe('c');
    expect(record.pass).toBe(false);
    expect(record.levels.map((l) => l.level)).toEqual(asked);
    expect(record.levels).toEqual(result.lines);
    expect(record.levels.find((l) => l.level === first)).toMatchObject({ end: OWN_END, ownEnd: true, named: null, error: null, seed: seedFrom, ticks: TICKS, throws: 0 });
    const refused = record.levels.find((l) => l.level === second)!;
    expect(refused).toMatchObject({ end: null, ownEnd: false, file: 'tests/bots/levels.test.ts', line: lineOfMark('MARK-START'), throws: windowsOfFile.length });
    expect(refused.error).toContain('the made-up start is refused');
    expect(refused.named).toMatch(new RegExp(`^${NOT_BUILT}: the made-up start is refused`));
    expect(levelLine(first, [], data)).toMatchObject({ end: null, ownEnd: false, named: 'not ridden' });
    expect(record.cues['kill']).toBe(result.rides.filter((r) => r.end !== null).length * (TICKS / hz));
    expect(record.cuesOutside).toEqual(['kill too']);
    expect(record.caps.length).toBe(CAP_ROW_NAMES.length * CAP_KINDS.length);
    for (const c of record.caps) expect(c.cap).toBe(data.number((c.kind === 'ordinary' ? `cap_${c.row}` : `cap_event_${c.row}`) as Parameters<typeof data.number>[0]));
    // The gate's reader (the tools' agent's names, the lead's word of Dec 4, 2026, 1:32 AM MT): `laid` beside `highest`, each with its level and window; the names before them are gone.
    for (const c of record.caps) {
      const line = result.caps.find((x) => x.row === c.row && x.kind === c.kind)!;
      expect(c).toMatchObject({ highest: line.highest, level: line.level, window: line.window, laid: line.laid, laidLevel: line.laidLevel, laidWindow: line.laidWindow });
      expect(Object.keys(c).filter((k) => k.startsWith('director'))).toEqual([]);
    }
    expect(record.caps.some((c) => c.laid !== null)).toBe(true);
    expect(record.rides.length).toBe(result.rides.length);
  }, LOOP_MS);

  it('gives the riders\' command M10 from the record: every cue\'s count, the cues never reached, and a failure on a cue outside the list', () => {
    const text = levelsRecordOf(result, { commit: 'c', tree: 't', dataHash: data.hash, table: LEVELS_TABLE, srcTree: 'src-tree' });
    const record = soundRecordOf(text)!;
    expect(record).toMatchObject({ commit: 'c', srcTree: 'src-tree', cuesRead: true, cuesOutside: ['kill too'], cuesNotReached: ['never'], ridesCount: result.rides.length });
    expect(record.cues).toEqual(cueSums(result.rides));
    const said = soundSaid(record);
    const saidLines = said.text.split('\n');
    for (const [cue, n] of Object.entries(cueSums(result.rides))) expect(saidLines).toContain(`| ${cue} | ${n} |`);
    expect(said.text).toContain(LEVELS_RECORD);
    expect(said.text).toContain('not reached by any ride (1): never.');
    expect(said.text).toContain('Fired and not named by the list (1; there must be none): kill too. M10 FAILS.');
    expect(said.pass).toBe(false);
    expect(said.last).toContain(`in ${result.rides.length} rides of the levels, 1 not reached, 1 outside the list`);
    // Every cue in the list: M10 passes, though levels of the ride are not built.
    const inList = soundSaid({ ...record, cuesOutside: [] });
    expect(inList.pass).toBe(true);
    expect(inList.text).toContain('Fired and not named by the list (0; there must be none): none.');
  }, LOOP_MS);

  it('does not say M10 from no record, from a record of another tree of src/, or from a ride that was handed no list', () => {
    expect(soundRecordOf(null)).toBeNull();
    expect(soundRecordOf('not a record')).toBeNull();
    expect(soundRecordOf('{"commit":"c"}')).toBeNull();
    expect(soundSaid(null)).toMatchObject({ pass: false });
    expect(soundSaid(null).text).toContain('M10 is not measured');
    const record = soundRecordOf(levelsRecordOf(result, { commit: 'c', tree: 't', dataHash: data.hash, table: LEVELS_TABLE, srcTree: 'src-tree' }));
    expect(soundRecordFresh(record, 'src-tree')).toBe(true);
    expect(soundRecordFresh(record, 'another')).toBe(false);
    expect(soundRecordFresh(record, '')).toBe(false);
    expect(soundRecordFresh(null, 'src-tree')).toBe(false);
    // A record with no word of the tree of src/ (one made before the field) is of no tree.
    expect(soundRecordFresh(soundRecordOf(levelsRecordOf(result, { commit: 'c', tree: 't', dataHash: data.hash, table: LEVELS_TABLE })), '')).toBe(false);
    const noList = levelsCommand(parseLevelsArgs(['--levels', first]), api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script(), d)), io().made, { windowRule: rule });
    const blind = soundRecordOf(levelsRecordOf(noList, { commit: 'c', tree: 't', dataHash: data.hash, table: null, srcTree: 'src-tree' }))!;
    expect(blind.cuesRead).toBe(false);
    expect(soundSaid(blind)).toMatchObject({ pass: false });
    expect(soundSaid(blind).text).toContain('was handed no list of the sound cues');
  }, LOOP_MS);

  it('is named by the riders\' index beside the band forms', () => {
    expect(botsIndex.soundSaid).toBe(soundSaid);
    expect(botsIndex.LEVELS_RECORD).toBe(LEVELS_RECORD);
    expect(typeof botsIndex.readTargetsMore).toBe('function');
  }, LOOP_MS);

  it('gives the same table twice', () => {
    expect(run().result.text).toBe(result.text);
  }, LOOP_MS);

  it('gives the same table when the rides are ridden in shares, side by side, and put back in order', () => {
    const args = parseLevelsArgs(['--levels', asked.join(','), '--out', LEVELS_TABLE]);
    const options = { buildCommit: 'abc1234', rules: 'The rules of the test.', windowRule: rule, cues };
    const plan = levelsPlan(args, sims, { read }, options);
    expect(plan.todo.length).toBe(result.rides.length);
    const of = 3;
    // The shares come back as a file gives them: plain data, and the last share first.
    const shares = Array.from({ length: of }, (_, index) => JSON.parse(JSON.stringify(levelRides(plan, { index, of }))) as LevelRide[]).reverse();
    expect(shares.reduce((n, share) => n + share.length, 0)).toBe(plan.todo.length);
    const again = levelsResult(plan, gatherRides(plan, shares), args, sims, io().made, options);
    expect(again.text).toBe(result.text);
    expect(again.rides).toEqual(result.rides);
    expect(() => gatherRides(plan, shares.slice(1))).toThrow(/hold 0 rides/);
    expect(() => gatherRides(plan, [...shares, shares[0]!])).toThrow(/hold 2 rides/);
  }, LOOP_MS);

  it('refuses a window config/showcase.json does not hold', () => {
    expect(() => levelsCommand(parseLevelsArgs(['--levels', first, '--windows', 'porthole']), sims, io().made, { windowRule: rule })).toThrow(/holds no window "porthole"/);
  }, LOOP_MS);
});

describe('a ride that reaches no end (the lead\'s word of Dec 4, 2026, 1:48 AM MT: the table holds it as no end and says so in its head line)', () => {
  // The first level's double plays on past the guard of the command; every other plays to its end.
  const guard = data.level(first).lengthS * hz * STEP_GUARD;
  const stands = api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script(start.level === first ? { ticks: guard + 1 } : {}), d));
  const window = windowsOfFile[0]!;
  const stood = levelsCommand(parseLevelsArgs(['--levels', `${first},${second}`, '--windows', window]), stands, io().made, { windowRule: rule, cues });
  const lines = stood.text.split('\n');

  it('is told from a throw of the game: the guard\'s own words, thrown by the command', () => {
    const ride = stood.rides.find((r) => r.level === first)!;
    expect(ride.end).toBeNull();
    expect(ride.thrown!.message).toContain(NO_END_WORDS);
    expect(reachedNoEnd(ride)).toBe(true);
    expect(reachedNoEnd(stood.rides.find((r) => r.level === second)!)).toBe(false);
    // A throw of another kind is no such ride.
    const refused = levelsCommand(parseLevelsArgs(['--levels', second, '--windows', window]), sims, io().made, { windowRule: rule, cues });
    expect(refused.rides[0]!.thrown).not.toBeNull();
    expect(reachedNoEnd(refused.rides[0]!)).toBe(false);
  }, LOOP_MS);

  it('says it in the head line, apart from the throws, and in the level\'s own line', () => {
    expect(stood.text).toContain(`Of ${stood.rides.length} rides, ${stood.rides.length - 1} reach the level's own end, 0 end another way, 0 throw, 1 reach no end within the guard of the command (${NO_END}: ${first} in ${window}).`);
    expect(stood.noEnd).toBe(1);
    expect(stood.thrown).toBe(1);
    const line = lines.find((l) => l.startsWith(`| ${first} |`))!;
    expect(line).toContain(`| ${NO_END} (`);
    expect(line).not.toContain(NOT_BUILT);
    expect(stood.lines.find((l) => l.level === first)).toMatchObject({ ownEnd: false, throws: 1 });
    expect(stood.pass).toBe(false);
  }, LOOP_MS);

  it('writes it in the record the gate reads', () => {
    const record = JSON.parse(levelsRecordOf(stood, { commit: 'c', tree: 't', dataHash: data.hash, table: null })) as { noEnd: { level: string; window: string; seed: number }[]; rides: { level: string; noEnd: boolean }[] };
    expect(record.noEnd).toEqual([{ level: first, window, seed: seedFrom }]);
    expect(record.rides.filter((r) => r.noEnd).map((r) => r.level)).toEqual([first]);
  }, LOOP_MS);
});

describe('the plan\'s own sample of the land rules\' shares (game-plan/ENEMIES-behaviours.md l.535; the manager\'s BUILD-41B, 8 (b))', () => {
  const sample = views.landRuleTargets.review.sampleLevels;
  const window = (JSON.parse(read(SHOWCASE_FILE)) as { windows: Record<string, { width?: number; height?: number }> }).windows;
  const portrait = windowsOfFile.filter((name) => window[name]!.height! > window[name]!.width!);
  // One land's levels: every level the plan samples, and one it does not on each side of the rows' first level.
  const land = parseLevelId(first).land;
  const numbers = levels.filter((id) => parseLevelId(id).land === land).map((id) => parseLevelId(id).level);
  const outside = numbers.filter((n) => !sample.levels.includes(n));
  const asked = [...sample.levels, outside[0]!, outside[outside.length - 1]!].map((n) => levelId({ land, level: n }));
  // The land's rule first acts at the made-up run's second second, on the levels the rows hold for.
  const met = 2 * hz;
  const plays = api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script({
    each(state, send) {
      if (state.clock.tick === met && parseLevelId(start.level).level >= views.landRuleTargets.levels.from) send({ type: 'landRuleMet', tick: met, land });
    },
  }), d));
  const run = levelsCommand(parseLevelsArgs(['--levels', asked.join(',')]), plays, io().made, { windowRule: rule, cues });
  const lines = run.text.split('\n');

  it('reads the sample\'s levels from the plan\'s own words and the portrait windows from the windows\' own sizes', () => {
    expect(sample.raw).toContain(sample.levels.join(', ').replace(/, (\d+)$/, ' and $1'));
    expect(portrait.length).toBeGreaterThan(0);
    expect(portrait.length).toBeLessThan(windowsOfFile.length);
    expect(numbers).toEqual(expect.arrayContaining(sample.levels));
    expect(outside.length).toBeGreaterThan(1);
  }, LOOP_MS);

  it('names as the sample the rides of a portrait window on the levels the plan names, and no other', () => {
    const mine = planSampleOf(run.rides, run.windows);
    expect(mine.map((r) => `${r.level} ${r.window}`).sort()).toEqual(sample.levels.flatMap((n) => portrait.map((w) => `${levelId({ land, level: n })} ${w}`)).sort());
    expect(run.rides.length).toBe(asked.length * windowsOfFile.length);
    expect(mine.length).toBeLessThan(run.rides.length);
  }, LOOP_MS);

  it('prints them under their own heading with the plan\'s words, each with its end and the second the land\'s rule first acted (the lesson, apart)', () => {
    const at = lines.findIndex((l) => l.startsWith('## The plan\'s own sample of the land rules\' shares'));
    expect(at).toBeGreaterThan(0);
    const next = lines.findIndex((l, i) => i > at && l.startsWith('## '));
    const section = lines.slice(at, next === -1 ? lines.length : next);
    expect(section.join('\n')).toContain(`"${sample.raw}"`);
    expect(section.join('\n')).toContain(SAMPLE_FILE);
    const rows = section.filter((l) => l.startsWith('| LA'));
    expect(rows.length).toBe(sample.levels.length * portrait.length);
    for (const n of sample.levels) for (const w of portrait) {
      const row = rows.find((l) => l.startsWith(`| ${levelId({ land, level: n })} in ${w} | ${seedFrom} |`))!;
      expect(row, `${n} ${w}`).toBeDefined();
      expect(row).toContain('| yes |');
      // The second is the ride's own reading of the wave clock at the step the event came in: within a tick of the made-up one.
      const at = run.rides.find((r) => r.level === levelId({ land, level: n }) && r.window === w)!.ruleMetS;
      if (n < views.landRuleTargets.levels.from) expect(at).toBeNull();
      else expect(Math.abs(at! - met / hz)).toBeLessThanOrEqual(1 / hz);
      expect(row).toContain(at === null ? '| never |' : `| ${show(at)} s, in the minute ${Math.floor(at / S_PER_MIN)}:00 to ${Math.floor(at / S_PER_MIN) + 1}:00 |`);
    }
    // A level the plan does not sample stands in no row of it.
    for (const n of outside) expect(rows.some((l) => l.startsWith(`| ${levelId({ land, level: n })} in `))).toBe(false);
  }, LOOP_MS);

  it('says a ride that did not reach the level\'s own end is no full run', () => {
    const dies = api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script({ route: 'death' }), d));
    const died = levelsCommand(parseLevelsArgs(['--levels', levelId({ land, level: sample.levels[0]! }), '--windows', portrait[0]!]), dies, io().made, { windowRule: rule, cues });
    const row = died.text.split('\n').find((l) => l.startsWith(`| ${levelId({ land, level: sample.levels[0]! })} in ${portrait[0]} | ${seedFrom} |`) && l.includes('| NO: '))!;
    expect(row).toBeDefined();
    expect(planSampleOf(died.rides, died.windows).length).toBe(1);
  }, LOOP_MS);

  it('writes the sample in the record: the levels, the windows and each ride with the second its lesson came', () => {
    const record = JSON.parse(levelsRecordOf(run, { commit: 'c', tree: 't', dataHash: data.hash, table: null })) as {
      planSample: { from: string; levels: number[]; windows: string[]; rides: { level: string; window: string; seed: number; full: boolean; ruleMetS: number | null }[] };
      rides: { level: string; window: string; planSample: boolean; ruleMetS: number | null }[];
    };
    expect(record.planSample.levels).toEqual(sample.levels);
    expect(record.planSample.windows).toEqual(portrait);
    expect(record.planSample.from).toContain(SAMPLE_FILE);
    expect(record.planSample.rides.length).toBe(sample.levels.length * portrait.length);
    expect(record.planSample.rides.every((r) => r.full)).toBe(true);
    for (const r of record.rides) {
      const n = parseLevelId(r.level).level;
      expect(r.planSample).toBe(sample.levels.includes(n) && portrait.includes(r.window));
      expect(r.ruleMetS).toBe(run.rides.find((x) => x.level === r.level && x.window === r.window)!.ruleMetS);
      expect(r.ruleMetS === null).toBe(n < views.landRuleTargets.levels.from);
    }
  }, LOOP_MS);
});
