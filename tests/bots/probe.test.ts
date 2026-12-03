// The probe (bots/probe-rides.ts) over a double of the loop: the words of the command, the levels and the windows
// from the data and config/showcase.json, a throw kept with its file and line while the probe goes on, the
// highest count beside each cap, the sound cues counted through the seam, and the record the gate reads.
// The double's world is made up for the test: its lengths and counts are the test's own.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { CAP_ROW_NAMES, levelId, parseLevelId } from '../../src/sim/contract/index';
import type { CapRowName, LevelId, RunStart, SimData, SimEvent, State } from '../../src/sim/contract/index';
import { SHOWCASE_FILE } from '../../bots/command';
import type { SimApi } from '../../bots/command';
import { MODEL_FILE, RIDER_NAMES, readModelSeeds } from '../../bots/plan';
import {
  CAP_KINDS, EVENT_FORM, FAMILY_COMPUTER, FAMILY_IPAD, PROBE_RECORD, PROBE_RIDER, PROBE_TABLE, capLines, capRowOfFamily, everyLevel, levelsAsked, parseProbeArgs, printProbe,
  gatherRides, probeCommand, probePlan, probeRecordOf, probeResult, probeRide, probeRides, probeSetup, probeWindows, thrownAt,
} from '../../bots/probe-rides';
import type { CueMap, ProbeIo, ProbeRide, WindowRule } from '../../bots/probe-rides';
import { DoubleSim } from './doubles';
import type { DoubleScript } from './doubles';
import { data, read } from './files';

const hz = data.stepHz;
const levels = everyLevel(data);
const first = levels[0]!;
const second = levels[1]!;
const third = levels[2]!;
const windowsOfFile = Object.entries((JSON.parse(read(SHOWCASE_FILE)) as { windows: Record<string, { width?: number; height?: number }> }).windows)
  .filter(([, w]) => typeof w.width === 'number' && typeof w.height === 'number').map(([name]) => name);
const seedFrom = readModelSeeds(read(MODEL_FILE)).value.from;

/** The line of this file a marked throw stands on, read from the file's own text. */
const lineOfMark = (mark: string): number => read('tests/bots/probe.test.ts').split('\n').findIndex((l) => l.includes(`// ${mark}`)) + 1;

/** A made-up window rule: a window whose name holds "phone" is a phone's, "ipad" the iPad's, any other the computer's. */
const rule: WindowRule = {
  shareOf: () => 0,
  familyOf: (name) => (/phone/i.test(name) ? 'upright_phone' : /ipad/i.test(name) ? FAMILY_IPAD : FAMILY_COMPUTER),
  from: 'the test',
};

/** A made-up run of a few seconds with a body or two, one of them an event's for a while. */
const TICKS = 4 * hz;
const body = (state: State, id: number, form: State['enemies'][number]['form']) => {
  // On screen, a quarter of the view's width from its middle.
  const at = { x: state.view.x + state.view.w / 4, y: state.view.y };
  state.enemies.push({ ...({} as State['enemies'][number]), id, owner: 'enemies', form, pos: { ...at }, prev: { ...at }, radius: 0, contact: false, gone: false });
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
    if (t === 0) send({ type: 'bossWarning', tick: t } as SimEvent);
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
  const seen: ProbeRide[] = [];
  const made: ProbeIo = { read, write: (file, text) => void written.set(file, text), progress: (_done, _total, ride) => void seen.push(ride) };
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

describe('the words of the probe', () => {
  it('rides every level in every window by the probe\'s rider on one seed when no word is given', () => {
    expect(parseProbeArgs([])).toEqual({ levels: null, windows: null, rider: PROBE_RIDER, seeds: 1, out: null, jobs: null, part: null });
    expect(RIDER_NAMES).toContain(PROBE_RIDER);
  });

  it('reads the levels, a land, the windows, the rider, the seeds and the file, and refuses a word it does not know', () => {
    expect(parseProbeArgs(['--levels', `${first},${second}`, '--windows', 'a,b', '--rider', RIDER_NAMES[0], '--seeds', '2', '--out', 'x.md']))
      .toEqual({ levels: [first, second], windows: ['a', 'b'], rider: RIDER_NAMES[0], seeds: 2, out: 'x.md', jobs: null, part: null });
    expect(parseProbeArgs(['--jobs', '3', '--part', '1/3'])).toMatchObject({ jobs: 3, part: { index: 1, of: 3 } });
    expect(() => parseProbeArgs(['--jobs', '0'])).toThrow(/whole number/);
    expect(() => parseProbeArgs(['--part', '3/3'])).toThrow(/index below the count/);
    const land = parseLevelId(levels[levels.length - 1]!).land;
    const ofLand = levelsAsked(parseProbeArgs(['--land', String(land)]), data);
    expect(ofLand).toEqual(levels.filter((id) => parseLevelId(id).land === land));
    expect(ofLand.length).toBeGreaterThan(0);
    expect(() => parseProbeArgs(['--land', String(land), '--levels', first])).toThrow(/do not go together/);
    expect(() => parseProbeArgs(['--levels', 'first'])).toThrow();
    expect(() => parseProbeArgs(['--rider', 'some'])).toThrow(/is one of/);
    expect(() => parseProbeArgs(['--seeds', '0'])).toThrow(/whole number/);
    expect(() => parseProbeArgs(['--check'])).toThrow(/no word of the probe/);
    expect(() => parseProbeArgs(['--out'])).toThrow(/needs a value/);
  });

  it('names every level of the data once, in the data\'s order, and refuses a level the data does not hold', () => {
    const count = data.tables.levels.reduce((n, land) => n + land.levels.length, 0);
    expect(levels.length).toBe(count);
    expect(new Set(levels).size).toBe(count);
    expect(levelsAsked(parseProbeArgs([]), data)).toEqual(levels);
    const beyond = levelId({ land: data.tables.levels.length + 1, level: 1 });
    expect(() => levelsAsked(parseProbeArgs(['--levels', beyond]), data)).toThrow(/holds no level/);
  });
});

describe('the windows of the probe', () => {
  it('rides every window of config/showcase.json with the cap row of the family the window rule gives it', () => {
    const windows = probeWindows(simIndex, { read }, data, rule);
    expect(windows.map((w) => w.name)).toEqual(windowsOfFile);
    for (const w of windows) {
      expect(w.capRow).toBe(capRowOfFamily(rule.familyOf(w.name, { width: 0, height: 0 })));
      expect(w.view.w).toBeGreaterThan(0);
      expect(w.view.h).toBeGreaterThan(0);
    }
    // Every row of the contract is ridden by a window of the file.
    for (const row of CAP_ROW_NAMES) expect(windows.some((w) => w.capRow === row)).toBe(true);
  });

  it('gives the three rows of the plan to the families: no touch, computer; the iPad, ipad; any other, phone', () => {
    expect(capRowOfFamily(FAMILY_COMPUTER)).toBe('computer');
    expect(capRowOfFamily(FAMILY_IPAD)).toBe('ipad');
    expect(capRowOfFamily('upright_phone')).toBe('phone');
    expect(capRowOfFamily('sideways_phone')).toBe('phone');
    for (const family of [FAMILY_COMPUTER, FAMILY_IPAD, 'upright_phone']) expect(CAP_ROW_NAMES).toContain(capRowOfFamily(family));
  });

  it('rides the row Computer in every window when no window rule is handed in', () => {
    for (const w of probeWindows(simIndex, { read }, data)) expect(w.capRow).toBe(capRowOfFamily(FAMILY_COMPUTER));
  });
});

describe('a throw', () => {
  it('is kept with its words and the file and line of the first frame in the repo\'s own code', () => {
    let caught: unknown;
    try {
      throw new Error('made up'); // MARK-HERE
    } catch (error) {
      caught = error;
    }
    expect(thrownAt(caught)).toEqual({ message: 'made up', file: 'tests/bots/probe.test.ts', line: lineOfMark('MARK-HERE') });
  });

  it('passes over the frames of node_modules and reads a path of the loader with its query', () => {
    const error = new Error('deep');
    error.stack = ['Error: deep', '    at run (/repo/node_modules/vite/dist/x.js:9:9)', '    at fight (/repo/src/sim/boss/index.ts?t=12:34:5)', '    at step (/repo/src/sim/loop/sim.ts:7:1)'].join('\n');
    expect(thrownAt(error)).toEqual({ message: 'deep', file: 'src/sim/boss/index.ts', line: 34 });
    error.stack = 'Error: deep\n    at run (node:internal/x:1:1)';
    expect(thrownAt(error)).toEqual({ message: 'deep', file: null, line: null });
    expect(thrownAt('a word')).toEqual({ message: 'a word', file: null, line: null });
  });
});

describe('one ride of the probe', () => {
  const setup = probeSetup(sims, { read }, PROBE_RIDER, cues, 'abc1234');
  const window = probeWindows(simIndex, { read }, data, rule)[0]!;

  it('rides a level to its end: the end, the counts, the cues and the highest count beside each cap', () => {
    const ride = probeRide(setup, first, window, seedFrom);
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
  });

  it('keeps a throw of the start and a throw of a step, with what the ride had counted', () => {
    const atStart = probeRide(setup, second, window, seedFrom);
    expect(atStart.end).toBeNull();
    expect(atStart.thrown).toEqual({ message: 'the made-up start is refused', file: 'tests/bots/probe.test.ts', line: lineOfMark('MARK-START') });
    expect(atStart.events).toEqual({});
    const inStep = probeRide(setup, third, window, seedFrom);
    expect(inStep.end).toBeNull();
    expect(inStep.thrown).toEqual({ message: 'the made-up step is refused', file: 'tests/bots/probe.test.ts', line: lineOfMark('MARK-STEP') });
    expect(inStep.waveS).toBe(1);
    expect(inStep.cues).toEqual({ [`begin ${third}`]: 1 });
    // Its two laid bodies were counted before the throw; no body of an event came.
    expect(inStep.most).toEqual({ ordinary: 2, event: null });
  });

  it('says so when the tree gives no loop', () => {
    const { createSim: _none, ...bare } = sims;
    void _none;
    expect(probeRide(probeSetup(bare, { read }, PROBE_RIDER), first, window, seedFrom).thrown!.message).toMatch(/no createSim/);
  });
});

describe('the probe', () => {
  const asked: LevelId[] = [first, second, third, levels[levels.length - 1]!];
  const run = () => {
    const files = io();
    const result = probeCommand(parseProbeArgs(['--levels', asked.join(','), '--out', PROBE_TABLE]), sims, files.made, { buildCommit: 'abc1234', rules: 'The rules of the test.', windowRule: rule, cues });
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
    expect(written.get(PROBE_TABLE)).toBe(result.text);
  });

  it('prints one line a level with its end or its throw, the throw\'s file and line', () => {
    for (const id of asked) expect(lines.filter((l) => l.startsWith(`| ${id} |`)).length).toBe(1);
    expect(lines.find((l) => l.startsWith(`| ${first} |`))).toContain('clear at');
    const threw = lines.find((l) => l.startsWith(`| ${second} |`))!;
    expect(threw).toContain('THROWS at');
    expect(threw).toContain(`the made-up start is refused (tests/bots/probe.test.ts l.${lineOfMark('MARK-START')})`);
    expect(lines.find((l) => l.startsWith(`| ${third} |`))).toContain(`the made-up step is refused (tests/bots/probe.test.ts l.${lineOfMark('MARK-STEP')})`);
    expect(result.text).toContain(`${asked.length - 2} of ${asked.length} levels reach an end in every ride`);
    // The throws are gathered by their place.
    expect(lines.filter((l) => l.startsWith('| tests/bots/probe.test.ts l.')).length).toBe(2);
  });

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
      expect(lines.some((l) => l.startsWith(`| ${c.row} | ${c.kind === 'ordinary' ? `cap_${c.row}` : `cap_event_${c.row}`} | ${c.cap} | ${c.highest} |`))).toBe(true);
    }
  });

  it('says a cap is not measured when no ride of its row saw a step of its kind, and NO when a count passes it', () => {
    const none = capLines([], data);
    expect(none.every((c) => c.highest === null && c.level === null)).toBe(true);
    const row = CAP_ROW_NAMES[0];
    const over: ProbeRide = { ...result.rides[0]!, capRow: row, most: { ordinary: data.capRow(row).ordinary + 1, event: null } };
    const text = printProbe({ rides: [over], levels: [over.level], windows: probeWindows(simIndex, { read }, data, rule).filter((w) => w.name === over.window), data, rider: PROBE_RIDER, seedFrom, seeds: 1, buildCommit: '', rules: '', eventTypes: [] });
    expect(text).toContain(`| ${row} | cap_${row} | ${data.capRow(row).ordinary} | ${data.capRow(row).ordinary + 1} | ${over.level}, ${over.window} | NO |`);
    expect(text).toContain(`| ${row} | cap_event_${row} | ${data.capRow(row).event} | not seen | - | not measured |`);
    expect(text).toContain('No map of the sound cues was handed to the probe');
  });

  it('prints the count of every sound cue fired, the cues not reached and the cues the list lacks (M10)', () => {
    const ended = result.rides.filter((r) => r.end !== null).length;
    expect(lines).toContain(`| kill | ${ended * (TICKS / hz)} | ${ended} |`);
    expect(lines).toContain(`| begin ${first} | ${windowsOfFile.length} | ${windowsOfFile.length} |`);
    // A ride that threw in a step keeps the cue of its beginning; one that threw at its start has none.
    expect(lines).toContain(`| begin ${third} | ${windowsOfFile.length} | ${windowsOfFile.length} |`);
    expect(lines.some((l) => l.startsWith(`| begin ${second} |`))).toBe(false);
    expect(result.text).toContain('not reached by any ride (1): never.');
    expect(result.text).toContain('Fired and not in the sound list (1): kill too.');
  });

  it('prints the count of every event of the rules, also one that never fired', () => {
    for (const name of simIndex.EVENT_TYPES) expect(lines.filter((l) => l.startsWith(`| ${name} |`)).length).toBe(1);
    expect(lines).toContain(`| bossWarning | ${result.rides.filter((r) => r.end !== null).length} | ${result.rides.filter((r) => r.end !== null).length} |`);
  });

  it('gives the gate its record: every level once with its end or its error, the cues and the six caps', () => {
    const record = JSON.parse(probeRecordOf(result, { commit: 'c', tree: 't', dataHash: data.hash, table: PROBE_TABLE })) as {
      commit: string; levels: { level: string; end: string | null; error: string | null; file: string | null; line: number | null }[];
      cues: Record<string, number>; caps: { row: string; kind: string; highest: number | null; cap: number; level: string | null }[]; rides: unknown[];
    };
    expect(PROBE_RECORD.startsWith('out/')).toBe(true);
    expect(record.commit).toBe('c');
    expect(record.levels.map((l) => l.level)).toEqual(asked);
    expect(record.levels.find((l) => l.level === first)).toMatchObject({ end: 'clear', error: null });
    expect(record.levels.find((l) => l.level === second)).toMatchObject({ end: null, file: 'tests/bots/probe.test.ts', line: lineOfMark('MARK-START') });
    expect(record.levels.find((l) => l.level === second)!.error).toContain('the made-up start is refused');
    expect(record.cues['kill']).toBe(result.rides.filter((r) => r.end !== null).length * (TICKS / hz));
    expect(record.caps.length).toBe(CAP_ROW_NAMES.length * CAP_KINDS.length);
    for (const c of record.caps) expect(c.cap).toBe(data.number((c.kind === 'ordinary' ? `cap_${c.row}` : `cap_event_${c.row}`) as Parameters<typeof data.number>[0]));
    expect(record.rides.length).toBe(result.rides.length);
  });

  it('gives the same table twice', () => {
    expect(run().result.text).toBe(result.text);
  });

  it('gives the same table when the rides are ridden in shares, side by side, and put back in order', () => {
    const args = parseProbeArgs(['--levels', asked.join(','), '--out', PROBE_TABLE]);
    const options = { buildCommit: 'abc1234', rules: 'The rules of the test.', windowRule: rule, cues };
    const plan = probePlan(args, sims, { read }, options);
    expect(plan.todo.length).toBe(result.rides.length);
    const of = 3;
    // The shares come back as a file gives them: plain data, and the last share first.
    const shares = Array.from({ length: of }, (_, index) => JSON.parse(JSON.stringify(probeRides(plan, { index, of }))) as ProbeRide[]).reverse();
    expect(shares.reduce((n, share) => n + share.length, 0)).toBe(plan.todo.length);
    const again = probeResult(plan, gatherRides(plan, shares), args, sims, io().made, options);
    expect(again.text).toBe(result.text);
    expect(again.rides).toEqual(result.rides);
    expect(() => gatherRides(plan, shares.slice(1))).toThrow(/hold 0 rides/);
    expect(() => gatherRides(plan, [...shares, shares[0]!])).toThrow(/hold 2 rides/);
  });

  it('refuses a window config/showcase.json does not hold', () => {
    expect(() => probeCommand(parseProbeArgs(['--levels', first, '--windows', 'porthole']), sims, io().made)).toThrow(/holds no window "porthole"/);
  });
});
