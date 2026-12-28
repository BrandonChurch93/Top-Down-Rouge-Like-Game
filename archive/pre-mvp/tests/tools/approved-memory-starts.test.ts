// THE MEMORY OF THE APPROVED PICTURES IS ASKED IN A TEST RUN'S OWN START AND NOWHERE ELSE (vite.config.ts
// l.16, lent by the lead's tl23 of Dec 12, 2026, 12:29 AM MT: "(1) The memory is asked ONLY where the start
// is a test run; a build, the page server, the old-build-check and check-config read every picture whole as
// now, and a test holds that. (2) How the line knows a test run is your pick.").
// THE PICK (tools/config-env.mjs, testRunStart): a start is a test run's own where BOTH hold: the runner
// wrote its word into VITEST, and the file Node was started with is the runner's own
// (node_modules/vitest/vitest.mjs, or node_modules/.bin/vitest, the link to it). The word alone is not
// taken: every child of a test run carries it, so a build or a page server a test starts would be taken
// for a test run. vite.config.ts writes `loadConfig({ memory: 'test-run' })`; every other caller writes the
// bare call.
// THE CLAUSES HELD:
//   1. the runner's own start is known, by its file and by its link;
//   2. no other start is, though it carry the runner's word: each named with the file it starts with;
//   3. the runner's file without the runner's word is not one;
//   4. the bare call never asks the memory, whatever the process is; `true` always does; another word never;
//   5. vite.config.ts writes the one call with the one word, and no tool writes a word at all;
//   6. PLAYED in a Node of its own, through vite.config.ts as Vite loads it: a build started inside a test
//      run reads every picture and neither reads nor writes the memory's file; the runner's own start reads
//      the memory's file; the bare call in a process that looks in every way like the runner's own reads
//      every picture and leaves the memory alone.
// WHAT IT CANNOT HOLD: the plays make a process LOOK like a start (its file, its words, the runner's word):
// no build and no page server is run whole here. A start of the runner by its API from a program of our own
// is not known as a test run and reads whole (the pick's cost; no tool does so today).
// No number of the game is typed: the pictures are counted from the manifest the config names.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { APPROVED_MEMORY, IN_A_TEST_RUN, RUNNER_START, memoryAsked, testRunStart } from '../../tools/config-env.mjs';
import { config } from '../../tools/lib.mjs';

/**
 * The time limit of every test of this file, in milliseconds, of its own (the lead's rule (1) of Dec 4, 2026:
 * at least 60,000 for a test that reads carried files). The plays read the approved pictures whole, which on
 * the tools' seat took 20 s a start (MEASURED Dec 11, 2026): they take the limit of a ride.
 */
const FILE_LIMIT_MS = 240 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const NONE = 0;
const NODE = process.execPath;
/** The runner's own word, as it writes it. */
const SAID = { VITEST: 'true' } as const;
const RUNNER = join(ROOT, RUNNER_START);
const RUNNER_LINK = join(ROOT, 'node_modules', '.bin', 'vitest');
const VITE = 'node_modules/vite/bin/vite.js';

/** The starts that are not a test run's own, each by the file Node is started with and its words. */
const OTHERS: { name: string; file: string; words: string[] }[] = [
  { name: 'a build by Vite itself (tools/build.mjs starts it so)', file: VITE, words: ['build'] },
  { name: 'the page server', file: VITE, words: [] },
  { name: 'the page server of a built site', file: VITE, words: ['preview'] },
  { name: 'npm run build', file: 'tools/build.mjs', words: [] },
  { name: 'npm run check-config', file: 'tools/check-config.mjs', words: [] },
  { name: 'the gate', file: 'tools/gate.mjs', words: [] },
  { name: 'the page-opens check', file: 'tools/page-opens.mjs', words: [] },
  { name: 'the old-build-check', file: 'tests/app/save/old-build-check.mjs', words: [] },
  { name: 'a worker of the runner, which runs the test files', file: 'node_modules/vitest/dist/workers/forks.js', words: [] },
];

interface Played { pictures: number; memoryRead: boolean; memoryWritten: boolean }
interface Start { file: string | null; words: string[]; vitest: string | null; how: 'vite' | 'bare'; command?: 'build' | 'serve'; mode?: string; preview?: boolean }

const cfg = config() as { paths: { approved: string; manifest: string } };

/** Plays one start in a Node of its own (tests/tools/approved-memory-starts/start.mjs) and gives what it read. */
function play(start: Start): Played {
  const out = execFileSync(NODE, [join(ROOT, 'tests', 'tools', 'approved-memory-starts', 'start.mjs'), JSON.stringify({ ...start, approved: cfg.paths.approved, memory: APPROVED_MEMORY })], { cwd: ROOT, encoding: 'utf8' });
  return JSON.parse(out.trim().split('\n').at(-1)!) as Played;
}

/** How many pictures a whole read reads: those the manifest names that are on this disk (as approvedCheck counts `checked`). */
function onDisk(): number {
  const manifest = join(ROOT, cfg.paths.manifest);
  if (!existsSync(manifest)) return NONE;
  return readFileSync(manifest, 'utf8').split('\n')
    .map((line) => /^[0-9a-f]{64}\s+\*?(.+)$/.exec(line))
    .filter((m) => m !== null && existsSync(join(ROOT, cfg.paths.approved, m[1]!))).length;
}

describe('the memory of the approved pictures is asked in a test run\'s own start alone (tools/config-env.mjs, testRunStart; vite.config.ts l.16)', () => {
  it('1. the runner\'s own start is known: by its file, and by the link npm and npx start it through', () => {
    expect(existsSync(RUNNER), RUNNER_START).toBe(true);
    expect(existsSync(RUNNER_LINK), 'node_modules/.bin/vitest').toBe(true);
    expect(testRunStart(SAID, [NODE, RUNNER, 'run'])).toBe(true);
    expect(testRunStart(SAID, [NODE, RUNNER_LINK, 'run'])).toBe(true);
    expect(testRunStart(SAID, [NODE, RUNNER])).toBe(true);
  });

  it('2. no other start is a test run\'s own, though it carry the runner\'s word as every child of a test run does', () => {
    for (const other of OTHERS) {
      expect(existsSync(join(ROOT, other.file)), `${other.name}: ${other.file} is a file of this tree`).toBe(true);
      expect(testRunStart(SAID, [NODE, join(ROOT, other.file), ...other.words]), other.name).toBe(false);
    }
    // A Node started with no file (`node -e`), with a file that is not there, with an empty word.
    expect(testRunStart(SAID, [NODE])).toBe(false);
    expect(testRunStart(SAID, [NODE, join(ROOT, 'no-such-folder', 'vitest.mjs')])).toBe(false);
    expect(testRunStart(SAID, [NODE, ''])).toBe(false);
    // A file of the runner's NAME that is not the runner's: this very folder's helper, and a copy's name elsewhere.
    expect(testRunStart(SAID, [NODE, join(ROOT, 'tests', 'tools', 'approved-memory-starts', 'start.mjs')])).toBe(false);
  });

  it('3. the runner\'s file without the runner\'s own word is not one', () => {
    for (const env of [{}, { VITEST: '' }, { VITEST: '1' }, { VITEST: 'false' }, { VITEST: 'TRUE' }, { TEST: 'true' }, { NODE_ENV: 'test' }]) {
      expect(testRunStart(env, [NODE, RUNNER, 'run']), JSON.stringify(env)).toBe(false);
    }
  });

  it('4. the bare call never asks the memory; `true` asks it everywhere; the word asks it in the runner\'s own start; another word never', () => {
    const own = [NODE, RUNNER, 'run'];
    const build = [NODE, join(ROOT, VITE), 'build'];
    expect(memoryAsked(undefined, SAID, own)).toBe(false);
    expect(memoryAsked(false, SAID, own)).toBe(false);
    expect(memoryAsked(true, {}, build)).toBe(true);
    expect(memoryAsked(IN_A_TEST_RUN, SAID, own)).toBe(true);
    expect(memoryAsked(IN_A_TEST_RUN, SAID, build)).toBe(false);
    expect(memoryAsked(IN_A_TEST_RUN, {}, own)).toBe(false);
    for (const word of ['true', 'tests', 'test', 'yes', NONE + 1, null, {}, []]) expect(memoryAsked(word, SAID, own), JSON.stringify(word)).toBe(false);
  });

  it('5. vite.config.ts writes the one call with the one word, and no file of tools/ writes a word into its call', () => {
    const calls = (text: string): string[] => [...text.matchAll(/\bloadConfig\(([^)]*)\)/g)].map((m) => m[1]!);
    expect(calls(readFileSync(join(ROOT, 'vite.config.ts'), 'utf8'))).toEqual([`{ memory: '${IN_A_TEST_RUN}' }`]);
    const worded: string[] = [];
    let callers = NONE;
    const walk = (dir: string): void => {
      for (const name of readdirSync(join(ROOT, dir))) {
        const rel = `${dir}/${name}`;
        if (statSync(join(ROOT, rel)).isDirectory()) walk(rel);
        else if (name.endsWith('.mjs') && rel !== 'tools/config-env.mjs') {
          for (const call of calls(readFileSync(join(ROOT, rel), 'utf8'))) {
            callers += 1;
            if (call.trim() !== '') worded.push(`${rel}: loadConfig(${call})`);
          }
        }
      }
    };
    walk('tools');
    expect(callers, 'the gate and check-config call it').toBeGreaterThan(NONE);
    expect(worded).toEqual([]);
  });

  it('6a. PLAYED: a build started inside a test run, through vite.config.ts as Vite loads it, reads every picture and leaves the memory alone', () => {
    const played = play({ file: VITE, words: ['build'], vitest: SAID.VITEST, how: 'vite', command: 'build', mode: 'production' });
    expect(played).toEqual({ pictures: onDisk(), memoryRead: false, memoryWritten: false });
  });

  it('6b. PLAYED: the runner\'s own start, through vite.config.ts, reads the memory; and reads no more pictures than a whole read', () => {
    const played = play({ file: RUNNER_START, words: ['run'], vitest: SAID.VITEST, how: 'vite', command: 'serve', mode: 'test' });
    expect(played.memoryRead).toBe(true);
    expect(played.pictures).toBeLessThanOrEqual(onDisk());
    // The same start without the runner's word (the file started by hand): whole, and the memory alone.
    expect(play({ file: RUNNER_START, words: ['run'], vitest: null, how: 'vite', command: 'serve', mode: 'test' })).toEqual({ pictures: onDisk(), memoryRead: false, memoryWritten: false });
  });

  it('6c. PLAYED: the bare call (the gate, check-config) in a process that looks in every way like the runner\'s own reads every picture and leaves the memory alone', () => {
    expect(play({ file: RUNNER_START, words: ['run'], vitest: SAID.VITEST, how: 'bare' })).toEqual({ pictures: onDisk(), memoryRead: false, memoryWritten: false });
  });
});
