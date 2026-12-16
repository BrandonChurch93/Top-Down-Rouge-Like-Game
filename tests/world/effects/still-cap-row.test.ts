// THE STILLS TOOL'S WORD --caprow: A RIDE OF THE PAGE'S OWN RIDER IS STARTED ON THE CAP ROW THE WORD NAMES, AND ITS RECORD SAYS THAT ROW
// (src/world/effects/dev/still.mjs; src/world/effects/dev/dev.ts, capRowOf; Dec 14, 2026).
// WHY THE WORD: the tool started every ride of its own on the computer's cap row, in every window. The four sheets of the Runner's knife held at
// its line's end (the keeper's row O2569) say so as THE LIMIT OF THE RIDE: the phones' and the iPad's sheets are those windows' VIEWS of a ride
// held to the computer's row, and what a window's own row would turn in the ride was UNKNOWN. The word names the row: computer, ipad or phone, or
// `window`, the row the window rule gives the window whose field the rules play in (src/core/window.ts, capRow: LR515, point (i)), with the rule's
// number as the game reads it (src/app/core.ts, capRow: src/scenes/test/plan.ts, capRule) and the window as the plan lays it
// (src/scenes/test/plan-values.json, windows). Left out, the word is computer and every older still is ridden as it was.
//
// WHAT THIS FILE PROVES AND WHAT NOT: the tool starts a browser and no test of the quick list may; so the clauses read THE TOOL'S OWN TEXT and the
// page's, as tests/world/effects/still-keys-share.test.ts does. Two lines of the tool's text, the reading of the word and the reading of the
// plan's window, are RUN here as the tool wrote them; what the second gives is put through the rule as the page's one line puts it. They do NOT
// prove a drawn still nor a ride: that is a ride of the tool, said in the record of the piece. A clause that finds its landmark no more, or more
// than once, fails: the text moved and the file is read anew.
// WHAT IT READS OF OTHERS' FILES: src/scenes/test/plan-values.json, `windows`: of each window its `shape`, `widthPx`, `heightPx`, `deviceScale`
// and `touch`; src/scenes/test/plan.ts, `capRule`; src/core/window.ts, `capRow`.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { capRow } from '../../../src/core/window';
import { capRule } from '../../../src/scenes/test/plan';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const TOOL = 'src/world/effects/dev/still.mjs';
const PAGE = 'src/world/effects/dev/dev.ts';
const PLAN = 'src/scenes/test/plan-values.json';
const text = readFileSync(TOOL, 'utf8');
const page = readFileSync(PAGE, 'utf8');

// The landmarks of the tool's text and the page's, each word for word as it stands there.
/** The word is read: left out, the row is the computer's. */
const READ = "const capRowWord = typeof a.caprow === 'string' ? a.caprow : 'computer';";
/** The plan's window is read in the window rule's words. */
const PLAN_WINDOW = 'const planWindow = (name) => {';
/** The row of a ride: the word's, or for `window` the page's for the window whose field the rules play in. */
const ROW = "const row = capRowWord === 'window' ? await page.evaluate(([w]) => window.effectsDev.capRowOf(w), [planWindow(typeof a.field === 'string' && a.field !== 'own' ? a.field : name)]) : capRowWord;";
/** The ride is started: the page's rider takes its row first. */
const STARTED = 'await page.evaluate(([r, s, f, l, z, st]) => window.effectsDev.startRun(r, s,';
/** The row handed to that start is the ride's. */
const HANDED = '[row, seed, field ? field.width / field.height : null, lvl, zoom, starter]);';
/** What the record of such a ride says: its row, and that the window rule gave it where it did. */
const SAID = "cap row ${row}${capRowWord === 'window' ? ' by the window rule (dev.ts, capRowOf)' : ''}, kept alive";
/** The page's call: the window in the rule's words, and the rule on it with the game's number. */
const PAGE_ROW = '  capRowOf(win: { width: number; height: number; deviceScale: number; touch: boolean }): CapRow {';
const PAGE_RULE = '    return capRow({ name: null, insets: { top: 0, right: 0, bottom: 0, left: 0 }, ...win }, capRule);';
const PAGE_IMPORTS = ["import { capRow } from '../../../core/window';", "import { capRule } from '../../../scenes/test/plan';"];

/** Where a landmark stands in a text; it stands once, or the clause fails. */
function once(mark: string, where = text, name = 'the tool'): number {
  const at = where.indexOf(mark);
  expect(at, `${name}'s text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
  expect(where.indexOf(mark, at + 1), `${name}'s text holds "${mark}" more than once`).toBe(-1);
  return at;
}

/** The line of the tool's text a place stands on, whole. */
function lineAt(at: number): string {
  const from = text.lastIndexOf('\n', at) + 1;
  const to = text.indexOf('\n', at);
  return text.slice(from, to < 0 ? text.length : to);
}

/** The tool's own line, the reading of the word, run on the words handed in. */
function wordOf(a: { caprow?: unknown }): string {
  once(READ);
  const run = new Function('a', `${READ}\nreturn capRowWord;`) as (a: { caprow?: unknown }) => string;
  return run(a);
}

interface RuleWindow { width: number; height: number; deviceScale: number; touch: boolean }

/** The tool's own line, the reading of the plan's window, as the tool wrote it: the tool's `at` is a path from the repo's root, where the tests run. */
function planWindow(): (name: string) => RuleWindow {
  const line = lineAt(once(PLAN_WINDOW));
  const make = new Function('readFileSync', 'at', `${line}\nreturn planWindow;`) as (read: typeof readFileSync, at: (p: string) => string) => (name: string) => RuleWindow;
  return make(readFileSync, (p) => p);
}

/** The row a window's `shape` names in the plan's own words: "Computer 16:9", "iPad 4:3", "Upright phone 9:19.5", "Sideways phone 19.5:9". */
function rowOfShape(shape: string): string {
  if (/^Computer\b/.test(shape)) return 'computer';
  if (/^iPad\b/.test(shape)) return 'ipad';
  if (/\bphone\b/.test(shape)) return 'phone';
  return `no row is read from the shape "${shape}"`;
}

describe('the stills tool: --caprow starts the page\'s own rider on the row it names and says it', () => {
  it('the landmarks stand once each and in their order: the word, the plan\'s window, the row, the start, the record', () => {
    const read = once(READ);
    const win = once(PLAN_WINDOW);
    const row = once(ROW);
    const started = once(STARTED);
    const said = once(SAID);
    expect(read).toBeLessThan(win);
    expect(win).toBeLessThan(row);
    expect(row).toBeLessThan(started);
    expect(started).toBeLessThan(said);
  });

  it('the word left out is the computer\'s row: every older still is ridden as it was', () => {
    expect(wordOf({})).toBe('computer');
    // a flag with no value is no row (the tool's words are strings where they carry one)
    expect(wordOf({ caprow: true })).toBe('computer');
  });

  it('a word is taken as it is written: a row by its name, or the window\'s own', () => {
    for (const word of ['computer', 'ipad', 'phone', 'window']) expect(wordOf({ caprow: word })).toBe(word);
  });

  it('the ride is started on that row, on the line after the row is read, and the row is handed in first', () => {
    const row = once(ROW);
    const started = once(STARTED);
    const line = lineAt(started);
    expect(text.indexOf('\n', row) + 1, 'the start stands on the line after the row').toBe(text.lastIndexOf('\n', started) + 1);
    expect(line.trimEnd().endsWith(HANDED), 'the row handed to the start is the ride\'s').toBe(true);
    once(HANDED);
  });

  it('the record of such a ride says its row', () => {
    const line = lineAt(once(SAID));
    expect(line.trimStart().startsWith('if (lvl) rideAs[name] = `'), 'the row is written into the record of the ride').toBe(true);
  });

  it('the page gives a window\'s row by the window rule with the game\'s number', () => {
    const at = once(PAGE_ROW, page, 'the page');
    expect(once(PAGE_RULE, page, 'the page')).toBe(page.indexOf('\n', at) + 1);
    for (const line of PAGE_IMPORTS) once(line, page, 'the page');
  });

  it('the four judged windows, read by the tool\'s own line and put through the rule as the page puts them, take the row their shape names', () => {
    const windows = JSON.parse(readFileSync(PLAN, 'utf8')).windows as Record<string, { shape: string }>;
    const read = planWindow();
    const names = Object.keys(windows);
    expect(names.sort()).toEqual(['ipad', 'phoneSideways', 'phoneUpright', 'wide']);
    const rows = names.map((name) => {
      const row = capRow({ name: null, insets: { top: 0, right: 0, bottom: 0, left: 0 }, ...read(name) }, capRule);
      expect(row, `the window ${name}, "${windows[name]!.shape}"`).toBe(rowOfShape(windows[name]!.shape));
      return row;
    });
    // the three rows are all met: no clause above passes on one row alone
    expect([...new Set(rows)].sort()).toEqual(['computer', 'ipad', 'phone']);
  });

  it('a window the plan does not lay is refused by name, and no ride is started for it', () => {
    expect(() => planWindow()('none')).toThrow('--caprow window: the plan lays no window "none" with its size, its device scale and its touch');
  });
});
