// THE KEG OF THE POWDER-BADGER'S DEATH (work/OWED.md, O2024; the lead's order of Dec 8, 2026, 5:59 AM MT: "the
// Powder-Badgers keg, gone in his keys death-1 and death-2 and back in death-3, now seen at play since his fall
// begins at the second key"). game-plan/boss-cards/LA1-borderland-keep.md l.83: "Death: 1, it drops the match; 2, it
// sits down hard; 3, it slumps over its keg". The last key of his death holds the keg in the tool's own paint; on
// each key of the death before it the cutter lays one (assets-src/body-la1-powder-badger/cut-keys.py, step 6;
// keys.json `laid`), cut whole from a key of his own. What is said here is said of the files as they lie: the
// cutter's record, the sheet's bytes, and the pixels of the key and of its edge. No number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import '../../../../src/world/index';
import { BADGER_PART } from '../../../../src/world/bodies/big/badger';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import { readPng } from '../png';

const ROOT = resolve(__dirname, '../../../..');
const FOLDER = join(ROOT, 'assets-src', BADGER_PART);
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(FOLDER, rel), 'utf8')) as T;

interface Laid { of: string; sheet: string; sheetSha256: string; cut: [number, number, number, number]; turn: number; scale: number; box: [number, number, number, number] }
interface Index { keys: Record<string, { sheet: string; laid?: Laid }> }
interface Spec { laid?: Record<string, { of: string } | string> }

/** The keys of his death, in the clip's own order, and the last of them: the one that holds the keg as painted. */
const DEATH = Array.from({ length: partKeys(BADGER_PART).clips['death']! }, (_, i) => `death-${i + 1}`);
const BEFORE = DEATH.slice(0, -1);
const LAST = DEATH[DEATH.length - 1]!;

/** The share of a box's pixels that hold paint, and whether every row and every column of it holds some. */
function paint(file: string, [x, y, w, h]: [number, number, number, number]): { share: number; rows: boolean; cols: boolean } {
  const p = readPng(join(FOLDER, file));
  const rows = new Array<number>(h).fill(0), cols = new Array<number>(w).fill(0);
  let n = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (p.rgba[((y + j) * p.width + x + i) * 4 + 3]! > 0) { n++; rows[j]!++; cols[i]!++; }
  }
  return { share: n / (w * h), rows: rows.every((v) => v > 0), cols: cols.every((v) => v > 0) };
}

describe('the keg of the Powder-Badger\'s death', () => {
  it('his death is more than one key, and the cutter lays nothing on its last: that one holds the keg as the tool painted it', () => {
    expect(BEFORE.length).toBeGreaterThan(0);
    expect(json<Index>('keys/index.json').keys[LAST]!.laid, LAST).toBeUndefined();
  });

  it('on every key of the death before the last the cutter has laid a thing, and keys.json names it', () => {
    const spec = json<Spec>('keys.json'), index = json<Index>('keys/index.json');
    for (const key of BEFORE) {
      expect(spec.laid?.[key], `keys.json laid ${key}`).toBeDefined();
      expect(index.keys[key]!.laid, `keys/index.json ${key}`).toBeDefined();
    }
    // and on no key that is not of the death
    expect(Object.keys(index.keys).filter((k) => index.keys[k]!.laid !== undefined).sort()).toEqual([...BEFORE].sort());
  });

  it('what is laid is cut from a key of his own, of a sheet of the tool that stands untouched beside it', () => {
    const index = json<Index>('keys/index.json');
    for (const key of BEFORE) {
      const laid = index.keys[key]!.laid!;
      expect(index.keys[laid.of], `${key} of ${laid.of}`).toBeDefined();
      expect(index.keys[laid.of]!.laid, `${laid.of} is itself laid on`).toBeUndefined();
      expect(laid.sheet).toBe(index.keys[laid.of]!.sheet);
      expect(existsSync(join(FOLDER, laid.sheet)), laid.sheet).toBe(true);
      expect(createHash('sha256').update(readFileSync(join(FOLDER, laid.sheet))).digest('hex'), laid.sheet).toBe(laid.sheetSha256);
    }
  });

  it('one keg, one size: every key it is laid on names the same cut of the same key at the same scale', () => {
    const index = json<Index>('keys/index.json');
    const said = BEFORE.map((key) => { const l = index.keys[key]!.laid!; return `${l.of} ${l.cut.join(',')} ${l.scale}`; });
    expect(new Set(said).size).toBe(1);
  });

  it('MEASURED on the pixels: the key holds paint where the cutter says the keg lies, in every row and column of its box', () => {
    const index = json<Index>('keys/index.json');
    for (const key of BEFORE) {
      const got = paint(`keys/${key}.png`, index.keys[key]!.laid!.box);
      expect(got.rows && got.cols, `${key}: a row or a column of the keg's box holds no paint`).toBe(true);
      // a keg fills more than half of the box that bounds it
      expect(got.share, key).toBeGreaterThan(0.5);
    }
  });

  it('MEASURED on the pixels: the edge of each such key was made again after the lay (it holds its line under the keg, across its foot)', () => {
    const index = json<Index>('keys/index.json');
    for (const key of BEFORE) {
      const [x, y, w, h] = index.keys[key]!.laid!.box;
      const edge = readPng(join(FOLDER, 'edge', `${key}.png`));
      // the lowest tenth of the keg's box, and the row under it: the columns in which the edge frame holds its line there.
      // A keg stands on more than a quarter of its box's width; an edge made before the lay holds no line there but a
      // neighbour's that crosses the box's side.
      const from = y + h - Math.ceil(h / 10);
      let line = 0;
      for (let i = 0; i < w; i++) {
        for (let row = from; row <= y + h; row++) if (edge.rgba[(row * edge.width + x + i) * 4 + 3]! > 0) { line++; break; }
      }
      expect(line, `${key}: edge/${key}.png holds no line under the keg`).toBeGreaterThan(w / 4);
    }
  });
});
