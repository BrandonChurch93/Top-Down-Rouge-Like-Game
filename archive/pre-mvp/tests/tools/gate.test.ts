import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as gate from '../../tools/gate.mjs';
import * as playproof from '../../tools/playproof.mjs';
import { config } from '../../tools/lib.mjs';
import { distSum, sameDist, sumLines, sumOfLines } from '../../tools/lib/dist-sum.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

// Every record below is made up in the test: made-up hashes, made-up names of levels, riders and ends.
// No value of the game is typed; the pairs are the gate's own (the capture's WINDOWS and INPUTS), however many.
/**
 * The limit of the one test that runs tools/gate.mjs as a process of its own, in ms: a loaded machine's, no number of
 * the game. The start of node and the gate's imports cost 647 ms in a whole npm test that ran alone (Dec 3, 2026, on
 * trial/t34's tip), and the tests of tests/tools that start a process ran about ten times their time alone under load
 * (parts.test.ts, 675 ms alone, 7,119 ms). The limit is a minute: it only keeps a gate that hangs from holding the run.
 */
const SCRIPT_LIMIT_MS = 60 * 1000;
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const H1 = sha('one');
const H2 = sha('two');

describe('npm run gate, the one sum of a built site (tools/lib/dist-sum.mjs)', () => {
  it('is the sha256 of the sorted "path sha256" lines, and moves with any byte and any name', () => {
    const root = mkdtempSync(join(tmpdir(), 'gate-dist-'));
    try {
      mkdirSync(join(root, 'assets'));
      writeFileSync(join(root, 'index.html'), 'page');
      writeFileSync(join(root, 'assets/b.js'), 'bee');
      writeFileSync(join(root, 'assets/a.js'), 'ay');
      const sum = distSum(root);
      const lines = [`assets/a.js ${sha('ay')}`, `assets/b.js ${sha('bee')}`, `index.html ${sha('page')}`];
      expect(sum.lines).toEqual(lines);
      expect(sum.files).toBe(lines.length);
      expect(sum.bytes).toBe('page'.length + 'bee'.length + 'ay'.length);
      expect(sum.sha256).toBe(sha(lines.map((l) => `${l}\n`).join('')));
      expect(sumOfLines(sumLines([{ path: 'index.html', bytes: Buffer.from('page') }, { path: 'assets/b.js', bytes: Buffer.from('bee') }, { path: 'assets/a.js', bytes: Buffer.from('ay') }]))).toBe(sum.sha256);
      expect(sameDist({ files: sum.files, bytes: sum.bytes, sha256: sum.sha256 }, sum)).toBe(true);

      writeFileSync(join(root, 'assets/b.js'), 'bea');
      const moved = distSum(root);
      expect(moved.bytes).toBe(sum.bytes);
      expect(moved.sha256).not.toBe(sum.sha256);
      expect(sameDist(sum, moved)).toBe(false);
      expect(sameDist(null, moved)).toBe(false);
      expect(sameDist(undefined, moved)).toBe(false);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
    expect(() => distSum(join(root, 'gone'))).toThrow(/no built site/);
  });
});

describe('npm run gate, which command it runs', () => {
  it('runs the script of package.json when it is there, else the words the lead ruled', () => {
    const withScript = gate.commandFor({ replay: 'anything' }, 'replay', gate.RULED.replay);
    expect(withScript.argv).toEqual(['npm', 'run', 'replay']);
    expect(withScript.script).toBe(true);
    const bots = gate.commandFor({ bots: 'anything' }, 'bots', gate.RULED.bots, ['--check']);
    expect(bots.argv).toEqual(['npm', 'run', 'bots', '--', '--check']);
    expect(bots.shown).toBe('npm run bots -- --check');
    const without = gate.commandFor({}, 'bots', gate.RULED.bots, ['--check']);
    expect(without.argv).toEqual([...gate.RULED.bots, '--check']);
    expect(without.script).toBe(false);
    expect(without.shown).toContain('package.json has no script "bots" yet');
  });

  it('refuses a phase it does not hold, before it runs anything', () => {
    // The phase after the last one built: a phase the gate holds would run the whole gate from inside npm test.
    const beyond = String(Number(gate.PHASES[gate.PHASES.length - 1]) + 1);
    expect(gate.PHASES).not.toContain(beyond);
    const r = spawnSync(process.execPath, ['tools/gate.mjs', '--phase', beyond], { encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain(`asked: phase ${beyond}`);
    expect(r.stdout).toBe('');
  }, SCRIPT_LIMIT_MS);
});

describe('npm run gate, M4 read from the records', () => {
  const files = ['replays/a.json', 'replays/b.json'];
  const good = () => ({
    files,
    replay: { shown: 'npm run replay', code: 0, record: { rates: [1, 2], results: [{ file: files[0], pass: true, hash: H1 }, { file: files[1], pass: true, hash: H2 }] } },
    determinism: { shown: 'node tools/determinism.mjs --replays-only', code: 0, record: { replays: [{ file: files[0], equal: true, hashFirst: H1, hashSecond: H1 }, { file: files[1], equal: true, hashFirst: H2, hashSecond: H2 }] } },
  });

  it('reads NOT GREEN when replays/ holds no replay: nothing was played', () => {
    const read = gate.readM4({ files: [], replay: null, determinism: null });
    expect(read.state).toBe('NOT GREEN');
    expect(read.text).toContain('holds no committed replay');
  });

  it('passes with the count of the replays and the two equal hashes of each', () => {
    const read = gate.readM4(good());
    expect(read.state).toBe('PASS');
    expect(read.text).toContain(`${files.length} committed replays`);
    expect(read.text).toContain(`${files[0]} ${H1} = ${H1}`);
    expect(read.text).toContain(`${files[1]} ${H2} = ${H2}`);
  });

  it('fails when a command did not exit 0, when two plays differ, and when a replay is in no record', () => {
    const exit = good();
    exit.replay.code = 1;
    expect(gate.readM4(exit).state).toBe('FAIL');
    const exit2 = good();
    exit2.determinism.code = 1;
    expect(gate.readM4(exit2).state).toBe('FAIL');
    const differ = good();
    differ.determinism.record.replays[1]!.hashSecond = H1;
    const read = gate.readM4(differ);
    expect(read.state).toBe('FAIL');
    expect(read.text).toContain(`${files[1]}: the two plays differ`);
    const gone = good();
    gone.replay.record.results.pop();
    expect(gate.readM4(gone).text).toContain(`${files[1]} is not in the record of the replay command`);
    const other = good();
    other.replay.record.results[0]!.hash = H2;
    expect(gate.readM4(other).state).toBe('FAIL');
    const never = good();
    (never as { replay: unknown }).replay = null;
    expect(gate.readM4(never as never).state).toBe('FAIL');
  });
});

describe('npm run gate, M5 read from the records', () => {
  const level = 'LEVEL';
  const table = [
    '# A made-up table',
    '',
    '| Target row | Rider | Band | Reading (words) | Lever if not met |',
    '| --- | --- | --- | --- | --- |',
    '| First row | slow | 1 to 2 | met | - |',
    '| Second row | slow | 1 to 2 | not met | `a_lever` |',
    '| Second row | quick | 1 to 2 | at the edge | - |',
    '',
    'A sentence that says not met and is no row.',
    '',
    '| Other | Count |',
    '| --- | --- |',
    '| not met | 3 |',
    '',
    '| Target row | Reading |',
    '| --- | --- |',
    '| Third row | not met |',
  ].join('\n');
  const rides = [
    { rider: 'slow', seed: 0, end: 'ended-well', steps: 10, hash: H1, error: null },
    { rider: 'slow', seed: 1, end: { route: 'ended-badly', tick: 9 }, steps: 9, hash: H2, error: null },
    { rider: 'quick', seed: 0, end: 'ended-well', steps: 10, hash: H1, error: null },
  ];
  const fileOf = (r: { rider: string; seed: number }) => gate.rideFile(level, r);
  const good = () => ({
    bots: { shown: 'npm run bots -- --check', code: 0 as number | null, lastLine: 'bots: PASS  the table equals the committed one' },
    runs: [{ level, path: `${gate.BOTS_OUT}/${level}/run.json`, record: { commit: 'abc', tree: 'def', dataHash: H1, rides: structuredClone(rides) as Record<string, unknown>[], table: `bots/out/${level}.md` }, tableText: table as string | null }],
    missing: [] as string[],
    others: 0,
    replay: { shown: 'node tools/replay.mjs over the files', code: 0 as number | null, record: { results: rides.map((r) => ({ file: fileOf(r), pass: true })) } },
  });

  it('reads the command\'s last line from what it printed, not from the other stream written after it', () => {
    expect(gate.lastLineOf('a table\nbots: PASS  the words\n', 'so many runs in so long\n')).toBe('bots: PASS  the words');
    expect(gate.lastLineOf('', 'it died: no such word\n\n')).toBe('it died: no such word');
    expect(gate.lastLineOf('', '')).toBe('');
    const m = good();
    m.bots.lastLine = gate.lastLineOf('a table\nbots: PASS  the words\n', 'so many runs in so long\n');
    expect(gate.readM5(m).state).toBe('PASS');
  });

  it('names a ride\'s replay file as the riders write it', () => {
    expect(fileOf(rides[0]!)).toBe(`${gate.BOTS_OUT}/${level}/slow/seed-0.json`);
  });

  it('reads the rows not met by name, with the rider and the lever, from every table with a Reading column', () => {
    expect(gate.rowsNotMet(table)).toEqual([
      { row: 'Second row', rider: 'slow', lever: '`a_lever`', name: 'Second row, rider slow' },
      { row: 'Third row', rider: null, lever: null, name: 'Third row' },
    ]);
    expect(gate.rowsNotMet('no table')).toEqual([]);
  });

  it('names a row by the heading above when the table\'s first column is the rider, and reads the first Reading column alone', () => {
    const byRider = [
      '### A made-up part',
      '',
      '| Rider | Band | Riders | Reading (words) | Model | Reading | Levers |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      '| slow | - | a | met | b | not met | `one_lever` |',
      '| quick | - | a | not met | b | met | `one_lever` |',
    ].join('\n');
    expect(gate.rowsNotMet(byRider)).toEqual([
      { row: 'A made-up part', rider: 'quick', lever: '`one_lever`', name: 'A made-up part, rider quick' },
    ]);
    expect(gate.rowsNotMet(byRider.split('\n').slice(2).join('\n'))[0]!.name).toBe('a table with no heading, rider quick');
  });

  it('passes with the counts of rides, ends and replays equal; a row not met is no failed check and is named', () => {
    const read = gate.readM5(good());
    expect(read.state).toBe('PASS');
    expect(read.text).toContain(`rides ${rides.length}`);
    expect(read.text).toContain(`reached an end with no error ${rides.length} (2 ended-well, 1 ended-badly)`);
    expect(read.text).toContain(`play again exactly ${rides.length} of ${rides.length}`);
    expect(read.text).toContain('2: Second row, rider slow; Third row');
  });

  it('tells the distinct replay files from their copies: the first of each kind is played, in the order given', () => {
    const sums = [
      { file: 'a/seed-0.json', sum: H1 },
      { file: 'a/seed-1.json', sum: H2 },
      { file: 'b/seed-0.json', sum: H1 },
      { file: 'c/seed-0.json', sum: H1 },
    ];
    expect(gate.distinctReplays(sums)).toEqual({
      play: ['a/seed-0.json', 'a/seed-1.json'],
      copies: { 'b/seed-0.json': 'a/seed-0.json', 'c/seed-0.json': 'a/seed-0.json' },
    });
    expect(gate.distinctReplays([])).toEqual({ play: [], copies: {} });
  });

  it('plays each distinct replay once: a copy takes the result of the file played for it, and the line says how many were copies', () => {
    const m: ReturnType<typeof good> & { copies?: Record<string, string> } = good();
    const copy = fileOf(rides[2]!);
    const original = fileOf(rides[0]!);
    m.copies = { [copy]: original };
    m.replay.record.results = m.replay.record.results.filter((r) => r.file !== copy);
    const read = gate.readM5(m);
    expect(read.state).toBe('PASS');
    expect(read.text).toContain(`play again exactly ${rides.length} of ${rides.length}`);
    expect(read.text).toContain(`(${rides.length - 1} distinct files played once; 1 is a copy, byte for byte, of a file played and takes its result)`);
    // With no copy the line says nothing of copies.
    expect(gate.readM5(good()).text).not.toContain('distinct');
    // A copy of a file that does not play again fails with it, by both names.
    m.replay.record.results.find((r) => r.file === original)!.pass = false;
    const bad = gate.readM5(m);
    expect(bad.state).toBe('FAIL');
    expect(bad.text).toContain(`play again exactly ${rides.length - 2} of ${rides.length}`);
    expect(bad.text).toContain(`${copy} (a copy of ${original}) does not play again exactly`);
    // A copy is not excused when its file's result is not in the record at all.
    const none: ReturnType<typeof good> & { copies?: Record<string, string> } = good();
    none.copies = { [copy]: 'no/such/file.json' };
    expect(gate.readM5(none).state).toBe('FAIL');
    expect(gate.readM5(none).text).toContain(`${copy} (a copy of no/such/file.json) is not in the record of the replay`);
  });

  it('fails on a ride that ended in an error, and on one that reached no end', () => {
    const m = good();
    m.runs[0]!.record.rides[1]!.error = 'a made-up error\nwith a second line';
    const read = gate.readM5(m);
    expect(read.state).toBe('FAIL');
    expect(read.text).toContain('rider slow, seed 1 ended in an error: a made-up error');
    expect(read.text).toContain(`reached an end with no error ${rides.length - 1}`);
    const noEnd = good();
    noEnd.runs[0]!.record.rides[2]!.end = null;
    expect(gate.readM5(noEnd).text).toContain('rider quick, seed 0 reached no end');
    expect(gate.readM5(noEnd).state).toBe('FAIL');
  });

  it('fails when the command did not exit 0, when its last line is no pass, and when the run wrote no record', () => {
    const exit = good();
    exit.bots.code = 1;
    exit.bots.lastLine = 'bots: FAIL  the table differs';
    const read = gate.readM5(exit);
    expect(read.state).toBe('FAIL');
    expect(read.text).toContain('bots: FAIL  the table differs');
    const line = good();
    line.bots.lastLine = 'something else';
    expect(gate.readM5(line).state).toBe('FAIL');
    const none = good();
    none.runs = [];
    const read2 = gate.readM5(none);
    expect(read2.state).toBe('FAIL');
    expect(read2.text).toContain('wrote no record');
  });

  it('fails when a replay of the run is missing, is not equal, or was not played', () => {
    const missing = good();
    missing.missing = [fileOf(rides[2]!)];
    missing.replay.record.results.pop();
    const read = gate.readM5(missing);
    expect(read.state).toBe('FAIL');
    expect(read.text).toContain(`${fileOf(rides[2]!)} is not there`);
    expect(read.text).toContain(`play again exactly ${rides.length - 1} of ${rides.length}`);
    const unequal = good();
    (unequal.replay.record.results[0] as { pass: boolean }).pass = false;
    unequal.replay.code = 1;
    expect(gate.readM5(unequal).state).toBe('FAIL');
    expect(gate.readM5(unequal).text).toContain(`${fileOf(rides[0]!)} does not play again exactly`);
    const notPlayed = good();
    (notPlayed as { replay: unknown }).replay = null;
    expect(gate.readM5(notPlayed as never).state).toBe('FAIL');
    const noTable = good();
    noTable.runs[0]!.tableText = null;
    expect(gate.readM5(noTable).state).toBe('FAIL');
  });

  it('counts a run two riders share once, and says how many other files were not played', () => {
    const m = good();
    m.runs[0]!.record.rides.push({ rider: 'slow', seed: 0, end: 'ended-well', steps: 10, hash: H1, error: null });
    m.others = 2;
    const read = gate.readM5(m);
    expect(read.state).toBe('PASS');
    expect(read.text).toContain(`rides ${rides.length + 1}`);
    expect(read.text).toContain(`play again exactly ${rides.length} of ${rides.length} files`);
    expect(read.text).toContain('2 other replay files');
  });
});

describe('npm run gate, PLAY read from the record of the pairs', () => {
  const expected = gate.expectedPairs();
  const fresh = { files: 3, bytes: 30, sha256: H1 };
  const path = gate.PLAY_RECORD;
  const stillOf = (pair: string) => `out/work/playproof/${pair}/01-first-title.png`;
  const good = () => ({
    record: {
      commit: 'abc', tree: 'def', dirty: false, dist: { ...fresh },
      pairs: expected.map((pair) => ({ pair, pass: true, routes: [{ route: 'first-time', seed: 1, end: 'ended-well', steps: 5, hash: H2, checkpoints: 2, equal: true, stills: [stillOf(pair)] }] })),
    } as Record<string, any> | null,
    path, fresh: fresh as typeof fresh | null, expected, exists: (_: string) => true, command: gate.PLAY_COMMAND,
  });

  it('asks for a pair of every window with every input of the capture\'s own lists, each under a name of its own', () => {
    // The count is the lists' own: nine while the capture played three windows, twelve with the sideways
    // phone (the lead's ruling of Dec 4, 2026, 9:53 PM MT); no count is typed here.
    const { WINDOWS, INPUTS } = playproof;
    expect(WINDOWS.length).toBeGreaterThan(0);
    expect(INPUTS.length).toBeGreaterThan(0);
    expect(expected.length).toBe(WINDOWS.length * INPUTS.length);
    for (const window of WINDOWS) for (const input of INPUTS) expect(expected).toContain(`${window}-${input}`);
    // Every window the capture plays is a judged window of the config.
    for (const window of WINDOWS) expect(Object.keys(config().windows)).toContain(window);
    expect(new Set(expected).size).toBe(expected.length);
    expect(gate.expectedPairs(['a', 'b'], ['x'])).toEqual(['a-x', 'b-x']);
  });

  it('reads NOT RUN, with the cause in quotes and the maker\'s command, when there is no record', () => {
    const m = good();
    m.record = null;
    const read = gate.readPlay(m);
    expect(read.state).toBe('NOT RUN');
    expect(read.text.startsWith(`not run on this main: "there is no record ${path}: the ${expected.length} pairs were not played on this build". `)).toBe(true);
    // One maker, the capture agent; the gate rides nothing of it and names the maker's command.
    expect(read.text).toContain('the capture agent');
    expect(read.text).toContain('the gate does not ride it');
    expect(read.text.endsWith(`The maker's command: ${gate.PLAY_COMMAND}`)).toBe(true);
    expect(read.text).not.toContain('Run: ');
  });

  it('reads NOT RUN, with the cause in quotes and the commit the record was made on, when the record is of another main', () => {
    const m = good();
    m.record!.dist.sha256 = H2;
    const read = gate.readPlay(m);
    expect(read.state).toBe('NOT RUN');
    expect(read.text.startsWith(`not run on this main: "${path} is of another build: its dist is `)).toBe(true);
    expect(read.text).toContain(H1);
    expect(read.text).toContain(H2);
    // The sha of the main it was made on, as the record has it; whether this tree holds it, where the gate knows.
    expect(read.text).toContain(`made on commit ${m.record!.commit})`);
    expect(gate.readPlay({ ...m, held: true } as any).text).toContain(`made on commit ${m.record!.commit}, which this tree holds)`);
    expect(gate.readPlay({ ...m, held: false } as any).text).toContain(`made on commit ${m.record!.commit}, which this tree does not hold)`);
    expect(read.text.endsWith(`The maker's command: ${gate.PLAY_COMMAND}`)).toBe(true);
    expect(read.text).not.toContain('Run: ');
    const sameHashOtherSize = good();
    sameHashOtherSize.record!.dist.bytes += 1;
    expect(gate.readPlay(sameHashOtherSize).state).toBe('NOT RUN');
    const noDist = good();
    delete noDist.record!.dist;
    expect(gate.readPlay(noDist).state).toBe('NOT RUN');
    // No build to hold it against, or a record that cannot be read: the gate's own lack, NOT GREEN as before.
    const noBuild = good();
    noBuild.fresh = null;
    expect(gate.readPlay(noBuild).state).toBe('NOT GREEN');
    const broken = good();
    broken.record = { fault: 'no JSON' };
    expect(gate.readPlay(broken).state).toBe('NOT GREEN');
  });

  it('passes on every pair of this build, and names them and the folder of the stills', () => {
    const read = gate.readPlay(good());
    expect(read.state).toBe('PASS');
    expect(read.text).toContain(`${expected.length} of ${expected.length} pairs passed`);
    for (const pair of expected) expect(read.text).toContain(`${pair} (1 route`);
    expect(read.text).toContain(`${expected.length} under out/work/playproof/`);
  });

  it('fails on a record of this build with a pair missing, not passed, not equal or with no still', () => {
    const eight = good();
    const dropped = eight.record!.pairs.pop().pair;
    const read = gate.readPlay(eight);
    expect(read.state).toBe('FAIL');
    expect(read.text).toContain(`the pair ${dropped} is not in the record`);
    expect(read.text).toContain(`${expected.length - 1} of ${expected.length} pairs passed`);

    const notPassed = good();
    notPassed.record!.pairs[0].pass = false;
    expect(gate.readPlay(notPassed).state).toBe('FAIL');
    // With no fault in the record the line says that the cause is not there, and names no fault of its own making.
    expect(gate.readPlay(notPassed).text).toContain(`the pair ${expected[0]} did not pass: the record names no fault of it`);

    const unequal = good();
    unequal.record!.pairs[1].routes.push({ route: 'second', seed: 2, end: 'ended-well', steps: 5, hash: H2, checkpoints: 2, equal: false, stills: [] });
    const read2 = gate.readPlay(unequal);
    expect(read2.state).toBe('FAIL');
    expect(read2.text).toContain(`the pair ${expected[1]}: the headless replay is not equal on second`);

    const noStill = good();
    noStill.record!.pairs[2].routes[0].stills = [];
    expect(gate.readPlay(noStill).text).toContain(`the pair ${expected[2]} kept no still`);
    expect(gate.readPlay(noStill).state).toBe('FAIL');

    const stillGone = good();
    stillGone.exists = (p: string) => p !== stillOf(expected[3]!);
    expect(gate.readPlay(stillGone).state).toBe('FAIL');
    expect(gate.readPlay(stillGone).text).toContain(`the pair ${expected[3]}: 1 of its 1 stills is not there`);

    const twice = good();
    twice.record!.pairs.push(structuredClone(twice.record!.pairs[0]));
    expect(gate.readPlay(twice).state).toBe('FAIL');

    const moved = good();
    moved.record!.distMovedDuringTheProof = true;
    expect(gate.readPlay(moved).state).toBe('FAIL');
    expect(gate.readPlay(moved).text).toContain('dist/ moved while the pairs were played');

    const noRoute = good();
    noRoute.record!.pairs[4].routes = [];
    expect(gate.readPlay(noRoute).state).toBe('FAIL');
  });

  it('says a pair that did not pass with the faults the record holds of it, word for word, and cuts them to their room', () => {
    // Made-up words of made-up faults; no value of the game.
    const first = 'the page stands on a made-up screen, not on Results';
    const second = 'a made-up error of the page:\n  at a line';
    const m = good();
    m.record!.pairs[0].pass = false;
    m.record!.pairs[0].faults = [first, second];
    const read = gate.readPlay(m);
    expect(read.state).toBe('FAIL');
    // Each fault as the record has it, in the record's order; white space of a fault is laid flat, no word moves.
    expect(read.text).toContain(`the pair ${expected[0]} did not pass: "${first}"; "${second.replace(/\s+/g, ' ')}"`);
    expect(read.text).toContain(`${expected.length - 1} of ${expected.length} pairs passed`);
    expect(read.text).toContain('; 1 fault: ');

    // Every pair that fell stands in the line with its own cause, however many other faults there are.
    const every = good();
    every.record!.pairs.forEach((p: any, i: number) => { p.pass = false; p.faults = [`made-up cause ${i}`]; p.routes[0].equal = false; });
    const all = gate.readPlay(every).text;
    expected.forEach((pair, i) => expect(all, pair).toContain(`the pair ${pair} did not pass: "made-up cause ${i}"`));
    expect(all).toContain(`; ${expected.length + expected.length} faults: `);

    // The room: the faults that fit stand whole and the rest are counted; one fault longer than the room is cut and marked.
    const word = 'x'.repeat(gate.PLAY_FAULTS_ROOM / 2);
    expect(gate.pairFaults([word, word, word, word])).toBe(`"${word}"; "${word}" and 2 more faults of the pair in the record`);
    expect(gate.pairFaults([word, word, `${word}y`])).toBe(`"${word}"; "${word}" and 1 more fault of the pair in the record`);
    const long = 'y'.repeat(gate.PLAY_FAULTS_ROOM + 1);
    expect(gate.pairFaults([long, word])).toBe(`"${'y'.repeat(gate.PLAY_FAULTS_ROOM)}..." and 1 more fault of the pair in the record`);
    expect(gate.pairFaults([])).toBe(gate.pairFaults(undefined));
    expect(gate.pairFaults(['  ', ''])).toBe(gate.pairFaults([]));
    expect(gate.pairFaults([first], gate.PLAY_FAULTS_ROOM)).toBe(`"${first}"`);
  });

  it('reads a record that lacks a route the gate is owed as NOT GREEN, never PASS, and says the rides of each route', () => {
    // What the gate is owed, by the play proof's own rule and no list of this test: the returning route in every
    // pair, the first launch once a window.
    const owed: Record<string, string[]> = (gate as any).owedRoutes();
    expect(Object.keys(owed)).toEqual(expected);
    for (const windowName of playproof.WINDOWS) {
      const window = playproof.windowSpecs([windowName])[0];
      for (const input of playproof.INPUTS) expect(owed[`${windowName}-${input}`]).toEqual(playproof.routesOf(input, [playproof.firstLaunchInput(window, playproof.INPUTS)]));
    }
    const [returning, first] = playproof.ROUTES_ASKED.both;
    expect(expected.every((pair) => owed[pair].includes(returning))).toBe(true);
    expect(expected.filter((pair) => owed[pair].includes(first)).length).toBe(playproof.WINDOWS.length);

    const ride = (route: string, pair: string) => ({ route, seed: 1, end: 'ended-well', steps: 5, hash: H2, checkpoints: 2, equal: true, stills: [stillOf(pair)] });
    const withRoutes = (routesOfPair: (pair: string) => string[]) => {
      const m = good();
      m.record!.pairs = expected.map((pair) => ({ pair, pass: true, routes: routesOfPair(pair).map((r) => ride(r, pair)) }));
      return { ...m, owed };
    };
    // The count of rides by route, as the line says it: in the order the routes are first met.
    const word = (routes: string[]) => {
      const names = [...new Set(routes)];
      return `${names.map((n) => `${n} ${routes.filter((r) => r === n).length}`).join(', ')} (${routes.length} ride${routes.length === 1 ? '' : 's'})`;
    };
    const allOwed = expected.flatMap((pair) => owed[pair]);

    // Every route owed is in the record: PASS, and the line counts the rides of each route beside the rides owed.
    const whole = gate.readPlay(withRoutes((pair) => owed[pair]));
    expect(whole.state).toBe('PASS');
    expect(whole.text).toContain(`${expected.length} of ${expected.length} pairs passed`);
    expect(whole.text).toContain(`; the rides of the record by route: ${word(allOwed)}; owed to the gate: ${word(allOwed)};`);

    // The record of the first launch alone, a pair a ride, every pair passed (the gate of Dec 3, 2026, on main
    // fc03d98d read PASS on it): NOT GREEN, with the command, no pair passed and nothing called a fault.
    const firstAlone = gate.readPlay(withRoutes(() => [first]));
    expect(firstAlone.state).toBe('NOT GREEN');
    expect(firstAlone.state).not.toBe('PASS');
    expect(firstAlone.text).toContain(`0 of ${expected.length} pairs passed`);
    expect(firstAlone.text).toContain(`; the rides of the record by route: ${word(expected.map(() => first))}; owed to the gate: ${word(allOwed)};`);
    expect(firstAlone.text).toContain(`${expected.length} pairs with a route owed and not ridden: ${expected[0]} lacks the ${returning} route (it holds ${first})`);
    for (const pair of expected) expect(firstAlone.text).toContain(`${pair} lacks the ${returning} route`);
    expect(firstAlone.text.endsWith(`. Run: ${gate.PLAY_COMMAND}`)).toBe(true);
    expect(firstAlone.text).not.toContain(' fault: ');
    expect(firstAlone.text).not.toContain(' faults: ');

    // One pair lacks its first launch and nothing else is wrong: NOT GREEN, the other pairs passed.
    const owesFirst = expected.find((pair) => owed[pair].includes(first))!;
    const oneShort = gate.readPlay(withRoutes((pair) => (pair === owesFirst ? [returning] : owed[pair])));
    expect(oneShort.state).toBe('NOT GREEN');
    expect(oneShort.text).toContain(`${expected.length - 1} of ${expected.length} pairs passed`);
    expect(oneShort.text).toContain(`1 pair with a route owed and not ridden: ${owesFirst} lacks the ${first} route (it holds ${returning})`);

    // A pair with no ride at all lacks its routes: it is owed, and is not said twice as a pair with no route.
    const none = gate.readPlay(withRoutes((pair) => (pair === expected[1] ? [] : owed[pair])));
    expect(none.state).toBe('NOT GREEN');
    expect(none.text).toContain(`${expected[1]} lacks the ${owed[expected[1]].join(' and the ')} route (it holds none)`);
    expect(none.text).not.toContain('has no route');

    // The play proof fails a pair for a route it did not ride (--routes under --gate): the pair stands among the
    // owed with the record's own fault of it, and the line is NOT GREEN, not FAIL.
    const said = 'a made-up word of the play proof: not ridden, and owed';
    const notRidden = withRoutes(() => [first]);
    for (const p of notRidden.record!.pairs) Object.assign(p, { pass: false, faults: [said] });
    const readNotRidden = gate.readPlay(notRidden);
    expect(readNotRidden.state).toBe('NOT GREEN');
    expect(readNotRidden.text).toContain(`${expected[0]} lacks the ${returning} route (it holds ${first}), and did not pass: "${said}"`);

    // A fault the gate reads by itself stands beside it and reads FAIL, with the owed route named all the same.
    const unequal = withRoutes((pair) => (pair === owesFirst ? [returning] : owed[pair]));
    unequal.record!.pairs.find((p: any) => p.pair !== owesFirst).routes[0].equal = false;
    const readUnequal = gate.readPlay(unequal);
    expect(readUnequal.state).toBe('FAIL');
    expect(readUnequal.text).toContain(`${owesFirst} lacks the ${first} route`);
    expect(readUnequal.text).toContain('the headless replay is not equal');
    // A pair that holds its routes and did not pass is a fault as ever.
    const fell = withRoutes((pair) => owed[pair]);
    Object.assign(fell.record!.pairs[0], { pass: false, faults: ['a made-up fall'] });
    expect(gate.readPlay(fell).state).toBe('FAIL');
    expect(gate.readPlay(fell).text).toContain(`the pair ${expected[0]} did not pass: "a made-up fall"`);

    // A record past its time is NOT GREEN by that word first, with the record's command.
    const late = withRoutes(() => [first]);
    Object.assign(late.record!, { notGreen: true, pastTime: ['a made-up ride stopped at its time'], command: 'a made-up command' });
    expect(gate.readPlay(late).state).toBe('NOT GREEN');
    expect(gate.readPlay(late).text.endsWith('. Run: a made-up command')).toBe(true);

    // Each call of readPlay in the gate hands it the owed routes: no line PLAY is read without them.
    const source = readFileSync(new URL('../../tools/gate.mjs', import.meta.url), 'utf8');
    const calls = source.split('\n').filter((l) => /= readPlay\(\{/.test(l));
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) expect(call).toContain('owed: owedRoutes()');
  });

  it('reads a record that ran past its time as NOT GREEN with the record\'s own command, never FAIL', () => {
    // Made-up words, as the play proof would write them; no value of the game.
    const again = `a made-up command --pairs ${expected[0]},${expected[1]}`;
    const word = 'a made-up ride stopped at its time';
    const cause = 'stopped past its time (a made-up limit)';
    // A ride stopped in its time's end: the pair holds no route and no still, and the pair after it was never begun.
    const m = good();
    m.record!.pairs[0] = { pair: expected[0], pass: false, pastTime: true, faults: [cause], routes: [] };
    m.record!.pairs.splice(1, 1);
    Object.assign(m.record!, { notGreen: true, pastTime: [word], command: again });
    const read = gate.readPlay(m);
    expect(read.state).toBe('NOT GREEN');
    expect(read.text).toContain(`${expected.length - 2} of ${expected.length} pairs passed`);
    expect(read.text).toContain(`the record says notGreen): ${word}`);
    expect(read.text).toContain(`stopped in its ride and owed again: ${expected[0]} ("${cause}")`);
    expect(read.text).toContain(`never begun and owed: ${expected[1]}`);
    expect(read.text.endsWith(`. Run: ${again}`)).toBe(true);
    // Nothing of it is called a fault: no route, no still and no missing pair is held against a ride that was stopped.
    expect(read.text).not.toContain(' fault: ');
    expect(read.text).not.toContain(' faults: ');
    expect(read.text).not.toContain('is not in the record');
    expect(read.text).not.toContain('has no route');

    // The whole past its time with every pair played and passed: still NOT GREEN, by the record's word alone.
    const whole = good();
    Object.assign(whole.record!, { notGreen: true, pastTime: [word] });
    const read2 = gate.readPlay(whole);
    expect(read2.state).toBe('NOT GREEN');
    // A record that names no command is answered with the gate's own.
    expect(read2.text.endsWith(`. Run: ${gate.PLAY_COMMAND}`)).toBe(true);

    // A pair that says pastTime in a record that does not say notGreen reads the same, and says which it was.
    const pairOnly = good();
    pairOnly.record!.pairs[2] = { pair: expected[2], pass: false, pastTime: true, faults: [cause], routes: [] };
    const read3 = gate.readPlay(pairOnly);
    expect(read3.state).toBe('NOT GREEN');
    expect(read3.text).toContain('a pair of the record says pastTime');
    expect(read3.text).toContain('the record gives no word of it');

    // A pair that fell for a cause of its own beside a late one: NOT GREEN still, and the pair stands with its faults.
    const both = good();
    both.record!.pairs[0] = { pair: expected[0], pass: false, pastTime: true, faults: [cause], routes: [] };
    both.record!.pairs[1].pass = false;
    both.record!.pairs[1].faults = ['a made-up cause of its own'];
    Object.assign(both.record!, { notGreen: true, pastTime: [word], command: again });
    const read4 = gate.readPlay(both);
    expect(read4.state).toBe('NOT GREEN');
    expect(read4.text).toContain(`the pair ${expected[1]} did not pass: "a made-up cause of its own"`);
    expect(read4.text).toContain('the faults above stand beside it');

    // The red controls. notGreen false and no late pair: a missing pair is a fault and the line is FAIL, as ever.
    const plain = good();
    plain.record!.pairs.splice(1, 1);
    Object.assign(plain.record!, { notGreen: false, pastTime: [] });
    expect(gate.readPlay(plain).state).toBe('FAIL');
    // A pair that passed is not made late by the mark, and a clean record with notGreen false passes.
    const fine = good();
    fine.record!.pairs[0].pastTime = true;
    Object.assign(fine.record!, { notGreen: false, pastTime: [] });
    expect(gate.readPlay(fine).state).toBe('PASS');
    // A record of another build is of another build first: its notGreen is not this build's.
    const other = good();
    Object.assign(other.record!, { notGreen: true, pastTime: [word], command: again, dist: { ...fresh, sha256: H2 } });
    const read5 = gate.readPlay(other);
    expect(read5.state).toBe('NOT RUN');
    expect(read5.text).toContain('is of another build');
    expect(read5.text).not.toContain('ran past its time');
  });

  it('says the play proof\'s own time as the record has it, in whole seconds, and fails nothing by it', () => {
    // A made-up time: so many whole seconds, written in the record's unit, and a part of a second over.
    const seconds = expected.length * expected.length;
    const ms = Number(`${seconds}000`);
    const timed = good();
    timed.record!.wallMs = ms + 1;
    const read = gate.readPlay(timed);
    expect(read.state).toBe('PASS');
    expect(read.text).toContain(`the play proof's own time: ${seconds} s (the record's wallMs)`);
    expect(gate.playTime(ms)).toBe(`${seconds} s (the record's wallMs)`);
    // A record of the tool before the field: said, not failed, and no time made up.
    const untimed = gate.readPlay(good());
    expect(untimed.state).toBe('PASS');
    expect(untimed.text).toContain('the play proof\'s own time: not said in the record (no wallMs)');
    for (const bad of [undefined, null, 'long', -1, Number.NaN]) expect(gate.playTime(bad)).toBe(gate.playTime(undefined));
  });

  it('a pair with a second route passes when both are equal and one kept a still; a pair not asked is only named', () => {
    const m = good();
    m.record!.pairs[0].routes.push({ route: 'second', seed: 2, end: 'ended-well', steps: 5, hash: H2, checkpoints: 2, equal: true, stills: [] });
    m.record!.pairs.push({ pair: 'another-pair', pass: false, routes: [] });
    const read = gate.readPlay(m);
    expect(read.state).toBe('PASS');
    expect(read.text).toContain(`${expected[0]} (2 routes`);
    expect(read.text).toContain('not asked by this gate: another-pair');
  });

  describe('the page\'s answers that the rider never gave (answers.never of each route)', () => {
    const answersOf = (never: number, kinds: Record<string, number> = {}) => ({ given: 4, asGiven: 4, neverGiven: kinds, never, chestSkips: 0, notTaken: [], notGiven: [], focus: 'read', focusApart: 0 });
    const measured = () => {
      const m: ReturnType<typeof good> & { neverFails?: boolean } = good();
      for (const p of m.record!.pairs) for (const r of p.routes) r.answers = answersOf(0);
      return m;
    };

    it('reads the count of a route, and null where the record does not measure it', () => {
      expect(gate.neverOf({ answers: answersOf(0) })).toBe(0);
      expect(gate.neverOf({ answers: answersOf(3) })).toBe(3);
      expect(gate.neverOf({ answers: null })).toBeNull();
      expect(gate.neverOf({})).toBeNull();
      expect(gate.neverOf({ answers: { never: 'none' } })).toBeNull();
    });

    it('fails nothing before the phase the lead named, and fails from it on', () => {
      expect(gate.neverFailsIn('0')).toBe(false);
      expect(gate.neverFailsIn('1')).toBe(false);
      expect(gate.neverFailsIn(String(gate.NEVER_FAILS_FROM_PHASE))).toBe(true);
      expect(gate.neverFailsIn(String(gate.NEVER_FAILS_FROM_PHASE + 1))).toBe(true);
    });

    it('says the count in the line of a phase where it fails nothing: 0, above 0, and not measured', () => {
      const zero = gate.readPlay(measured());
      expect(zero.state).toBe('PASS');
      expect(zero.text).toContain(`(answers.never): 0 on ${expected.length} routes; the count fails the play proof from Phase ${gate.NEVER_FAILS_FROM_PHASE}`);

      const above = measured();
      above.record!.pairs[2].routes[0].answers = answersOf(3, { pick: 2, confirm: 1, cancel: 0 });
      const said = gate.readPlay(above);
      expect(said.state).toBe('PASS');
      expect(said.text).toContain(`(answers.never): 3 on ${expected.length} routes: ${expected[2]} first-time 3 (pick 2, confirm 1) (no failed check in this phase)`);

      // A record of the tool before the field: not measured, and never read as 0.
      const old = gate.readPlay(good());
      expect(old.state).toBe('PASS');
      expect(old.text).toContain('(answers.never): not measured (no route of the record holds the count) (no failed check in this phase)');
      expect(old.text).not.toContain('(answers.never): 0');
    });

    it('from that phase: passes on 0 everywhere, fails on a count above 0 by pair, route and kind', () => {
      const zero = measured();
      zero.neverFails = true;
      const pass = gate.readPlay(zero);
      expect(pass.state).toBe('PASS');
      expect(pass.text).toContain(`(answers.never): 0 on ${expected.length} routes`);
      expect(pass.text).not.toContain('from Phase');

      const above = measured();
      above.neverFails = true;
      above.record!.pairs[2].routes[0].answers = answersOf(1, { hold: 1 });
      const fail = gate.readPlay(above);
      expect(fail.state).toBe('FAIL');
      expect(fail.text).toContain(`${expected.length - 1} of ${expected.length} pairs passed`);
      expect(fail.text).toContain(`the pair ${expected[2]}: on first-time the page took 1 answer of an open reward that the rider never gave (hold 1)`);
    });

    it('from that phase: a count that is not measured reads NOT GREEN with the command, never 0', () => {
      const old: ReturnType<typeof good> & { neverFails?: boolean } = good();
      old.neverFails = true;
      const read = gate.readPlay(old);
      expect(read.state).toBe('NOT GREEN');
      expect(read.text).toContain(`not measured on ${expected.length} routes, so it is not proven to be 0. Run: ${gate.PLAY_COMMAND}`);

      const one = measured();
      one.neverFails = true;
      one.record!.pairs[0].routes[0].answers = null;
      const part = gate.readPlay(one);
      expect(part.state).toBe('NOT GREEN');
      expect(part.text).toContain(`0 on ${expected.length - 1} routes; not measured on 1: ${expected[0]} first-time`);

      // A fault outweighs it: a count above 0 beside a route not measured reads FAIL.
      one.record!.pairs[1].routes[0].answers = answersOf(2);
      expect(gate.readPlay(one).state).toBe('FAIL');
    });
  });

  describe('a record played on another machine, handed over by --play-record', () => {
    const none = (_: string) => false;
    it('does not look for the stills\' files, and says where they are kept', () => {
      // On this machine not one still is there: the clone's own record fails on it, the handed one does not.
      expect(gate.readPlay({ ...good(), exists: none }).state).toBe('FAIL');
      const read = gate.readPlay({ ...good(), exists: none, elsewhere: true });
      expect(read.state).toBe('PASS');
      expect(read.text).toContain(`${expected.length} of ${expected.length} pairs passed`);
      expect(read.text).toContain('the stills are kept where it was played and not looked for here');
      expect(gate.readPlay({ ...good(), elsewhere: false }).text).not.toContain('not looked for here');
    });
    it('still asks the same site: a record of another build is not green, with both sums', () => {
      const m = { ...good(), exists: none, elsewhere: true };
      m.record!.dist.sha256 = H2;
      const read = gate.readPlay(m);
      expect(read.state).toBe('NOT RUN');
      expect(read.text).toContain(H1);
      expect(read.text).toContain(H2);
      expect(gate.readPlay({ ...good(), elsewhere: true, fresh: null }).state).toBe('NOT GREEN');
      expect(gate.readPlay({ ...good(), elsewhere: true, record: null }).state).toBe('NOT RUN');
    });
    it('still fails a pair that did not pass, whose replay is not equal, or that names no still', () => {
      const failed = { ...good(), exists: none, elsewhere: true };
      failed.record!.pairs[0].pass = false;
      expect(gate.readPlay(failed).state).toBe('FAIL');
      const unequal = { ...good(), exists: none, elsewhere: true };
      unequal.record!.pairs[1].routes[0].equal = false;
      expect(gate.readPlay(unequal).state).toBe('FAIL');
      const noStill = { ...good(), exists: none, elsewhere: true };
      noStill.record!.pairs[2].routes[0].stills = [];
      expect(gate.readPlay(noStill).text).toContain('kept no still');
      const missing = { ...good(), exists: none, elsewhere: true };
      missing.record!.pairs.pop();
      expect(gate.readPlay(missing).state).toBe('FAIL');
    });
    it('says a record of another phase\'s gate of the play proof, and reads this phase\'s count from it', () => {
      const m = { ...good(), exists: none, elsewhere: true, phase: '2', neverFails: true };
      m.record!.phase = '1';
      for (const p of m.record!.pairs) p.routes[0].answers = { never: 0 };
      const read = gate.readPlay(m);
      expect(read.state).toBe('PASS');
      expect(read.text).toContain('the play proof\'s record of the gate of phase 1, read here for phase 2');
      m.record!.pairs[0].routes[0].answers = { never: 2 };
      expect(gate.readPlay(m).state).toBe('FAIL');
      const same = { ...good(), phase: '2' };
      same.record!.phase = '2';
      expect(gate.readPlay(same).text).not.toContain('read here for phase');
    });
  });

  it('finds the folder a list of stills lies in', () => {
    expect(gate.commonFolder(['a/b/c.png', 'a/b/d/e.png', 'a/b/f.png'])).toBe('a/b/');
    expect(gate.commonFolder(['a/b/c.png'])).toBe('a/b/');
    expect(gate.commonFolder([])).toBeNull();
  });
});

describe('npm run gate, the last line and the exit code', () => {
  const line = (id: string, state: string) => ({ id, state });

  it('says of phase 0 what it said before phase 1 was built', () => {
    const all = gate.summary('0', [line('M1', 'PASS'), line('M3', 'PASS'), line('M6', 'PASS'), line('M15', 'PASS')]);
    expect(all.code).toBe(0);
    expect(all.line).toBe('gate: phase 0, the machine checks (M1, M3, M6, M15): PASS; pass: M1, M3, M6, M15; fail: none; not checked: none; the other lines of the Phase 0 gate (the push, the records, the delivery test, the PSNR, the address) are read in kit/PROGRESS.md, not here');
    const unchecked = gate.summary('0', [line('M1', 'NOT CHECKED'), line('M3', 'PASS'), line('M6', 'FAIL'), line('M15', 'PASS')]);
    expect(unchecked.code).toBe(1);
    expect(unchecked.line).toContain(': FAIL (M6); pass: M3, M15; fail: M6; not checked: M1; the other lines');
    expect(gate.summary('0', [line('M1', 'NOT CHECKED')]).line).toContain(': NOT GREEN; pass: none; fail: none; not checked: M1;');
    // A line this host could not measure truthfully is red and is named apart (the lead, Dec 6, 2026, 3:48 AM MT).
    const unfit = gate.summary('0', [line('M1', 'NOT MEASURED ON THIS HOST'), line('M3', 'PASS')]);
    expect(unfit.code).toBe(1);
    expect(unfit.line).toContain(': NOT GREEN; pass: M3; fail: none; not checked: none; not measured on this host: M1;');
    expect(all.line).not.toContain('not measured on this host');
  });

  it('is green in phase 1 only when every line passes', () => {
    const ids = ['M1', 'M3', 'M4', 'M5', 'M6', 'M15', 'PLAY'];
    const all = gate.summary('1', ids.map((id) => line(id, 'PASS')));
    expect(all.code).toBe(0);
    expect(all.line).toContain(`: PASS; pass: ${ids.join(', ')}; fail: none; not checked: none; not green: none;`);
    const notGreen = gate.summary('1', ids.map((id) => line(id, id === 'PLAY' || id === 'M4' ? 'NOT GREEN' : 'PASS')));
    expect(notGreen.code).toBe(1);
    expect(notGreen.line).toContain(': NOT GREEN; pass: M1, M3, M5, M6, M15; fail: none; not checked: none; not green: M4, PLAY;');
    // A line not run is red, and is named apart from the lines not green.
    const notRun = gate.summary('1', ids.map((id) => line(id, id === 'PLAY' ? 'NOT RUN' : id === 'M4' ? 'NOT GREEN' : 'PASS')));
    expect(notRun.code).toBe(1);
    expect(notRun.line).toContain(': NOT GREEN; pass: M1, M3, M5, M6, M15; fail: none; not checked: none; not green: M4; not run: PLAY;');
    expect(notGreen.line).not.toContain('not run');
    const failed = gate.summary('1', ids.map((id) => line(id, id === 'M5' ? 'FAIL' : id === 'PLAY' ? 'NOT GREEN' : 'PASS')));
    expect(failed.code).toBe(1);
    expect(failed.line).toContain(': FAIL (M5); pass: M1, M3, M4, M6, M15; fail: M5; not checked: none; not green: PLAY;');
  });
});
