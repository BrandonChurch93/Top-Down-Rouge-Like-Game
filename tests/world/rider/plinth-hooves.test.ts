// THE KNIGHT ON THE PLINTH, THE SHADE LAID UNDER EACH HOOF (the keeper's row O1570 (4), its painter's own fault of
// Dec 5, 2026, left then and named by the lead: `one ellipse darkest between the hooves, at 300 percent it can read
// as a stain`; the lead's kp21 of Dec 10, 2026, 4:45 AM MT and kp24 of 6:37 AM MT). A WORKING PICTURE BESIDE THE
// PICTURE IT WOULD REPLACE: `knight-plinth-hooves.png`, made by `assets-src/rider/plinth/hooves.py`, lies beside
// `knight-plinth.png`, which stands byte for byte as it was and is the one the pack holds. Under the guard no painted
// look is called finished before Brandon has approved the look sample; the binding and the pack are other owners'.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Two pictures and
// some small files are read from the disk; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/plinth';
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');
interface Png { width: number; height: number; data: Uint8Array }
const png = (rel: string): Png => decodePng(read(rel), rel) as Png;

interface Old { file: string; width: number; height: number; sha256: string; hoovesRow: number; keys: Record<string, string>; shade: { middle: number[]; box: number[]; horseColumns: number[] } }
interface Hoof { columns: [number, number]; middleX: number; underRow: number; widthPx: number; heightPx: number }
interface Facts {
  file: string; width: number; height: number; sha256: string; replaces: { file: string; sha256: string }; keys: Record<string, string>;
  hooves: Hoof[]; pool: { alphaPct: number; middle: number[] }; hoof: { alphaPct: number };
  windows: Record<string, { shadeOffTheStone: number }>;
  sheet: { file: string; bytes: number; sha256: string; windows: Record<string, { pxThatDiffer: number }> };
}
const HOOVES = `${AT}/plinth-hooves.json`;
const has = existsSync(join(ROOT, HOOVES));
const old = json<Old>(`${AT}/plinth.json`);
const facts = has ? json<Facts>(HOOVES) : undefined;
const picks = existsSync(join(ROOT, `${AT}/hooves.json`)) ? json<{ say: string; pool: { alphaPct: number }; hoof: { alphaPct: number; widthOver: number } }>(`${AT}/hooves.json`) : undefined;
/** A pixel that is wholly there: a unit of the picture's alpha, not a number of the game. */
const SOLID = 255;
/** One step of a channel: a pixel of his soft edge that the old shade's strength rounded up to wholly there may stand one step off under a paler shade. */
const STEP = 1;
/** The most bytes of a proof sheet (the lead's rule: no proof over 3 MB). */
const MOST_BYTES = 3_000_000;
/** The four hooves of a horse. */
const FOUR = 4;
const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;

describe('the knight on the plinth with the shade laid under each hoof, a working picture beside the one it would replace', () => {
  it('names its picks with the row it cures, and leaves the picture it would replace as the pack holds it, byte for byte', () => {
    expect(picks, `${AT}/hooves.json`).toBeDefined();
    expect(picks!.say).toContain('O1570');
    expect(facts, HOOVES).toBeDefined();
    expect(facts!.replaces.file).toBe(old.file);
    expect(facts!.replaces.sha256).toBe(old.sha256);
    expect(sha(`${AT}/${old.file}`)).toBe(old.sha256);
    const pack = json<{ pictures: Record<string, string> }>('public/assets/pictures/pack.json').pictures;
    expect(pack[`${AT}/${old.file}`]).toBe(old.sha256);
    expect(Object.keys(pack).some((k) => k.endsWith(facts!.file))).toBe(false);
  });

  it('is the file its facts name, byte for byte, as large as the picture it would replace and laid from the same keys', () => {
    expect(facts, HOOVES).toBeDefined();
    expect(facts!.file).not.toBe(old.file);
    expect(sha(`${AT}/${facts!.file}`)).toBe(facts!.sha256);
    const p = png(`${AT}/${facts!.file}`);
    expect([p.width, p.height]).toEqual([old.width, old.height]);
    expect([facts!.width, facts!.height]).toEqual([old.width, old.height]);
    expect(facts!.keys).toEqual(old.keys);
    for (const [file, was] of Object.entries(facts!.keys)) expect(sha(file), file).toBe(was);
  });

  it('changes no pixel of him: what is wholly there in the picture it would replace stands within one step of a channel, and nothing differs higher than the one ellipse reached', () => {
    expect(facts, HOOVES).toBeDefined();
    const a = png(`${AT}/${old.file}`), b = png(`${AT}/${facts!.file}`);
    let solidChanged = 0, changed = 0, highest = a.height;
    for (let y = 0; y < a.height; y += 1) for (let x = 0; x < a.width; x += 1) {
      const i = (y * a.width + x) * 4;
      const by = Math.max(...[0, 1, 2, 3].map((c) => Math.abs(a.data[i + c]! - b.data[i + c]!)));
      if (by === 0) continue;
      changed += 1;
      highest = Math.min(highest, y);
      if (a.data[i + 3] === SOLID && by > STEP) solidChanged += 1;
    }
    expect(changed).toBeGreaterThan(0);
    expect(solidChanged).toBe(0);
    // the new shade reaches no higher on him than the one ellipse did (its box, as its own facts hold it)
    expect(highest).toBeGreaterThanOrEqual(old.shade.box[1]!);
  });

  it('finds his four hooves, each inside the horse\'s own columns, and lays a shade under each one that is as broad as its picks say', () => {
    expect(facts, HOOVES).toBeDefined();
    expect(facts!.hooves).toHaveLength(FOUR);
    for (const h of facts!.hooves) {
      expect(h.columns[0]).toBeGreaterThanOrEqual(old.shade.horseColumns[0]!);
      expect(h.columns[1]).toBeLessThanOrEqual(old.shade.horseColumns[1]!);
      expect(h.middleX).toBeCloseTo((h.columns[0] + h.columns[1]) / 2, 5);
      expect(h.underRow).toBeLessThanOrEqual(old.hoovesRow);
      expect(h.widthPx).toBeCloseTo((h.columns[1] - h.columns[0]) * picks!.hoof.widthOver, 5);
    }
    expect(facts!.pool.alphaPct).toBe(picks!.pool.alphaPct);
    expect(facts!.hoof.alphaPct).toBe(picks!.hoof.alphaPct);
  });

  it('is darkest under each hoof and not between them: the shade right under every hoof is stronger than the shade at the pool\'s middle, where the one ellipse was darkest', () => {
    expect(facts, HOOVES).toBeDefined();
    expect(picks!.hoof.alphaPct).toBeGreaterThan(picks!.pool.alphaPct);
    const a = png(`${AT}/${old.file}`), b = png(`${AT}/${facts!.file}`);
    const alphaOf = (p: Png, x: number, y: number): number => p.data[(y * p.width + x) * 4 + 3]!;
    const [mx, my] = [Math.floor(facts!.pool.middle[0]!), Math.floor(facts!.pool.middle[1]!)];
    const between = alphaOf(b, mx, my);
    expect(alphaOf(a, mx, my)).toBeLessThan(SOLID);          // the middle lies in free stone between the hooves, on no leg
    expect(between).toBeLessThan(alphaOf(a, mx, my));        // paler between the hooves than the one ellipse was
    for (const h of facts!.hooves) {
      // the strongest soft pixel in the row under the hoof's underside, within its own columns
      let under = 0;
      for (let x = h.columns[0]; x < h.columns[1]; x += 1) { const v = alphaOf(b, x, h.underRow + 1); if (v < SOLID) under = Math.max(under, v); }
      expect(under, `the hoof at column ${h.middleX}`).toBeGreaterThan(between);
    }
  });

  it('keeps the shade on the stone\'s top in all four windows, and under his lowest hoof lays nothing left or right of the horse\'s own key', () => {
    expect(facts, HOOVES).toBeDefined();
    for (const family of FAMILIES) expect(facts!.windows[family]!.shadeOffTheStone, family).toBe(0);
    const b = png(`${AT}/${facts!.file}`);
    for (let y = old.hoovesRow + 1; y < b.height; y += 1) for (let x = 0; x < b.width; x += 1) {
      if (b.data[(y * b.width + x) * 4 + 3]! === 0) continue;
      expect(x).toBeGreaterThanOrEqual(old.shade.horseColumns[0]!);
      expect(x).toBeLessThan(old.shade.horseColumns[1]!);
    }
  });

  it('holds the sheet its record names, with its bytes, and the two shades differ in each window the sheet shows', () => {
    expect(facts, HOOVES).toBeDefined();
    const file = join(ROOT, AT, facts!.sheet.file);
    expect(existsSync(file), facts!.sheet.file).toBe(true);
    expect(statSync(file).size).toBe(facts!.sheet.bytes);
    expect(facts!.sheet.bytes).toBeLessThan(MOST_BYTES);
    expect(createHash('sha256').update(readFileSync(file)).digest('hex')).toBe(facts!.sheet.sha256);
    expect(Object.keys(facts!.sheet.windows).length).toBeGreaterThan(0);
    for (const [family, w] of Object.entries(facts!.sheet.windows)) expect(w.pxThatDiffer, family).toBeGreaterThan(0);
  });
});
