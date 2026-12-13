// The stored rides played in parts (kit/07-QUALITY-BAR.md M4: "a run plays again exactly"). The two commands
// that play every committed replay, `node tools/replay.mjs` and `node tools/determinism.mjs --replays-only`,
// take `--part k/n` (the k-th of n parts of the list, for a machine that plays a part) and `--jobs n` (the n
// parts played at once by n processes of the same command, their records gathered in the list's order). What
// is proven of a ride is what the command proved before: a part is the command itself on fewer files. Here
// the reading of the two words and the gathering, with no ride played.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { committedReplays, gatherParts, jobsAsked, partAsked, partRecord, partsOf, readReplay } from '../../tools/lib/replay-run.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read carried files and start a command (the lead's rule of Dec 4, 2026, 1:22 AM MT: at
 * least 60,000 for such a test, none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');

/** Made-up rides: a name and a length in steps (this test's own lengths, no number of the game). */
const made = (lengths: number[]) => lengths.map((steps, i) => ({ file: `made/ride-${i}.json`, steps }));
const sum = (part: readonly string[], of: { file: string; steps: number }[]) => part.reduce((n, file) => n + of.find((f) => f.file === file)!.steps, 0);

describe('the parts of a list of stored rides', () => {
  it('hold every ride once and no other, each part in the list\'s order', () => {
    const rides = made([5, 40, 12, 12, 30, 7, 22]);
    for (const n of [1, 2, 3, 4, 7]) {
      const parts = partsOf(rides, n);
      expect(parts).toHaveLength(n);
      expect(parts.flat().sort()).toEqual(rides.map((r) => r.file).sort());
      for (const part of parts) expect(part).toEqual(rides.map((r) => r.file).filter((file) => part.includes(file)));
    }
    expect(partsOf(rides, 1)).toEqual([rides.map((r) => r.file)]);
  });

  it('are even by the rides\' steps: no part is longer than the shortest by more than the longest ride', () => {
    const rides = made([5, 40, 12, 12, 30, 7, 22, 18, 3, 26]);
    const longest = Math.max(...rides.map((r) => r.steps));
    for (const n of [2, 3, 4]) {
      const sums = partsOf(rides, n).map((part) => sum(part, rides));
      expect(Math.max(...sums) - Math.min(...sums)).toBeLessThanOrEqual(longest);
    }
  });

  it('are the same parts each time, whatever the order the list is handed in', () => {
    const rides = made([9, 9, 9, 4, 4, 30]);
    const turned = [...rides].reverse();
    const byName = (parts: string[][]) => parts.map((part) => [...part].sort());
    expect(byName(partsOf(turned, 3))).toEqual(byName(partsOf(rides, 3)));
    expect(partsOf(rides, 3)).toEqual(partsOf(rides, 3));
  });

  it('leave a part empty only where there are fewer rides than parts, and say so of no ride', () => {
    const rides = made([8, 2]);
    const parts = partsOf(rides, 4);
    expect(parts.filter((part) => part.length > 0)).toHaveLength(2);
    expect(parts.flat().sort()).toEqual(rides.map((r) => r.file).sort());
    expect(partsOf([], 3)).toEqual([[], [], []]);
  });

  it('are refused for a count that is no whole number from 1 up, and for a ride named twice', () => {
    for (const n of [0, -1, 1.5, Number.NaN]) expect(() => partsOf(made([1, 2]), n)).toThrow(/whole number from 1 up/);
    expect(() => partsOf([{ file: 'made/a.json', steps: 3 }, { file: 'made/a.json', steps: 3 }], 2)).toThrow(/named twice/);
  });

  it('of the committed rides: each ride of replays/ and judged/ in one part of four', () => {
    const files = committedReplays();
    const rides = files.map((file: string) => ({ file, steps: readReplay(file).replay.steps as number }));
    const parts = partsOf(rides, 4);
    expect(parts.flat().sort()).toEqual([...files].sort());
  });
});

describe('the words --part and --jobs', () => {
  it('--part k/n names the k-th of n parts, counted from 1', () => {
    expect(partAsked('1/4')).toEqual({ part: 1, of: 4 });
    expect(partAsked('4/4')).toEqual({ part: 4, of: 4 });
    expect(partAsked(undefined)).toBeNull();
    for (const word of ['0/4', '5/4', '2', 'a/b', '1/0', '1.5/3', '2/3/4', true]) expect(() => partAsked(word)).toThrow(/--part is k\/n/);
  });

  it('--jobs n is a whole number from 1 up; not given, the command plays in one process as before', () => {
    expect(jobsAsked(undefined)).toBe(1);
    expect(jobsAsked('1')).toBe(1);
    expect(jobsAsked('4')).toBe(4);
    for (const word of ['0', '-2', '1.5', 'four', true]) expect(() => jobsAsked(word)).toThrow(/--jobs is a whole number from 1 up/);
  });

  it('a part and jobs together are refused: a part is played by one process', () => {
    expect(() => jobsAsked('2', { part: 1, of: 4 })).toThrow(/--part and --jobs do not go together/);
    expect(jobsAsked(undefined, { part: 1, of: 4 })).toBe(1);
  });

  it('a part\'s record lies beside the whole\'s under a name that says which part it is', () => {
    expect(partRecord('out/work/replay/replay.json', { part: 2, of: 4 })).toBe('out/work/replay/replay-part-2-of-4.json');
    expect(partRecord('out/work/determinism/replays.json', { part: 1, of: 3 })).toBe('out/work/determinism/replays-part-1-of-3.json');
    expect(() => partRecord('out/work/replay/replay', { part: 1, of: 2 })).toThrow(/\.json/);
  });
});

describe('the parts\' records gathered', () => {
  const files = ['made/a.json', 'made/b.json', 'made/c.json'];
  const result = (file: string) => ({ file, pass: true });

  it('are the results in the list\'s order, each ride once', () => {
    const gathered = gatherParts(files, [[result('made/c.json'), result('made/a.json')], [result('made/b.json')]]);
    expect(gathered.map((r: { file: string }) => r.file)).toEqual(files);
  });

  it('are refused when a ride was played by no part, by two, or is none of the list', () => {
    expect(() => gatherParts(files, [[result('made/a.json')], [result('made/b.json')]])).toThrow(/no part played made\/c\.json/);
    expect(() => gatherParts(files, [[result('made/a.json'), result('made/c.json')], [result('made/b.json'), result('made/a.json')]])).toThrow(/two parts played made\/a\.json/);
    expect(() => gatherParts(files, [[result('made/a.json'), result('made/c.json')], [result('made/b.json'), result('made/z.json')]])).toThrow(/made\/z\.json is no ride of the list/);
  });
});

describe('the two commands take the words and refuse a wrong one before a ride is played', () => {
  const run = (tool: string, words: string[]) => spawnSync(process.execPath, [join(ROOT, tool), ...words], { cwd: ROOT, encoding: 'utf8' });

  it('node tools/replay.mjs', () => {
    for (const words of [['--part', '5/4'], ['--jobs', '0'], ['--part', '1/2', '--jobs', '2']]) {
      const r = run('tools/replay.mjs', words);
      expect(r.status, words.join(' ')).toBe(1);
      expect(r.stderr, words.join(' ')).toMatch(/--part is k\/n|--jobs is a whole number from 1 up|--part and --jobs do not go together/);
      expect(r.stdout, words.join(' ')).not.toMatch(/PASS|FAIL {2}\S+\.json/);
    }
  });

  it('node tools/determinism.mjs: the two words are of --replays-only', () => {
    for (const words of [['--replays-only', '--part', '0/4'], ['--replays-only', '--jobs', 'four'], ['--replays-only', '--part', '1/2', '--jobs', '2'], ['--part', '1/2'], ['--stills-only', '--jobs', '2']]) {
      const r = run('tools/determinism.mjs', words);
      expect(r.status, words.join(' ')).toBe(1);
      expect(r.stderr, words.join(' ')).toMatch(/--part is k\/n|--jobs is a whole number from 1 up|--part and --jobs do not go together|are of --replays-only/);
      expect(r.stdout, words.join(' ')).not.toMatch(/PASS|FAIL/);
    }
  });

  it('a part that holds no ride says so, plays nothing, fails nothing and writes the part\'s record, never the whole\'s', () => {
    const dir = mkdtempSync(join(tmpdir(), 'replay-parts-'));
    try {
      // One ride named and the second of two parts asked: the part is empty by the list, whatever the ride is.
      const whole = join(dir, 'replay.json');
      const r = run('tools/replay.mjs', [committedReplays()[0] as string, '--part', '2/2', '--json', whole]);
      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toMatch(/replay: NONE {2}part 2 of 2 holds no replay/);
      expect(existsSync(whole)).toBe(false);
      const record = JSON.parse(readFileSync(partRecord(whole, { part: 2, of: 2 }), 'utf8')) as { part: { part: number; of: number }; results: unknown[] };
      expect(record.part).toEqual({ part: 2, of: 2 });
      expect(record.results).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('a record of a part that is not there fails the gathering by name', () => {
    const dir = mkdtempSync(join(tmpdir(), 'replay-parts-'));
    try {
      writeFileSync(join(dir, 'x.json'), '{}\n');
      expect(() => gatherParts(['made/a.json'], [[]])).toThrow(/no part played made\/a\.json/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
