// THE KNIFE SHEET'S SCRIPT TAKES ANOTHER WINDOW BY ITS WORD, AND WITHOUT THE WORD IT GOES THE COMPUTER'S WAY AS IT DID
// (the keeper's row O2569, Dec 14, 2026; assets-src/fx-knife/line_end_sheet.py, the word `--window`).
// WHY THE WORD: the sheet of the Runner's knife held at its line's end was made on the computer's window alone. On the upright phone
// one of the Fox's three lines ends inside the view; the script reads that window's three sets by the word, reads its size and name from
// config/showcase.json, moves a cell that would run past the window to stand inside it and says by how much, says that no sets of the
// share 0 were made there, and writes THE LIMIT OF THE RIDE on its pages where the sets were ridden on the computer's cap row (the stills tool starts on it where its word --caprow is left out).
//
// WHAT THIS FILE PROVES AND WHAT NOT: the script is python and makes pictures; no test of the quick list runs it. So the clauses read THE
// SCRIPT'S OWN TEXT, as tests/world/effects/still-keys-share.test.ts reads the stills tool: where the word is read, what stays the
// computer's alone, how a cell is moved and how it is said, and what the limit rests on in the stills tool's text. ONE line of the script,
// the two sums that move a cell, is RUN here as the script wrote them (they are sums both tongues read alike). They do NOT prove a drawn
// sheet, and they do NOT prove that the computer's sheet would come out byte for byte as it was: that is a run of the script, said in the
// record of the row. A clause that finds its landmark no more, or more than once, fails: the text moved and the file is read anew.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const SCRIPT = 'assets-src/fx-knife/line_end_sheet.py';
const STILLS = 'src/world/effects/dev/still.mjs';
const WINDOWS = 'config/showcase.json';
const text = readFileSync(SCRIPT, 'utf8');
const stills = readFileSync(STILLS, 'utf8');
const windows = (JSON.parse(readFileSync(WINDOWS, 'utf8')) as { windows: Record<string, { name?: unknown; width?: unknown; height?: unknown }> }).windows;

// The landmarks of the script's text, each word for word as it stands there.
/** Left out, the word is the computer's. */
const DEFAULT = "    word, where = 'wide', 'the computer'";
/** The word is read before the old words. */
const READ = "    if args[:1] == ['--window']:";
/** What another window turns begins here. */
const OTHER = "    if word != 'wide':";
/** The window's list is the showcase's. */
const LIST = "        wins = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']";
/** A word the list does not hold is no sheet. */
const KNOWN = "        assert word in wins, (word, sorted(wins), 'config/showcase.json names no such window: no sheet')";
/** The size is read by the word: no number is typed for another window. */
const SIZE = "        WINDOW = (wins[word]['width'], wins[word]['height'])";
/** Where the sets lie, where the sheet goes, and the record's name, by the word. */
const PLACES = "        WORK, OUT, RECORD = os.path.join(FIRST, word), os.path.join(FIRST, 'sheet-' + word), f'keys-{word}-bare.json'";
/** A first making, with no faults said, stands apart. */
const FIRST_MAKING = "    if word != 'wide' and len(args) == 2:";
const APART = "        OUT += '-first'";
/** The computer's window, typed in the script where the sheet was first made: read here, never typed again. */
const COMPUTER = /^WINDOW = \((\d+), (\d+)\) /m;
/** Every still's record names the window of the word. */
const NAMED = "    assert all(s.get('window') == word for name in SETS for s in recs[name][1]), (word, 'a still\\'s record names another window: no sheet')";
/** The limit is said where every record says the cap row is the computer's. */
const LIMIT = "    limit = word != 'wide' and all('cap row computer' in (recs[name][0].get('rideAs') or '') for name in SETS)";
/** The proof of the share 0 is read on the computer's window alone. */
const SHARE0 = "    if word == 'wide':";
const SHARE0_READ = "        first_sums = {name: sums_of(name) for name in SETS}";
/** The two sums that move a cell that would run past the window. */
const ACROSS = 'min(0, w - b[2]) - min(0, b[0])';
const DOWN = 'min(0, h - b[3]) - min(0, b[1])';
const MOVE = `        sx, sy = ${ACROSS}, ${DOWN}`;
/** On the computer's window a cell that would be moved stays a stop. */
const STOP = "        assert word != 'wide' or (sx, sy) == (0, 0), (t, b, 'a cell about the line\\'s end runs past the window: no sheet')";
const MOVED = '        b = (b[0] + sx, b[1] + sy, b[2] + sx, b[3] + sy)';
/** The old stop, after the move: a cell still stands inside the window, or no sheet. */
const INSIDE = "        assert b[0] >= 0 and b[1] >= 0 and b[2] <= w and b[3] <= h, (t, b, 'a cell about the line\\'s end runs past the window: no sheet')";
/** A moved cell is said on its row, on both pages. */
const SAID_1 = '{moved_words(t, CUT_L)}';
const SAID_2 = '{moved_words(t, HEAD_L)}';
/** What the pages say where no sets of the share 0 were made. */
const NO_SHARE0 = 'NO SETS WERE MADE ON THIS WINDOW';
/** What the pages say of the ride. */
const LIMIT_SAID = 'THE LIMIT OF THE RIDE ON THIS WINDOW';
/** The stills tool's own text the limit rests on: every call of the page's rider; the calls that hand it the computer's row; the ONE call that hands it the row of the word
 *  --caprow; the reading of that word, the computer's row where it is left out; and what the tool writes into a record. */
const TOOL_CALLS = 'effectsDev.startRun(';
const TOOL_RIDES = "effectsDev.startRun('computer',";
const TOOL_ROW = 'effectsDev.startRun(r,';
const TOOL_WORD = "const capRowWord = typeof a.caprow === 'string' ? a.caprow : 'computer';";
const TOOL_SAYS = 'cap row ${row}';

/** Where a landmark stands in a text; it stands once, or the clause fails. */
function once(mark: string, where = text, name = 'the script'): number {
  const at = where.indexOf(mark);
  expect(at, `${name}'s text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
  expect(where.indexOf(mark, at + 1), `${name}'s text holds "${mark}" more than once`).toBe(-1);
  return at;
}

/** The line of the script's text a place stands on, whole. */
function lineAt(at: number): string {
  const from = text.lastIndexOf('\n', at) + 1;
  const to = text.indexOf('\n', at);
  return text.slice(from, to < 0 ? text.length : to);
}

/** The script's own two sums, run on a window and a cell: by how much the cell is moved across and down. */
function movedBy(w: number, h: number, b: [number, number, number, number]): [number, number] {
  once(MOVE);
  const run = new Function('min', 'w', 'h', 'b', `return [${ACROSS}, ${DOWN}];`) as (min: typeof Math.min, w: number, h: number, b: number[]) => [number, number];
  return run(Math.min, w, h, b);
}

describe('the knife sheet\'s script: --window makes the sheet of another window, and without it the computer\'s as it was', () => {
  it('the landmarks stand once each and in their order: the default, the reading, the list, the size, the places', () => {
    const order = [DEFAULT, READ, OTHER, LIST, KNOWN, SIZE, PLACES, FIRST_MAKING, APART].map((mark) => once(mark));
    for (let i = 1; i < order.length; i++) expect(order[i - 1], `the landmark ${i} stands after the landmark ${i + 1}`).toBeLessThan(order[i]);
  });

  it('left out, the word is the computer\'s, and the computer\'s window is the one the showcase names', () => {
    once(DEFAULT);
    const typed = COMPUTER.exec(text);
    expect(typed, 'the script types no window of its own').not.toBeNull();
    expect(typed === null ? [] : [Number(typed[1]), Number(typed[2])]).toEqual([windows.wide.width, windows.wide.height]);
  });

  it('the size and the name of another window are the showcase\'s, by its word: the upright phone is there', () => {
    once(LIST);
    once(SIZE);
    const phone = windows.phoneUpright;
    expect(phone, 'config/showcase.json names no window phoneUpright').toBeDefined();
    expect(Number.isInteger(phone.width) && Number.isInteger(phone.height) && (phone.width as number) > 0 && (phone.height as number) > 0, 'the upright phone has no whole size').toBe(true);
    expect(typeof phone.name === 'string' && (phone.name as string).length > 0, 'the upright phone has no name').toBe(true);
  });

  it('every still\'s record must name the window of the word, or no sheet', () => {
    once(NAMED);
  });

  it('the proof of the share 0 is read on the computer\'s window alone, and another window\'s pages say none was made', () => {
    const at = once(SHARE0);
    expect(text.slice(text.indexOf('\n', at) + 1).startsWith(SHARE0_READ), 'the sums of the first sets are read under the computer\'s word').toBe(true);
    once(SHARE0_READ);
    once(NO_SHARE0);
  });

  it('a cell that would run past the window is moved whole to stand inside it; on the computer\'s window that stays a stop', () => {
    const order = [MOVE, STOP, MOVED, INSIDE].map((mark) => once(mark));
    for (let i = 1; i < order.length; i++) expect(order[i - 1]).toBeLessThan(order[i]);
    once(SAID_1);
    once(SAID_2);
  });

  it('the script\'s own two sums move a cell by what it runs past the window, and by nothing where it stands inside', () => {
    const w = windows.phoneUpright.width as number;
    const h = windows.phoneUpright.height as number;
    // inside: not moved
    expect(movedBy(w, h, [10, 20, w - 10, h - 20])).toEqual([0, 0]);
    // on the edges: not moved
    expect(movedBy(w, h, [0, 0, w, h])).toEqual([0, 0]);
    // past the right edge, past the bottom, past the left edge, past the top: moved back by as much
    expect(movedBy(w, h, [w - 200, 100, w + 34, 334])).toEqual([-34, 0]);
    expect(movedBy(w, h, [100, h - 200, 334, h + 7])).toEqual([0, -7]);
    expect(movedBy(w, h, [-12, 100, 222, 334])).toEqual([12, 0]);
    expect(movedBy(w, h, [100, -5, 334, 229])).toEqual([0, 5]);
    // and the moved cell stands inside the window
    const b: [number, number, number, number] = [w - 200, h - 200, w + 34, h + 7];
    const [sx, sy] = movedBy(w, h, b);
    expect([b[0] + sx >= 0, b[1] + sy >= 0, b[2] + sx <= w, b[3] + sy <= h]).toEqual([true, true, true, true]);
  });

  it('the limit of the ride is said where every record says it, and it rests on the stills tool\'s own text', () => {
    once(LIMIT);
    once(LIMIT_SAID);
    // the stills tool hands the page's rider the computer's row wherever it starts a ride of its own, but for the ONE ride of a sheet's stills, which takes the row of the word
    // --caprow, the computer's where the word is left out (tests/world/effects/still-cap-row.test.ts); and it writes the row into the record of that ride
    const calls = stills.split(TOOL_CALLS).length - 1;
    expect(calls, 'the stills tool starts no ride of the page\'s own rider').toBeGreaterThan(0);
    once(TOOL_ROW, stills, 'the stills tool');
    once(TOOL_WORD, stills, 'the stills tool');
    expect(stills.split(TOOL_RIDES).length - 1, 'a ride of the stills tool is started on a row that is neither the computer\'s nor the word\'s: the limit\'s words are read anew').toBe(calls - 1);
    once(TOOL_SAYS, stills, 'the stills tool');
  });

  it('the first making of another window stands apart from the sheet that says the faults', () => {
    const line = lineAt(once(APART));
    expect(line.trimStart().startsWith("OUT += '-first'")).toBe(true);
    expect(once(FIRST_MAKING)).toBeLessThan(once(APART));
  });
});
