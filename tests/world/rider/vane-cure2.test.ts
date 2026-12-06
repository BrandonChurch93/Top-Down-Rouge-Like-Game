// CASTELLAN VANE, THE BANNER'S TELLS 1, 3 AND 4 CUT LARGER BY CODE (assets-src/body-la1-castellan-vane; the lead's
// ruling of Dec 5, 2026, 8:29 PM MT on the trial's sheets: "YES, YOUR PICK: cut larger the Banners tells 1, 3 and
// 4 ALONE. NOT tell 2, NOT the strike, NOT the ends of Phase I (a drawn reach that grows past an unmoved hit shape
// tells a player a lie)"). The three keys are the figures of one sheet; keys.json names that sheet's factor UNDER
// one (`headOver`, the word cure 1 and two sheets of Phase III carry), cut-keys.py cuts the sheet's keys by the
// yardstick's size times that factor, and derive.py makes the edge and the flash from the key as it lies. Whether
// he then reads as the guard's man is a picture's matter and was judged on the trial's sheets; what is held here
// is that the files agree with each other, and that the keys ruled NOT cut carry no factor. No number of the game
// is typed, and no factor: each is read from keys.json.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file decodes
// three keys of one canvas each and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const DIR = join(__dirname, '..', '..', '..', 'assets-src', 'body-la1-castellan-vane');
/** The keys the ruling names to be cut larger: the Banner's tells 1, 3 and 4 (Phase II's sixth verb). */
const CUT = ['p2-v6-tell-1', 'p2-v6-tell-3', 'p2-v6-tell-4'];
/** The keys of the trial the ruling names NOT to be cut: the Banner's tell 2 and strike, the ends of Phase I's two strikes. */
const NOT_CUT = ['p2-v6-tell-2', 'p2-v6-strike-1', 'p1-v1-strike-2', 'p1-v1-rec-1', 'p1-v2-strike-2', 'p1-v2-rec-1'];
/** A pixel counts as paint above this alpha: cut-keys.py's own line (`ALPHA_MIN`), a unit of the picture. */
const PAINT_ALPHA = 24;
/** PICK, px of the key: how far a box of the index may stand from the paint (a resized picture's soft edge and its whole-number size). */
const BOX_SLACK_PX = 3;
/** PICK: how far a factor written to five places may stand from the one reckoned from numbers written to five places. */
const FACTOR_SLACK = 0.0002;

interface Canvas { width: number; height: number; footX: number; footY: number }
interface Keys { canvas: Canvas; headOver?: Record<string, { over?: number; keys?: Record<string, number>; say: string }>; ground?: Record<string, number> }
interface Yard { size: number; row: string; headOver?: number }
interface Key { sheet: string; sheetBox: [number, number, number, number]; factor: number; box: [number, number, number, number]; stance: number }
interface Index { canvasOverApproved: number; yardsticks: Record<string, Yard>; keys: Record<string, Key> }
interface Heads { boxes: Record<string, [number, number, number, number]>; cure2?: { say: string; keys: string[] } }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(DIR, rel), 'utf8')) as T;
const index = (): Index => json<Index>('keys/index.json');
const tell = (): string[] => Object.keys(index().keys).filter((k) => CUT.includes(k)).sort();
const sheetOf = (k: string): string => index().keys[k]!.sheet.replace(/^original\//, '');
/** The box of a key's paint on its canvas: [left, top, right, bottom], the last two inside the paint. */
function paintOf(k: string): { width: number; height: number; box: [number, number, number, number]; a: Uint8Array } {
  const p = decodePng(readFileSync(join(DIR, 'keys', `${k}.png`))) as { width: number; height: number; data: Uint8Array };
  const a = new Uint8Array(p.width * p.height);
  let x0 = p.width, y0 = p.height, x1 = -1, y1 = -1;
  for (let y = 0; y < p.height; y += 1) for (let x = 0; x < p.width; x += 1) {
    const v = p.data[(y * p.width + x) * 4 + 3]!;
    a[y * p.width + x] = v;
    if (v > PAINT_ALPHA) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  return { width: p.width, height: p.height, box: [x0, y0, x1, y1], a };
}

describe('Castellan Vane: the Banner\'s tells 1, 3 and 4 cut larger by code', () => {
  it('keys.json names a factor under one, with its reason, for the sheet of the three keys, and the cut\'s index carries that factor on the sheet', () => {
    const spec = json<Keys>('keys.json');
    expect(tell()).toEqual([...CUT].sort());
    for (const k of tell()) {
      const row = spec.headOver?.[sheetOf(k)];
      expect(row, `${k}: keys.json holds no headOver for ${sheetOf(k)}`).toBeDefined();
      expect(row!.over, k).toBeGreaterThan(0);
      expect(row!.over, k).toBeLessThan(1);
      expect(row!.say.length, k).toBeGreaterThan(0);
      expect(index().yardsticks[sheetOf(k)]!.headOver, k).toBe(row!.over);
    }
  });

  it('each of the three keys is cut by its sheet\'s size times that factor: the index\'s factor is the canvas over the approved picture over the row\'s scale, the size and the factor, and the paint is the sheet\'s figure times it', () => {
    const spec = json<Keys>('keys.json');
    const ix = index();
    expect(tell()).toEqual([...CUT].sort());
    for (const k of tell()) {
      const key = ix.keys[k]!;
      const yard = ix.yardsticks[sheetOf(k)]!;
      const over = spec.headOver?.[sheetOf(k)]?.over;
      expect(over, `${k}: no factor to cut by`).toBeDefined();
      const row = json<{ scale: number }>(yard.row);
      expect(Math.abs(key.factor - ix.canvasOverApproved / (row.scale * yard.size * over!)), k).toBeLessThanOrEqual(FACTOR_SLACK);
      const [sx0, sy0, sx1, sy1] = key.sheetBox;
      const [x0, y0, x1, y1] = paintOf(k).box;
      expect(Math.abs((x1 - x0 + 1) - (sx1 - sx0) * key.factor), `${k}: the paint's breadth`).toBeLessThanOrEqual(BOX_SLACK_PX);
      expect(Math.abs((y1 - y0 + 1) - (sy1 - sy0) * key.factor), `${k}: the paint's height`).toBeLessThanOrEqual(BOX_SLACK_PX);
    }
  });

  it('the ground point is where it was: each of the three keys stands with its lowest paint on the foot\'s line and the middle of its stance on the foot\'s column', () => {
    const spec = json<Keys>('keys.json');
    const ix = index();
    expect(tell()).toEqual([...CUT].sort());
    for (const k of tell()) {
      expect(spec.ground?.[k], `${k}: a named ground row would set another line`).toBeUndefined();
      const p = paintOf(k);
      expect([p.width, p.height], k).toEqual([spec.canvas.width, spec.canvas.height]);
      const [bx, by, bw, bh] = ix.keys[k]!.box;
      // the index's box ends on the foot's line, and the paint's lowest row lies within the slack over it
      expect(by + bh, k).toBe(spec.canvas.footY);
      expect(spec.canvas.footY - 1 - p.box[3], `${k}: the lowest paint under the foot's line`).toBeGreaterThanOrEqual(0);
      expect(spec.canvas.footY - 1 - p.box[3], `${k}: the lowest paint over the foot's line`).toBeLessThanOrEqual(BOX_SLACK_PX);
      expect(Math.abs(bx + ix.keys[k]!.stance - spec.canvas.footX), `${k}: the stance's middle`).toBeLessThanOrEqual(1);
      expect(p.box[0] - bx, k).toBeGreaterThanOrEqual(0);
      expect(bx + bw - 1 - p.box[2], k).toBeGreaterThanOrEqual(0);
    }
  });

  it('heads.json says the three keys\' boxes were carried into the larger keys, names those keys, and each head\'s box lies in its key\'s box with paint in each of its halves', () => {
    const heads = json<Heads>('heads.json');
    const ix = index();
    expect(tell()).toEqual([...CUT].sort());
    expect([...(heads.cure2?.keys ?? [])].sort()).toEqual(tell());
    expect((heads.cure2?.say ?? '').length).toBeGreaterThan(0);
    for (const k of tell()) {
      const [hx0, hy0, hx1, hy1] = heads.boxes[k]!;
      const [bx, by, bw, bh] = ix.keys[k]!.box;
      expect(hx0 >= bx && hy0 >= by && hx1 <= bx + bw && hy1 <= by + bh, `${k}: the head's box leaves the key's`).toBe(true);
      const p = paintOf(k);
      const has = (x0: number, y0: number, x1: number, y1: number): boolean => {
        for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) if (p.a[y * p.width + x]! > PAINT_ALPHA) return true;
        return false;
      };
      const mx = Math.floor((hx0 + hx1) / 2), my = Math.floor((hy0 + hy1) / 2);
      expect(has(hx0, hy0, mx, hy1) && has(mx, hy0, hx1, hy1) && has(hx0, hy0, hx1, my) && has(hx0, my, hx1, hy1), `${k}: a half of the head's box holds no paint`).toBe(true);
    }
  });

  it('ALONE: no key the ruling names NOT to be cut carries a factor, by its sheet or by its own name, and none stands on the sheet of the three', () => {
    const spec = json<Keys>('keys.json');
    const ix = index();
    for (const k of NOT_CUT) {
      expect(ix.keys[k], `${k}: no such key`).toBeDefined();
      const row = spec.headOver?.[sheetOf(k)];
      expect(row?.over, `${k}: its sheet ${sheetOf(k)} is cut over a factor`).toBeUndefined();
      expect(row?.keys?.[k], `${k}: cut over a factor of its own`).toBeUndefined();
      expect(ix.yardsticks[sheetOf(k)]!.headOver, k).toBeUndefined();
      expect(CUT.map(sheetOf), k).not.toContain(sheetOf(k));
    }
  });
});
