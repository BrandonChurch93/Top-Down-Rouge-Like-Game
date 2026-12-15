// The field of LA1 (work/SAMPLE-MAP.md 3.2, P3; LR330 point 1): laid behind the scene's row `ground`,
// one tile that repeats by itself, laid plainly in one layer, never stretched; the decals fixed to the ground and thinned first by
// `graphics_quality`. The readings in pixels (no seam, no repeat at game size in the four windows) are made
// by floor_pixels.py from layouts.json; this file holds the two to the code and the pictures as they are now.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { visibleArea } from '../../../src/core/window';
import { settingNumber, settingWord } from '../../../src/data/settings';
import { lookFor } from '../../../src/world/index';
import meta from '../../../src/world/floors/frames.json';
import { LANDS, paintFloors, paintGround, registerFloors, unregisterFloors } from '../../../src/world/floors/index';
import { LAYERS, PACK, PART, TILE_L, UNDER, decals, decalsBy, deckOf, floor, keepShare, lotsIn, tiles, type FloorPart } from '../../../src/world/floors/layout';
import { BASE_LAY, DECALS, DECK, KEEP, QUIET_TWIN } from '../../../src/world/floors/look';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { READ_MS, SUMS_MS } from './limits';
import { DECALS_ON_LOTS } from './tufts-were';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const HERE = import.meta.dirname;
const SRC = join(ROOT, 'assets-src', 'floor-la1');
const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');
const windows = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
const FOUR = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'] as const;
const views = FOUR.map((name) => ({ width: windows[name]!.width, height: windows[name]!.height, ...visibleArea(windows[name]!.width, windows[name]!.height, rule), name }));
// Where the camera stands in the layouts: where four tiles meet (the hardest place for a seam), and a place
// far off on the endless field. Places of the test alone, no number of the game.
const PLACES = [{ tag: 'corner', cx: 0, cy: 0 }, { tag: 'far', cx: 7 * TILE_L + 3.3, cy: -5 * TILE_L - 4.1 }];

const key = (p: FloorPart): string => `${p.frame}@${p.x.toFixed(6)},${p.y.toFixed(6)},${p.sx.toFixed(6)},${p.sy.toFixed(6)},${p.rot.toFixed(6)},${p.alpha}`;
const round = (v: number): number => Math.round(v * 1e6) / 1e6;

function layouts(): unknown {
  const out: Record<string, unknown> = {};
  for (const v of views) {
    for (const p of PLACES) {
      for (const quality of p.tag === 'corner' && v.name === 'wide' ? ['high', 'medium', 'low'] : ['high']) {
        out[`${v.name}-${p.tag}-${quality}`] = {
          window: v.name, width: v.width, height: v.height, pxPerL: round(v.pxPerL), cx: round(p.cx), cy: round(p.cy), tileL: TILE_L, mirrored: false, quality, layers: LAYERS.map((l) => ({ ox: round(l.ox), oy: round(l.oy), alpha: l.alpha })),
          parts: floor(p.cx, p.cy, v.widthL, v.heightL, quality).map((q) => ({ frame: q.frame, x: round(q.x), y: round(q.y), sx: round(q.sx), sy: round(q.sy), rot: round(q.rot), alpha: q.alpha })),
        };
      }
    }
  }
  return { made_by: 'tests/world/floors/floor.test.ts (FLOORS_WRITE=1 npx vitest run tests/world/floors)', layouts: out };
}

function sinkOf(quality?: string): { sink: WorldSink; adds: unknown[][]; pictures: unknown[][] } {
  const adds: unknown[][] = [];
  const pictures: unknown[][] = [];
  const sink = { add: (...a: unknown[]) => void adds.push(a), picture: (...a: unknown[]) => void pictures.push(a), ...(quality ? { quality } : {}) } as unknown as WorldSink;
  return { sink, adds, pictures };
}
const ground = (x: number, y: number, w: number, h: number): WorldItem => ({ kind: 'ground', id: 0, x, y, x2: w, y2: h, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0 });

describe('the floor of LA1: the pictures and what the code knows of them', () => {
  it('frames.json and part.json are as make.py makes them from the files as they are now', { timeout: READ_MS }, () => {
    const part = JSON.parse(readFileSync(join(SRC, 'part.json'), 'utf8')) as { part: string; size: { px: number; L: number }; frames: { name: string; file: string; alone?: boolean; opaque?: boolean }[] };
    expect(part.part).toBe(PART);
    expect((part as unknown as { pack: string }).pack).toBe(PACK);
    expect(part.size.px / part.size.L).toBeCloseTo(meta.pxPerL, 3);
    expect(part.frames.map((f) => f.name).sort()).toEqual(Object.keys(meta.frames).sort());
    for (const f of part.frames) {
      const file = join(SRC, f.file);
      expect(sha(file), f.file).toBe((meta.files as Record<string, string>)[f.file]);
      // The size of a PNG stands in its first chunk.
      const head = readFileSync(file);
      const size = (meta.frames as unknown as Record<string, { px: number[]; box: number[]; wL: number; hL: number }>)[f.name]!;
      expect([head.readUInt32BE(16), head.readUInt32BE(20)], f.file).toEqual(size.px);
      // its sides in L are those of its `box`: the part of the file the pack keeps (the test after this one)
      expect(size.box, f.name).toHaveLength(4);
      expect(size.box[0]! >= 0 && size.box[1]! >= 0 && size.box[2]! <= size.px[0]! && size.box[3]! <= size.px[1]!, f.name).toBe(true);
      expect(size.wL).toBeCloseTo((size.box[2]! - size.box[0]!) / meta.pxPerL, 5);
      expect(size.hL).toBeCloseTo((size.box[3]! - size.box[1]!) / meta.pxPerL, 5);
    }
    expect(part.frames.find((f) => f.name === 'base')).toMatchObject({ alone: true, opaque: true });
    for (const [name, hash] of Object.entries(meta.originals)) expect(sha(join(SRC, name)), name).toBe(hash);
  });

  // THE PACK TRIMS, THE LAY MUST NOT STRETCH (found Dec 6, 2026, by the reading back of the worn earth's sheet;
  // the lead's word of 3:44 PM MT: "the mend of the stretch is a row of yours ..., red first"). The packer cleans a
  // frame's alpha and keeps the box of what is left (pipeline/art/pack.mjs, buildPart; lib/image.mjs, cleanAlpha
  // and alphaBox); the lay draws the kept picture at the sides frames.json names. While those were the FILE's
  // sides, every frame with a clear margin was drawn larger than it was painted. So frames.json names the sides
  // the pack keeps, and this test holds it to the pack on disk, frame by frame: the px kept and the sides in L.
  it('every frame is drawn at the sides the pack keeps: frames.json and the pack on disk say the same of each', { timeout: READ_MS }, () => {
    const pack = JSON.parse(readFileSync(join(ROOT, 'public', 'assets', PACK, 'pack.json'), 'utf8')) as { pxPerL: number; frames: Record<string, { w: number; h: number; wL: number; hL: number }> };
    expect(pack.pxPerL).toBeCloseTo(meta.pxPerL, 5);
    const sizes = meta.frames as unknown as Record<string, { px: number[]; box?: number[]; wL: number; hL: number }>;
    const stretched: string[] = [];
    let trimmed = 0;
    for (const [name, size] of Object.entries(sizes)) {
      const kept = pack.frames[`${PART}/${name}`];
      expect(kept, name).toBeDefined();
      const wide = size.wL / kept!.wL, high = size.hL / kept!.hL;
      if (Math.abs(wide - 1) > 1e-5 || Math.abs(high - 1) > 1e-5) stretched.push(`${name} ${((wide - 1) * 100).toFixed(1)} and ${((high - 1) * 100).toFixed(1)} percent`);
      if (size.box) {
        expect([size.box[2]! - size.box[0]!, size.box[3]! - size.box[1]!], name).toEqual([kept!.w, kept!.h]);
        if (kept!.w < size.px[0]! || kept!.h < size.px[1]!) trimmed++;
      }
    }
    expect(stretched, `drawn larger than painted, wider and higher: ${stretched.join('; ')}`).toEqual([]);
    // the test is not empty: the pack does trim frames of this part
    expect(trimmed).toBeGreaterThan(0);
  });

  it('is never drawn larger than it was painted, in any of the four windows', { timeout: SUMS_MS }, () => {
    for (const v of views) expect(meta.pxPerL, v.name).toBeGreaterThanOrEqual(v.pxPerL - 1e-6);
    expect(Math.max(...views.map((v) => v.pxPerL))).toBeCloseTo(meta.pxPerL, 4);
    expect(meta.tileL).toBeCloseTo(meta.frames.base.px[0] / meta.pxPerL, 5);
  });

  // THE DENSER LAY (the lead's ruling of Dec 6, 2026, 7:23 AM MT): the base is laid at BASE_LAY.side (look.ts) of the
  // side it was painted for. A test about the view: the start is read from the data, no figure of a view typed; it
  // holds at a start of three quarters (the tile's px meet the sharpest window's one to one) and at a start of one
  // (the tile is drawn smaller than it was painted).
  it('the base is laid by the one figure of look.ts, and no window draws it larger than it was painted where the field starts', { timeout: SUMS_MS }, () => {
    expect(BASE_LAY.side).toBeGreaterThan(0);
    expect(BASE_LAY.side).toBeLessThanOrEqual(1);
    expect(TILE_L).toBeCloseTo(BASE_LAY.side * meta.tileL, 9);
    const start = settingNumber('field_zoom_start');
    const painted = meta.frames.base.px[0];
    // the screen's px one tile covers at the start of the field, in each window: no more than the tile's own
    for (const v of views) expect((TILE_L * v.pxPerL) / start, v.name).toBeLessThanOrEqual(painted + 1e-3);
    // and the figure is no smaller than that asks: the sharpest window draws the tile at its own px there, or smaller by the start alone
    expect((TILE_L * Math.max(...views.map((v) => v.pxPerL))) / Math.min(start, 1)).toBeGreaterThanOrEqual(painted * Math.min(1, BASE_LAY.side / Math.min(start, 1)) - 1e-3);
  });
});

describe('the base: one tile that repeats by itself, laid plainly in one layer, never stretched', () => {
  it('covers the view in every window, each tile at its own size, none mirrored, none turned', { timeout: SUMS_MS }, () => {
    for (const v of views) {
      for (const p of PLACES) {
        const all = tiles(p.cx, p.cy, v.widthL, v.heightL);
        const ix = (t: FloorPart): number => Math.round(t.x / TILE_L - 0.5);
        const iy = (t: FloorPart): number => Math.round(t.y / TILE_L - 0.5);
        const at = new Map(all.map((t) => [`${ix(t)},${iy(t)}`, t]));
        // One tile to a cell: no pixel of the view is filled twice by the base.
        expect(at.size).toBe(all.length);
        for (const t of all) {
          expect(t.sx).toBe(TILE_L);
          expect(t.sy).toBe(TILE_L);
          expect(t.rot).toBe(0);
          expect(t.alpha).toBe(1);
          expect(t.x).toBeCloseTo((ix(t) + 0.5) * TILE_L, 9);
          expect(t.y).toBeCloseTo((iy(t) + 0.5) * TILE_L, 9);
        }
        // The four corners of the view lie in a tile.
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
          const x = p.cx + (dx * v.widthL) / 2;
          const y = p.cy + (dy * v.heightL) / 2;
          expect(at.has(`${Math.floor(x / TILE_L)},${Math.floor(y / TILE_L)}`), `${v.name} ${p.tag}`).toBe(true);
        }
      }
    }
  });

  it('lies in one whole layer on the ground\'s own grid', { timeout: SUMS_MS }, () => {
    expect(LAYERS).toEqual([{ ox: 0, oy: 0, alpha: 1 }]);
  });

  it('is the tool\'s take joined to itself, smaller by the overlap, with both joins on record', { timeout: READ_MS }, () => {
    const join = (meta as unknown as { base_join: { overlap_px: number; cols: number[]; rows: number[] } }).base_join;
    const [w, h] = (meta.frames as Record<string, { px: number[] }>).base!.px as [number, number];
    expect(w).toBe(h);
    expect(join.cols.length).toBe(h);
    expect(join.rows.length).toBe(w);
    for (const line of [join.cols, join.rows]) {
      for (let i = 0; i < line.length; i++) {
        expect(line[i]!).toBeGreaterThan(0);
        expect(line[i]!).toBeLessThan(join.overlap_px);
        // The join moves at most one pixel aside from one row to the next.
        if (i > 0) expect(Math.abs(line[i]! - line[i - 1]!)).toBeLessThanOrEqual(1);
      }
    }
    // The second join ends where it began, so the tile's own edge does not cut it.
    expect(Math.abs(join.rows[0]! - join.rows[join.rows.length - 1]!)).toBeLessThanOrEqual(1);
    expect(TILE_L).toBeCloseTo((BASE_LAY.side * w) / meta.pxPerL, 5);
  });
});

describe('the decals: fixed to the ground, never on the tile\'s grid, thinned first', () => {
  const BIG = 40 * TILE_L;
  const all = decals(0, 0, BIG, BIG, 1);
  /** Today's row with no kind kept off the lots: what each cell tries for (tufts-were.ts). */
  const TRIED = decalsBy(DECALS_ON_LOTS, 0, 0, BIG, BIG, 1);
  // A KIND OF LOTS (look.ts, `lots`: the paving since the lead's ruling of Dec 6, 2026, 10:18 AM MT) lays, where a
  // group lay, a lot of that group's pieces: its decal is the lot, at the lot's place and with the lot's box, and
  // its pictures are the lot's pieces about that place (tests/world/floors/lots.test.ts holds the lots themselves).
  const LAID = lotsIn(0, 0, BIG, BIG, 'high');
  const AT_LOT = new Set(LAID.map((l) => `${l.x},${l.y}`));
  const nameOf = (d: FloorPart): string => d.frame.slice(PART.length + 1);
  // a lot's pictures are its group's pieces (`<group>_p<n>`) and the joints of two of them (`<group>_j<u>_<v>`: pieces.py, joints_of; row O2869)
  const kindOf = (name: string): (typeof DECALS)[number] | undefined => DECALS.find((k) => k.frames.includes(name) || (k.lots === true && k.frames.some((f) => name.startsWith(`${f}_p`) || name.startsWith(`${f}_j`))));
  /** A kind's decals: its lots, or its pictures. */
  const laidOf = (kind: (typeof DECALS)[number]): { x: number; y: number; wide: number; high: number }[] =>
    kind.lots ? LAID : all.filter((d) => kind.frames.includes(nameOf(d))).map((d) => ({ x: d.x, y: d.y, wide: Math.abs(d.sx), high: d.sy }));
  /** The places of the decals a kind's pictures lie under (another kind's `under`): counted with that kind, not with this one. */
  const overOf = (kind: (typeof DECALS)[number]): Set<string> => {
    const over = new Set<string>();
    for (const top of DECALS) if (top.under?.some((f) => kind.frames.includes(f))) for (const d of laidOf(top)) over.add(`${d.x},${d.y}`);
    return over;
  };

  it('lays each at the size it was made, turned as its kind allows: any angle, quarter turns or not at all; a tuft at a share of its painted sides, leaning no further than its row says', { timeout: SUMS_MS }, () => {
    expect(all.length).toBeGreaterThan(1000);
    const sizes = meta.frames as Record<string, { wL: number; hL: number }>;
    for (const d of all) {
      const size = sizes[d.frame.slice(PART.length + 1)]!;
      expect(d.frame.startsWith(`${PART}/`)).toBe(true);
      const kind = kindOf(nameOf(d))!;
      if (AT_LOT.has(`${d.x},${d.y}`) && DECALS.some((k) => k.lots && k.under?.includes(nameOf(d)))) {
        // what lies under a lot: smaller as the lot is smaller than its group, never larger than it was made (lots.test.ts)
        expect(Math.abs(d.sx)).toBeLessThanOrEqual(size.wL);
        expect(d.sy).toBeLessThanOrEqual(size.hL);
        expect(Math.abs(d.sx) / size.wL).toBeCloseTo(d.sy / size.hL, 9);
      } else if (kind.lots && !kind.frames.includes(nameOf(d))) {
        // a piece of a group: at the sides of its own file, which is its packed frame (pieces.py). Until the mend of
        // the stretch (Dec 6, 2026) it was drawn by its group's stretch, the group as wide as its FILE, and this row
        // held only "no smaller than its file"; today it is drawn as painted, to the sixth place frames.json keeps
        expect(Math.abs(d.sx)).toBeCloseTo(size.wL, 5);
        expect(d.sy).toBeCloseTo(size.hL, 5);
      } else if (kind.sizes !== undefined) {
        // a tuft (the tufts not all alike, Dec 7, 2026; tufts.test.ts): one share of its painted sides both ways, within its row's words
        const share = Math.abs(d.sx) / size.wL;
        expect(d.sy / size.hL).toBeCloseTo(share, 9);
        expect(share).toBeGreaterThanOrEqual(kind.sizes[0] - 1e-9);
        expect(share).toBeLessThanOrEqual(kind.sizes[1] + 1e-9);
      } else {
        expect(Math.abs(d.sx)).toBe(size.wL);
        expect(d.sy).toBe(size.hL);
      }
      if (kind.turns === 'quarter') expect(Math.abs((d.rot / (Math.PI / 2)) % 1)).toBe(0);
      if (kind.lean !== undefined) {
        // a kind that leans is not turned: either way from upright, no further than its row says
        expect(kind.turns).toBe('none');
        expect(Math.abs(d.rot)).toBeLessThanOrEqual(kind.lean + 1e-9);
        continue;
      }
      if (kind.turns === 'none') expect(d.rot).toBe(0);
      expect(d.rot).toBeGreaterThanOrEqual(0);
      expect(d.rot).toBeLessThan(2 * Math.PI);
    }
    // A patch with no side to it lies at many angles, so the patches do not line up with the screen.
    const loose = all.filter((d) => d.frame.includes('wear'));
    expect(new Set(loose.map((d) => d.rot)).size).toBeGreaterThan(100);
    for (const kind of DECALS) for (const f of kind.frames) expect(sizes[f], f).toBeDefined();
    // What was painted with a side to it (a slab's side face, a stone's lit top, a flower's stem) is mirrored only, never
    // turned: a slab stands as painted; a tuft leans a little either way (its row's `lean`, held above and in
    // tufts.test.ts), far under an eighth of a turn, so a flower still stands and a stone's shade still falls its way.
    const upright = all.filter((d) => d.frame.includes('paving'));
    expect(upright.length).toBeGreaterThan(0);
    for (const d of upright) expect(d.rot).toBe(0);
    const leaning = all.filter((d) => d.frame.includes('flowers') || d.frame.includes('stones'));
    expect(leaning.length).toBeGreaterThan(0);
    for (const d of leaning) expect(Math.abs(d.rot)).toBeLessThan(Math.PI / 8);
  });

  it('gives the same decals for the same ground, whatever the view over it', { timeout: SUMS_MS }, () => {
    expect(decals(0, 0, BIG, BIG, 1).map(key)).toEqual(all.map(key));
    const v = views[0]!;
    const here = new Set(decals(3, 2, v.widthL, v.heightL, 1).map(key));
    const moved = decals(3.37, 2.11, v.widthL, v.heightL, 1).map(key);
    const whole = new Set(all.map(key));
    // A decal seen from two places of the camera is the same decal, and each is one of the field's.
    expect(moved.filter((k) => here.has(k)).length).toBeGreaterThan(moved.length / 2);
    for (const k of [...here, ...moved]) expect(whole.has(k), k).toBe(true);
  });

  it('holds no decal that every view over it would miss', { timeout: SUMS_MS }, () => {
    // Every decal of the field whose picture reaches into a view is in that view's list.
    const v = views[2]!;
    const sizes = meta.frames as Record<string, { wL: number; hL: number }>;
    const got = new Set(decals(5, -3, v.widthL, v.heightL, 1).map(key));
    for (const d of all) {
      const s = sizes[d.frame.slice(PART.length + 1)]!;
      const turned = Math.round(d.rot / (Math.PI / 2)) & 1;
      const hw = (turned ? s.hL : s.wL) / 2;
      const hh = (turned ? s.wL : s.hL) / 2;
      const touches = d.x + hw > 5 - v.widthL / 2 && d.x - hw < 5 + v.widthL / 2 && d.y + hh > -3 - v.heightL / 2 && d.y - hh < -3 + v.heightL / 2;
      if (touches) expect(got.has(key(d)), key(d)).toBe(true);
    }
  });

  it('repeats no decal with the tile: the decals of one frame do not stand one period apart', { timeout: SUMS_MS }, () => {
    const period = TILE_L;
    const seen = new Set(all.map((d) => `${d.frame}@${(d.x / period).toFixed(3)},${(d.y / period).toFixed(3)}`));
    let twins = 0;
    for (const d of all) {
      if (seen.has(`${d.frame}@${(d.x / period + 1).toFixed(3)},${(d.y / period).toFixed(3)}`)) twins++;
      if (seen.has(`${d.frame}@${(d.x / period).toFixed(3)},${(d.y / period + 1).toFixed(3)}`)) twins++;
    }
    // Chance alone puts a few of many thousands within a thousandth of a period; a field on the tile's grid would put all.
    expect(twins / all.length).toBeLessThan(0.005);
    // No kind's grid divides the tile or its period.
    for (const kind of DECALS) for (const n of [TILE_L, period]) expect(Math.abs(n / kind.cellL - Math.round(n / kind.cellL))).toBeGreaterThan(0.02);
  });

  it('is thinned by graphics_quality, and only ever by taking decals away', { timeout: SUMS_MS }, () => {
    expect(Object.keys(KEEP).sort()).toEqual(['high', 'low', 'medium']);
    expect(keepShare(settingWord('graphics_quality'))).toBe(KEEP[settingWord('graphics_quality')]);
    const high = new Set(all.map(key));
    const medium = decals(0, 0, BIG, BIG, keepShare('medium')).map(key);
    const low = decals(0, 0, BIG, BIG, keepShare('low')).map(key);
    const mediumSet = new Set(medium);
    for (const k of medium) expect(high.has(k)).toBe(true);
    for (const k of low) expect(mediumSet.has(k)).toBe(true);
    expect(medium.length / all.length).toBeGreaterThan(KEEP.medium! - 0.04);
    expect(medium.length / all.length).toBeLessThan(KEEP.medium! + 0.04);
    expect(low.length / all.length).toBeGreaterThan(KEEP.low! - 0.04);
    expect(low.length / all.length).toBeLessThan(KEEP.low! + 0.04);
    // The base is never thinned.
    expect(floor(0, 0, 30, 30, 'low').filter((p) => p.frame === `${PART}/base`).length).toBe(tiles(0, 0, 30, 30).length);
  });

  it('holds each kind near the share picked for it', { timeout: SUMS_MS }, () => {
    for (const [k, kind] of DECALS.entries()) {
      const cells = (BIG / kind.cellL) ** 2;
      // What lies under another kind's decals is counted with that kind, not with its own frames' kind: it lies at
      // that decal's own place.
      const over = overOf(kind);
      // Counted: the decals whose middle lies in the box (those that only reach into it lie in cells outside it).
      const inside = laidOf(kind).filter((d) => Math.abs(d.x) <= BIG / 2 && Math.abs(d.y) <= BIG / 2);
      // A kind that keeps off the lots (look.ts, `offLots`; row O3352, the lead's ruling of Dec 12, 2026, 6:11 AM MT):
      // its share is the share of its cells that TRY for one, read on today's row without that word
      // (tufts-were.ts, DECALS_ON_LOTS); what the game lays of it is fewer, each one of those, in their order.
      // THE BOUND IS NOT MOVED (the lead's fb74 of 7:38 AM MT, (3)): the row's share within the same step, asked of
      // the tries; WHAT IS LAID is held by a clause of its own, tests/world/floors/off-paving-laid.test.ts (the laid
      // are the tried less exactly those over a picture of paving), and its counts stand in the builder's record.
      const tried = kind.offLots ? TRIED.filter((d) => kind.frames.includes(nameOf(d)) && Math.abs(d.x) <= BIG / 2 && Math.abs(d.y) <= BIG / 2).map((d) => ({ x: d.x, y: d.y, wide: Math.abs(d.sx), high: d.sy })) : undefined;
      if (tried !== undefined) {
        expect(inside.length, kind.name).toBeLessThan(tried.length);
        expect(inside.length, kind.name).toBeGreaterThan(0);
        const keys = tried.map((d) => `${d.x},${d.y}`);
        let at = -1;
        for (const d of inside) { at = keys.indexOf(`${d.x},${d.y}`, at + 1); expect(at, `${kind.name} at ${d.x}, ${d.y}`).toBeGreaterThanOrEqual(0); }
      }
      const mine = (tried ?? inside).filter((d) => !over.has(`${d.x},${d.y}`)).length;
      // A kind that lies in stretches: thick in a share of the larger squares, thin in the others.
      const share = kind.share * (kind.stretchL === undefined ? 1 : (kind.stretchShare ?? 1) + (1 - (kind.stretchShare ?? 1)) * (kind.thin ?? 1));
      expect(mine / cells, kind.name).toBeGreaterThan(share - 0.05);
      expect(mine / cells, kind.name).toBeLessThan(share + 0.05);
      expect(k).toBeLessThan(DECALS.length);
      // In stretches: where its larger squares are thick it lies at `share`, in the others at `share` times `thin`,
      // so its cells' numbers of neighbours differ: the thickest square holds more than the mean, some hold none.
      if (kind.stretchL !== undefined) {
        const per = new Map<string, number>();
        const squares = Math.floor(BIG / 2 / kind.stretchL);
        for (const d of inside) {
          const bx = Math.floor(d.x / kind.stretchL), by = Math.floor(d.y / kind.stretchL);
          if (Math.abs(bx) >= squares || Math.abs(by) >= squares) continue;
          per.set(`${bx},${by}`, (per.get(`${bx},${by}`) ?? 0) + 1);
        }
        const all2 = (2 * squares) ** 2;
        const full = (kind.stretchL / kind.cellL) ** 2 * kind.share;
        const thick = [...per.values()].filter((c) => c > full * 0.75).length;
        // about `stretchShare` of the squares are thick (a decal may sit a little over its square's side)
        expect(thick / all2, kind.name).toBeGreaterThan((kind.stretchShare ?? 1) - 0.12);
        expect(thick / all2, kind.name).toBeLessThan((kind.stretchShare ?? 1) + 0.12);
      }
      // A decal's under-picture lies at its own place.
      if (kind.under) {
        const tops = laidOf(kind);
        const places = new Set(all.filter((d) => kind.under!.includes(nameOf(d))).map((d) => `${d.x},${d.y}`));
        const with1 = tops.filter((d) => places.has(`${d.x},${d.y}`)).length;
        expect(with1 / tops.length, kind.name).toBeGreaterThan((kind.underShare ?? 1) - 0.06);
        expect(with1 / tops.length, kind.name).toBeLessThan((kind.underShare ?? 1) + 0.06);
      }
    }
  });

  it('lays no two of a kind with `apartL` nearer than that, box to box (floor pass 5: the paving lies loosely, never one group on another)', { timeout: SUMS_MS }, () => {
    const sizes = meta.frames as Record<string, { wL: number; hL: number }>;
    const apart = DECALS.filter((k) => k.apartL !== undefined);
    expect(apart.map((k) => k.name)).toContain('paving');
    for (const kind of apart) {
      // Its widest and its highest picture fit in one cell with `apartL`: then only a cell's eight neighbours can lie too near.
      // A kind of lots may hold a lot wider than its cell: the lay looks as many cells each way as its widest lot reaches (layout.ts).
      expect(kind.turns, kind.name).toBe('none');
      if (!kind.lots) {
        for (const f of kind.frames) {
          expect(sizes[f]!.wL + kind.apartL!, f).toBeLessThanOrEqual(kind.cellL);
          expect(sizes[f]!.hL + kind.apartL!, f).toBeLessThanOrEqual(kind.cellL);
        }
      }
      const mine = laidOf(kind);
      expect(mine.length).toBeGreaterThan(1000);
      // By the cell of its middle: every pair within three cells (a middle on a cell's very side may be counted to
      // either cell by the division's rounding; the widest lot reaches into the second cell from its own).
      const cells = new Map<string, typeof mine>();
      for (const d of mine) {
        const k = `${Math.floor(d.x / kind.cellL)},${Math.floor(d.y / kind.cellL)}`;
        cells.set(k, [...(cells.get(k) ?? []), d]);
      }
      let pairs = 0;
      let nearest = Infinity;
      for (const d of mine) {
        const ix = Math.floor(d.x / kind.cellL), iy = Math.floor(d.y / kind.cellL);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            for (const o of cells.get(`${ix + dx},${iy + dy}`) ?? []) {
              if (o === d) continue;
              pairs++;
              // The clear ground between the two boxes: along x or along y, the larger of the two.
              const gx = Math.abs(o.x - d.x) - (o.wide + d.wide) / 2;
              const gy = Math.abs(o.y - d.y) - (o.high + d.high) / 2;
              nearest = Math.min(nearest, Math.max(gx, gy));
            }
          }
        }
      }
      expect(pairs).toBeGreaterThan(1000);
      expect(nearest, kind.name).toBeGreaterThanOrEqual(kind.apartL!);
    }
  });

  it('stands a kind that roams on no grid: its middles lie all over their cells (floor pass 5; before, each worn path lay mid cell)', { timeout: SUMS_MS }, () => {
    const roam = DECALS.filter((k) => k.roam);
    expect(roam.map((k) => k.name).sort()).toEqual(['paving', 'wear']);
    for (const kind of roam) {
      // What lies under another kind's decals lies at that decal's place, not in a cell of this kind.
      const over = overOf(kind);
      const mine = laidOf(kind).filter((d) => !over.has(`${d.x},${d.y}`));
      expect(mine.length).toBeGreaterThan(1000);
      for (const axis of ['x', 'y'] as const) {
        const tenths = new Array<number>(10).fill(0);
        for (const d of mine) {
          const at = d[axis] / kind.cellL;
          tenths[Math.min(9, Math.floor((at - Math.floor(at)) * 10))]!++;
        }
        // Each tenth of the cell's side holds its tenth of the middles, give or take half of it.
        for (const n of tenths) {
          expect(n / mine.length, `${kind.name} ${axis}`).toBeGreaterThan(0.05);
          expect(n / mine.length, `${kind.name} ${axis}`).toBeLessThan(0.15);
        }
      }
    }
  });
});

describe('a Bridge\'s deck: the paving laid denser between the two walls, by script, from the field\'s own take', () => {
  // The lead's word of Dec 4, 2026, 10:00 AM MT, (b): "the kept floor with its paving laid denser on the Bridge's
  // levels by script, no take ... and that no new picture enters the pack for it". Since the ruling of 4:00 PM MT
  // on the sixteenth sheet ("MEND 2 ALONE, at the share shown (each px of the six paving pieces half the way to
  // its piece's own middle colour, alpha untouched, the same laying). ... The share goes into the floor's make.py")
  // the deck is laid from the QUIET TWINS of the field's six pieces, made by make.py from the same take: no take
  // enters, six pieces by script do, and the field's own six stay as they are (PICK, mailed 4:06 PM MT).
  // The Bridge's own walls, by name from the data (BALANCE-feel.md l.306); the stretch along it is the test's alone.
  const half = settingNumber('bridge_width_L') / 2;
  const deck = { y0: -half, y1: half };
  const LONG = 40 * TILE_L;
  const paving = DECALS.find((k) => k.name === 'paving')!;
  // the field's row lies as lots of the six groups' pieces (look.ts, `lots`): a piece is paving too, and so is a joint of two pieces (pieces.py, joints_of; row O2869)
  const isPaving = (d: FloorPart): boolean => { const f = d.frame.slice(PART.length + 1); return paving.frames.includes(f) || DECK['paving']!.frames.includes(f) || paving.frames.some((g) => f.startsWith(`${g}_p`) || f.startsWith(`${g}_j`)); };
  const size = (d: FloorPart): { w: number; h: number } => { const f = (meta.frames as Record<string, { wL: number; hL: number }>)[d.frame.slice(PART.length + 1)]!; return { w: f.wL, h: f.hL }; };
  const onDeck = decals(0, 0, LONG, 4 * half, 1, [], deck);
  const onField = decals(0, 0, LONG, 4 * half, 1);
  const boxesShare = (all: FloorPart[]): number => all.filter((d) => isPaving(d) && Math.abs(d.x) <= LONG / 2 && d.y >= deck.y0 && d.y <= deck.y1).reduce((sum, d) => sum + size(d).w * size(d).h, 0) / (LONG * 2 * half);

  it('is told from the legal ground alone: open along x and walled above and below; no other ground has one', { timeout: SUMS_MS }, () => {
    expect(deckOf({ x0: null, y0: -half, x1: null, y1: half })).toEqual(deck);
    expect(deckOf({ x0: -half, y0: -half, x1: half, y1: half })).toBeUndefined();
    expect(deckOf({ x0: -half, y0: null, x1: half, y1: null })).toBeUndefined();
    expect(deckOf(null)).toBeUndefined();
    expect(deckOf(undefined)).toBeUndefined();
  });

  it('holds more than four times the field\'s paving between the walls, and its groups\' boxes sum to more than the deck', { timeout: SUMS_MS }, () => {
    // B, the lead's ruling of Dec 4, 2026, 11:07 AM MT ("B, AS YOU PICKED, as the working look ... a worn paved way, nearer a deck").
    expect(boxesShare(onDeck)).toBeGreaterThan(4 * boxesShare(onField));
    expect(boxesShare(onDeck)).toBeGreaterThan(1);
  });

  it('lays its courses from the upper wall down, each group with its middle on its own course and in its own cell, and none across a wall\'s line from outside', { timeout: SUMS_MS }, () => {
    // Until the ruling for B this test held that no group lies on another (A: a cell as large as the largest
    // group). B's courses are half a group high, so a group lies on the course before it BY THE LOOK: what is
    // held instead is the order (a group covers only groups of the same course or of one farther up the
    // picture, never one nearer: no stone is cut from below) and the cell (two groups of one course lie a
    // cell apart on the middle, so no two lie on one place).
    const kind = DECK['paving']!;
    const high = kind.cellHL ?? kind.cellL;
    const groups = onDeck.filter(isPaving);
    const mine = groups.filter((d) => d.y >= deck.y0 && d.y <= deck.y1);
    expect(mine.length).toBeGreaterThan(0);
    let before = -Infinity;
    const cells = new Set<string>();
    for (const d of mine) {
      expect(d.y, key(d)).toBeGreaterThanOrEqual(before);
      before = d.y;
      const iy = Math.floor(d.y / high);
      const ix = Math.floor((d.x - (kind.bond && (iy & 1) !== 0 ? kind.cellL / 2 : 0)) / kind.cellL);
      expect(cells.has(`${ix},${iy}`), key(d)).toBe(false);
      cells.add(`${ix},${iy}`);
    }
    // a group of the field's row keeps wholly off the deck; a group of the deck's row has its middle on it
    for (const a of groups) {
      const sa = size(a);
      if (a.y < deck.y0 || a.y > deck.y1) expect(a.y + sa.h / 2 <= deck.y0 || a.y - sa.h / 2 >= deck.y1, key(a)).toBe(true);
    }
  });

  it('mirrors about half of its groups and turns none (a slab\'s side faces lie on its two lower edges)', { timeout: SUMS_MS }, () => {
    const mine = onDeck.filter((d) => isPaving(d) && d.y >= deck.y0 && d.y <= deck.y1);
    const mirrored = mine.filter((d) => d.sx < 0).length / mine.length;
    expect(mirrored).toBeGreaterThan(0.4);
    expect(mirrored).toBeLessThan(0.6);
    expect(mine.every((d) => d.rot === 0)).toBe(true);
  });

  it('brings no new take: every frame on the deck is a frame of the field\'s kinds or the quiet twin of one of its paving pieces, and a kind with no row of its own lies as on the field, but for the kinds that keep off the paving: they keep off the deck', { timeout: SUMS_MS }, () => {
    const known = new Set(DECALS.flatMap((k) => [...k.frames, ...(k.under ?? [])]));
    for (const f of paving.frames) known.add(`${f}${QUIET_TWIN}`);
    for (const kind of Object.values(DECK)) for (const f of [...kind.frames, ...(kind.under ?? [])]) expect(known.has(f), f).toBe(true);
    expect(Object.keys(DECK).every((name) => DECALS.some((k) => k.name === name))).toBe(true);
    // the other kinds (the wear but for the paving's own patches, the stones, the flowers): the same on both
    // (what lies under a group lies at the group's place; under a lot of the field's row, at the lot's)
    const offLots = new Set(DECALS.filter((k) => k.offLots === true).flatMap((k) => k.frames));
    const other = (all: FloorPart[], lots: { x: number; y: number }[]): string[] => {
      const groups = new Set([...all.filter(isPaving), ...lots].map((d) => `${d.x},${d.y}`));
      return all.filter((d) => !isPaving(d) && !groups.has(`${d.x},${d.y}`) && !offLots.has(d.frame.slice(PART.length + 1))).map(key).sort();
    };
    expect(other(onDeck, lotsIn(0, 0, LONG, 4 * half, 'high', deck))).toEqual(other(onField, lotsIn(0, 0, LONG, 4 * half, 'high')));
    // a kind that keeps off the lots (look.ts, `offLots`; row O3352) keeps off the field's lots and, by a Bridge, off
    // the deck's band (layout.ts, lay; stones-off-deck.test.ts, flowers-off-paving.test.ts), so the two grounds
    // differ in it; on both it lays nothing that today's row without that word does not lay (tufts-were.ts)
    const tried = new Set(decalsBy(DECALS_ON_LOTS, 0, 0, LONG, 4 * half, 1).map(key));
    const kept = (all: FloorPart[]): FloorPart[] => all.filter((d) => offLots.has(d.frame.slice(PART.length + 1)));
    expect(kept(onField).length).toBeGreaterThan(0);
    for (const d of [...kept(onDeck), ...kept(onField)]) expect(tried.has(key(d)), key(d)).toBe(true);
  });

  it('lays its paving from the quiet twins alone, piece for piece in the field\'s order, and the field lays none of them', { timeout: SUMS_MS }, () => {
    // The ruling of Dec 4, 2026, 4:00 PM MT: "the same laying".
    expect(DECK['paving']!.frames).toEqual(paving.frames.map((f) => `${f}${QUIET_TWIN}`));
    const twin = (d: FloorPart): boolean => d.frame.endsWith(QUIET_TWIN);
    const between = onDeck.filter((d) => isPaving(d) && d.y >= deck.y0 && d.y <= deck.y1);
    expect(between.length).toBeGreaterThan(0);
    expect(between.every(twin)).toBe(true);
    expect(onDeck.filter((d) => isPaving(d) && (d.y < deck.y0 || d.y > deck.y1)).some(twin)).toBe(false);
    expect(onField.some(twin)).toBe(false);
  });

  it('leaves the field\'s own six paving pieces as they were at 9afb20b0, byte for byte, so the mend can never reach them unseen', { timeout: READ_MS }, () => {
    // The lead's mail of Dec 4, 2026, 4:08 PM MT: "The field's six pieces stay px for px ... One thing to hold: a
    // test that the six field pieces' bytes are the ones of 9afb20b0, so the mend can never reach them unseen."
    // The sha256 of each file as that rev holds it (git show 9afb20b048f4f1142b63452fef45085e91e57fce:<file>).
    const AT_9AFB20B0: Record<string, string> = {
      paving_a: '0225391f77398e9d1f39bae7a52a68ad8abc308ced519eb30bc0493df397861d',
      paving_b: '92a0fcac4db7eaec1c3d602b384e4e7a0fa66439d008d01e1bb9118b822a92aa',
      paving_c: 'c9eeb70d443bd6f5c46f3516047e7c9177c1b2d1e8fe3e74d05ed0fcecb80987',
      paving_d: 'f8a7af12bd6055503fbb811b145e0503dd866a1f04982a62406922dd00369f2d',
      paving_e: 'f10da6f787de01e759d20706b91f0c7855bec12b3b2e3173dc2fbbced39fc5ba',
      paving_f: 'cebfffb7fbac8c3841cd7aa63a5609d835a9af1ad00c1f38129855a20f4a2488',
    };
    expect([...new Set(paving.frames)].sort()).toEqual(Object.keys(AT_9AFB20B0));
    for (const [name, hash] of Object.entries(AT_9AFB20B0)) expect(sha(join(SRC, `${name}.png`)), name).toBe(hash);
    // and the field is laid from them, never from a twin
    expect(paving.frames.some((f) => f.endsWith(QUIET_TWIN))).toBe(false);
  });

  it('a quiet twin is its piece with THE LARGE half the way to the piece\'s own middle colour and THE FINE laid back whole, alpha untouched: read back from the two files', { timeout: READ_MS }, () => {
    // The lead's pick of Dec 5, 2026, 12:51 AM MT on the twenty-fourth sheet: (c). The piece is parted in two by a
    // soft blur (frames.json, quiet.fine_px; laid over the px that hold any paint, so the edge takes no colour from
    // outside): the blur is the large, the piece less its blur the fine. make.py writes what it did (frames.json,
    // "quiet"); this makes the blur anew and reads the two pictures themselves, px for px.
    const quiet = (meta as unknown as { quiet: { share: number; fine_px: number; suffix: string; body_alpha: number; pieces: Record<string, { of: string; middle: number[]; spreadBefore: number; spreadAfter: number }> } }).quiet;
    expect(quiet.suffix).toBe(QUIET_TWIN);
    expect(quiet.share).toBeGreaterThan(0);
    expect(quiet.share).toBeLessThan(1);
    expect(quiet.fine_px).toBeGreaterThan(0);
    expect(Object.keys(quiet.pieces).sort()).toEqual([...new Set(paving.frames)].map((f) => `${f}${QUIET_TWIN}`).sort());
    // scipy.ndimage.gaussian_filter as ground.py calls it: a kernel of int(4 sigma + 0.5) px to each side, the picture
    // mirrored at its edge (a b c | c b a), down the columns and then along the rows.
    const radius = Math.floor(4 * quiet.fine_px + 0.5);
    const kernel: number[] = [];
    for (let k = -radius; k <= radius; k++) kernel.push(Math.exp(-0.5 * k * k / (quiet.fine_px * quiet.fine_px)));
    const sum = kernel.reduce((n, v) => n + v, 0);
    const mirror = (i: number, n: number): number => { let v = i; while (v < 0 || v >= n) v = v < 0 ? -v - 1 : 2 * n - v - 1; return v; };
    const blur = (src: Float64Array, w: number, h: number): Float64Array => {
      const mid = new Float64Array(w * h), out = new Float64Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let k = -radius; k <= radius; k++) v += src[mirror(y + k, h) * w + x]! * kernel[k + radius]!; mid[y * w + x] = v / sum; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let k = -radius; k <= radius; k++) v += mid[y * w + mirror(x + k, w)]! * kernel[k + radius]!; out[y * w + x] = v / sum; }
      return out;
    };
    // numpy's rint: a half goes to the even whole
    const rint = (v: number): number => { const f = Math.floor(v); return v - f === 0.5 ? (f % 2 === 0 ? f : f + 1) : Math.round(v); };
    const LUM = [0.299, 0.587, 0.114];
    for (const [name, row] of Object.entries(quiet.pieces)) {
      expect(`${row.of}${QUIET_TWIN}`).toBe(name);
      const a = decodePng(readFileSync(join(SRC, `${row.of}.png`))) as { width: number; height: number; data: Uint8Array };
      const b = decodePng(readFileSync(join(SRC, `${name}.png`))) as { width: number; height: number; data: Uint8Array };
      expect([b.width, b.height], name).toEqual([a.width, a.height]);
      const frames = meta.frames as Record<string, { wL: number; hL: number }>;
      expect([frames[name]!.wL, frames[name]!.hL], name).toEqual([frames[row.of]!.wL, frames[row.of]!.hL]);
      const w = a.width, h = a.height, n = w * h;
      const paint = new Float64Array(n);
      for (let p = 0; p < n; p++) paint[p] = a.data[p * 4 + 3]! > 0 ? 1 : 0;
      const den = blur(paint, w, h);
      const low: Float64Array[] = [];
      for (let c = 0; c < 3; c++) {
        const ch = new Float64Array(n);
        for (let p = 0; p < n; p++) ch[p] = a.data[p * 4 + c]! * paint[p]!;
        const got = blur(ch, w, h);
        for (let p = 0; p < n; p++) got[p] = got[p]! / Math.max(den[p]!, 1e-6);
        low.push(got);
      }
      let wrong = 0, moved = 0;
      // the ruled way of Dec 4 (each px half the way), for the measure alone: (c) keeps more of the fine step than it
      const ruled = new Float64Array(n * 3), twin = new Float64Array(n * 3), body = new Uint8Array(n);
      for (let p = 0; p < n; p++) {
        if (b.data[p * 4 + 3] !== a.data[p * 4 + 3]) wrong++;
        body[p] = a.data[p * 4 + 3]! >= quiet.body_alpha ? 1 : 0;
        for (let c = 0; c < 3; c++) {
          const was = a.data[p * 4 + c]!, is = b.data[p * 4 + c]!;
          const want = Math.min(255, Math.max(0, row.middle[c]! + (low[c]![p]! - row.middle[c]!) * (1 - quiet.share) + (was - low[c]![p]!)));
          // the file holds the whole number nearest the sum (the blur made anew here may differ from scipy's in its last bits)
          if (Math.abs(is - want) > 0.5 + 1e-6) wrong++;
          if (is !== was) moved++;
          ruled[p * 3 + c] = Math.min(255, Math.max(0, rint(was + (row.middle[c]! - was) * quiet.share)));
          twin[p * 3 + c] = is;
        }
      }
      expect(wrong, name).toBe(0);
      expect(moved, name).toBeGreaterThan(0);
      // the fine step: the mean distance of the luminance between a px of the body and its right and its lower neighbour
      const step = (px: Float64Array): number => {
        const lum = (p: number): number => px[p * 3]! * LUM[0]! + px[p * 3 + 1]! * LUM[1]! + px[p * 3 + 2]! * LUM[2]!;
        let total = 0, count = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const p = y * w + x;
          if (!body[p]) continue;
          if (x + 1 < w && body[p + 1]) { total += Math.abs(lum(p + 1) - lum(p)); count++; }
          if (y + 1 < h && body[p + w]) { total += Math.abs(lum(p + w) - lum(p)); count++; }
        }
        return total / count;
      };
      expect(step(twin), name).toBeGreaterThan(step(ruled));
      // quieter by the measure the sixteenth sheet used: the spread of the luminance of its body, 5th to 95th of a hundred
      expect(row.spreadAfter, name).toBeLessThan(row.spreadBefore);
    }
  });

  it('is the same for the same ground whatever the view over it, and is thinned only by taking decals away', { timeout: SUMS_MS }, () => {
    const v = views[0]!;
    const seen = new Set(onDeck.map(key));
    for (const p of [{ cx: 3.3, cy: -half + 2 }, { cx: -17.9, cy: half - 1 }, { cx: 40.2, cy: 0 }]) {
      for (const d of decals(p.cx, p.cy, v.widthL, v.heightL, 1, [], deck)) expect(seen.has(key(d)), key(d)).toBe(true);
    }
    const medium = decals(0, 0, LONG, 4 * half, keepShare('medium'), [], deck).map(key);
    const low = decals(0, 0, LONG, 4 * half, keepShare('low'), [], deck).map(key);
    for (const k of medium) expect(seen.has(k)).toBe(true);
    const med = new Set(medium);
    for (const k of low) expect(med.has(k)).toBe(true);
    expect(low.length).toBeLessThan(medium.length);
    expect(medium.length).toBeLessThan(onDeck.length);
  });

  it('is laid by the painter of the ground for an item that carries a Bridge\'s legal ground, and for no other', { timeout: SUMS_MS }, () => {
    const v = views[0]!;
    const plain = ground(4, -half + 2, v.widthL, v.heightL);
    const bridge = { ...plain, bounds: { x0: null, y0: -half, x1: null, y1: half } } as WorldItem;
    const yard = { ...plain, bounds: { x0: -half, y0: -half, x1: half, y1: half } } as WorldItem;
    const lay = (item: WorldItem): unknown[][] => { const { sink, pictures } = sinkOf('high'); paintGround(item, sink); return pictures; };
    expect(lay(bridge).map((p) => p[0])).toEqual(floor(4, -half + 2, v.widthL, v.heightL, 'high', deck).map((p) => p.frame));
    expect(lay(yard)).toEqual(lay(plain));
    expect(lay(bridge).length).toBeGreaterThan(lay(plain).length);
  });
});

describe('the painter of the ground', () => {
  afterEach(() => unregisterFloors());

  it('lays one box of the base\'s colour, then the base, then the decals, and changes nothing', { timeout: SUMS_MS }, () => {
    const v = views[0]!;
    const item = ground(4, -2, v.widthL + 1, v.heightL + 1);
    const frozen = JSON.stringify(item);
    const { sink, adds, pictures } = sinkOf('high');
    paintGround(item, sink);
    expect(JSON.stringify(item)).toBe(frozen);
    expect(adds).toEqual([['box', 4, -2, v.widthL + 1 + 2 * TILE_L, v.heightL + 1 + 2 * TILE_L, 0, UNDER, 1]]);
    const want = floor(4, -2, v.widthL + 1, v.heightL + 1, 'high');
    expect(pictures.length).toBe(want.length);
    expect(pictures.map((p) => p[0])).toEqual(want.map((p) => p.frame));
    const bases = pictures.map((p) => p[0] === `${PART}/base`);
    expect(bases.lastIndexOf(true)).toBeLessThan(bases.indexOf(false));
    pictures.forEach((p, i) => expect(p.slice(6)).toEqual([0xffffff, want[i]!.alpha, 0.5, 0.5]));
    // The same item, the same pictures: nothing is kept between two.
    const again = sinkOf('high');
    paintGround(item, again.sink);
    expect(again.pictures).toEqual(pictures);
  });

  it('reads the word of quality from the sink, and the data\'s own word where the sink has none', { timeout: SUMS_MS }, () => {
    const v = views[3]!;
    const item = ground(0, 0, v.widthL, v.heightL);
    const count = (q?: string): number => { const s = sinkOf(q); paintGround(item, s.sink); return s.pictures.length; };
    expect(count()).toBe(count(settingWord('graphics_quality')));
    expect(count('low')).toBeLessThan(count('medium'));
    expect(count('medium')).toBeLessThan(count('high'));
  });

  it('is found by the scene for the ground of land 1 and for a ground with no land once registered, for no other land, and not before', { timeout: SUMS_MS }, () => {
    // the ground's look is the code of the land the level lies in (the scene's SCENE 17); '' where no level stands behind it
    expect(LANDS).toEqual(['LA1', '']);
    const others = ['LA2', 'LA3', 'LA4', 'LA5', 'LA6', 'LA7', 'LA8'];
    for (const land of [...LANDS, ...others]) expect(lookFor('ground', land, ''), land).toBeNull();
    registerFloors();
    for (const land of LANDS) expect(lookFor('ground', land, ''), land).toBe(paintGround);
    // another land's ground keeps the scene's stand-in: no painter of this floor answers for it
    for (const land of others) expect(lookFor('ground', land, ''), land).toBeNull();
    unregisterFloors();
    for (const land of [...LANDS, ...others]) expect(lookFor('ground', land, ''), land).toBeNull();
  });

  it('named for its pack, stays out of the register until the pack stands (under Node none is loaded)', { timeout: READ_MS }, () => {
    paintFloors();
    for (const land of LANDS) expect(lookFor('ground', land, '')).toBeNull();
  });
});

describe('the floor as pixels at game size (LR330 point 1; floor_pixels.py)', () => {
  const file = join(HERE, 'layouts.json');
  const text = `${JSON.stringify(layouts(), null, 1)}\n`;
  if (process.env.FLOORS_WRITE) writeFileSync(file, text);

  it('layouts.json is what the layout gives today', { timeout: READ_MS }, () => {
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it('the readings were made from these layouts and these pictures, and they pass', { timeout: READ_MS }, () => {
    const r = JSON.parse(readFileSync(join(HERE, 'readings.json'), 'utf8')) as {
      pass: boolean; layouts_sha256: string; frames_sha256: Record<string, string>; base_repeat?: boolean;
      floor: Record<string, { seam_base_alone: { pass: boolean; lines: number }; seam_with_decals: { pass: boolean; lines: number } }>;
      tile: { join: { pass: boolean; lines: unknown[] }; repeat: { pass: boolean; largest: number } };
      dummies: Record<string, { found?: boolean }>;
    };
    expect(r.layouts_sha256).toBe(sha(file));
    for (const [name, hash] of Object.entries(meta.files)) expect(r.frames_sha256[name], name).toBe(hash);
    // FLOOR 11: the readings were made of the lay the part's own file names: the base one repeating picture (its
    // "repeat", which the packer carries to the sheet and the loader to how the sheet is read past its edge)
    const base = (JSON.parse(readFileSync(join(SRC, 'part.json'), 'utf8')) as { frames: { name: string; alone?: boolean; opaque?: boolean; repeat?: boolean }[] }).frames.find((f) => f.name === 'base');
    expect(base).toMatchObject({ alone: true, opaque: true, repeat: true });
    expect(r.base_repeat).toBe(true);
    expect(r.pass).toBe(true);
    const names = Object.keys(r.floor);
    for (const w of FOUR) expect(names.some((n) => n.startsWith(`${w}-`)), w).toBe(true);
    let lines = 0;
    for (const v of Object.values(r.floor)) {
      // The base alone is the test (floor_pixels.py, SEAM). With the decals on the same must pass too; but since
      // floor pass 4 its dummy (the unjoined take 9 with the decals on) is not found by the meter, so this line
      // is a weak check and no proof: it can tell a floor that fails, and nothing shows it would (the todo below).
      expect(v.seam_base_alone.pass).toBe(true);
      expect(v.seam_with_decals.pass).toBe(true);
      lines += v.seam_base_alone.lines;
    }
    expect(lines).toBeGreaterThan(8);
    // The tile's own two joins and its largest landmark.
    expect(r.tile.join.pass).toBe(true);
    expect(r.tile.join.lines.length).toBe(2);
    expect(r.tile.repeat.pass).toBe(true);
    // A test that cannot fail proves nothing: every dummy was found. Five stand; the sixth of floor pass 3 (the
    // tool's take 9 laid without its join, with the decals on) is owed by name in the todo below, not gone.
    const found = Object.values(r.dummies).map((d) => d.found);
    expect(found.length).toBeGreaterThanOrEqual(5);
    expect(found.every((f) => f === true)).toBe(true);
  });

  // OWED (the lead's order of Dec 3, 2026, 8:25 AM MT): since floor pass 4 (7e4a9726) the seam's meter no longer
  // finds the unjoined take 9 once the decals lie on it (found false: its fine rank 0.98 lies under its bound,
  // the lead's reading on WORLD 5 a126f7e6), so that dummy was taken out of floor_pixels.py and the line
  // `seam_with_decals.pass` above has no dummy of its own.
  // PAID at FLOOR 8 (Dec 3, 2026): floor_pixels.py holds a second seam meter that reads only the base well clear
  // of the decals (`seam_local`), and the dummy is back, in each of the four windows. The line above that reads
  // `seam_with_decals.pass` stays as it is; this holds the new meter and its dummy.
  it('a meter that tells the tool\'s take 9 laid without its join with the decals on: the sixth dummy, a seam must be found', { timeout: READ_MS }, () => {
    interface Line { axis: string; at: number; read: boolean; step: number; bound: number; pass: boolean }
    interface Size { one_tile_apart: number; any_other_two_most: number; found: boolean }
    interface Strips { period_px: number; x?: Record<string, Size> & { strip_px: [number, number] }; y?: Record<string, Size> & { strip_px: [number, number] } }
    const r = JSON.parse(readFileSync(join(HERE, 'readings.json'), 'utf8')) as {
      floor: Record<string, { seam_with_decals_local: { pass: boolean; lines: number }; seam_with_decals_local_lines: Line[]; strips_with_decals?: Strips }>;
      dummies: Record<string, { found: boolean; windows?: Record<string, Record<string, { found: boolean; lines?: Line[] }>> }>;
      mirrored_reading: Record<string, { strips_one_tile_apart: Strips; fold: Record<string, Record<string, { found: boolean }>> }>;
    };
    interface Lay { width: number; height: number; pxPerL: number; cx: number; cy: number; tileL: number; quality: string }
    const lays = (JSON.parse(text) as { layouts: Record<string, Lay> }).layouts;
    // the kept floor, with the decals on, in every layout: every tile line is read and none is a seam
    expect(Object.keys(r.floor).sort()).toEqual(Object.keys(lays).sort());
    for (const [name, v] of Object.entries(r.floor)) {
      expect(v.seam_with_decals_local.pass, name).toBe(true);
      expect(v.seam_with_decals_local.lines, name).toBeGreaterThan(0);
      expect(v.seam_with_decals_local_lines).toHaveLength(v.seam_with_decals_local.lines);
      for (const l of v.seam_with_decals_local_lines) { expect(l.read, `${name} ${l.axis} ${l.at}`).toBe(true); expect(l.step, `${name} ${l.axis} ${l.at}`).toBeLessThanOrEqual(l.bound); }
    }
    // six dummies now, every one found (the older line above asks for five or more and is not touched)
    expect(Object.keys(r.dummies)).toHaveLength(6);
    const sixth = Object.entries(r.dummies).filter(([k]) => k.includes('hard seam'));
    expect(sixth).toHaveLength(1);
    expect(sixth[0]![1].found).toBe(true);
    // LR330, point 1: "a dummy with a hard seam is in the set and every reader must find it": in each of the
    // four windows, by the seam meter (the take and a slope) and by the strips (the take)
    const windows = sixth[0]![1].windows!;
    const corner = Object.entries(lays).filter(([, l]) => l.cx === 0 && l.cy === 0 && l.quality === 'high').map(([n]) => n);
    expect(Object.keys(windows).sort()).toEqual(corner.sort());
    expect(new Set(corner.map((n) => `${lays[n]!.width}x${lays[n]!.height}`)).size).toBe(FOUR.length);
    for (const [name, readers] of Object.entries(windows)) {
      expect(Object.keys(readers), name).toHaveLength(3);
      for (const [reader, got] of Object.entries(readers)) expect(got.found, `${name}: ${reader}`).toBe(true);
      // found by a line that reads over its bound, not by a line that could not be read
      for (const got of Object.values(readers)) for (const l of got.lines ?? []) { expect(l.read).toBe(true); expect(l.step).toBeGreaterThan(l.bound); }
    }
    // STRIPS (the manager's BUILD-32, 2 (k)): the two strips one tile apart are read in each of the four windows
    // with the decals on. It is a reading and no pass line (floor_pixels.py, STRIPS): what is held here is that
    // it was read, on strips of the window's own pixels, and what it says is in readings.json for every window.
    for (const name of corner) {
      const st = r.floor[name]!.strips_with_decals!;
      const lay = lays[name]!;
      expect(st.period_px, name).toBe(Math.round(lay.tileL * lay.pxPerL));
      expect(st.x !== undefined || st.y !== undefined, name).toBe(true);
      if (st.x) expect(st.x.strip_px).toEqual([lay.width - st.period_px, lay.height]);
      if (st.y) expect(st.y.strip_px).toEqual([lay.width, lay.height - st.period_px]);
      // the same floor laid mirrored was read the same way (the lead's order of 3:07 PM MT)
      expect(r.mirrored_reading[name]!.strips_one_tile_apart.period_px, name).toBe(st.period_px);
      expect(Object.keys(r.mirrored_reading[name]!.fold).length, name).toBeGreaterThan(0);
    }
  });
});
