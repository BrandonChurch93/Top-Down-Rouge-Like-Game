// THE TABLE OF THE INK IS OF THE PICTURES THE PACK SHIPS (the lead's ruling of Dec 6, 2026, 4:12 PM MT: "the shape
// is read from the record of the item pack (public/assets/items/pack.json, or the table your item-shapes.ts holds
// made from it by a script), NOT from src/data; one test holds your table to the pack record, row by row, as the
// part-edges test holds its rows to the register").
//
// src/ui/item-ink.json is made by tests/ui/binders/item-ink.py from the files of public/assets/items. A row
// holds the size and the sha256 of the file it was measured on; the pack's row of that file holds the same two.
// A picture made anew (another sha256) or a picture with no row turns this test red till the script is run again.
import '../fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { inkAslantOf, inkRows, sizeOf } from '../../../src/ui/item-shapes';

interface Sheet { file: string; width: number; height: number; sha256: string }
const SHEETS = (JSON.parse(readFileSync(new URL('../../../public/assets/items/pack.json', import.meta.url), 'utf8')) as { sheets: Sheet[] }).sheets;
const idOf = (sheet: Sheet): string => sheet.file.replace(/\.\w+$/, '');
const [LEFT, TOP, RIGHT, FOOT] = [0, 1, 2, 3] as const;
const HALVES = 2;
/** A pixel: the script measures on whole pixels of a turned picture. */
const PIXEL = 1;

describe('the table of the ink is read from the pictures the pack ships', () => {
  it('every picture of the pack has a row, and every row holds the size and the sha256 the pack gives its picture', () => {
    const rows = inkRows();
    const faults = SHEETS.flatMap((sheet) => {
      const row = rows.get(idOf(sheet));
      if (row === undefined) return [`${sheet.file}: no row in the table`];
      const out: string[] = [];
      if (row.size.join(' x ') !== `${sheet.width} x ${sheet.height}`) out.push(`${sheet.file}: the table says ${row.size.join(' x ')}, the pack ${sheet.width} x ${sheet.height}`);
      if (row.sha256 !== sheet.sha256) out.push(`${sheet.file}: the table was measured on ${row.sha256}, the pack ships ${sheet.sha256}`);
      return out;
    });
    const ids = new Set(SHEETS.map(idOf));
    const strays = [...rows.keys()].filter((id) => !ids.has(id)).map((id) => `${id}: a row of no picture of the pack`);
    console.log(`item ink: ${SHEETS.length} pictures in the pack, ${rows.size} rows in the table, ${faults.length + strays.length} faults${faults.length + strays.length > 0 ? `\n  ${[...faults, ...strays].slice(0, 12).join('\n  ')}` : ''}`);
    expect(SHEETS.length).toBeGreaterThan(0);
    expect([...faults, ...strays], [...faults, ...strays].slice(0, 12).join('\n')).toEqual([]);
  });

  it('the ink of every row lies inside its picture turned: no further from the middle than the turned file reaches', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const sheet of SHEETS) {
      const [ink, size] = [inkAslantOf(idOf(sheet)), sizeOf(idOf(sheet))];
      if (ink === null || size === null) { faults.push(`${sheet.file}: no ink told`); continue; }
      seen++;
      // The file's own diagonal, as long as the turned file reaches from corner to corner; no ink lies further
      // from the middle than the half of it, on any side (and a pixel for the script's whole pixels).
      const reach = Math.hypot(size[0], size[1]) / HALVES + PIXEL;
      for (const side of [LEFT, TOP, RIGHT, FOOT]) if (ink[side] > reach) faults.push(`${sheet.file}: ink ${ink[side]} from the middle on side ${side}, the file reaches ${reach}`);
      if (!(ink[LEFT] + ink[RIGHT] > 0) || !(ink[TOP] + ink[FOOT] > 0)) faults.push(`${sheet.file}: ink of no breadth or no height`);
    }
    console.log(`item ink: ${seen} rows told, ${faults.length} faults`);
    expect(faults, faults.slice(0, 12).join('\n')).toEqual([]);
  });
});
