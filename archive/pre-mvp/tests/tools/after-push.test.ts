// The step after a push for testing (tools/after-push.mjs; the lead's ruling by mail, Dec 6, 2026, 6:34 PM
// MT: "the whole test folders of the builders whose src the round touched, as a ride of its own that I
// start; build it as a script that first PRINTS the folders from a diff against the landed main with their
// file counts (so I see the cost before I start it); not in the pre-push"). The case: the head of round T54
// held a red of tests/sim/weapons/burrower_loop.test.ts, a test of the real loop (401 s alone) that no quick
// check holds; the round had moved src/sim/weapons and src/sim/enemies. The reading of a diff is tested on
// lists written here; the script is started on this tree against its own head, where nothing moved.
import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { AFTER_PUSH, closingOf, foldersOf, leftRides, linesOf, proofOf, proofRides, saidOf } from '../../tools/after-push.mjs';
import { verdictOf } from '../../tools/pre-push.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT). No test of this file rides the real loop or starts a run of the
 * tests: the script is started five times beside each other in beforeAll, each a call of git over trees.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');

/** A tree of test folders written here: how many files of tests stand under each. */
const TREE: Record<string, number> = {
  'tests/sim/weapons': 102, 'tests/sim/enemies': 40, 'tests/sim/boss': 60, 'tests/sim/boss/lords': 25, 'tests/sim/contract': 89,
  'tests/world/effects': 30, 'tests/tools': 34, 'tests/data': 12, 'tests/ui': 200, 'tests/sim': 500, 'tests/world': 300,
};
const filesOf = (folder: string) => (folder in TREE ? Array.from({ length: TREE[folder]! }, (_, i) => `${folder}/t${i}.test.ts`) : null);
const QUICK = ['tests/tools', 'tests/sim/contract'];

describe('the step after a push: the folders a round moved', () => {
  it('gives a file of src the folder of tests that mirrors its own, the nearest that stands, and a file of tests its folder', () => {
    const r = foldersOf(['src/sim/weapons/iron_snares.ts', 'src/sim/enemies/landrule.ts', 'tests/sim/weapons/ring_bed.ts', 'tests/sim/weapons/fusions.test.ts', 'src/world/effects/deep/dev/shots.ts'], filesOf, QUICK);
    expect(r.folders).toEqual([
      { folder: 'tests/sim/enemies', files: 40, src: 1, tests: 0, quick: false },
      { folder: 'tests/sim/weapons', files: 102, src: 1, tests: 2, quick: false },
      { folder: 'tests/world/effects', files: 30, src: 1, tests: 0, quick: false },
    ]);
    expect(r.paths).toBe(5);
    expect(r.unmapped).toEqual([]);
  });

  it('counts a folder under another once, in the outer one, and says a folder the quick check rode before the push', () => {
    const r = foldersOf(['src/sim/boss/lords/pikes.ts', 'src/sim/boss/runner.ts', 'tests/sim/boss/lords/pikes-what.test.ts', 'src/sim/contract/types.ts', 'tools/pre-push.mjs', 'tests/tools/pre-push.test.ts'], filesOf, QUICK);
    expect(r.folders).toEqual([
      { folder: 'tests/sim/boss', files: 60, src: 2, tests: 1, quick: false },
      { folder: 'tests/sim/contract', files: 89, src: 1, tests: 0, quick: true },
      { folder: 'tests/tools', files: 34, src: 0, tests: 1, quick: true },
    ]);
    expect(r.other).toEqual({ tools: 1 });
  });

  it('never takes the whole of tests/ for a file: a file of src with no folder of tests of its own is named, and what is neither src nor tests is counted by its top folder', () => {
    const r = foldersOf(['src/main.ts', 'src/packs/carry.mjs', 'src/data/MANIFEST.json', 'assets-src/a/proof/x.json', 'assets-src/b/proof/y.json', 'kit/REQUESTS.md', 'PLAN.md'], filesOf, QUICK);
    expect(r.folders).toEqual([{ folder: 'tests/data', files: 12, src: 1, tests: 0, quick: false }]);
    expect(r.unmapped).toEqual(['src/main.ts', 'src/packs/carry.mjs']);
    expect(r.other).toEqual({ 'assets-src': 2, kit: 1, 'PLAN.md': 1 });
    expect(r.paths).toBe(7);
  });

  it('prints each folder on a line of its own with its count of test files and what moved under it, and the sum to ride', () => {
    const r = foldersOf(['src/sim/weapons/iron_snares.ts', 'src/sim/enemies/landrule.ts', 'tests/sim/weapons/ring_bed.ts', 'src/sim/contract/types.ts', 'src/main.ts', 'kit/REQUESTS.md'], filesOf, QUICK);
    expect(linesOf(r)).toEqual([
      '6 paths moved: 4 of src, 1 of tests, 1 other (kit 1)',
      'tests/sim/contract: 89 test files; moved: 1 of src, 0 of tests; ridden by the quick check before the push, not again here',
      'tests/sim/enemies: 40 test files; moved: 1 of src, 0 of tests',
      'tests/sim/weapons: 102 test files; moved: 1 of src, 1 of tests',
      'of src with no folder of tests of its own: 1 path (src/main.ts)',
      'TO RIDE: 2 folders, 142 test files; and 1 test file the quick check leaves (tests/tools/build-same.test.ts); and the proof build of the packs (node tools/packs.mjs), which no run of the tests builds',
    ]);
    expect(linesOf(foldersOf([], filesOf, QUICK))).toEqual(['0 paths moved', 'TO RIDE: 0 folders, 0 test files']);
  });

  it('ends a ride GREEN where every folder passed and RED with the folders that did not', () => {
    const ok = { ok: true, lines: ['PASS: the push may go'] }, no = { ok: false, lines: ['REFUSED: 6 reds: no push'] };
    expect(closingOf([{ folder: 'tests/sim/enemies', seconds: 300, verdict: ok }, { folder: 'tests/sim/weapons', seconds: 900, verdict: ok }])).toEqual({ ok: true, last: 'GREEN: the 2 folders the round moved passed' });
    expect(closingOf([{ folder: 'tests/sim/enemies', seconds: 300, verdict: ok }, { folder: 'tests/sim/weapons', seconds: 900, verdict: no }])).toEqual({ ok: false, last: 'RED: 1 of 2 folders red (tests/sim/weapons)' });
    expect(closingOf([])).toEqual({ ok: true, last: 'NOTHING TO RIDE: the round moved no folder of tests beyond the quick check\'s' });
  });
});

// Dec 7, 2026, 4:53 AM MT: the gate on main 6315bbcc read M13 FAIL, `npm run packs` exit code 1: a plugin of
// the build laid for every build threw on the proof build's two entries (pipeline/art/boot-list.mjs). No run
// of npm test builds the proof build (its tests skip themselves with the switch off): only the gate did,
// hours after the landing. The lead's yes of 4:57 AM MT: `node tools/packs.mjs` in the step after a push,
// not in the quick check.
describe('the step after a push: the proof build of the packs', () => {
  const moved = foldersOf(['pipeline/art/boot-list.mjs'], filesOf, QUICK);
  const none = foldersOf([], filesOf, QUICK);

  it('names its command and its word', () => {
    expect(AFTER_PUSH.packs).toEqual({ word: 'packs', name: 'the proof build of the packs', tool: 'tools/packs.mjs', command: 'node tools/packs.mjs' });
  });

  it('rides where the round moved any path at all, whatever its folder, and not where nothing moved', () => {
    expect(moved.folders).toEqual([]);
    expect(proofRides(moved, [])).toBe(true);
    expect(proofRides(none, [])).toBe(false);
    expect(linesOf(moved).at(-1)).toBe('TO RIDE: 0 folders, 0 test files; and 1 test file the quick check leaves (tests/tools/build-same.test.ts); and the proof build of the packs (node tools/packs.mjs), which no run of the tests builds');
  });

  it('rides alone by its word, and not where folders are named without it', () => {
    expect(proofRides(none, ['packs'])).toBe(true);
    expect(proofRides(moved, ['tests/sim/weapons', 'packs'])).toBe(true);
    expect(proofRides(moved, ['tests/sim/weapons'])).toBe(false);
  });

  it('reads its end: passed on exit code 0, red with the record\'s own why, or with what the run said', () => {
    expect(proofOf({ code: 0, seconds: 95, record: { state: 'PASS', why: '28 tests ran: 28 passed' }, fault: null }))
      .toEqual({ ok: true, line: 'the proof build of the packs: rode 95 s; passed (28 tests ran: 28 passed)' });
    expect(proofOf({ code: 1, seconds: 12, record: { state: 'FAIL', why: 'the proof build ended with exit code 1' }, fault: null }))
      .toEqual({ ok: false, line: 'the proof build of the packs: rode 12 s; red: node tools/packs.mjs exit code 1; FAIL: the proof build ended with exit code 1 (out/work/packs/packs.json)' });
    // A record that was not written, or a run that did not end by itself, is red by what is known.
    expect(proofOf({ code: 1, seconds: 3, record: null, fault: null }))
      .toEqual({ ok: false, line: 'the proof build of the packs: rode 3 s; red: node tools/packs.mjs exit code 1; its record out/work/packs/packs.json was not read' });
    expect(proofOf({ code: null, seconds: 3, record: null, fault: 'ended by SIGTERM' }).line)
      .toBe('the proof build of the packs: rode 3 s; red: node tools/packs.mjs exit code none (ended by SIGTERM); its record out/work/packs/packs.json was not read');
    // Exit code 0 over a record that does not say PASS is no pass.
    expect(proofOf({ code: 0, seconds: 3, record: { state: 'NOT BUILT', why: 'there is no test of the packs' }, fault: null }).ok).toBe(false);
  });

  it('ends the ride with the folders: GREEN with it, RED by it alone, and alone where no folder rode', () => {
    const ok = { ok: true, lines: ['PASS: the push may go'] }, no = { ok: false, lines: ['REFUSED: 6 reds: no push'] };
    const folders = [{ folder: 'tests/sim/enemies', seconds: 300, verdict: ok }, { folder: 'tests/sim/weapons', seconds: 900, verdict: ok }];
    expect(closingOf(folders, { ok: true, line: '' })).toEqual({ ok: true, last: 'GREEN: the 2 folders the round moved passed, and the proof build of the packs' });
    expect(closingOf(folders, { ok: false, line: '' })).toEqual({ ok: false, last: 'RED: the proof build of the packs red; the 2 folders the round moved passed' });
    expect(closingOf([{ ...folders[0]!, verdict: no }, folders[1]!], { ok: false, line: '' })).toEqual({ ok: false, last: 'RED: 1 of 2 folders red (tests/sim/enemies); the proof build of the packs red' });
    expect(closingOf([{ ...folders[0]!, verdict: no }, folders[1]!], { ok: true, line: '' })).toEqual({ ok: false, last: 'RED: 1 of 2 folders red (tests/sim/enemies); the proof build of the packs passed' });
    expect(closingOf([], { ok: true, line: '' })).toEqual({ ok: true, last: 'GREEN: the proof build of the packs passed' });
    expect(closingOf([], { ok: false, line: '' })).toEqual({ ok: false, last: 'RED: the proof build of the packs red' });
    // With no proof build asked, the last line reads to the letter as it did.
    expect(closingOf(folders)).toEqual({ ok: true, last: 'GREEN: the 2 folders the round moved passed' });
    expect(closingOf([], null)).toEqual({ ok: true, last: 'NOTHING TO RIDE: the round moved no folder of tests beyond the quick check\'s' });
  });
});

describe('the step after a push: the tests the quick check leaves', () => {
  // The lead's yes by mail of Dec 7, 2026, 5:23 AM MT: "build-same out of the quick check into the step
  // after a push".
  const LEFT = 'tests/tools/build-same.test.ts';
  const moved = foldersOf(['pipeline/art/boot-list.mjs'], filesOf, QUICK);
  const none = foldersOf([], filesOf, QUICK);

  it('names them as one run of their own', () => {
    expect(AFTER_PUSH.left).toEqual({ name: 'the tests the quick check leaves' });
  });

  it('rides them where the round moved any path at all, and not where nothing moved', () => {
    expect(leftRides(moved, [])).toEqual([LEFT]);
    expect(leftRides(none, [])).toEqual([]);
  });

  it('says on the line of a folder the quick check rode that it left a file of it', () => {
    const r = foldersOf(['tests/tools/after-push.test.ts', 'src/sim/contract/types.ts'], filesOf, QUICK);
    expect(linesOf(r)).toContain('tests/tools: 34 test files; moved: 0 of src, 1 of tests; ridden by the quick check before the push but for 1 file it leaves, not again here');
    expect(linesOf(r)).toContain('tests/sim/contract: 89 test files; moved: 1 of src, 0 of tests; ridden by the quick check before the push, not again here');
  });

  it('rides one alone by its own path after the word of the ride, and none where other things are named without it', () => {
    expect(leftRides(none, [LEFT])).toEqual([LEFT]);
    expect(leftRides(moved, ['tests/sim/weapons', LEFT])).toEqual([LEFT]);
    expect(leftRides(moved, ['tests/sim/weapons'])).toEqual([]);
    expect(leftRides(moved, ['packs'])).toEqual([]);
  });

  it('ends the ride with the folders and the proof build: GREEN with them, RED by them alone, and alone where nothing else rode', () => {
    const ok = { ok: true, lines: ['PASS: the push may go'] }, no = { ok: false, lines: ['REFUSED: 6 reds: no push'] };
    const folders = [{ folder: 'tests/sim/enemies', seconds: 300, verdict: ok }, { folder: 'tests/sim/weapons', seconds: 900, verdict: ok }];
    const proof = { ok: true, line: '' }, proofRed = { ok: false, line: '' };
    expect(closingOf(folders, proof, { ok: true }).last).toBe('GREEN: the 2 folders the round moved passed, and the tests the quick check leaves, and the proof build of the packs');
    expect(closingOf(folders, proof, { ok: false })).toEqual({ ok: false, last: 'RED: the tests the quick check leaves red; the 2 folders the round moved passed, and the proof build of the packs' });
    expect(closingOf(folders, proofRed, { ok: false }).last).toBe('RED: the tests the quick check leaves red; the proof build of the packs red; the 2 folders the round moved passed');
    expect(closingOf([{ ...folders[0]!, verdict: no }, folders[1]!], proof, { ok: false }).last).toBe('RED: 1 of 2 folders red (tests/sim/enemies); the tests the quick check leaves red; the proof build of the packs passed');
    expect(closingOf([], proof, { ok: true })).toEqual({ ok: true, last: 'GREEN: the tests the quick check leaves and the proof build of the packs passed' });
    expect(closingOf([], proofRed, { ok: true })).toEqual({ ok: false, last: 'RED: the proof build of the packs red; the tests the quick check leaves passed' });
    expect(closingOf([], null, { ok: true })).toEqual({ ok: true, last: 'GREEN: the tests the quick check leaves passed' });
    expect(closingOf([], null, { ok: false })).toEqual({ ok: false, last: 'RED: the tests the quick check leaves red' });
    expect(closingOf(folders, null, { ok: true }).last).toBe('GREEN: the 2 folders the round moved passed, and the tests the quick check leaves');
  });
});

// Dec 10, 2026, 4:49 PM MT: the bodies builder's ride of tests/world/bodies against 025a1813 ended green and
// the step said one test more passed than the runner's own print did: the print said one "expected fail"
// (an `it.fails` of his, row O2764), which the report by name calls passed. The lead's yes by mail of 4:58 PM
// MT: "the verdicts line names the expected fails apart from the passed". The folder, file and titles below
// are written here; no ride is read.
describe('the step after a push: a test that failed as marked', () => {
  const test = (title: string) => ({ ancestorTitles: ['the tops'], title, status: 'passed' });
  const report = { testResults: [{ name: join(ROOT, 'tests/world/bodies/tops.test.ts'), status: 'passed', message: '', assertionResults: [test('stand'), test('WANTED: every part')] }] };
  const ridden = (asMarked?: { file: string; titles: string[] }[] | null) =>
    saidOf({ folder: 'tests/world/bodies', seconds: 9, verdict: verdictOf({ folder: 'tests/world/bodies/', code: 0, report, root: ROOT, onDisk: ['tests/world/bodies/tops.test.ts'], asMarked }) });

  it('says a folder\'s ride with the test failed as marked counted apart from the passed and named, under the folder\'s own name', () => {
    const lines = ridden([{ file: 'tests/world/bodies/tops.test.ts', titles: ['the tops', 'WANTED: every part'] }]);
    expect(lines[0]).toBe('nice npx vitest run tests/world/bodies/: exit code 0; 1 file (1 passed, 0 failed); 2 tests: 1 passed, 1 failed as marked (it.fails), 0 failed, 0 skipped, 0 todo');
    expect(lines).toContain('tests/world/bodies: 1 test failed as marked (it.fails), counted apart from the passed: tests/world/bodies/tops.test.ts > the tops > WANTED: every part');
    expect(lines.at(-1)).toBe('tests/world/bodies: rode 9 s; passed');
  });

  it('says the ride as it always did where none failed as marked, and that they were not read apart where the list was not read', () => {
    expect(ridden([])[0]).toBe('nice npx vitest run tests/world/bodies/: exit code 0; 1 file (1 passed, 0 failed); 2 tests: 2 passed, 0 failed, 0 skipped, 0 todo');
    expect(ridden([]).some((l) => l.includes('as marked'))).toBe(false);
    expect(ridden([])).toEqual(ridden());
    expect(ridden(null)).toContain('tests/world/bodies: the tests that failed as marked (it.fails) were NOT READ apart: they stand among the passed');
  });
});

describe('the step after a push: the script itself, against its own head', () => {
  type Ride = { code: number | null; out: string };
  const start = (...words: string[]) => new Promise<Ride>((done) => {
    const env: Record<string, string | undefined> = { ...process.env };
    for (const key of Object.keys(env)) if (key.startsWith('VITEST')) delete env[key];
    execFile('node', ['tools/after-push.mjs', ...words], { cwd: ROOT, env, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      done({ code: error ? (typeof error.code === 'number' ? error.code : null) : 0, out: `${stdout}\n${stderr}` });
    });
  });
  const mine = (r: Ride) => r.out.split('\n').filter((l) => l.startsWith('after-push: ')).map((l) => l.slice('after-push: '.length));
  let bare: Ride, same: Ride, lost: Ride, ride: Ride, other: Ride;
  beforeAll(async () => {
    [bare, same, lost, ride, other] = await Promise.all([start(), start('HEAD'), start('no-such-main'), start('HEAD', AFTER_PUSH.ride), start('HEAD', AFTER_PUSH.ride, 'tests/sim/weapons')]);
  });

  it('asks for the landed main and starts nothing without it', () => {
    expect(bare.code, bare.out).toBe(1);
    expect(mine(bare).at(-1)).toMatch(/^REFUSED: name the landed main/);
    expect(lost.code, lost.out).toBe(1);
    expect(mine(lost).at(-1)).toMatch(/^REFUSED: no-such-main is no commit of this clone/);
  });

  it('prints alone where it is not asked to ride: the head, the main, the paths, and the line that starts the ride', () => {
    expect(same.code, same.out).toBe(0);
    const lines = mine(same);
    expect(lines.some((l) => /^the head [0-9a-f]{40} against HEAD \([0-9a-f]{40}\)/.test(l)), same.out).toBe(true);
    expect(lines).toContain('0 paths moved');
    expect(lines).toContain('TO RIDE: 0 folders, 0 test files');
    expect(lines.at(-1)).toBe('PRINTED ALONE, nothing ridden. To ride them: node tools/after-push.mjs HEAD --ride');
    expect(same.out).not.toContain('exit code');
  });

  it('rides nothing where nothing moved, and refuses a folder that the round did not move', () => {
    expect(ride.code, ride.out).toBe(0);
    expect(mine(ride).at(-1)).toBe('NOTHING TO RIDE: the round moved no folder of tests beyond the quick check\'s');
    expect(other.code, other.out).toBe(1);
    expect(mine(other).at(-1)).toBe('REFUSED: tests/sim/weapons is no folder of the list above: nothing ridden');
  });
});
