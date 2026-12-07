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
import { AFTER_PUSH, closingOf, foldersOf, linesOf } from '../../tools/after-push.mjs';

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
      'TO RIDE: 2 folders, 142 test files',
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
