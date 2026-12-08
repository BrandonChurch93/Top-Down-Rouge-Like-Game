// A CHECK ASKED FOR A WINDOW THAT IS NO WINDOW PLAYS NOTHING, AND MUST SAY SO IN RED (the kit builder's finding
// of Dec 7, 2026, 4:59 PM MT; the lead's order of 4:57 PM MT: "cure it red first, so that a window name that
// does not exist ends in a FAIL and a non-zero exit").
// THE TRAP: `node tests/doorways/stand-in-check.mjs --window=computer` filtered the windows of the window rule
// (tools/lib.mjs `config().windows`) by the name, played none, judged nothing bad and ended `stand-in: PASS`,
// exit 0. A person who mistypes a name read a green proof of a page that was never opened.
// THE RULE (tests/doorways/window-asked.mjs `windowsAsked`): no `--window=` plays every window; `--window=NAME`
// plays that one alone; a name that is no window's, an empty name, or the word with no `=NAME` after it is a
// fault that names what was typed and the windows there are. The stand-in check says the fault as a FAIL line,
// ends `stand-in: FAIL` with a non-zero exit, and does so before the page is built or a browser opened.
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { config } from '../../tools/lib.mjs';
import { WINDOW_WORD, windowsAsked } from './window-asked.mjs';

const root = resolve(__dirname, '..', '..');
// The file's own patience (no number of the game; the lead's rule T37 (1): a named number of ms of its own).
// The played check is begun as a person begins it: before the cure it builds the page where it is stale and
// opens a browser, so the clause that begins it has the limit of a test that rides the real loop.
const PLAYED_MS = 240_000;
const READ_MS = 60_000;
// The word of the kit builder's mail: a name of no window. Held below to be none of the rule's.
const NO_WINDOW = 'computer';
const CHECK = 'tests/doorways/stand-in-check.mjs';
const rule = Object.entries(config().windows as Record<string, unknown>).filter(([, w]) => typeof w === 'object') as [string, { width: number; height: number }][];
const names = rule.map(([name]) => name);

describe('a played check asked for one window', () => {
  it('the stand-in check asked for a window that is no window ends in a FAIL that names it, and a non-zero exit', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(names).not.toContain(NO_WINDOW);
    const run = spawnSync(process.execPath, [CHECK, `--window=${NO_WINDOW}`], { cwd: root, encoding: 'utf8', timeout: PLAYED_MS - READ_MS });
    const lines = run.stdout.split('\n').filter((l) => l.startsWith('stand-in:'));
    expect(run.error, 'the check ended within its time').toBeUndefined();
    expect(lines.at(-1), run.stdout.slice(-600)).toBe('stand-in: FAIL');
    expect(run.status).not.toBe(0);
    expect(run.status).not.toBeNull();
    const fault = lines.find((l) => l.startsWith('stand-in: FAIL  ') && l.includes(NO_WINDOW));
    expect(fault, 'a FAIL line names the word that was typed').toBeDefined();
    for (const name of names) expect(fault).toContain(name);
    expect(lines.filter((l) => l.startsWith('stand-in: PASS'))).toEqual([]);
  }, PLAYED_MS);

  it('no window asked for: every window of the rule is played, in the rule\'s order', () => {
    const asked = windowsAsked([], rule);
    expect(asked.fault).toBeNull();
    expect(asked.asked).toBeNull();
    expect(asked.windows.map(([name]) => name)).toEqual(names);
  }, READ_MS);

  it('a window asked for by its name: that one alone is played, with its own size', () => {
    for (const [name, size] of rule) {
      const asked = windowsAsked([`${WINDOW_WORD}=${name}`], rule);
      expect(asked.fault, name).toBeNull();
      expect(asked.asked).toBe(name);
      expect(asked.windows).toEqual([[name, size]]);
    }
  }, READ_MS);

  it('another word typed beside the asking is no asking: the check\'s own word `trace` changes no window', () => {
    expect(windowsAsked(['trace'], rule).windows.map(([name]) => name)).toEqual(names);
    expect(windowsAsked(['trace', `${WINDOW_WORD}=${names[0]}`], rule).windows.map(([name]) => name)).toEqual([names[0]]);
  }, READ_MS);

  it('a name that is no window\'s is refused: no window is played, and the fault names the word and the windows there are', () => {
    const asked = windowsAsked([`${WINDOW_WORD}=${NO_WINDOW}`], rule);
    expect(asked.windows).toEqual([]);
    expect(asked.fault).toContain(`${WINDOW_WORD}=${NO_WINDOW}`);
    for (const name of names) expect(asked.fault).toContain(name);
  }, READ_MS);

  it('a name is a window\'s whole name, letter for letter: a part of one, or one in other letters, is refused', () => {
    for (const near of [names[0].slice(0, -1), names[0].toUpperCase(), ` ${names[0]}`, `${names[0]},${names[1 % names.length]}`]) {
      const asked = windowsAsked([`${WINDOW_WORD}=${near}`], rule);
      expect(asked.windows, near).toEqual([]);
      expect(asked.fault, near).not.toBeNull();
    }
  }, READ_MS);

  it('the word with an empty name, or with no name after it, is refused and told how it is written', () => {
    for (const typed of [[`${WINDOW_WORD}=`], [WINDOW_WORD], [WINDOW_WORD, names[0]]]) {
      const asked = windowsAsked(typed, rule);
      expect(asked.windows, typed.join(' ')).toEqual([]);
      expect(asked.fault, typed.join(' ')).toContain(`${WINDOW_WORD}=NAME`);
    }
  }, READ_MS);

  it('the word typed twice is refused, though each name be a window\'s: one window is asked for, or none', () => {
    const asked = windowsAsked([`${WINDOW_WORD}=${names[0]}`, `${WINDOW_WORD}=${names.at(-1)}`], rule);
    expect(asked.windows).toEqual([]);
    expect(asked.fault).toContain('2 times');
  }, READ_MS);
});
