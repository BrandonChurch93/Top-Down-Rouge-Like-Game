// A TEST THAT STARTS A TOOL STARTS IT BY THE BIN BY ITS PATH, NEVER THROUGH npx.
// The prober's word (K1, Dec 13, 2026, 2:39:08 AM MT, on floor reader 5's read of f5fad1cc): "One of your test
// files starts its cases by npx: the rule is the bin by its path, for every seat and so for a test that starts
// a tool; turn it in your next head". npx looks a name up before it starts it and may ask the network for a
// package that is not there; node_modules/.bin/<name> is the installed bin and nothing else.
// WHAT THIS HOLDS: no code file under tests/ hands the word npx as the program to a start of node:child_process.
// WHAT IT DOES NOT SEE: a program's name built at run time or handed through a variable; a start whose program
// stands on the line after the open bracket (the reading goes line by line: floor reader 5's word of Dec 13,
// 2026, 8:41:00 AM MT; no file under tests/ holds one today, read by hand, held by no test); a start made by a tool
// under tools/ on a test's behalf (the gate's and the pre-push's own words are the lead's orders and are not
// read here). No name and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { at } from '../../tools/lib.mjs';

/** The time a test of this file may take, in milliseconds, a number of this file's own and none of the game
 *  (the lead's rule: at least 60,000 for a test that reads files; none on the runner's own limit). */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The folder read, from the repo's top, and the endings of a code file in it. */
const FOLDER = 'tests';
const CODE = ['.ts', '.tsx', '.mts', '.cts', '.js', '.mjs', '.cjs'];
/** The word that is refused as a program, and the starts of node:child_process that take a program first. */
const REFUSED = 'npx';
const STARTS = ['execFile', 'execFileSync', 'spawn', 'spawnSync', 'exec', 'execSync'];
const QUOTES = ["'", '"', '`'];

/** The lines of a text, counted from one, where a start is handed the refused word as its program. */
export const startsByTheWord = (text: string): number[] => {
  const found: number[] = [];
  text.split('\n').forEach((line, i) => {
    for (const start of STARTS) for (const quote of QUOTES) {
      let from = line.indexOf(`${start}(`);
      while (from !== -1) {
        const before = from === 0 ? '' : line[from - 1];
        const rest = line.slice(from + start.length + 1).trimStart();
        const named = rest.startsWith(`${quote}${REFUSED}`);
        const after = rest[quote.length + REFUSED.length] ?? '';
        const whole = after === quote || after === ' ';
        if (!/[A-Za-z0-9_$]/.test(before) && named && whole && !found.includes(i + 1)) found.push(i + 1);
        from = line.indexOf(`${start}(`, from + 1);
      }
    }
  });
  return found;
};

describe('a test that starts a tool starts it by the bin by its path', () => {
  it('the reading finds the refused word as a program, in each start and each quote, and nothing else', () => {
    for (const start of STARTS) for (const quote of QUOTES) {
      expect(startsByTheWord(`const a = 1;\n  ${start}(${quote}${REFUSED}${quote}, ['x']);`), `${start} ${quote}`).toEqual([2]);
      expect(startsByTheWord(`${start}(${quote}${REFUSED} x y${quote});`), `${start} ${quote} one string`).toEqual([1]);
      expect(startsByTheWord(`${start}(${quote}node_modules/.bin/x${quote}, ['run']);`), `${start} ${quote} the bin`).toEqual([]);
      expect(startsByTheWord(`${start}(${quote}${REFUSED}s${quote}, []);`), `${start} ${quote} a longer word`).toEqual([]);
      expect(startsByTheWord(`my${start}(${quote}${REFUSED}${quote});`), `${start} ${quote} another function`).toEqual([]);
    }
    expect(startsByTheWord(`// run it by ${REFUSED} x\nconst words = ['${REFUSED}', 'x'];`)).toEqual([]);
  });

  it('no code file under tests/ starts a process through npx', () => {
    const files = (readdirSync(at(FOLDER), { recursive: true }) as string[])
      .map((name) => `${FOLDER}/${name.split('\\').join('/')}`)
      .filter((name) => CODE.some((end) => name.endsWith(end)))
      .sort();
    expect(files.length).toBeGreaterThan(0);
    const found: string[] = [];
    for (const file of files) for (const line of startsByTheWord(readFileSync(at(file), 'utf8'))) found.push(`${file}:${line}`);
    expect(found, `started through ${REFUSED}; start node_modules/.bin/<name> by its path instead:\n${found.join('\n')}`).toEqual([]);
  });
});
