// A TAIL'S ROOM IS THE DEEPEST TAIL OF THE CELL'S OWN WINDOW: THE MEASURE OF ROWS (u) AND (v) DOES NOT HANG ON
// WHAT ELSE LIES IN THE FOLDER OF THE STILLS (KIT 158).
//
// Rows (u) and (v) of tests/world/kit/ui_kit.lay.test.ts give a word with no tail THE ROOM OF A TAIL (the
// lead's rule of Dec 6, 2026, 6:41 AM MT, ONE PLATE, ONE LINE: "(iii) a word with no tail stands on the same line
// as a word with one"). How deep that room is, is never typed: it is the greatest share a tail takes of its
// capital among the row's cells (lay_measure.mjs, `plateHolds`, `tails`), read on the stills.
//
// THE FAULT (found by the kit builder on Dec 11, 2026, between 4:38 and 4:50 AM MT, reading row (x) for the lead's
// kt70): the share was read among the row's cells OF EVERY WINDOW whose stills lay in the folder, and the first
// figure read was kept. Since KIT 144 the lay test draws the stills of the page's own Text size a window at a
// time, the computer first: so the three other windows were judged by the computer's tails. On one set of stills
// of 2c4eeec2 row (u) read 1 cell of 20 as not holding a window at a time and 3 with the four windows in the folder
// at once (the upright phone's "Level clear" and the runner's name: a room of 11 rows by the computer's share, of
// 12 by the tail that hangs in that very window).
//
// THE RULE (the kit builder's pick, asked of the lead at 4:45 AM MT with this pick; rule 24, a question inside his
// piece): the share is read among the row's cells of THE CELL'S OWN WINDOW and Text size. The letters of a window
// are drawn at that window's size, and a tail's rows at another size are not this window's rows; and the stills of
// a cell's own window lie in the folder whenever the cell is measured, so the figure is one whatever else lies there
// and whichever window is measured first.
//
// HELD HERE on stills this file makes, as ui_kit.lay_middle.test.ts makes its own: a plate of one flat colour
// between two rims, a name a block of ink as high as a capital, a tail a narrow piece under it; two windows, the
// computer's with a shallow tail and the iPad's with a deeper one. Every size below is of these made stills, none
// is the game's.
//
// ROW (x) WAS THE THIRD UNTIL KIT 168 (Dec 11, 2026): since then it is read as row (w) is, a word with no tail held by
// its middle alone (the lead's ruling of Dec 6, 2026, 9:11 AM MT), and a tail's room there is the ink of the still
// itself, so no share of a window is asked of it. The last test of this file says which rows are of which kind.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';
import * as measure from './lay_measure.mjs';

/** Every test of this file decodes pictures: a named limit of its own in ms (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes pictures"). */
const READS_MS = 60_000;
const { FAMILY, ROOT, tryLay } = measure;
type Said = { off: number; least?: boolean; says: string };
type Cell = { moment: string; window: string; name: string };
type Holds = (dir: string, cell: Cell, text: string) => Said;
const plateHolds = (measure as unknown as { plateHolds: (word: (cell: Cell) => string, cellsOf: () => Cell[], byMiddle?: boolean) => Holds }).plateHolds;

const DIR = join(ROOT, 'out', 'work', 'tests', 'lay-share');
/** The made still: its size, its colours (ground, rim, face, ink), a capital's rows. */
const [WIDE, HIGH] = [400, 200];
const GROUND = [20, 20, 20], RIM = [200, 160, 60], FACE = [60, 50, 40], INK = [240, 230, 200];
const FACE_TOP = 61;
const CAPITAL = 30;
const table = (JSON.parse(readFileSync(join(ROOT, 'src', 'ui', 'face-ink.json'), 'utf8')) as { weights: Record<string, { caps: number; tails: Record<string, number> }> }).weights;
/** A tail as deep as the type's own least for a capital so high, to the next whole row; and one MORE rows deeper. */
const SHALLOW = Math.ceil(Math.min(...Object.values(table).map((face) => Math.min(...Object.values(face.tails)) / face.caps)) * CAPITAL);
const MORE = 4;
const DEEP = SHALLOW + MORE;
/** The foot of a round letter under the line: one row. */
const ROUND_FOOT = 1;
const TAIL_WIDE = 8;
const CLEAR = 2;
const NAME: [number, number] = [120, 280];
/** The two windows and the tail that hangs in each. */
const TAILS: Record<string, number> = { wide: SHALLOW, ipad: DEEP };
const WINDOWS = Object.keys(TAILS);
/** The face of the name with no tail: it holds a capital, the SHALLOW tail's room and the clear rows over and
 * under, with no row to spare. So it is high enough by the computer's tail, and MORE rows too low by the iPad's. */
const PLAIN_ROWS = CAPITAL + SHALLOW + 2 * CLEAR;
/** The face of the name with a tail: room for the deeper tail and the clear rows. */
const TAILED_ROWS = CAPITAL + DEEP + 2 * CLEAR;
const PLAIN = 'made/plain', TAILED = 'made/tailed';
const CELLS: Cell[] = WINDOWS.flatMap((window) => [{ moment: TAILED, window, name: 'Knight\'s Lance name' }, { moment: PLAIN, window, name: 'Greatsword name' }]);
const plain = (window: string): Cell => CELLS.find((c) => c.moment === PLAIN && c.window === window)!;

const still = (rows: number, tail: number, worded: boolean): Uint8Array => {
  const data = new Uint8Array(WIDE * HIGH * 4);
  const put = (x: number, y: number, c: number[]): void => { const i = (y * WIDE + x) * 4; data[i] = c[0]!; data[i + 1] = c[1]!; data[i + 2] = c[2]!; data[i + 3] = 255; };
  const foot = FACE_TOP + rows - 1;
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) put(x, y, y === FACE_TOP - 1 || y === foot + 1 ? RIM : y >= FACE_TOP && y <= foot ? FACE : GROUND);
  if (worded) {
    const cap = FACE_TOP + CLEAR, base = cap + CAPITAL - 1;
    for (let y = cap; y <= base; y++) for (let x = NAME[0]; x <= NAME[1]; x++) put(x, y, INK);
    for (let y = base + 1; y <= base + tail; y++) for (let x = NAME[0] + TAIL_WIDE; x < NAME[0] + 2 * TAIL_WIDE; x++) put(x, y, INK);
  }
  return encodePng({ width: WIDE, height: HIGH, data });
};
/** The folder holds the stills of these windows and of no other. */
const lay = (windows: string[]): void => {
  rmSync(DIR, { recursive: true, force: true });
  for (const window of windows) for (const kind of ['words', 'bare']) {
    mkdirSync(join(DIR, kind, 'made'), { recursive: true });
    writeFileSync(join(DIR, kind, 'made', `tailed_${window}.png`), still(TAILED_ROWS, TAILS[window]!, kind === 'words'));
    writeFileSync(join(DIR, kind, 'made', `plain_${window}.png`), still(PLAIN_ROWS, ROUND_FOOT, kind === 'words'));
  }
};
const room = (rows: number): string => `a tail's room of ${rows};`;

describe('rows (u), (v): a tail\'s room is the deepest tail of the cell\'s own window, on made stills (KIT 158)', { timeout: READS_MS }, () => {
  /** A measure of its own for each test: what one test read is not kept for the next. */
  let holds: Holds;
  const said = (window: string): Said => holds(DIR, plain(window), '');

  beforeAll(() => {
    const cap = FACE_TOP + CLEAR;
    const els = (tail: number): unknown[] => [{ name: 'window', box: [0, 0, WIDE, HIGH] }, { name: tail === ROUND_FOOT ? 'Greatsword name' : 'Knight\'s Lance name', box: [NAME[0], cap, NAME[1] - NAME[0] + 1, CAPITAL + tail] }];
    const map: Record<string, unknown[]> = {};
    for (const window of WINDOWS) {
      map[`tailed_${(FAMILY as Record<string, string>)[window]}`] = els(TAILS[window]!);
      map[`plain_${(FAMILY as Record<string, string>)[window]}`] = els(ROUND_FOOT);
    }
    tryLay(map);
  });
  beforeEach(() => { holds = plateHolds((cell) => cell.name, () => CELLS); });
  afterAll(() => { tryLay(null); rmSync(DIR, { recursive: true, force: true }); });

  it('the made stills: the deeper tail is deeper, a round foot is no tail, and the plain face has no row to spare for the shallow tail\'s room', () => {
    expect(DEEP).toBeGreaterThan(SHALLOW);
    expect(SHALLOW).toBeGreaterThan(2 * ROUND_FOOT);
    expect(PLAIN_ROWS - CAPITAL - 2 * CLEAR).toBe(SHALLOW);
  });

  it('a window at a time, the computer first, as the lay test draws them: the iPad\'s name is given the iPad\'s tail, not the computer\'s kept', () => {
    lay(['wide']);
    const first = said('wide');
    expect(first.says).toContain(room(SHALLOW));
    expect(first.off, first.says).toBeGreaterThanOrEqual(0);
    lay(['ipad']);
    const second = said('ipad');
    expect(second.says).toContain(room(DEEP));
    expect(second.off, second.says).toBeLessThan(0);
    expect(second.says).toContain(`the face is ${MORE} rows too low for its word`);
  });

  it('a window at a time, the iPad first: the computer\'s name is given the computer\'s tail and holds', () => {
    lay(['ipad']);
    expect(said('ipad').says).toContain(room(DEEP));
    lay(['wide']);
    const second = said('wide');
    expect(second.says).toContain(room(SHALLOW));
    expect(second.off, second.says).toBeGreaterThanOrEqual(0);
  });

  it('both windows in the folder at once: each name is given its own window\'s tail, in either order', () => {
    lay(WINDOWS);
    for (const order of [WINDOWS, [...WINDOWS].reverse()]) {
      holds = plateHolds((cell) => cell.name, () => CELLS);
      for (const window of order) expect(said(window).says, `${window}, measured in the order ${order.join(', ')}`).toContain(room(TAILS[window]!));
    }
  });

  it('the rows of the table that give a word with no tail a tail\'s room say in their rule whose tail it is; rows (w) and (x) give it none and say so', () => {
    const table = measure.ROWS as { row: string; rule: string }[];
    const rows = table.filter((r) => ['u', 'v'].includes(r.row));
    expect(rows.map((r) => r.row)).toEqual(['u', 'v']);
    for (const r of rows) expect(r.rule, r.row).toContain('the deepest tail of the cell\'s own window');
    // KIT 168: (x) is of (w)'s kind. Such a row names no window's tail, and says the word is held by its middle.
    const middle = table.filter((r) => ['w', 'x'].includes(r.row));
    expect(middle.map((r) => r.row)).toEqual(['w', 'x']);
    for (const r of middle) {
      expect(r.rule, r.row).toContain('with no tail by its middle');
      expect(r.rule, r.row).not.toContain('the deepest tail of the cell\'s own window');
    }
  });
});
