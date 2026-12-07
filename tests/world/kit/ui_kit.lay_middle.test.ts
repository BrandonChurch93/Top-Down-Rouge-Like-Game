// A NAME WITH NO TAIL IS HELD BY ITS MIDDLE ALONE: THE MEASURE OF ROW (w) FOLLOWS THE LEAD'S RULING (KIT 97).
//
// Row (w) of tests/world/kit/ui_kit.lay.test.ts (the chest's name plate high enough for its name) gave every name
// the ROOM of a tail, by (iii) of the lead's rule of Dec 6, 2026, 6:41 AM MT. He ruled over (iii) at 9:11 AM MT the
// same day, as the composer's code says it (src/ui/strip-words.ts): "line (ii) binds a plate only where the word
// carries a letter with a tail; capitals with no tail are held by the middle alone"; and at 10:06 AM MT, on
// "Greatsword" on the one large strip: "the lift comes only for a word that has a tail". The third screens helper
// found the row against that ruling (his mail of 5:54 PM MT: "(w) asks 2 clear rows under a tail's ROOM for every
// word, also a no-tail name (Greatsword), where the standing rule holds such a name by its middle"), and the lead
// said yes to the row being turned (6:06 PM MT).
//
// The row itself is drawn by the game's composer and stays an expected failure until the tall ribbon is wired on
// the tree. So the measure's own rule is held HERE, on stills this file makes: a plate of one flat colour between
// two rims, a name a block of ink as high as a capital, a tail a narrow piece under it. Every size below is of
// these made stills, none is the game's. What hangs a tail is told by the type's own table (src/ui/face-ink.json).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';
import * as measure from './lay_measure.mjs';

/** Every test of this file decodes pictures: a named limit of its own in ms (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes pictures"). */
const READS_MS = 60_000;
const { ROOT, ROWS, WITHIN_PX, tryLay } = measure;
type Said = { off: number; least?: boolean; says: string };
type Cell = { moment: string; window: string; name: string };
const plateHolds = (measure as unknown as { plateHolds: (word: (cell: Cell) => string, cellsOf: () => Cell[], byMiddle?: boolean) => (dir: string, cell: Cell, text: string) => Said }).plateHolds;

const DIR = join(ROOT, 'out', 'work', 'tests', 'lay-middle');
/** The made still: its size, its colours (ground, rim, face, ink), a capital's rows and a tail's. */
const [WIDE, HIGH] = [400, 200];
const GROUND = [20, 20, 20], RIM = [200, 160, 60], FACE = [60, 50, 40], INK = [240, 230, 200];
const FACE_TOP = 61;
const CAPITAL = 30;
/** A tail as deep as the type's own least for a capital so high, to the next whole row. */
const table = (JSON.parse(readFileSync(join(ROOT, 'src', 'ui', 'face-ink.json'), 'utf8')) as { weights: Record<string, { caps: number; tails: Record<string, number> }> }).weights;
const TAIL = Math.ceil(Math.min(...Object.values(table).map((face) => Math.min(...Object.values(face.tails)) / face.caps)) * CAPITAL);
/** The foot of a round letter under the line: one row. */
const ROUND_FOOT = 1;
const TAIL_WIDE = 8;
const CLEAR = 2;

type Name = { name: string; x: [number, number]; cap: number; tail: number };
type Made = { moment: string; rows: number; names: Name[] };
const baseOf = (n: Name): number => n.cap + CAPITAL - 1;
/** A name in the middle of a face of so many rows; and one that stands as high as a tail would ask (the tail CLEAR rows over the face's foot). */
const middle = (rows: number): number => FACE_TOP + Math.floor((rows - CAPITAL) / 2);
const lifted = (rows: number): number => FACE_TOP + rows - 1 - CLEAR - TAIL - (CAPITAL - 1);
const LEFT: [number, number] = [40, 180], RIGHT: [number, number] = [220, 360], WHOLE: [number, number] = [120, 280];
/** A face that holds a capital with its clear rows and a few to spare, too low for a tail's room; and one that
 * holds a capital and a tail with their clear rows and CLEAR more, so that the line of a tail stands well over the middle. */
const SPARE = 6;
const LOW = CAPITAL + 2 * CLEAR + SPARE;
const TALL = CAPITAL + TAIL + 2 * CLEAR + CLEAR;
const MADE: Made[] = [
  { moment: 'made/middle', rows: LOW, names: [{ name: 'Greatsword name', x: WHOLE, cap: middle(LOW), tail: ROUND_FOOT }] },
  { moment: 'made/lifted', rows: TALL, names: [{ name: 'Greatsword name', x: WHOLE, cap: lifted(TALL), tail: ROUND_FOOT }] },
  { moment: 'made/tailed', rows: TALL, names: [{ name: 'Knight\'s Lance name', x: WHOLE, cap: lifted(TALL), tail: TAIL }] },
  { moment: 'made/row', rows: TALL, names: [{ name: 'Knight\'s Lance name', x: LEFT, cap: lifted(TALL), tail: TAIL }, { name: 'Greatsword name', x: RIGHT, cap: lifted(TALL), tail: ROUND_FOOT }] },
];
const CELLS: Cell[] = MADE.flatMap((m) => m.names.map((n) => ({ moment: m.moment, window: 'wide', name: n.name })));

const still = (made: Made, worded: boolean): Uint8Array => {
  const data = new Uint8Array(WIDE * HIGH * 4);
  const put = (x: number, y: number, c: number[]): void => { const i = (y * WIDE + x) * 4; data[i] = c[0]!; data[i + 1] = c[1]!; data[i + 2] = c[2]!; data[i + 3] = 255; };
  const foot = FACE_TOP + made.rows - 1;
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) put(x, y, y === FACE_TOP - 1 || y === foot + 1 ? RIM : y >= FACE_TOP && y <= foot ? FACE : GROUND);
  if (worded) for (const n of made.names) {
    for (let y = n.cap; y <= baseOf(n); y++) for (let x = n.x[0]; x <= n.x[1]; x++) put(x, y, INK);
    for (let y = baseOf(n) + 1; y <= baseOf(n) + n.tail; y++) for (let x = n.x[0] + TAIL_WIDE; x < n.x[0] + 2 * TAIL_WIDE; x++) put(x, y, INK);
  }
  return encodePng({ width: WIDE, height: HIGH, data });
};

describe('row (w): a name with no tail is held by its middle alone, on made stills (KIT 97)', { timeout: READS_MS }, () => {
  const holds = plateHolds((cell) => cell.name, () => CELLS, true);
  const said = (moment: string, name: string): Said => holds(DIR, CELLS.find((c) => c.moment === moment && c.name === name)!, '');

  beforeAll(() => {
    rmSync(DIR, { recursive: true, force: true });
    const lay: Record<string, unknown[]> = {};
    for (const made of MADE) {
      const [screen, moment] = made.moment.split('/') as [string, string];
      for (const kind of ['words', 'bare']) {
        mkdirSync(join(DIR, kind, screen), { recursive: true });
        writeFileSync(join(DIR, kind, screen, `${moment}_wide.png`), still(made, kind === 'words'));
      }
      lay[`${moment}_computer`] = [{ name: 'window', box: [0, 0, WIDE, HIGH] }, ...made.names.map((n) => ({ name: n.name, box: [n.x[0], n.cap, n.x[1] - n.x[0] + 1, CAPITAL + n.tail] }))];
    }
    tryLay(lay);
  });
  afterAll(() => { tryLay(null); rmSync(DIR, { recursive: true, force: true }); });

  it('the made tail is a tail by the type\'s own table and the round foot is none', () => {
    expect(TAIL).toBeGreaterThan(2 * ROUND_FOOT);
    expect(LOW).toBeLessThan(CAPITAL + TAIL + 2 * CLEAR);
  });

  it('a name with no tail in the middle of a face too low for a tail\'s room holds: no room of a tail is asked of it', () => {
    const m = said('made/middle', 'Greatsword name');
    expect(m.off, m.says).toBeGreaterThanOrEqual(0);
    expect(m.says).toContain('held by its middle');
  });

  it('a name with no tail lifted as if a tail could come stands off its middle and does not hold', () => {
    const m = said('made/lifted', 'Greatsword name');
    expect(lifted(TALL)).toBeLessThan(middle(TALL) - WITHIN_PX);
    expect(m.off, m.says).toBeLessThan(0);
    expect(m.says).toContain('stands off its middle');
  });

  it('a name with a tail on the line that leaves its tail the clear rows holds, as before', () => {
    const m = said('made/tailed', 'Knight\'s Lance name');
    expect(m.off, m.says).toBeGreaterThanOrEqual(0);
    expect(m.says).not.toContain('held by its middle');
  });

  it('one baseline in a row: a name with no tail on the row a tailed name of the same still stands on holds as one of that row', () => {
    for (const name of ['Knight\'s Lance name', 'Greatsword name']) {
      const m = said('made/row', name);
      expect(m.off, `${name}: ${m.says}`).toBeGreaterThanOrEqual(0);
      expect(m.says, name).not.toContain('held by its middle');
    }
  });

  it('row (w) of the table is measured so, and says so in its rule', () => {
    const row = (ROWS as { row: string; rule: string }[]).find((r) => r.row === 'w')!;
    expect(row.rule).toContain('a name with no tail by its middle');
  });
});
