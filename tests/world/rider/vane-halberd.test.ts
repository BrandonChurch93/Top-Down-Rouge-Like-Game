// CASTELLAN VANE, THE HALBERD OF PHASE I'S SWEEP TELL MADE AS LONG AS THE GUARD'S, BY CODE, NO TAKE
// (assets-src/body-la1-castellan-vane; row O1690 of the keeper's list, its painter's own fault of Dec 5, 2026:
// "through the sweep's tell of Phase I (p1-v1-tell-1 to -4) the halberd is about a seventh shorter than in the guard
// and the strike"; the lead's kp21 of Dec 10, 2026, 4:45 AM MT: "under the guard each cure is a working picture").
// keys.json names, for each key of the tell, the halberd's two ends and two points on the bare wood by its head
// (`longer`, by its painter's eye on a grid), and the guard's two ends as the yardstick. cut-keys.py moves the head
// of the weapon out along the wood and draws the wood between the two points out to reach it; how far is reckoned,
// never typed: the guard's length over the factor the key's sheet is cut smaller by, less the key's own length.
// Whether it then reads as one weapon is a picture's matter, judged on the sheet; what is held here is that the
// files agree: the points, the reckoned length, the paint. No number of the game is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file decodes
// four keys of one canvas each and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const DIR = join(__dirname, '..', '..', '..', 'assets-src', 'body-la1-castellan-vane');
/** The set of his part whose halberd is made longer: Phase I's first verb's tell (part.json, `p1-v1-tell`). */
const SET = 'p1-v1-tell-';
/** A pixel counts as paint above this alpha: cut-keys.py's own line (`ALPHA_MIN`), a unit of the picture. */
const PAINT_ALPHA = 24;
/** PICK, px of the key: how far the farthest paint may stand from the reckoned length (the two ends are set by eye on a grid, and the blade's tip lies off the wood's line). */
const EYE_PX = 8;
/** PICK, px of the key: how far a box of the index may stand from the paint (a resized picture's soft edge and its whole-number size). */
const BOX_SLACK_PX = 3;
/** PICK, px of the key: how much broader than the wood the index names the paint across the drawn-out wood may be (its soft edge). */
const WOOD_SLACK_PX = 3;

type Pt = [number, number];
interface Ends { tip: Pt; butt: Pt }
interface Longer { say: string; yardstick: Ends & { key: string }; keys: Record<string, Ends & { wood: [Pt, Pt]; by?: number }> }
interface Keys {
  canvas: { width: number; height: number; footX: number; footY: number };
  headOver?: Record<string, { over: number; keys?: Record<string, number> }>;
  longer?: Longer; mirrored?: { keys: string[] }; bootsOf?: { keys: Record<string, string> }; takenOut?: { keys: Record<string, unknown> };
}
interface Key {
  sheet: string; sheetBox: [number, number, number, number]; factor: number; box: [number, number, number, number];
  longer?: { by: number; vector: Pt; grown: [number, number, number, number]; breadth: number; movedPx: number };
}
interface Index { keys: Record<string, Key> }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(DIR, rel), 'utf8')) as T;
const index = (): Index => json<Index>('keys/index.json');
const tell = (): string[] => Object.keys(index().keys).filter((k) => k.startsWith(SET)).sort();
const sheetOf = (k: string): string => index().keys[k]!.sheet.replace(/^original\//, '');
const far = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The factor a key's sheet is cut smaller by (keys.json, `headOver`; a key's own where the sheet names one). */
const overOf = (spec: Keys, k: string): number => spec.headOver?.[sheetOf(k)]?.keys?.[k] ?? spec.headOver?.[sheetOf(k)]?.over ?? 1;
/** The wood's line of a key: one px along it toward the head, and one px across it. */
function lineOf(wood: [Pt, Pt]): { u: Pt; n: Pt } {
  const d = far(wood[0], wood[1]);
  const u: Pt = [(wood[0][0] - wood[1][0]) / d, (wood[0][1] - wood[1][1]) / d];
  return { u, n: [-u[1], u[0]] };
}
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

describe('Castellan Vane: the halberd of Phase I\'s sweep tell made as long as the guard\'s, by code', () => {
  it('keys.json names the guard as the yardstick and, for each key of the tell, the halberd\'s two ends and two points on its wood, with the reason; no length is typed', () => {
    const spec = json<Keys>('keys.json');
    expect(spec.longer, 'keys.json names longer').toBeDefined();
    expect(spec.longer!.say.length).toBeGreaterThan(0);
    const yard = spec.longer!.yardstick;
    expect(index().keys[yard.key], `${yard.key}: the yardstick is a key of the cut`).toBeDefined();
    expect(spec.longer!.keys[yard.key], 'the yardstick is not itself made longer').toBeUndefined();
    expect(far(yard.tip, yard.butt)).toBeGreaterThan(0);
    expect(tell().length).toBeGreaterThan(0);
    expect(Object.keys(spec.longer!.keys).sort()).toEqual(tell());
    for (const k of tell()) {
      const row = spec.longer!.keys[k]!;
      expect(row.by, `${k}: a typed length`).toBeUndefined();
      expect(far(row.wood[0], row.wood[1]), `${k}: two points on the wood`).toBeGreaterThan(0);
      // the first point of the wood is the nearer to the head, and both lie between the halberd's ends
      expect(far(row.wood[0], row.tip), k).toBeLessThan(far(row.wood[1], row.tip));
      expect(far(row.wood[1], row.butt), k).toBeLessThan(far(row.tip, row.butt));
      // one rule a key: a key made longer is not mirrored, not slid to old boots, and has no place cleared
      expect(spec.mirrored?.keys ?? [], k).not.toContain(k);
      expect(Object.keys(spec.bootsOf?.keys ?? {}), k).not.toContain(k);
      expect(Object.keys(spec.takenOut?.keys ?? {}), k).not.toContain(k);
    }
  });

  it('how far is reckoned and never typed: the cut\'s index carries, for each key, the guard\'s length over the factor its sheet is cut smaller by, less its own length, and the move along the wood', () => {
    const spec = json<Keys>('keys.json');
    const ix = index();
    expect(tell().length).toBeGreaterThan(0);
    for (const k of tell()) {
      const row = spec.longer?.keys[k];
      const got = ix.keys[k]!.longer;
      expect(row, `${k}: keys.json names no points`).toBeDefined();
      expect(got, `${k}: the index says nothing of a longer halberd`).toBeDefined();
      const want = Math.round(far(spec.longer!.yardstick.tip, spec.longer!.yardstick.butt) / overOf(spec, k) - far(row!.tip, row!.butt));
      expect(want, `${k}: a halberd already as long is not made longer`).toBeGreaterThan(0);
      expect(got!.by, k).toBe(want);
      const { u } = lineOf(row!.wood);
      expect(got!.vector, k).toEqual([Math.round(want * u[0]), Math.round(want * u[1])]);
      expect(got!.movedPx, k).toBeGreaterThan(0);
    }
  });

  it('by the pixels: the farthest paint from the named butt along the wood\'s line stands at the guard\'s length over the sheet\'s factor, within the eye\'s slack', () => {
    const spec = json<Keys>('keys.json');
    expect(tell().length).toBeGreaterThan(0);
    for (const k of tell()) {
      const row = spec.longer?.keys[k];
      expect(row, `${k}: keys.json names no points`).toBeDefined();
      const { u } = lineOf(row!.wood);
      const p = paintOf(k);
      let most = -Infinity;
      for (let y = p.box[1]; y <= p.box[3]; y += 1) for (let x = p.box[0]; x <= p.box[2]; x += 1) {
        if (p.a[y * p.width + x]! > PAINT_ALPHA) most = Math.max(most, (x - row!.butt[0]) * u[0] + (y - row!.butt[1]) * u[1]);
      }
      const want = far(spec.longer!.yardstick.tip, spec.longer!.yardstick.butt) / overOf(spec, k);
      expect(Math.abs(most - want), `${k}: the farthest paint stands ${most.toFixed(1)} px from the butt, the guard's length over the factor is ${want.toFixed(1)}`).toBeLessThanOrEqual(EYE_PX);
    }
  });

  it('the wood is whole and no broader: from the second point of the wood out to the moved cut every step of the line is paint, and the paint across it is the wood\'s breadth', () => {
    const spec = json<Keys>('keys.json');
    const ix = index();
    expect(tell().length).toBeGreaterThan(0);
    for (const k of tell()) {
      const row = spec.longer?.keys[k];
      const got = ix.keys[k]!.longer;
      expect(row, `${k}: keys.json names no points`).toBeDefined();
      expect(got, `${k}: the index says nothing of a longer halberd`).toBeDefined();
      const { u, n } = lineOf(row!.wood);
      const p = paintOf(k);
      const at = (x: number, y: number): boolean => p.a[Math.round(y) * p.width + Math.round(x)]! > PAINT_ALPHA;
      const steps = Math.floor(far(row!.wood[0], row!.wood[1]) + got!.by);
      let holes = 0, broadest = 0;
      for (let i = 0; i <= steps; i += 1) {
        const cx = row!.wood[1][0] + u[0] * i, cy = row!.wood[1][1] + u[1] * i;
        if (!at(cx, cy)) { holes += 1; continue; }
        let lo = 0, hi = 0;
        while (at(cx + n[0] * (lo - 1), cy + n[1] * (lo - 1))) lo -= 1;
        while (at(cx + n[0] * (hi + 1), cy + n[1] * (hi + 1))) hi += 1;
        broadest = Math.max(broadest, hi - lo + 1);
      }
      expect(holes, `${k}: steps of the wood's line with no paint`).toBe(0);
      expect(broadest - got!.breadth, `${k}: the paint across the drawn-out wood`).toBeLessThanOrEqual(WOOD_SLACK_PX);
    }
  });

  it('nothing else of the key moved: the paint is the sheet\'s figure times the factor, grown on the head\'s sides alone by what the index names', () => {
    const ix = index();
    expect(tell().length).toBeGreaterThan(0);
    for (const k of tell()) {
      const key = ix.keys[k]!;
      expect(key.longer, `${k}: the index says nothing of a longer halberd`).toBeDefined();
      const [left, top, right, bottom] = key.longer!.grown;
      const [vx, vy] = key.longer!.vector;
      // the box grows only on the sides the head moves toward
      if (vx >= 0) expect(left, `${k}: grown at its left`).toBe(0);
      if (vx <= 0) expect(right, `${k}: grown at its right`).toBe(0);
      if (vy >= 0) expect(top, `${k}: grown at its top`).toBe(0);
      if (vy <= 0) expect(bottom, `${k}: grown at its bottom`).toBe(0);
      expect(left + top + right + bottom, `${k}: the box did not grow`).toBeGreaterThan(0);
      const [sx0, sy0, sx1, sy1] = key.sheetBox;
      const [x0, y0, x1, y1] = paintOf(k).box;
      expect(Math.abs((x1 - x0 + 1) - ((sx1 - sx0) * key.factor + left + right)), `${k}: the paint's breadth`).toBeLessThanOrEqual(BOX_SLACK_PX);
      expect(Math.abs((y1 - y0 + 1) - ((sy1 - sy0) * key.factor + top + bottom)), `${k}: the paint's height`).toBeLessThanOrEqual(BOX_SLACK_PX);
    }
  });
});
