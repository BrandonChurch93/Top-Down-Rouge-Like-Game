// THE WELL OF A TRACK PAINTED AGAIN LARGER BEGINS AND ENDS ON A ROW, NOT ON A PIECE OF ONE (KIT 87).
//
// The sixth reader's E3 on the first head of T53 (1d699623), ruled the kit's by the lead on Dec 6, 2026, 3:14 PM MT
// ("E3 YOURS: PICK YES, the round after T53, a picture, red first"): on the iPad's gate clock, at the left end of
// the fill, a piece of the rim one row high and about 16 columns long stands one row lower than the rim beside it.
// MEASURED on the kit's own files: the shape of the well read on the larger painting of bar.escape.track
// (assets-src/ui-kit/redrawn/bar.escape.track.well.png, 1651 x 104) begins on row 15 from column 93 on and on row
// 16 over the 35 columns before it; the rim's picture is the track with that shape cut clear, so it keeps row 15
// over those columns alone, and the fill covers the row beside them.
//
// It is the fault KIT 21 and KIT 22 cured on the record's tracks (tests/world/kit/ui_kit.wells.test.ts; the
// lead's rulings of Dec 4, 2026, 4:46 AM and 5:33 AM MT: a short outermost row is cut from the mask, of the
// tracks that are named and of no other), met again on a picture painted again: the measure reads a few px of a
// soft row as well, and the closing of holes one row deep then makes a run of them. The words held here are
// those rulings' own: the named row steps in from the row next toward the middle, both ends together, no
// farther than the row of the other side steps in from its own neighbour. No px of the game is typed: the
// tracks and their rows are read from the index the kit's script writes (assets-src/ui-kit/redrawn/redrawn.json).
//
// KIT 90: THE SAME FAULT AT THE FOOT OF THE GROOVE'S WELL (found at KIT 87 by this file's own lines, asked of the
// lead on Dec 6, 2026, 4:28 PM MT with my pick, built on it): the well read on the larger painting of
// bar.groove.track ends on a piece of a row a few columns long under a whole row. Its last row is named beside
// the escape track's first.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { REDRAWN, ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The tracks painted again whose well's outermost row is cut, each with the row (assets-src/ui-kit/redrawn/make.py,
 * SHORT_ROW): of no other is a row cut. */
const CUT: Record<string, 'first' | 'last'> = { 'bar.escape.track': 'first', 'bar.groove.track': 'last' };

type Mask = { file: string; size: [number, number]; measure_well: number[]; well: number[]; cut_px: number };
type Again = { mask?: Mask; rows: Record<string, { well?: number[] }> };
type Steps = { first: number; last: number; top: number; bottom: number };
const again = (JSON.parse(readFileSync(join(ROOT, SRC, REDRAWN), 'utf8')) as { rows: Record<string, Again> }).rows;
/** The tracks painted again, each with its mask's row of the index. */
const tracks = Object.values(again).flatMap((row) => (row.mask === undefined ? [] : Object.keys(row.rows).filter((name) => Array.isArray(row.rows[name]!.well)).map((name) => ({ name, mask: row.mask! }))));
const parts = (build(ROOT) as { register: { parts: Record<string, { well?: number[] }> } }).register.parts;

/** The made mask, row by row: true where the well is. */
function rowsOf(mask: Mask): boolean[][] {
  const { width, height, data } = decodePng(readFileSync(join(ROOT, SRC, mask.file)), mask.file);
  const rows: boolean[][] = [];
  for (let y = 0; y < height; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < width; x++) row.push(data[(y * width + x) * 4 + 3] === 255);
    rows.push(row);
  }
  return rows;
}

/** How far the outermost rows of a mask stand in from the row next toward the middle, both ends together, in px. */
function stepsOf(rows: boolean[][]): Steps {
  let top = 0, bottom = rows.length - 1;
  while (!rows[top]!.some(Boolean)) top++;
  while (!rows[bottom]!.some(Boolean)) bottom--;
  const step = (outer: boolean[], inner: boolean[]) => outer.indexOf(true) - inner.indexOf(true) + inner.lastIndexOf(true) - outer.lastIndexOf(true);
  return { first: step(rows[top]!, rows[top + 1]!), last: step(rows[bottom]!, rows[bottom - 1]!), top, bottom };
}

describe('the well of a track painted again larger', { timeout: READS_MS }, () => {
  it('is read on a track, and every named row is a track of the index', () => {
    expect(tracks.length).toBeGreaterThan(0);
    for (const name of Object.keys(CUT)) expect(tracks.map((t) => t.name), name).toContain(name);
  });

  it('begins and ends on a row: the named outermost row steps in from the row next toward the middle, both ends together, no farther than the other side\'s does', () => {
    const said: string[] = [];
    for (const { name, mask } of tracks) {
      const steps = stepsOf(rowsOf(mask));
      said.push(`${name}: its well's first row (row ${steps.top}) steps in ${steps.first} px, its last (row ${steps.bottom}) ${steps.last} px, both ends together; ${mask.cut_px} px cut`);
      if (CUT[name] === 'first') expect(steps.first, `${name}: the first row of its well`).toBeLessThanOrEqual(steps.last);
      if (CUT[name] === 'last') expect(steps.last, `${name}: the last row of its well`).toBeLessThanOrEqual(steps.first);
    }
    console.log(`the wells painted again:\n  ${said.join('\n  ')}`);
  });

  it('cuts a row of the named tracks and of no other, and the track\'s row gives the well that is left', () => {
    for (const { name, mask } of tracks) {
      if (CUT[name] === undefined) { expect(mask.cut_px, name).toBe(0); expect(mask.well, name).toEqual(mask.measure_well); }
      else {
        expect(mask.cut_px, name).toBeGreaterThan(0);
        // The row that is left is the measure's: the mask begins one row lower (or ends one higher), and no other side moves.
        const side = CUT[name] === 'first' ? 1 : 3;
        mask.well.forEach((px, at) => (at === side ? expect(px, `${name}: side ${at}`).toBeGreaterThan(mask.measure_well[at]!) : expect(px, `${name}: side ${at}`).toBe(mask.measure_well[at])));
      }
      expect(parts[name]!.well, `${name}: the register's row`).toEqual(mask.well);
    }
  });

  it('red control: a first row left as a piece at one end is found', () => {
    for (const { name, mask } of tracks) {
      if (CUT[name] !== 'first') continue;
      const rows = rowsOf(mask);
      const steps = stepsOf(rows);
      const row = rows[steps.top]!;
      const from = row.indexOf(true), to = row.lastIndexOf(true);
      for (let x = from; x <= Math.min(to - 1, from + steps.last); x++) row[x] = false;
      expect(stepsOf(rows).first, name).toBeGreaterThan(steps.last);
    }
  });

  it('red control: a last row left as a piece at one end is found', () => {
    for (const { name, mask } of tracks) {
      if (CUT[name] !== 'last') continue;
      const rows = rowsOf(mask);
      const steps = stepsOf(rows);
      const row = rows[steps.bottom]!;
      const from = row.indexOf(true), to = row.lastIndexOf(true);
      for (let x = from; x <= Math.min(to - 1, from + steps.first); x++) row[x] = false;
      expect(stepsOf(rows).last, name).toBeGreaterThan(steps.first);
    }
  });
});
