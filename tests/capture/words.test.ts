// The words of the capture's commands. Seen Dec 5, 2026, 9:33 AM MT: `node tools/walk.mjs --help` walked every
// screen, for a word a command did not know was nothing said. The same held of the other commands of the
// capture: a mistyped `--trial` of `node tools/judged.mjs --set` would have written the repo's own judged/
// in the place of the trial's folder. Each command now refuses, before it does anything, a word that is not
// its own, a bare word it takes none of, a word left without its value and a value given to a word said alone.
// No number of the game is typed here.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { knownWords } from '../../tools/lib/replay-run.mjs';
import { WORDS as walkWords, main as walk } from '../../tools/walk.mjs';
import { WORDS as viewsWords, main as views } from '../../tools/views.mjs';
import { WORDS as viewWords, main as view } from '../../tools/view.mjs';
import { WORDS as ratesWords, main as rates } from '../../tools/rates.mjs';
import { WORDS as judgedWords, main as judged } from '../../tools/judged.mjs';
import { WORDS as replayWords } from '../../tools/replay.mjs';
import { WORDS as playproofWords, main as playproof, sideArgs } from '../../tools/playproof.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: two of its tests start a command of the tools as a process of its own (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: at least 60,000 for such a test, none on the runner's own limit).
 */
const SPAWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: SPAWN_LIMIT_MS, hookTimeout: SPAWN_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');
type Kind = 'value' | 'alone' | 'either';
type Words = Record<string, Kind>;
type Asked = { _?: string[]; [word: string]: unknown };
const NO_SUCH = 'no-such-word';
const NO_FILE = 'no-such-replay-file';

/** A command started as its own process, stopped when it has not ended in half this file's limit. */
function run(tool: string, words: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [tool, ...words], { cwd: ROOT, encoding: 'utf8', timeout: SPAWN_LIMIT_MS / 2 });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

describe('the words a command knows', () => {
  const words: Words = { file: 'value', quick: 'alone', size: 'either' };
  const tool = 'The command';

  it('takes its own words as they are meant, and gives the words back', () => {
    const asked: Asked = { _: [], file: 'a.json', quick: true, size: true };
    expect(knownWords(asked, words, { tool })).toBe(asked);
    expect(() => knownWords({ _: [], size: 'all' }, words, { tool })).not.toThrow();
    expect(() => knownWords({}, words, { tool })).not.toThrow();
  });

  it('refuses a word that is not its own and names its words', () => {
    expect(() => knownWords({ _: [], [NO_SUCH]: true }, words, { tool })).toThrow(new RegExp(`The command has no word --${NO_SUCH}\\. Its words: --file, --quick, --size\\.`));
  });

  it('refuses a word left without its value and a value given to a word said alone', () => {
    expect(() => knownWords({ _: [], file: true }, words, { tool })).toThrow(/--file takes a value after it/);
    expect(() => knownWords({ _: [], quick: 'a.json' }, words, { tool })).toThrow(/--quick takes no value, and "a\.json" was given/);
  });

  it('takes as many bare words as the command says, none when it says nothing', () => {
    expect(() => knownWords({ _: ['one'] }, words, { tool })).toThrow(/takes no word without -- before it: "one"/);
    expect(() => knownWords({ _: ['one'] }, words, { tool, bare: 1 })).not.toThrow();
    expect(() => knownWords({ _: ['one', 'two'] }, words, { tool, bare: 1 })).toThrow(/takes 1 word without -- before it at most: "one", "two"/);
    expect(() => knownWords({ _: ['one', 'two', 'three'] }, words, { tool, bare: Infinity })).not.toThrow();
  });
});

describe('each command of the capture refuses what it does not know, before it does anything', () => {
  const commands: [string, Words, (a: Asked) => Promise<unknown>, Asked][] = [
    ['walk', walkWords as Words, walk, { _: [] }],
    ['views', viewsWords as Words, views, { _: ['sample'] }],
    ['view', viewWords as Words, view, { _: [], replay: 'a.json', tick: '1' }],
    ['view --unit', viewWords as Words, view, { _: [], unit: 'sample' }],
    ['view --list', viewWords as Words, view, { _: [], list: true }],
    ['rates', ratesWords as Words, rates, { _: ['a.json'] }],
    ['judged --set', judgedWords as Words, judged, { _: [], set: 'sample' }],
    ['judged --check', judgedWords as Words, judged, { _: [], check: true }],
  ];

  it.each(commands)('%s: a word that is not its own', async (_name, _words, main, asked) => {
    await expect(main({ ...asked, [NO_SUCH]: true })).rejects.toThrow(new RegExp(`has no word --${NO_SUCH}`));
  });

  it.each(commands)('%s: a word of its own left without its value', async (_name, words, main, asked) => {
    for (const [word, kind] of Object.entries(words)) {
      if (kind !== 'value') continue;
      await expect(main({ ...asked, [word]: true }), `--${word}`).rejects.toThrow(new RegExp(`--${word} takes`));
    }
  });

  it.each(commands)('%s: a bare word more than it takes', async (_name, _words, main, asked) => {
    await expect(main({ ...asked, _: [...(asked._ ?? []), 'one-more', 'and-another'] })).rejects.toThrow(/without -- before it/);
  });

  it('judged: --set and --check are not said together, and --trial not with --check (a check reads the repo alone)', async () => {
    await expect(judged({ _: [], set: 'sample', check: true })).rejects.toThrow(/--set or --check, not both/);
    await expect(judged({ _: [], check: true, trial: 'out/work/x' })).rejects.toThrow(/--check takes no other word/);
  });

  it('view: the words of --unit are the views\' own with --unit, and --list takes --out alone', async () => {
    await expect(view({ _: [], unit: 'sample', tick: '1' })).rejects.toThrow(/has no word --tick/);
    await expect(view({ _: [], list: true, replay: 'a.json' })).rejects.toThrow(/has no word --replay/);
  });

  it('replay: started as a process, a word that is not its own ends it at once with its words named; the files to play stay bare words', () => {
    const r = run('tools/replay.mjs', [`--${NO_SUCH}`]);
    expect(r.stderr).toMatch(new RegExp(`has no word --${NO_SUCH}\\. Its words: ${Object.keys(replayWords as Words).map((w) => `--${w}`).join(', ')}\\.`));
    expect(r.status).toBe(1);
    // A file named right after --twice or --all-rates is a file to play, as before (tools/replay.mjs, its head).
    // Its record goes to a file of this test's own under the ignored out/work/, not over the command's.
    const named = run('tools/replay.mjs', ['--json', 'out/work/tests/words-replay.json', '--twice', NO_FILE]);
    expect(named.stderr).not.toMatch(/takes no value|has no word/);
    expect(named.stdout).toMatch(new RegExp(`FAIL  ${NO_FILE}: not played: There is no replay file`));
    expect(named.status).toBe(1);
  });

  it('playproof: a word that is not its own, a word without its value, a value after a word said alone and a bare word each end it before a rule is opened', async () => {
    const list = Object.keys(playproofWords as Words).map((w) => `--${w}`).join(', ');
    await expect(playproof({ _: [], [NO_SUCH]: true })).rejects.toThrow(new RegExp(`has no word --${NO_SUCH}\\. Its words: ${list}\\.`));
    await expect(playproof({ _: [], gate: true })).rejects.toThrow(/--gate takes a value after it/);
    await expect(playproof({ _: [], live: 'x' })).rejects.toThrow(/--live takes no value, and "x" was given/);
    await expect(playproof({ _: ['wide'] })).rejects.toThrow(/takes no word without -- before it: "wide"/);
    // A word typed nearly right is refused too: it rode the gate one window after another before.
    await expect(playproof({ _: [], gate: 'x', [`side-by-side-${NO_SUCH}`]: true })).rejects.toThrow(/has no word --side-by-side-/);
  });

  it('playproof: every word its head names is a word it knows, and every word it knows is named in its head', () => {
    const source = readFileSync(join(ROOT, 'tools/playproof.mjs'), 'utf8');
    const head = source.slice(0, source.indexOf('\nimport '));
    const named = new Set([...head.matchAll(/(?<![\w-])--([a-z][a-z-]*)/g)].map((m) => m[1] as string));
    const known = Object.keys(playproofWords as Words);
    expect([...named].filter((w) => !known.includes(w))).toEqual([]);
    expect(known.filter((w) => !named.has(w))).toEqual([]);
    // A window's run of a gate side by side is this command again: the words it is started with are its own.
    const child = sideArgs({ _: [], gate: 'x', 'side-by-side': true, routes: 'x', 'kept-alive': true }, 'x').filter((w: string) => w.startsWith('--')).map((w: string) => w.slice(2));
    expect(child.filter((w: string) => !known.includes(w))).toEqual([]);
  });

  it('determinism: started as a process, a word that is not its own ends it at once', () => {
    const r = run('tools/determinism.mjs', ['--replays-only', `--${NO_SUCH}`]);
    expect(r.stderr).toMatch(new RegExp(`has no word --${NO_SUCH}`));
    expect(r.status).toBe(1);
  });
});
