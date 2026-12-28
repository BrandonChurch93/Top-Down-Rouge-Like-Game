// The runner of the four checks in parts (tools/quarters.mjs; the lead's yes by mail, tl9, Dec 9, 2026, 6:26 PM
// MT: "THE RUNNER OF THE FOUR CHECKS: YES, on the parts word of the capture builder (--part k/n)"). The four are
// the capture builder's (his mail of 5:30 PM): the stored rides played at every picture rate, the stored rides
// played twice, and the tests that read a stored ride; "each prints its command, the sha, exit and both clock
// times". A machine runs its part of each; one machine brings the machines' records together and refuses a ride
// or a test file that no machine or two machines ran. Here the plan, the run and the bringing together are
// tested on lists and records written in this file, with a clock and a starter of commands handed in; no ride is
// played and no test is started. The list of the tests is read once from this tree.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { STEPS, dealt, gathered, machineAsked, planOf, rideTests, runPlan } from '../../tools/lib/quarters.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own (the
 * lead's rule of Dec 4, 1:22 AM MT). No test of this file rides the real loop; one reads the files of tests/.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const SHA = 'a'.repeat(40);
const FILES = ['tests/a/1.test.ts', 'tests/a/2.test.ts', 'tests/a/3.test.ts', 'tests/b/4.test.ts', 'tests/b/5.test.ts'];
const RIDES = ['rides/one.json', 'rides/two.json', 'rides/three.json'];
const OF = 2;

/** What a machine of this file's two wrote: its steps all ended with `exit`, its rides and its files as dealt. */
function machineRecord(part: number, change: (r: any) => void = () => {}) {
  const files = dealt(FILES, OF)[part - 1]!;
  const rides = RIDES.filter((_r, i) => i % OF === part - 1);
  const record = {
    sha: SHA, node: 'v0', machine: { part, of: OF },
    steps: STEPS.map((id) => ({ id, command: `${id} --part ${part}/${OF}`, exit: 0, start: 'start', end: 'end', seconds: 1 })),
    determinism: { part: { part, of: OF }, replays: rides.map((file) => ({ file, equal: true })) },
    replay: { part: { part, of: OF }, dataHash: 'd', results: rides.map((file) => ({ file, pass: true })) },
    tests: { asked: files, ran: files.map((file) => ({ file, status: 'passed' })), passed: files.length, failed: 0, skipped: 0 },
  };
  change(record);
  return record;
}
const whole = (change: Record<number, (r: any) => void> = {}) => [1, 2].map((part) => machineRecord(part, change[part]));
const tree = { sha: SHA, files: FILES, rides: RIDES, shown: RIDES };

describe('the runner of the four checks: which machine, and what it is dealt', () => {
  it('reads --machine k/n and refuses what is no k-th of n', () => {
    expect(machineAsked('2/4')).toEqual({ part: 2, of: 4 });
    for (const word of [undefined, true, '0/4', '5/4', '2', 'a/b', '2/0']) expect(() => machineAsked(word), String(word)).toThrow(/--machine is k\/n/);
  });

  it('deals every file to one machine and no file to two, the same whatever order the list comes in', () => {
    const parts = dealt(FILES, OF);
    expect(parts).toHaveLength(OF);
    expect(parts.flat().sort()).toEqual([...FILES].sort());
    expect(dealt([...FILES].reverse(), OF)).toEqual(parts);
    expect(Math.max(...parts.map((p) => p.length)) - Math.min(...parts.map((p) => p.length))).toBeLessThanOrEqual(1);
    expect(() => dealt([...FILES, FILES[0]!], OF)).toThrow(/named twice/);
  });

  it('plans the four checks for a machine: each ride check with the capture builder\'s --part k/n, the tests as its own files', () => {
    const plan = planOf({ part: 2, of: OF }, FILES);
    expect(plan.map((s) => s.id)).toEqual([...STEPS]);
    const [twice, rates, tests] = plan;
    expect(twice!.command).toEqual(['node', 'tools/determinism.mjs', '--replays-only', '--part', `2/${OF}`]);
    expect(rates!.command).toEqual(['node', 'tools/replay.mjs', '--twice', '--all-rates', '--part', `2/${OF}`]);
    expect(tests!.command.slice(0, 3)).toEqual(['npx', 'vitest', 'run']);
    for (const file of dealt(FILES, OF)[1]!) expect(tests!.command).toContain(file);
    for (const file of dealt(FILES, OF)[0]!) expect(tests!.command).not.toContain(file);
    // a machine that is dealt no test file starts no run of the tests: a run with no file named is the whole of them
    expect(planOf({ part: 2, of: OF }, FILES.slice(0, 1)).map((s) => s.id)).toEqual(STEPS.filter((id) => id !== 'tests'));
  });

  it('finds on this tree the tests that read a stored ride, each once, and deals them all', () => {
    const files = rideTests(ROOT);
    expect(files.length).toBeGreaterThan(0);
    expect(new Set(files).size).toBe(files.length);
    expect(files).toContain('tests/tools/review.test.ts');
    expect(files).toContain('tests/world/rider/ride-view.test.ts');
    expect(files.every((f: string) => f.startsWith('tests/') && f.endsWith('.test.ts'))).toBe(true);
    expect(files).not.toContain('tests/tools/quarters.test.ts');
    for (const n of [1, 2, 4]) expect(dealt(files, n).flat().sort()).toEqual([...files].sort());
  });
});

describe('the runner of the four checks: a machine\'s run', () => {
  it('says of each step its command, the sha, its exit and both clock times, runs on past a red step and ends red', async () => {
    const lines: string[] = [];
    let now = 0;
    const started: string[][] = [];
    const record = await runPlan(planOf({ part: 1, of: OF }, FILES), {
      sha: SHA,
      clock: () => ({ said: `t${now}`, seconds: now++ * 10 }),
      start: async (command: string[]) => { started.push(command); return command[1] === 'tools/replay.mjs' ? 1 : 0; },
      say: (line: string) => lines.push(line),
    });
    expect(started).toHaveLength(STEPS.length);
    expect(record.steps.map((s: any) => s.exit)).toEqual([0, 1, 0]);
    expect(record.exit).toBe(1);
    for (const step of record.steps) {
      const end = lines.find((l) => l.includes(`END ${step.id}`))!;
      expect(end).toContain(SHA);
      expect(end).toContain(step.command);
      expect(end).toContain(`exit ${step.exit}`);
      expect(end).toContain(step.start);
      expect(end).toContain(step.end);
      expect(lines.find((l) => l.includes(`START ${step.id}`))).toContain(step.command);
    }
    expect(record.steps[0].seconds).toBe(10);
  });
});

describe('the runner of the four checks: the machines\' records brought together', () => {
  it('passes the whole: every machine once, every step green, every ride and every test file once', () => {
    const got = gathered(whole(), tree);
    expect(got.faults).toEqual([]);
    expect(got.pass).toBe(true);
    expect(got.rides).toBe(RIDES.length);
    expect(got.tests).toEqual({ files: FILES.length, passed: FILES.length, failed: 0, skipped: 0 });
    expect(got.lines.filter((l: string) => l.includes('| exit 0 |'))).toHaveLength(OF * STEPS.length);
  });

  it('refuses a machine that is missing, one said twice, another sha than this tree\'s and two counts of machines', () => {
    expect(gathered([machineRecord(1)], tree).faults.join('\n')).toMatch(/machine 2 of 2 .*no record/);
    expect(gathered([machineRecord(1), machineRecord(1), machineRecord(2)], tree).faults.join('\n')).toMatch(/machine 1 of 2 .*twice/);
    expect(gathered(whole({ 2: (r) => { r.sha = 'b'.repeat(40); } }), tree).faults.join('\n')).toMatch(/sha/);
    expect(gathered(whole({ 2: (r) => { r.machine.of = 3; } }), tree).faults.join('\n')).toMatch(/of 3/);
    expect(gathered([], tree).pass).toBe(false);
  });

  it('refuses a step that is red and a step a machine did not run', () => {
    const red = gathered(whole({ 1: (r) => { r.steps[0].exit = 1; } }), tree);
    expect(red.pass).toBe(false);
    expect(red.faults.join('\n')).toMatch(/machine 1 of 2: twice ended with exit 1/);
    const none = gathered(whole({ 2: (r) => { r.steps = r.steps.filter((s: any) => s.id !== 'tests'); } }), tree);
    expect(none.faults.join('\n')).toMatch(/machine 2 of 2: tests .*not run/);
  });

  it('refuses a ride no machine played, a ride two played, a ride that differs and parts of two data sets', () => {
    expect(gathered(whole({ 1: (r) => { r.determinism.replays.pop(); } }), tree).faults.join('\n')).toMatch(/no part played/);
    expect(gathered(whole({ 1: (r) => { r.replay.results.push({ file: RIDES[1], pass: true }); } }), tree).faults.join('\n')).toMatch(/two parts played/);
    expect(gathered(whole({ 2: (r) => { r.determinism.replays[0].equal = false; } }), tree).faults.join('\n')).toMatch(/rides\/two\.json .*twice/);
    expect(gathered(whole({ 2: (r) => { r.replay.results[0].pass = false; } }), tree).faults.join('\n')).toMatch(/rides\/two\.json .*rates/);
    expect(gathered(whole({ 2: (r) => { r.replay.dataHash = 'e'; } }), tree).faults.join('\n')).toMatch(/data sets/);
  });

  it('refuses a test file no machine ran, one two machines ran, one that is none of the list, and a failed test', () => {
    expect(gathered(whole({ 1: (r) => { r.tests.ran.pop(); } }), tree).faults.join('\n')).toMatch(/no machine ran tests\/b\/5\.test\.ts/);
    expect(gathered(whole({ 1: (r) => { r.tests.ran.push({ file: FILES[1], status: 'passed' }); } }), tree).faults.join('\n')).toMatch(/two machines ran tests\/a\/2\.test\.ts/);
    expect(gathered(whole({ 1: (r) => { r.tests.ran.push({ file: 'tests/c/9.test.ts', status: 'passed' }); } }), tree).faults.join('\n')).toMatch(/tests\/c\/9\.test\.ts is none of the list/);
    expect(gathered(whole({ 2: (r) => { r.tests.failed = 1; r.tests.ran[0].status = 'failed'; } }), tree).faults.join('\n')).toMatch(/tests\/a\/2\.test\.ts .*failed/);
  });
});

// Row O3126 (the keeper's of Dec 11, 2026, 7:16 AM MT; the capture builder's find of 6:51 AM): the list left out
// tests/ui/hand-pictures-played.test.ts, which plays every stored ride of the folder and names the folder as a
// path's part of its own, with no slash after it (its l.38: the folder's name alone, quoted, as the last word
// of a `resolve(...)`). MEASURED on main 567ee9a4 by a scratch read: of 3,157 test files that one alone named a
// folder of the stored rides so and was not listed.
// Held here on a tree of this test's own making, so the test stands whatever becomes of that file. The folders'
// names are put together from halves below: this file reads no stored ride and must not be found by its own
// words (the test above holds that it is not).
describe('the runner of the four checks: a test that names a folder of the stored rides as a path\'s part', () => {
  const [STORED, JUDGED] = [['rep', 'lays'].join(''), ['jud', 'ged'].join('')];
  it('is found where the folder\'s name stands alone among the parts of a path, and prose about rides finds none', () => {
    const root = mkdtempSync(join(tmpdir(), 'quarters-ride-tests-'));
    try {
      const write = (file: string, text: string): string => { mkdirSync(join(root, 'tests', 'made'), { recursive: true }); writeFileSync(join(root, 'tests', 'made', file), text); return `tests/made/${file}`; };
      const slash = write('slash.test.ts', `const ride = readFileSync('${STORED}/one.json');\n`);
      const resolved = write('resolved.test.ts', `const DIR = resolve(process.cwd(), '${STORED}');\n`);
      const joined = write('joined.test.ts', `const file = join(ROOT, "${JUDGED}", name);\n`);
      const first = write('first.test.ts', `const dir = join('${STORED}', name);\n`);
      write('prose.test.ts', `// the ${STORED} of a ride are not read here, nor what is ${JUDGED}\nexpect(word).toBe('${STORED}ed');\nexpect(said).toBe('${JUDGED}');\n`);
      write('none.test.ts', 'expect([].length).toBe([].length);\n');
      write('no-test.ts', `const DIR = resolve(process.cwd(), '${STORED}');\n`);
      expect(rideTests(root)).toEqual([first, joined, resolved, slash].sort());
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
