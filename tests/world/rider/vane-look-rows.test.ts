// CASTELLAN VANE, TWO ROWS OF PHASE 3'S LOOK LIST CURED BY THE CUT ALONE, NO TAKE (assets-src/body-la1-castellan-vane;
// the lead's kp21 of Dec 10, 2026, 4:45 AM MT: "your fifteen rows that wait on nothing ... They are cures of faults
// you named yourself for the look list of Phase 3: under the guard each cure is a working picture, shown on a sheet
// beside the picture it replaces").
//   Row O1649 (2), its painter's words of Dec 5: "flicker or pop: both figures stand a little left of where they
//   stood on the anchor ... cure: by code, the cut's stance for the two keys set from the old keys' boot columns, no
//   picture drawn."
//   Row O1650 (2): "one thing reads as another: a black spur about 4 by 6 px of the game right of the beard, where
//   the far shoulder's edge shows now the head is smaller. CURE: by code".
// What is held: a key named in keys.json `bootsOf` stands with its boots on the boots of the key it was before its
// head was retaken (boots-before.json, made by boots-before.py from the sha keys.json names), and a key named in
// `takenOut` holds no paint in the place named there. Whether he then reads right is a picture's matter, judged on
// the sheet. No number of the game is typed: each place and each count is read from the part's own files.
//   Row O1650 (1), cured by one take on Dec 10 (the gasp): "does not match the approved picture: the open recovery's
//   head was raised with the mouth open (the gasp); retaken with the walk's head laid on it is bowed, mouth shut. CURE:
//   a later repaint of that key's face alone, mouth open, held to the bound 19.5 to 21.5 px broad." The take painted
//   the place of O1650 (2) whole, so that key is named `mended` and the cut clears nothing of it: the two clauses
//   under the horn's hold that, and that its head stands within the bound of the lead's ruling of Dec 5 (`within 5
//   percent` of the walk's middle in breadth), read from the record of that day's head sheet and heads.json's boxes.
//   Whether the mouth reads as a gasp is a picture's matter, judged on the sheet.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file decodes
// three keys of one canvas each and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const DIR = join(__dirname, '..', '..', '..', 'assets-src', 'body-la1-castellan-vane');
/** A pixel counts as paint above this alpha: cut-keys.py's own line (`ALPHA_MIN`), a unit of the picture. */
const PAINT_ALPHA = 24;

interface Canvas { width: number; height: number; footX: number; footY: number }
interface Before { rows: number; reach: number; keys: Record<string, { from: string; first: number; columns: number[] }> }
interface Place { columns: [number, number]; top: number; line: [[number, number], [number, number]] }
interface Sheet { figures: string[]; sizeOf?: string }
interface Keys {
  canvas: Canvas; sheets: Record<string, Sheet>; thrown: Record<string, string>;
  bootsOf?: { record: string; keys: Record<string, string> };
  takenOut?: { keys: Record<string, Place>; mended?: Record<string, { say: string; was: Place }> };
}
interface Index { keys: Record<string, { sheet: string; box: [number, number, number, number]; bootsSlide?: number; takenOutPx?: number }> }
interface Heads {
  boxes: Record<string, [number, number, number, number]>; slid?: { was: Record<string, [number, number, number, number]> };
  raised?: { say: string; keys: string[]; walk: string[] };
}
/** The record of the head sheet of Dec 5 that laid the bound on this key's head: the share each way of the walk's middle in breadth. */
const BOUND_RECORD = 'proof/head-sheet-p3-thrust-recopen.json';
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(DIR, rel), 'utf8')) as T;
const alphaOf = (name: string): { width: number; at: (x: number, y: number) => number } => {
  const png = decodePng(readFileSync(join(DIR, 'keys', `${name}.png`))) as { width: number; height: number; data: Uint8Array };
  return { width: png.width, at: (x, y) => png.data[(y * png.width + x) * 4 + 3]! };
};

/** How many pixels of paint each column of the canvas holds in the lowest `rows` rows over the foot's line. */
function boots(name: string, cv: Canvas, rows: number): number[] {
  const a = alphaOf(name);
  const out = new Array<number>(cv.width).fill(0);
  for (let x = 0; x < cv.width; x++) for (let y = cv.footY - rows; y < cv.footY; y++) if (a.at(x, y) > PAINT_ALPHA) out[x]! += 1;
  return out;
}

describe('Castellan Vane, rows of the look list cured by the cut alone', () => {
  it('stands each key of `bootsOf` with its boots where they stood before its head was retaken (O1649)', () => {
    const keys = json<Keys>('keys.json');
    expect(keys.bootsOf, 'keys.json names `bootsOf`').toBeDefined();
    const before = json<Before>(keys.bootsOf!.record);
    const named = Object.keys(keys.bootsOf!.keys).sort();
    expect(named.length).toBeGreaterThan(0);
    expect(Object.keys(before.keys).sort()).toEqual(named);
    const off: string[] = [];
    for (const name of named) {
      expect(before.keys[name]!.from, name).toBe(keys.bootsOf!.keys[name]);
      const was = new Array<number>(keys.canvas.width).fill(0);
      before.keys[name]!.columns.forEach((n, i) => { was[before.keys[name]!.first + i] = n; });
      expect(was.some((n) => n > 0), name).toBe(true);
      const now = boots(name, keys.canvas, before.rows);
      // the slide at which the two agree best: the least sum of the columns' differences; of two alike, the nearer
      let best = 0, least = Infinity;
      for (let dx = -before.reach; dx <= before.reach; dx++) {
        let sum = 0;
        for (let x = 0; x < was.length; x++) sum += Math.abs(was[x]! - (now[x - dx] ?? 0));
        if (sum < least || (sum === least && Math.abs(dx) < Math.abs(best))) { least = sum; best = dx; }
      }
      if (best !== 0) off.push(`${name} by ${best}`);
    }
    expect(off, 'px of the key these stand off the boots they had').toEqual([]);
    for (const name of named) expect(json<Index>('keys/index.json').keys[name]!.bootsSlide, `${name}: the index says how far the cut slid it`).toBeDefined();
  });

  it('leaves no paint in the place keys.json names `takenOut`, and says how much went (O1650)', () => {
    const keys = json<Keys>('keys.json');
    expect(keys.takenOut, 'keys.json names `takenOut`').toBeDefined();
    const named = Object.entries(keys.takenOut!.keys);
    // a key whose place a later take painted whole is named `mended` and no longer here: the two lists together hold what the row named
    expect(named.length + Object.keys(keys.takenOut!.mended ?? {}).length).toBeGreaterThan(0);
    for (const [name, place] of named) {
      const a = alphaOf(name);
      const [[x0, y0], [x1, y1]] = place.line;
      let left = 0;
      for (let x = place.columns[0]; x <= place.columns[1]; x++) {
        const under = Math.round(y0 + (x - x0) * (y1 - y0) / (x1 - x0));
        for (let y = place.top; y < under; y++) if (a.at(x, y) > 0) left += 1;
      }
      expect(left, `${name}: pixels of cover left in the place`).toBe(0);
      expect(json<Index>('keys/index.json').keys[name]!.takenOutPx, name).toBeGreaterThan(0);
    }
  });

  it('a key keys.json names `mended` under `takenOut` is cut from a take asked for it that no `thrown` names, the cut clears nothing of it, and the place as it was is kept (O1650)', () => {
    const keys = json<Keys>('keys.json');
    const index = json<Index>('keys/index.json').keys;
    expect(keys.takenOut?.mended, 'keys.json names `takenOut.mended`').toBeDefined();
    const mended = Object.entries(keys.takenOut!.mended!);
    expect(mended.length).toBeGreaterThan(0);
    for (const [name, rec] of mended) {
      expect(Object.keys(keys.takenOut!.keys), name).not.toContain(name);
      expect(rec.say.length, name).toBeGreaterThan(0);
      expect(rec.was.columns[1], name).toBeGreaterThan(rec.was.columns[0]);
      const file = index[name]!.sheet.split('/').pop()!;
      expect(keys.sheets[file], `${name}: its sheet ${file} is a sheet of keys.json`).toBeDefined();
      expect(keys.sheets[file]!.sizeOf, `${name}: ${file} was asked for it`).toBe(name);
      expect(Object.keys(keys.thrown), name).not.toContain(file);
      expect(index[name]!.takenOutPx, `${name}: the cut clears nothing of it`).toBeUndefined();
    }
  });

  it('the head of a mended key, raised again, is as broad as the walk\'s middle within the bound of the head sheet\'s record, by heads.json\'s boxes (O1650)', () => {
    const keys = json<Keys>('keys.json');
    const heads = json<Heads>('heads.json');
    const { bound } = json<{ bound: number }>(BOUND_RECORD);
    expect(bound).toBeGreaterThan(0);
    expect(heads.raised, 'heads.json names `raised`').toBeDefined();
    expect((heads.raised!.say ?? '').length).toBeGreaterThan(0);
    expect([...heads.raised!.keys].sort()).toEqual(Object.keys(keys.takenOut?.mended ?? {}).sort());
    expect(heads.raised!.walk.length).toBeGreaterThan(0);
    const broad = (k: string): number => heads.boxes[k]![2] - heads.boxes[k]![0];
    const middle = heads.raised!.walk.map(broad).reduce((a, b) => a + b, 0) / heads.raised!.walk.length;
    for (const k of heads.raised!.keys) {
      expect(broad(k) / middle, `${k}: ${broad(k)} px of the key against the walk's middle ${middle}`).toBeGreaterThanOrEqual(1 - bound);
      expect(broad(k) / middle, `${k}: ${broad(k)} px of the key against the walk's middle ${middle}`).toBeLessThanOrEqual(1 + bound);
    }
  });

  it('heads.json carries the head\'s box of each slid key by the slide the index names, and keeps the box as it was', () => {
    const keys = json<Keys>('keys.json');
    const heads = json<Heads>('heads.json');
    const index = json<Index>('keys/index.json').keys;
    expect(heads.slid, 'heads.json names `slid`').toBeDefined();
    const slid = Object.keys(keys.bootsOf?.keys ?? {}).filter((k) => index[k]!.bootsSlide).sort();
    expect(Object.keys(heads.slid!.was).sort()).toEqual(slid);
    for (const k of slid) {
      const [wx0, wy0, wx1, wy1] = heads.slid!.was[k]!;
      const by = index[k]!.bootsSlide!;
      expect(heads.boxes[k], k).toEqual([wx0 + by, wy0, wx1 + by, wy1]);
      const [x, y, w, h] = index[k]!.box;
      const [hx0, hy0, hx1, hy1] = heads.boxes[k]!;
      expect(hx0 >= x && hy0 >= y && hx1 <= x + w && hy1 <= y + h, `${k}: its head's box lies in its key's box`).toBe(true);
    }
  });
});
