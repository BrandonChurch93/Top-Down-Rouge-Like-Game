// The records the gate may hold a line by (tools/lib/gate-record.mjs; the lead's ruling of Dec 5, 2026,
// 1:08 AM MT on the pick of 1:12 AM): what a record carries, when it stands, what a line held by one says,
// and the probe that rides a part of a record again.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as gate from '../../tools/gate.mjs';
import * as g2 from '../../tools/lib/gate2.mjs';
import * as rec from '../../tools/lib/gate-record.mjs';
import { countsWords, filesOf, heldWords, kindsOf, makeRecord, markLine, probeReplay, probeRides, readHanded, RECORD_FORMAT, RECORD_KINDS, RECORD_LINES, RIDE_KEYS } from '../../tools/lib/gate-record.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT; no test of this file rides the real loop or reads a pack).
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const TREE = 'a'.repeat(40);
const COMMIT = 'c'.repeat(40);
const DATA = 'd'.repeat(64);
const WORDS = ['npm test -- --reporter=default --reporter=json --outputFile.json=out/work/gate/phase-2-tests.json'];
const REPORT = 'out/work/gate/phase-2-tests.json';
const bytes = (s: string) => new TextEncoder().encode(s);
const made = (over: Record<string, unknown> = {}) => makeRecord({
  kind: 'tests', maker: 'scaffold_builder', commit: COMMIT, tree: TREE, dirty: false, dataHash: DATA, node: 'v20.20.2', made: 'Dec 5, 2026, 3:10 AM MT',
  commands: [{ words: WORDS[0], code: 0, lastLine: 'JSON report written', seconds: 2308.2, began: 'Dec 5, 2026, 2:31 AM MT', ended: 'Dec 5, 2026, 3:10 AM MT' }],
  files: [{ path: REPORT, bytes: bytes('{"testResults":[]}') }, { path: 'print/0.txt', bytes: bytes('M7: 47 screens\n') }],
  riddenWith: { GIT_NO_LAZY_FETCH: '1' },
  ...over,
});
const text = (r: unknown) => `${JSON.stringify(r)}\n`;
const ask = (r: unknown, over: Record<string, unknown> = {}) => readHanded({ kind: 'tests', path: '/tmp/tests.json', text: typeof r === 'string' ? r : text(r), tree: TREE, dataHash: DATA, commands: WORDS, files: [REPORT, 'print/0.txt'], ...over });

describe('a record of the gate', () => {
  it('carries the nine things: commit, tree, dirty, data hash, each command word for word with its exit code and last line, the clock and node, and the run\'s own files', () => {
    const r = made();
    expect(r).toMatchObject({ format: RECORD_FORMAT, kind: 'tests', maker: 'scaffold_builder', commit: COMMIT, tree: TREE, dirty: false, dataHash: DATA, node: 'v20.20.2', made: 'Dec 5, 2026, 3:10 AM MT' });
    expect(r.commands).toEqual([{ words: WORDS[0], code: 0, lastLine: 'JSON report written', seconds: 2308.2, began: 'Dec 5, 2026, 2:31 AM MT', ended: 'Dec 5, 2026, 3:10 AM MT' }]);
    expect(r.files.map((f: { path: string }) => f.path)).toEqual([REPORT, 'print/0.txt']);
    expect(r.files[0].bytes).toBe(18);
    expect(r.files[0].sha256).toBe(createHash('sha256').update('{"testResults":[]}').digest('hex'));
    expect(typeof r.files[0].gzip).toBe('string');
  });

  it('carries the folder of the maker\'s clone, from which a report of the tests names its files', () => {
    expect(made().root).toBeNull();
    expect(made({ root: '/home/maker/dusk-knight' }).root).toBe('/home/maker/dusk-knight');
  });

  it('gives its files back byte for byte', () => {
    const files = filesOf(made());
    expect(new TextDecoder().decode(files.get(REPORT))).toBe('{"testResults":[]}');
    expect(new TextDecoder().decode(files.get('print/0.txt'))).toBe('M7: 47 screens\n');
  });

  it('names the four kinds of ride and the programs, and the lines each stands for', () => {
    expect(RECORD_KINDS).toEqual(['tests', 'replay', 'levels', 'held', 'programs']);
    expect(kindsOf('PROGRAMS')).toEqual(['programs']);
    expect(Object.keys(RECORD_LINES)).toEqual(RECORD_KINDS);
    expect(kindsOf('M1')).toEqual(['tests']);
    expect(kindsOf('M4')).toEqual(['replay']);
    expect(kindsOf('M10')).toEqual(['levels']);
    expect(kindsOf('M12.3')).toEqual(['tests', 'replay']);
    expect(kindsOf('M6')).toEqual(['levels']);
    expect(kindsOf('LEVELS')).toEqual(['levels']);
    expect(kindsOf('HELD')).toEqual(['held']);
    expect(kindsOf('JUDGED')).toEqual(['replay']);
    // M5 stays the gate's own, and so does every line no record stands for.
    for (const id of ['M5', 'M2', 'M3', 'M15', 'WALK', 'PLAY', 'LANDS', 'MARKS', 'FLOOR', 'M100']) expect(kindsOf(id)).toEqual([]);
  });
});

describe('a handed record stands, or the line fails', () => {
  it('stands when it is of this tree and this data, clean, by the gate\'s own words, with every exit 0 and every file whole', () => {
    const read = ask(made());
    expect(read.faults).toEqual([]);
    expect(read.held).toEqual({ kind: 'tests', path: '/tmp/tests.json', maker: 'scaffold_builder', made: 'Dec 5, 2026, 3:10 AM MT', sha256: createHash('sha256').update(text(made())).digest('hex') });
    expect(read.record?.commit).toBe(COMMIT);
  });

  it('is held by its tree, not by its commit: another commit of the same tree stands', () => {
    expect(ask(made({ commit: 'e'.repeat(40) })).faults).toEqual([]);
  });

  it('fails for another tree, another data hash, a dirty tree, another command and an exit other than 0, each by name', () => {
    expect(ask(made({ tree: 'b'.repeat(40) })).faults).toEqual([`the record is of tree ${'b'.repeat(40)} (commit ${COMMIT}), and this tree is ${TREE}`]);
    expect(ask(made({ dataHash: 'e'.repeat(64) })).faults).toEqual([`the record is of the data set ${'e'.repeat(64)}, and this tree's is ${DATA}`]);
    expect(ask(made({ dirty: true })).faults).toEqual(['the record was made on a tree with uncommitted changes']);
    const other = ask(made({ commands: [{ words: 'npm test', code: 0, lastLine: 'x', seconds: 1, began: 'a', ended: 'b' }] }));
    expect(other.faults).toEqual([`command 1 of the record is "npm test", and the gate's is "${WORDS[0]}"`]);
    expect(ask(made({ commands: [] })).faults).toEqual(['the record holds 0 commands, and the gate runs 1']);
    const red = ask(made({ commands: [{ words: WORDS[0], code: 1, lastLine: 'Tests 3 failed', seconds: 1, began: 'a', ended: 'b' }] }));
    expect(red.faults).toEqual([`"${WORDS[0]}" ended with exit code 1 in the record (its last line: Tests 3 failed)`]);
  });

  it('fails for no file, no JSON, another kind, another format, no maker, no hour', () => {
    expect(ask(null, { text: null }).faults).toEqual(['the record /tmp/tests.json is not there']);
    expect(ask('{ not json').faults[0]).toContain('the record /tmp/tests.json is no JSON');
    expect(ask(made({ kind: 'held' })).faults).toEqual(['the record is of the kind "held", and "tests" was handed']);
    expect(ask({ ...made(), format: 'other' }).faults).toEqual([`the record's format is "other", not "${RECORD_FORMAT}"`]);
    expect(ask(made({ maker: '' })).faults).toEqual(['the record names no maker']);
    expect(ask(made({ made: '' })).faults).toEqual(['the record names no hour of its making']);
  });

  it('fails for a file of the run that is missing, or whose bytes are not the ones it was made with', () => {
    const r = made();
    expect(ask({ ...r, files: r.files.slice(0, 1) }).faults).toEqual(['the record does not hold the run\'s file print/0.txt']);
    const forged = { ...r, files: [{ ...r.files[0], gzip: made({ files: [{ path: REPORT, bytes: bytes('{"testResults":[1]}') }] }).files[0].gzip }, r.files[1]] };
    expect(ask(forged).faults).toEqual([`the run's file ${REPORT} in the record is not the one it was made with (sha256 and bytes differ from what the record says)`]);
    expect(ask({ ...r, files: [{ ...r.files[0], gzip: '!!' }, r.files[1]] }).faults[0]).toContain(`the run's file ${REPORT} in the record cannot be read`);
  });

  it('names every fault of a record, not the first alone', () => {
    expect(ask(made({ tree: 'b'.repeat(40), dataHash: 'e'.repeat(64), dirty: true })).faults.length).toBe(3);
  });
});

describe('what the gate\'s rides and a record\'s runs are ridden with', () => {
  // The closing gate of Dec 5, 2026 (main 5c604899, 7:22 AM MT) rode with GIT_NO_LAZY_FETCH=1 exported by its
  // launcher and read M1 FAIL by nine tests that every whole run without the word had passed: a run is the
  // gate's run only with the word, so the gate and the maker set it themselves and a record says so.
  it('rides every run with GIT_NO_LAZY_FETCH=1 whatever the caller exports, without colours, and keeps a run\'s own variable', () => {
    expect(rec.RIDDEN_WITH).toEqual({ GIT_NO_LAZY_FETCH: '1' });
    expect(rec.rideEnvOf({ PATH: '/bin' })).toEqual({ PATH: '/bin', NO_COLOR: '1', FORCE_COLOR: '0', GIT_NO_LAZY_FETCH: '1' });
    expect(rec.rideEnvOf({ PATH: '/bin', GIT_NO_LAZY_FETCH: '0' }).GIT_NO_LAZY_FETCH).toBe('1');
    expect(rec.rideEnvOf({}, { SOUND_DEEP: '1' })).toMatchObject({ SOUND_DEEP: '1', GIT_NO_LAZY_FETCH: '1' });
    expect(rec.riddenWithWords(rec.RIDDEN_WITH)).toBe('GIT_NO_LAZY_FETCH=1');
    expect(rec.riddenWithWords(undefined)).toBe('nothing');
  });

  it('a record says what its runs were ridden with, and one made without the word does not stand', () => {
    expect(made().riddenWith).toEqual(rec.RIDDEN_WITH);
    expect(ask(made()).faults).toEqual([]);
    const fault = (says: string) => `the record's runs were not ridden with GIT_NO_LAZY_FETCH=1, as the gate's own are (the record says: ${says})`;
    expect(ask(made({ riddenWith: undefined })).faults).toEqual([fault('nothing')]);
    expect(ask(made({ riddenWith: {} })).faults).toEqual([fault('nothing')]);
    expect(ask(made({ riddenWith: { GIT_NO_LAZY_FETCH: '0' } })).faults).toEqual([fault('GIT_NO_LAZY_FETCH=0')]);
    // What a run was ridden with beside the word is said and is no fault.
    expect(ask(made({ riddenWith: { GIT_NO_LAZY_FETCH: '1', CI: 'true' } })).faults).toEqual([]);
  });

  it('is wired: the gate\'s steps and the maker\'s runs take their environment from the one function', () => {
    const src = (file: string) => readFileSync(join(import.meta.dirname, '..', '..', file), 'utf8');
    const gateSrc = src('tools/gate.mjs');
    const runWords = gateSrc.slice(gateSrc.indexOf('function runWords('), gateSrc.indexOf('const run = (script)'));
    expect(runWords).toContain('rideEnvOf(process.env, env)');
    const maker = src('tools/gate-record.mjs');
    expect(maker).toContain('const env = rideEnvOf(process.env)');
    expect(maker).toContain('riddenWith: RIDDEN_WITH');
    expect(maker).toContain('holdForRides(');
  });
});

describe('a line held by a record', () => {
  const stands = ask(made());
  const fails = ask(made({ dirty: true }));
  it('names the maker, the hour and the record\'s sha256', () => {
    expect(heldWords(stands.held)).toBe(`HELD BY A RECORD (tests): made by scaffold_builder, Dec 5, 2026, 3:10 AM MT, sha256 ${stands.held?.sha256}, handed as /tmp/tests.json`);
  });
  it('keeps the state and the words the reader gave, and says after them by what record', () => {
    const line = markLine({ id: 'M8', state: 'PASS', text: '12 tests passed' }, { tests: stands });
    expect(line.state).toBe('PASS');
    expect(line.text).toBe(`12 tests passed; ${heldWords(stands.held)}`);
    expect(line.held).toEqual(['tests']);
    expect(markLine({ id: 'M8', state: 'FAIL', text: '1 failed' }, { tests: stands }).state).toBe('FAIL');
  });
  it('reads FAIL, never another word, where the record does not stand, and says why first', () => {
    for (const state of ['PASS', 'NOT BUILT', 'NOT GREEN', 'NOT RUN', 'NOT DUE', 'FAIL']) {
      const line = markLine({ id: 'M8', state, text: 'no test' }, { tests: fails });
      expect(line.state).toBe('FAIL');
      expect(line.text).toBe('the record handed for it does not stand (tests, /tmp/tests.json): the record was made on a tree with uncommitted changes; the gate rode nothing in its place. no test');
      expect(line.held).toEqual(['tests']);
    }
  });
  it('fails by a probe that differs from the record, and says which', () => {
    const line = markLine({ id: 'M4', state: 'PASS', text: '9 of 9' }, { replay: { ...stands, held: { ...stands.held, kind: 'replay' }, probe: { shown: 'node tools/replay.mjs ...', faults: ['replays/a.json: the end hash is 11, the record says 22'], text: '' } } });
    expect(line.state).toBe('FAIL');
    expect(line.text).toContain('the gate\'s own probe of the record (node tools/replay.mjs ...) differs from it: replays/a.json: the end hash is 11, the record says 22');
  });
  it('says the probe that agreed', () => {
    const line = markLine({ id: 'M4', state: 'PASS', text: '9 of 9' }, { replay: { ...stands, held: { ...stands.held, kind: 'replay' }, probe: { shown: 'node tools/replay.mjs ...', faults: [], text: '1 stored ride played again here, equal to the record' } } });
    expect(line.state).toBe('PASS');
    expect(line.text).toContain('; the gate\'s own probe: 1 stored ride played again here, equal to the record');
  });
  it('leaves a line no handed record stands for as it is', () => {
    expect(markLine({ id: 'M5', state: 'PASS', text: 'x' }, { tests: stands })).toEqual({ id: 'M5', state: 'PASS', text: 'x', held: [] });
    expect(markLine({ id: 'M8', state: 'PASS', text: 'x' }, {})).toEqual({ id: 'M8', state: 'PASS', text: 'x', held: [] });
    // A line two records stand for is held by the one that was handed.
    expect(markLine({ id: 'M12.3', state: 'PASS', text: 'x' }, { tests: stands }).held).toEqual(['tests']);
    // M10 reads the record of the levels alone: the tests' record does not stand for it.
    expect(markLine({ id: 'M10', state: 'PASS', text: 'x' }, { tests: stands }).held).toEqual([]);
  });
  it('holds a line by the records it read alone, where the reader says which: a seam proved by a command is the gate\'s own', () => {
    const replay = { ...stands, held: { ...stands.held, kind: 'replay' } };
    const both = { tests: stands, replay };
    expect(markLine({ id: 'M12.1', state: 'PASS', text: 'x' }, both).held).toEqual(['tests', 'replay']);
    expect(markLine({ id: 'M12.1', state: 'PASS', text: 'x' }, both, [])).toEqual({ id: 'M12.1', state: 'PASS', text: 'x', held: [] });
    expect(markLine({ id: 'M12.3', state: 'PASS', text: 'x' }, both, ['tests']).held).toEqual(['tests']);
    expect(markLine({ id: 'M12.6', state: 'PASS', text: 'x' }, both, ['replay']).held).toEqual(['replay']);
    // A kind the line is not of is never added by the reader's word.
    expect(markLine({ id: 'M12.6', state: 'PASS', text: 'x' }, both, ['levels', 'replay']).held).toEqual(['replay']);
    // A record that does not stand, or whose probe differs, fails every line of its kind, read or not.
    expect(markLine({ id: 'M12.1', state: 'PASS', text: 'x' }, { tests: fails, replay }, [])).toMatchObject({ state: 'FAIL', held: ['tests'] });
    const differs = { ...replay, probe: { shown: 'a probe', faults: ['a difference'], text: '' } };
    expect(markLine({ id: 'M12.1', state: 'PASS', text: 'x' }, { tests: stands, replay: differs }, [])).toMatchObject({ state: 'FAIL', held: ['replay'] });
  });
  it('counts, for the gate\'s last line, the lines the gate rode itself and the lines held by a record', () => {
    const lines = [{ id: 'M1', held: ['tests'] }, { id: 'M2', held: [] }, { id: 'M10', held: ['tests', 'levels'] }, { id: 'PLAY', held: ['play'] }];
    expect(countsWords(lines)).toBe('1 line ridden or read by the gate itself, 3 held by a record made elsewhere (M1 by tests; M10 by tests and levels; PLAY by play)');
    expect(countsWords([{ id: 'M1', held: [] }, { id: 'M2', held: [] }])).toBe('2 lines ridden or read by the gate itself, 0 held by a record made elsewhere');
  });
});

describe('the probe: a part of a record ridden again by the gate', () => {
  const result = { file: 'replays/a.json', pass: true, steps: 10, tick: 9, hash: 'aa', end: { route: 'clear', tick: 9 }, checkpoints: 3, lines: [{ proof: 'twice', pass: true, words: 'w' }], byRate: [{ fps: 30, hash: 'aa', equal: true }] };
  it('holds a stored ride played again against the record\'s result of the same file', () => {
    expect(probeReplay({ results: [result] }, { results: [{ ...result }] }, 'replays/a.json')).toEqual([]);
    expect(probeReplay({ results: [result] }, { results: [{ ...result, hash: 'bb' }] }, 'replays/a.json')).toEqual(['replays/a.json: hash is "bb" here, and the record says "aa"']);
    expect(probeReplay({ results: [result] }, { results: [{ ...result, end: { route: 'death', tick: 4 } }] }, 'replays/a.json')[0]).toContain('replays/a.json: end is {"route":"death","tick":4} here');
    expect(probeReplay({ results: [] }, { results: [result] }, 'replays/a.json')).toEqual(['the record holds no result of replays/a.json']);
    expect(probeReplay({ results: [result] }, null, 'replays/a.json')).toEqual(['the probe wrote no result of replays/a.json']);
  });
  const ride = { level: 'LA1.1', window: 'wide', seed: 0, end: 'clear', waveS: 600, ticks: 38165, steps: 39096, mostAlive: 123, thrown: null, mostAliveS: 545.08 };
  it('holds each ride ridden again against the record\'s ride of the same level, window and seed, by the keys named', () => {
    expect(RIDE_KEYS).toEqual(['end', 'waveS', 'ticks', 'steps', 'mostAlive', 'well', 'thrown']);
    expect(probeRides([ride, { ...ride, level: 'LA2.1' }], [{ ...ride }])).toEqual([]);
    expect(probeRides([ride], [{ ...ride, ticks: 38166 }])).toEqual(['LA1.1 in wide, seed 0: ticks is 38166 here, and the record says 38165']);
    expect(probeRides([ride], [{ ...ride, level: 'LA9.1' }])).toEqual(['LA9.1 in wide, seed 0: the record holds no such ride']);
    expect(probeRides([ride], [])).toEqual(['the probe rode nothing']);
    // A held ride is told by its weapon too.
    const held = { weapon: 'longbow', level: 'LA1.5', window: 'wide', seed: 0, end: 'clear', waveS: 600, ticks: 5, well: true, thrown: null };
    expect(probeRides([held], [{ ...held, well: false }])).toEqual(['longbow on LA1.5 in wide, seed 0: well is false here, and the record says true']);
    expect(probeRides([held], [{ ...held, weapon: 'frost_horn' }])).toEqual(['frost_horn on LA1.5 in wide, seed 0: the record holds no such ride']);
  });
});

describe('the runs a record stands for, as the gate rides them', () => {
  const scripts: Record<string, string> = { replay: 'node tools/replay.mjs --twice --all-rates', levels: 'node bots/levels.mjs' };
  const all = { scripts, exists: (_: string) => true };
  /** The runs of a kind, which this test knows to be there. */
  const runs = (kind: string, m = all) => { const r = gate.recordRuns(kind, m); if (!r) throw new Error(`no run of the kind ${kind}`); return r; };
  const words = (kind: string, m = all) => runs(kind, m).map((r: { argv: string[], env?: Record<string, string> }) => gate.wordsOf(r));

  it('gives the gate\'s own words for each kind, and the files each run writes', () => {
    const [S, L] = gate.PHASE2.deep;
    expect(words('tests')).toEqual([
      `npm test -- --reporter=default --reporter=json --outputFile.json=${gate.PHASE2.testReport}`,
      `${S.command} --reporter=default --reporter=json --outputFile.json=${S.report}`,
      `${L.command} --reporter=default --reporter=json --outputFile.json=${L.report}`,
    ]);
    expect(runs('tests').map((r: { files: string[] }) => r.files)).toEqual([[gate.PHASE2.testReport], [S.report], [L.report]]);
    expect(words('replay')).toEqual(['npm run replay', 'node tools/determinism.mjs --replays-only']);
    expect(words('levels')).toEqual([`npm run levels -- --out ${gate.PHASE2.ride.out}`]);
    expect(words('held')).toEqual([`npm run levels -- --holds status --out ${gate.PHASE2.held.out}`]);
    expect(words('programs')).toEqual([gate.PHASE2.programs.command]);
    expect(runs('replay').map((r: { files: string[] }) => r.files)).toEqual([[gate.PHASE2.replay.record], [gate.PHASE2.replay.twice]]);
    expect(runs('levels')[0].files).toEqual([gate.PHASE2.ride.record, gate.PHASE2.ride.out]);
    expect(runs('held')[0].files).toEqual([gate.PHASE2.held.record, gate.PHASE2.held.out]);
    expect(runs('programs')[0].files).toEqual([]);
  });

  it('rides the deep rides each as a step of its own, with the lead\'s words and the variable set', () => {
    const [S, L] = gate.PHASE2.deep;
    expect(gate.PHASE2.deep).toHaveLength(2);
    // The lead's orders of Dec 5, 2026, 3:19 AM MT (the sound) and 4:14 AM MT (the lords), word for word.
    expect(S.command).toBe('SOUND_DEEP=1 npx vitest run tests/sound/deaf.test.ts');
    expect(L.command).toBe('LORD_RIDE=all npx vitest run tests/sim/boss/lords/lord-ride-by-play.test.ts');
    const [whole, sound, lords] = runs('tests');
    expect(whole.env).toBeUndefined();
    expect(sound.env).toEqual({ SOUND_DEEP: '1' });
    expect(lords.env).toEqual({ LORD_RIDE: 'all' });
    expect(sound.argv.slice(0, 4)).toEqual(['npx', 'vitest', 'run', S.file]);
    expect(lords.argv.slice(0, 4)).toEqual(['npx', 'vitest', 'run', L.file]);
    expect(sound.shown).toContain(S.command);
    expect(lords.shown).toContain(L.command);
    // The words of a run say what it was run with: a record made without the variable is by another command.
    for (const D of gate.PHASE2.deep) expect(gate.wordsOf({ argv: D.words, env: D.env })).toBe(D.command);
    expect(gate.wordsOf({ argv: ['npm', 'test'] })).toBe('npm test');
    // No two steps write one report, and none writes the whole run's.
    expect(new Set([gate.PHASE2.testReport, ...gate.PHASE2.deep.map((D: { report: string }) => D.report)]).size).toBe(gate.PHASE2.deep.length + 1);
    // A tree without a step's file rides the others: the whole run alone where it holds neither.
    expect(words('tests', { scripts, exists: (p: string) => p !== L.file })).toHaveLength(2);
    expect(words('tests', { scripts, exists: (p: string) => p !== S.file })[1]).toContain(L.command);
    expect(words('tests', { scripts, exists: (p: string) => p !== S.file && p !== L.file })).toHaveLength(1);
    expect(kindsOf('DEEP')).toEqual(['tests']);
    expect(gate.PHASE_WORDS[2].checks).toContain('(DEEP)');
  });

  it('runs the ruled words where package.json has no script, as the gate does', () => {
    expect(words('replay', { scripts: {}, exists: () => true })[0]).toBe(gate.RULED.replay.join(' '));
    expect(words('levels', { scripts: {}, exists: () => true })).toEqual([`node ${gate.PHASE2.ride.own} --out ${gate.PHASE2.ride.out}`]);
  });

  it('is null where the tree has no such run: no riders\' file, no second table\'s maker, no guard, no such kind', () => {
    const without = (path: string) => ({ scripts, exists: (p: string) => p !== path });
    expect(gate.recordRuns('levels', without(gate.PHASE2.ride.own))).toBeNull();
    expect(gate.recordRuns('held', without(gate.PHASE2.held.maker))).toBeNull();
    expect(gate.recordRuns('programs', without(gate.PHASE2.programs.tool))).toBeNull();
    expect(gate.recordRuns('levels', without(gate.PHASE2.programs.tool))).not.toBeNull();
    expect(gate.recordRuns('m5', all)).toBeNull();
  });

  it('names the files of a record the gate cannot do without: each run\'s record, and the print where a line is read from it', () => {
    expect(gate.recordNeeds('tests', runs('tests'))).toEqual([gate.PHASE2.testReport, ...gate.PHASE2.deep.map((D: { report: string }) => D.report), 'print/0.txt']);
    expect(gate.recordNeeds('replay', runs('replay'))).toEqual([gate.PHASE2.replay.record, gate.PHASE2.replay.twice]);
    expect(gate.recordNeeds('levels', runs('levels'))).toEqual([gate.PHASE2.ride.record]);
    expect(gate.recordNeeds('programs', runs('programs'))).toEqual(['print/0.txt']);
    expect(gate.RECORDS_OF_THE_BUILT_PAGE).toEqual(['tests', 'programs']);
  });

  it('reads the data set\'s hash of a tree from its manifest, and null where there is none', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gate-record-'));
    try {
      expect(gate.dataHashOf(dir)).toBeNull();
      mkdirSync(join(dir, 'src', 'data'), { recursive: true });
      writeFileSync(join(dir, 'src', 'data', 'MANIFEST.json'), JSON.stringify({ dataSetHash: DATA }));
      expect(gate.dataHashOf(dir)).toBe(DATA);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('the gate\'s own probe of each record', () => {
  const scripts: Record<string, string> = { replay: 'node tools/replay.mjs --twice --all-rates', levels: 'node bots/levels.mjs' };
  /** The probe of a kind, which this test knows to be there. */
  const probeOf = (kind: string, m: Parameters<typeof gate.probeCommand>[1]) => { const c = gate.probeCommand(kind, m); if (!c) throw new Error(`no probe of the kind ${kind}`); return c; };

  it('plays the first committed ride again with the gate\'s own words, to a file of its own', () => {
    const c = probeOf('replay', { scripts, record: null, replays: ['replays/a.json', 'judged/b.json'] });
    expect(c.argv).toEqual(['npm', 'run', 'replay', '--', '--json', 'out/work/gate/probe-replay.json', 'replays/a.json']);
    expect(c.reads).toBe('out/work/gate/probe-replay.json');
    expect(gate.probeCommand('replay', { scripts, record: null, replays: [] })).toBeNull();
  });

  it('rides the first level of each land in the record\'s first window, and reads the part\'s own record', () => {
    const record = { rides: [{ level: 'LA1.1', window: 'wide', seed: 0 }, { level: 'LA1.1', window: 'ipad', seed: 0 }] };
    const c = probeOf('levels', { scripts, record, firstLevels: ['LA1.1', 'LA2.1'] });
    expect(c.argv).toEqual(['node', gate.PHASE2.ride.own, '--levels', 'LA1.1,LA2.1', '--windows', 'wide', '--out', 'out/work/gate/probe-levels.md']);
    expect(c.reads).toBe(gate.PHASE2.ride.record.replace('.json', '-part.json'));
    expect(gate.probeCommand('levels', { scripts, record: { rides: [] }, firstLevels: ['LA1.1'] })).toBeNull();
    expect(gate.probeCommand('levels', { scripts, record, firstLevels: [] })).toBeNull();
  });

  it('rides the second table\'s first weapon on its first level in its first window', () => {
    const record = { weapons: ['blight_curse', 'longbow'], levels: ['LA1.5', 'LA2.5'], windows: ['wide'] };
    const c = probeOf('held', { scripts, record });
    expect(c.argv).toEqual(['node', gate.PHASE2.held.own, '--holds', 'blight_curse', '--levels', 'LA1.5', '--windows', 'wide', '--out', 'out/work/gate/probe-held.md']);
    expect(c.reads).toBe(gate.PHASE2.held.record.replace('.json', '-part.json'));
    expect(gate.probeCommand('held', { scripts, record: { weapons: [], levels: ['LA1.5'], windows: ['wide'] } })).toBeNull();
  });

  it('rides the guard\'s short ride for the programs, and nothing for the tests', () => {
    expect(probeOf('programs', { scripts, record: null }).argv).toEqual(gate.PHASE2.programs.probe);
    expect(probeOf('programs', { scripts, record: null }).reads).toBeNull();
    expect(gate.probeCommand('tests', { scripts, record: null })).toBeNull();
  });

  it('holds a run read by its exit code and last line against the record\'s', () => {
    expect(rec.probeLast({ code: 0, lastLine: 'programs: PASS' }, { code: 0, lastLine: 'programs: PASS' })).toEqual([]);
    expect(rec.probeLast({ code: 0, lastLine: 'programs: PASS' }, { code: 1, lastLine: 'programs: FAIL' })).toEqual([
      'the exit code is 1 here, and the record says 0', 'the last line is "programs: FAIL" here, and the record says "programs: PASS"']);
    expect(rec.probeLast(null, { code: null, lastLine: '' })).toEqual([]);
  });
});

describe('PROGRAMS: no program made inside a ride, by exit code and last line', () => {
  const G = gate.PHASE2.programs;
  const ask = (over: Record<string, unknown>) => g2.readPrograms({ built: true, tool: G.tool, command: G.command, code: 0, lastLine: 'programs: PASS', seconds: 2340.5, ...over });

  it('reads NOT BUILT where the guard is not in the tree', () => {
    const r = ask({ built: false, code: null, lastLine: '' });
    expect(r.state).toBe('NOT BUILT');
    expect(r.text).toContain(G.tool);
  });

  it('passes on exit code 0 with the last line `programs: PASS`, and says both', () => {
    const r = ask({});
    expect(r.state).toBe('PASS');
    expect(r.text).toContain(`${G.command} exit code 0 (2340.5 s); its last line: programs: PASS`);
  });

  it('fails on the guard\'s own FAIL, on an exit 0 with another last line, on no line, on no exit code', () => {
    expect(ask({ code: 1, lastLine: 'programs: FAIL' })).toMatchObject({ state: 'FAIL' });
    expect(ask({ code: 1, lastLine: 'programs: FAIL' }).text).toContain('the guard reads FAIL');
    expect(ask({ code: 0, lastLine: 'programs: FAIL' }).state).toBe('FAIL');
    expect(ask({ code: 0, lastLine: 'programs: told  something' }).text).toContain('the exit code is 0 and the last line is not `programs: PASS`');
    expect(ask({ code: 1, lastLine: 'Error: no browser' }).text).toContain('did not end with a line of its own');
    expect(ask({ code: null, lastLine: '' }).state).toBe('FAIL');
    expect(ask({ code: 1, lastLine: 'programs: PASS' }).state).toBe('FAIL');
  });

  it('is named among the lines the gate checks in phase 2', () => {
    expect(gate.PHASE_WORDS[2].checks).toContain('(PROGRAMS)');
  });
});

describe('DEEP: the deep rides, each step by its exit code and the report of its tests', () => {
  const [S, L] = gate.PHASE2.deep;
  type Step = { file: string, command: string, report: string, of: string, owner: string };
  const test = (D: Step, status: string, title = 'a ride') => ({ file: D.file, titles: ['the rides', title], status });
  const step = (D: Step, over: Record<string, unknown> = {}) => ({ built: true, file: D.file, of: D.of, owner: D.owner, command: D.command, code: 0, seconds: 1140.2, report: D.report, tests: [test(D, 'passed'), test(D, 'passed', 'another')], fault: null, ...over });
  const absent = (D: Step) => step(D, { built: false, code: null, seconds: null, tests: [] });
  /** The line with the sound's step changed and the lords' whole. */
  const ask = (over: Record<string, unknown>, lords = step(L)) => g2.readDeep({ steps: [step(S, over), lords] });

  it('reads NOT BUILT where no step\'s file is in the tree, and names each file and its owner', () => {
    const r = g2.readDeep({ steps: [absent(S), absent(L)] });
    expect(r.state).toBe('NOT BUILT');
    expect(r.text).toContain(S.file);
    expect(r.text).toContain(L.file);
    expect(r.text).toContain(S.owner);
    expect(r.text).toContain(L.owner);
  });

  it('never reads PASS while a step\'s file is not in the tree: NOT BUILT for that step by name, with what the others read', () => {
    const r = g2.readDeep({ steps: [step(S), absent(L)] });
    expect(r.state).toBe('NOT BUILT');
    expect(r.text).toContain(`there is no ${L.file} in this tree`);
    expect(r.text).toContain(`${S.command} exit code 0 (1140.2 s)`);
    expect(r.text).toContain('2 passed, 0 failed, 0 not run');
  });

  it('passes on exit code 0 of every step with every test of its report passed, and says each command, time and counts', () => {
    const r = ask({});
    expect(r.state).toBe('PASS');
    expect(r.text).toContain(`${S.command} exit code 0 (1140.2 s)`);
    expect(r.text).toContain(`2 tests in ${S.report}: 2 passed, 0 failed, 0 not run`);
    expect(r.text).toContain(`${L.command} exit code 0 (1140.2 s)`);
    expect(r.text).toContain(`2 tests in ${L.report}: 2 passed, 0 failed, 0 not run`);
  });

  it('fails on an exit code other than 0, on a failed test by name, on no report, on a report with no test, of either step', () => {
    expect(ask({ code: 1 }).state).toBe('FAIL');
    const red = ask({ code: 1, tests: [test(S, 'passed'), test(S, 'failed', 'the words')] });
    expect(red.state).toBe('FAIL');
    expect(red.text).toContain('the rides > the words');
    expect(red.text).toContain(`Run: ${S.command}`);
    expect(red.text).not.toContain(`Run: ${L.command}`);
    expect(ask({ code: 0, tests: [test(S, 'failed')] }).state).toBe('FAIL');
    expect(ask({ tests: [], fault: 'no report was written' }).text).toContain('no report was written');
    expect(ask({ tests: [], fault: 'no report was written' }).state).toBe('FAIL');
    expect(ask({ tests: [] }).state).toBe('FAIL');
    expect(ask({ code: null }).state).toBe('FAIL');
    const second = ask({}, step(L, { code: 1, tests: [test(L, 'failed', 'the fourth lord')] }));
    expect(second.state).toBe('FAIL');
    expect(second.text).toContain(`Run: ${L.command}`);
    expect(second.text).toContain('the rides > the fourth lord');
  });

  it('reads FAIL, not NOT BUILT, where one step is red and the other\'s file is not in the tree', () => {
    const r = g2.readDeep({ steps: [step(S, { code: 1 }), absent(L)] });
    expect(r.state).toBe('FAIL');
    expect(r.text).toContain(`there is no ${L.file} in this tree`);
  });

  it('counts a test that did not run and names it, and does not fail by it', () => {
    const r = ask({ tests: [test(S, 'passed'), test(S, 'skipped', 'the tenth level')] });
    expect(r.state).toBe('PASS');
    expect(r.text).toContain('1 passed, 0 failed, 1 not run (the rides > the tenth level)');
  });
});

describe('M15 where the host\'s listing could not be read', () => {
  const m = { limitOk: true, over: 0, hits: 0, present: 13000, absent: 53928, noRemote: false, listingFault: null as string | null };

  it('passes when the listing was read, and when no tracked file is missing', () => {
    expect(gate.m15State(m)).toBe('PASS');
    expect(gate.m15State({ ...m, absent: 0, listingFault: 'gh api failed' })).toBe('PASS');
  });

  it('fails when files are not checked out and the listing could not be read', () => {
    expect(gate.m15State({ ...m, listingFault: 'HTTP 407' })).toBe('FAIL');
  });

  it('does not fail by the listing when --no-remote was given', () => {
    expect(gate.m15State({ ...m, noRemote: true, listingFault: null })).toBe('PASS');
    expect(gate.m15State({ ...m, noRemote: true, listingFault: 'HTTP 407' })).toBe('PASS');
  });

  it('fails as ever for a file over the limit, a key found, no limit read, nothing sized', () => {
    for (const over of [{ over: 1 }, { hits: 1 }, { limitOk: false }, { present: 0 }]) expect(gate.m15State({ ...m, noRemote: true, ...over })).toBe('FAIL');
  });
});

describe('a gate by records held against a whole-length gate of the same tree', () => {
  const one = { tree: TREE, dirty: false };
  const whole = [
    { id: 'M1', state: 'PASS', text: 'npm run build exit code 0 (32.3 s); npm test exit code 0 (2366.1 s, 17202 tests passed); at commit d45fe8dc' },
    { id: 'M5', state: 'FAIL', text: 'npm run bots -- --check exit code 1; 3 of 9 replays' },
    { id: 'PLAY', state: 'PASS', text: 'nine pairs, played Dec 4, 2026, 7:58 PM MT', held: ['play'] },
  ];
  const by = [
    { ...whole[0], text: 'npm run build exit code 0 (24.0 s); npm test exit code 0 (2308.2 s, 17202 tests passed); at commit d45fe8dc; HELD BY A RECORD (tests): made by scaffold_builder, Dec 5, 2026, 3:10 AM MT, sha256 abc, handed as /tmp/t.json', held: ['tests'] },
    whole[1],
    { ...whole[2], text: 'nine pairs, played Dec 4, 2026, 7:58 PM MT' },
  ];

  it('is equal when the lines, the states and the words but for the clock are the same', () => {
    expect(rec.equalGates(whole, by, { whole: one, by: one })).toEqual({ equal: true, lines: 3, held: 1, differences: [] });
  });

  it('leaves out of the comparison only the time a command took, the hour, and what a held line says of its record', () => {
    expect(rec.wordsOfTheTree('exit code 0 (2366.1 s, 17202 tests passed); 12 ms; 39 min; made Dec 5, 2026, 12:55 AM MT; 80 levels; HELD BY A RECORD (tests): made by x'))
      .toBe('exit code 0 (<clock>, 17202 tests passed); <clock>; <clock>; made <clock>; 80 levels');
  });

  it('differs by a state, by a number that is not of the clock, by a line more or less, each named', () => {
    const state = rec.equalGates(whole, [by[0], { ...by[1], state: 'PASS' }, by[2]], { whole: one, by: one });
    expect(state.equal).toBe(false);
    expect(state.differences).toEqual(['M5: FAIL in the whole-length gate, PASS by records']);
    const number = rec.equalGates(whole, [{ ...by[0], text: by[0].text.replace('17202', '17203') }, by[1], by[2]], { whole: one, by: one });
    expect(number.differences.length).toBe(1);
    expect(number.differences[0]).toContain('M1: the words differ from character');
    const fewer = rec.equalGates(whole, by.slice(0, 2), { whole: one, by: one });
    expect(fewer.differences[0]).toContain('the lines are not the same: the whole-length gate has 3 (M1, M5, PLAY), the gate by records 2 (M1, M5)');
  });

  it('is no proof between two trees, on a dirty tree, with a whole-length gate that held a line itself, or with nothing held', () => {
    expect(rec.equalGates(whole, by, { whole: one, by: { tree: 'b'.repeat(40), dirty: false } }).differences[0]).toContain('not of one tree');
    expect(rec.equalGates(whole, by, { whole: one, by: { tree: null, dirty: false } }).differences[0]).toContain('is not known to this clone');
    expect(rec.equalGates(whole, by, { whole: { tree: TREE, dirty: true }, by: one }).differences[0]).toContain('the whole-length gate ran on a tree with uncommitted changes');
    expect(rec.equalGates(by, by, { whole: one, by: one }).differences[0]).toContain('it is no whole-length gate');
    expect(rec.equalGates(whole, whole, { whole: one, by: one }).differences).toEqual(['the gate by records held no line by a record: two whole-length gates prove nothing of a record']);
    expect(rec.equalGates([], by).equal).toBe(false);
  });
});

describe('the one maker of a record, tools/gate-record.mjs', () => {
  const run = (...words: string[]) => spawnSync('node', ['tools/gate-record.mjs', ...words], { cwd: join(import.meta.dirname, '..', '..'), encoding: 'utf8' });

  it('asks for the kind and for the maker\'s name before it rides anything', () => {
    const none = run();
    expect(none.status).toBe(2);
    expect(none.stdout).toContain('name the run: tests, replay, levels, held, programs, or equal');
    const nameless = run('tests');
    expect(nameless.status).toBe(2);
    expect(nameless.stdout).toContain('--maker <your agent name> is needed');
  });

  it('holds two records of the gate line against line, and exits 1 where they differ', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gate-equal-'));
    try {
      const line = { id: 'M1', state: 'PASS', text: 'npm test exit code 0 (2366.1 s, 17202 tests passed)' };
      const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: join(import.meta.dirname, '..', '..'), encoding: 'utf8' }).stdout.trim();
      const write = (name: string, lines: unknown[]) => { const p = join(dir, name); writeFileSync(p, JSON.stringify({ commit: head, dirty: false, made: 'Dec 5, 2026, 3:10 AM MT', lines })); return p; };
      const whole = write('whole.json', [line]);
      const same = run('equal', whole, write('by.json', [{ ...line, text: 'npm test exit code 0 (2308.2 s, 17202 tests passed); HELD BY A RECORD (tests): made by a', held: ['tests'] }]));
      expect(same.stdout).toContain('gate-record: PASS');
      expect(same.stdout).toContain('1 lines, 1 held by a record, 0 differences');
      expect(same.status).toBe(0);
      const other = run('equal', whole, write('other.json', [{ ...line, state: 'FAIL', held: ['tests'] }]));
      expect(other.status).toBe(1);
      expect(other.stdout).toContain('gate-record: differs  M1: PASS in the whole-length gate, FAIL by records');
      expect(run('equal', whole).status).toBe(2);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('what a probe says of a difference', () => {
  it('cuts a long value short and says how long it was, so that a line of the gate stays a line', () => {
    const long = Array.from({ length: 40 }, (_, i) => ({ proof: `proof ${i}`, pass: true }));
    const [said] = rec.probeReplay({ results: [{ file: 'replays/a.json', lines: long }] }, { results: [{ file: 'replays/a.json', lines: [...long, { proof: 'one more', pass: false }] }] }, 'replays/a.json');
    expect(said.length).toBeLessThan(2 * rec.SAID_AT_MOST + 200);
    expect(said).toContain(`(${JSON.stringify(long).length} characters)`);
    expect(rec.probeReplay({ results: [{ file: 'f', hash: 'aa' }] }, { results: [{ file: 'f', hash: 'bb' }] }, 'f')).toEqual(['f: hash is "bb" here, and the record says "aa"']);
  });
});
