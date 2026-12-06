// CASTELLAN VANE, THE FOUR SINGLE KEYS CUT SMALLER BY CODE, EACH TO THE GUARD'S HELM (assets-src/body-la1-castellan-vane;
// the lead's rulings of Dec 6, 2026, 3:17 AM MT: "p3-v2-rec-1 is cut smaller by code to the guard's helm, no take";
// of Phase II's three, "measure the BODY beside the helm ... Where the body is over the guard's by a like share (1.05
// or more), the whole key was drawn larger: cut it by code to the guard's helm, as the first ... the test holds the
// four at what they then are"). Each of the four is one key of a sheet whose other keys stay: keys.json names it
// under its sheet's `headOver.keys` with the helm's factor the table held before the cut, and cut-keys.py cuts that
// key alone by the sheet's size times it. Whether he then reads as the guard's man is a picture's matter, judged on
// the sheets; what is held here is that the files agree, that the measure the lead asked says what the cut rests on,
// and that no other key of those sheets moved. No number of the game is typed, and no factor: each is read.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file decodes
// four keys of one canvas each and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const DIR = join(__dirname, '..', '..', '..', 'assets-src', 'body-la1-castellan-vane');
/** A pixel counts as paint above this alpha: cut-keys.py's own line (`ALPHA_MIN`), a unit of the picture. */
const PAINT_ALPHA = 24;
/** PICK, px of the key: how far a box of the index may stand from the paint (a resized picture's soft edge and its whole-number size). */
const BOX_SLACK_PX = 3;
/** PICK: how far a factor written to five places may stand from the one reckoned from numbers written to five places. */
const FACTOR_SLACK = 0.0002;

interface Canvas { width: number; height: number; footX: number; footY: number }
interface Key { sheet: string; sheetBox: [number, number, number, number]; factor: number; box: [number, number, number, number]; stance: number }
interface Keys { canvas: Canvas; headOver?: Record<string, { over?: number; keys?: Record<string, number>; say: string }>; ground?: Record<string, number> }
interface Yard { size: number; row: string; headOver?: number; headOverOfKeys?: Record<string, number> }
interface Index { canvasOverApproved: number; yardsticks: Record<string, Yard>; keys: Record<string, Key> }
interface Heads { boxes: Record<string, [number, number, number, number]>; singles?: { say: string; keys: string[]; before: Record<string, number[]>; sayOfBody?: string } }
interface Table { caughtLine: number; rows: { each?: Record<string, number> }[] }
interface Body { larger: number; rows: { key: string; single: boolean; bodyOverTheGuard: number; drawnLarger: boolean }[] }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(DIR, rel), 'utf8')) as T;
const index = (): Index => json<Index>('keys/index.json');
const single = (): string[] => [...json<{ single: string[] }>('singles.json').single].sort();
/** The keys cut by their BODY's factor: a key over the lead's line whose head is turned, so that the helm's table holds no factor of it (singles.json, `body`). */
const byBody = (): string[] => [...(json<{ body?: string[] }>('singles.json').body ?? [])].sort();
/** The body's factor of a key against the guard's, as the body's table held it before the cuts (proof/body-table.json stands as the measure the cuts were read from). */
const bodyOf = (k: string): number | undefined => json<Body>('proof/body-table.json').rows.find((r) => r.key === k)?.bodyOverTheGuard;
const sheetOf = (k: string): string => index().keys[k]!.sheet.replace(/^original\//, '');
/** The helm's factor of a key against its phase's guard, as the table held it before the cut (proof/helm-table.json stands as the measure the cut was read from). */
const helmOf = (k: string): number | undefined => json<Table>('proof/helm-table.json').rows.map((r) => r.each?.[k]).find((v) => v !== undefined);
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

describe('Castellan Vane: the four single keys cut smaller by code, each to the guard\'s helm', () => {
  it('keys.json names each of the four under its sheet, by its own name, with the helm\'s factor the table held and a reason, and the cut\'s index carries it', () => {
    const spec = json<Keys>('keys.json');
    expect(single().length).toBeGreaterThan(0);
    for (const k of single()) {
      const row = spec.headOver?.[sheetOf(k)];
      expect(row, `${k}: keys.json holds no headOver for ${sheetOf(k)}`).toBeDefined();
      expect(helmOf(k), k).toBeGreaterThan(1);
      expect(row!.keys?.[k], k).toBe(helmOf(k));
      expect(row!.say.length, k).toBeGreaterThan(0);
      expect(index().yardsticks[sheetOf(k)]!.headOverOfKeys?.[k], k).toBe(helmOf(k));
    }
  });

  it('each of the four is cut by its sheet\'s size times its own factor, and the paint is the sheet\'s figure times that', () => {
    const ix = index();
    for (const k of single()) {
      const key = ix.keys[k]!;
      const yard = ix.yardsticks[sheetOf(k)]!;
      const row = json<{ scale: number }>(yard.row);
      expect(Math.abs(key.factor - ix.canvasOverApproved / (row.scale * yard.size * helmOf(k)!)), k).toBeLessThanOrEqual(FACTOR_SLACK);
      const [sx0, sy0, sx1, sy1] = key.sheetBox;
      const [x0, y0, x1, y1] = paintOf(k).box;
      expect(Math.abs((x1 - x0 + 1) - (sx1 - sx0) * key.factor), `${k}: the paint's breadth`).toBeLessThanOrEqual(BOX_SLACK_PX);
      expect(Math.abs((y1 - y0 + 1) - (sy1 - sy0) * key.factor), `${k}: the paint's height`).toBeLessThanOrEqual(BOX_SLACK_PX);
    }
  });

  it('ALONE: every other key of those sheets is cut by the sheet\'s size, and the sheet carries no factor of its own', () => {
    const spec = json<Keys>('keys.json');
    const ix = index();
    const sheets = new Set(single().map(sheetOf));
    let others = 0;
    for (const [k, key] of Object.entries(ix.keys)) {
      const sheet = key.sheet.replace(/^original\//, '');
      if (!sheets.has(sheet) || single().includes(k) || byBody().includes(k)) continue;
      others += 1;
      const yard = ix.yardsticks[sheet]!;
      expect(spec.headOver?.[sheet]?.over, sheet).toBeUndefined();
      expect(spec.headOver?.[sheet]?.keys?.[k], k).toBeUndefined();
      expect(yard.headOver, sheet).toBeUndefined();
      expect(Math.abs(key.factor - ix.canvasOverApproved / (json<{ scale: number }>(yard.row).scale * yard.size)), k).toBeLessThanOrEqual(FACTOR_SLACK);
    }
    expect(others).toBeGreaterThan(0);
  });

  it('the ground point is where it was: each of the four stands with its lowest paint on the foot\'s line and the middle of its stance on the foot\'s column', () => {
    const spec = json<Keys>('keys.json');
    const ix = index();
    for (const k of single()) {
      expect(spec.ground?.[k], `${k}: a named ground row would set another line`).toBeUndefined();
      const p = paintOf(k);
      expect([p.width, p.height], k).toEqual([spec.canvas.width, spec.canvas.height]);
      const [bx, by, bw, bh] = ix.keys[k]!.box;
      expect(by + bh, k).toBe(spec.canvas.footY);
      expect(bx + bw, `${k}: the box inside the canvas`).toBeLessThanOrEqual(spec.canvas.width);
      expect(spec.canvas.footY - 1 - p.box[3], `${k}: the lowest paint under the foot's line`).toBeGreaterThanOrEqual(0);
      expect(spec.canvas.footY - 1 - p.box[3], `${k}: the lowest paint over the foot's line`).toBeLessThanOrEqual(BOX_SLACK_PX);
      expect(Math.abs(bx + ix.keys[k]!.stance - spec.canvas.footX), `${k}: the stance's middle`).toBeLessThanOrEqual(1);
    }
  });

  it('heads.json says the four boxes were carried into the smaller keys, keeps the boxes as they were, and each head\'s box lies in its key\'s box with paint in each of its halves', () => {
    const heads = json<Heads>('heads.json');
    const ix = index();
    expect([...(heads.singles?.keys ?? [])].sort()).toEqual([...single(), ...byBody()].sort());
    expect((heads.singles?.say ?? '').length).toBeGreaterThan(0);
    for (const k of single()) {
      const [hx0, hy0, hx1, hy1] = heads.boxes[k]!;
      const was = heads.singles!.before[k]!;
      // carried smaller: the box as it was, over the key's factor, within a rounding a side
      expect(Math.abs((hx1 - hx0) - (was[2]! - was[0]!) / helmOf(k)!), `${k}: the carried box's breadth`).toBeLessThanOrEqual(1);
      expect(Math.abs((hy1 - hy0) - (was[3]! - was[1]!) / helmOf(k)!), `${k}: the carried box's height`).toBeLessThanOrEqual(1);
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

  it('the body\'s table, read before the cut, says of each of Phase II\'s three that its body stood at or over the lead\'s line of the guard\'s', () => {
    const body = json<Body>('proof/body-table.json');
    const three = body.rows.filter((r) => r.single);
    expect(three.map((r) => r.key).sort()).toEqual(single().filter((k) => k.startsWith('p2-')));
    for (const r of three) {
      expect(r.bodyOverTheGuard, r.key).toBeGreaterThanOrEqual(body.larger);
      expect(r.drawnLarger, r.key).toBe(true);
    }
  });
});

// THE PIKES' TELL 2 (my pick of Dec 6, 2026, 4:21 AM MT in the T51 hand-in; the lead, 4:23 AM MT: "yes, cut by code by
// its body's factor in T52"): after the
// two keys about it were cut, the uncut key between them read the largest of its clip. Its head is turned, so the helm's
// table holds no factor of it; the body's table does, and it stood over the lead's line. It is cut by THAT factor.
describe('Castellan Vane: a key over the lead\'s line whose head is turned is cut smaller by its body\'s factor', () => {
  it('singles.json names it apart from the single keys, the helm\'s table holds no factor of it, and the body\'s table held it at or over the lead\'s line', () => {
    const body = json<Body>('proof/body-table.json');
    expect(byBody().length).toBeGreaterThan(0);
    for (const k of byBody()) {
      expect(single().includes(k), k).toBe(false);
      expect(helmOf(k), k).toBeUndefined();
      expect(bodyOf(k), k).toBeGreaterThanOrEqual(body.larger);
      expect(body.rows.find((r) => r.key === k)!.drawnLarger, k).toBe(true);
    }
  });

  it('keys.json names it under its sheet with the body\'s factor and a reason, and it is cut by its sheet\'s size times that', () => {
    const spec = json<Keys>('keys.json');
    const ix = index();
    expect(byBody().length).toBeGreaterThan(0);
    for (const k of byBody()) {
      const row = spec.headOver?.[sheetOf(k)];
      expect(row?.keys?.[k], k).toBe(bodyOf(k));
      expect(row!.say, k).toContain(k);
      const key = ix.keys[k]!;
      const yard = ix.yardsticks[sheetOf(k)]!;
      expect(yard.headOverOfKeys?.[k], k).toBe(bodyOf(k));
      expect(Math.abs(key.factor - ix.canvasOverApproved / (json<{ scale: number }>(yard.row).scale * yard.size * bodyOf(k)!)), k).toBeLessThanOrEqual(FACTOR_SLACK);
      const [sx0, sy0, sx1, sy1] = key.sheetBox;
      const p = paintOf(k);
      const [x0, y0, x1, y1] = p.box;
      expect(Math.abs((x1 - x0 + 1) - (sx1 - sx0) * key.factor), `${k}: the paint's breadth`).toBeLessThanOrEqual(BOX_SLACK_PX);
      expect(Math.abs((y1 - y0 + 1) - (sy1 - sy0) * key.factor), `${k}: the paint's height`).toBeLessThanOrEqual(BOX_SLACK_PX);
      expect(spec.ground?.[k], k).toBeUndefined();
      expect(key.box[1] + key.box[3], k).toBe(spec.canvas.footY);
      expect(Math.abs(key.box[0] + key.stance - spec.canvas.footX), `${k}: the stance's middle`).toBeLessThanOrEqual(1);
    }
  });

  it('heads.json carries its head\'s box into the smaller key and keeps the box as it was', () => {
    const heads = json<Heads>('heads.json');
    const ix = index();
    expect((heads.singles?.sayOfBody ?? '').length).toBeGreaterThan(0);
    for (const k of byBody()) {
      const [hx0, hy0, hx1, hy1] = heads.boxes[k]!;
      const was = heads.singles!.before[k]!;
      expect(Math.abs((hx1 - hx0) - (was[2]! - was[0]!) / bodyOf(k)!), `${k}: the carried box's breadth`).toBeLessThanOrEqual(1);
      expect(Math.abs((hy1 - hy0) - (was[3]! - was[1]!) / bodyOf(k)!), `${k}: the carried box's height`).toBeLessThanOrEqual(1);
      const [bx, by, bw, bh] = ix.keys[k]!.box;
      expect(hx0 >= bx && hy0 >= by && hx1 <= bx + bw && hy1 <= by + bh, `${k}: the head's box leaves the key's`).toBe(true);
    }
  });

  it('after the cut the body\'s table reads it nearer the guard\'s than before, and under the lead\'s line', () => {
    const after = json<Body>('proof/body-table-cut.json');
    expect(byBody().length).toBeGreaterThan(0);
    for (const k of byBody()) {
      const now = after.rows.find((r) => r.key === k)!.bodyOverTheGuard;
      expect(now, k).toBeLessThan(after.larger);
      expect(Math.abs(now - 1), k).toBeLessThan(Math.abs(bodyOf(k)! - 1));
    }
  });
});
