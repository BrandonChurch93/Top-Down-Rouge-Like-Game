// The field of LA1 (work/SAMPLE-MAP.md 3.2, P3; LR330 point 1): laid behind the scene's row `ground`,
// mirrored and repeated, never stretched; the decals fixed to the ground and thinned first by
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
import { LAYERS, PACK, PART, TILE_L, UNDER, decals, floor, keepShare, tiles, type FloorPart } from '../../../src/world/floors/layout';
import { DECALS, KEEP, SECOND_LAYER } from '../../../src/world/floors/look';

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
          window: v.name, width: v.width, height: v.height, pxPerL: round(v.pxPerL), cx: round(p.cx), cy: round(p.cy), tileL: TILE_L, quality, layers: LAYERS.map((l) => ({ ox: round(l.ox), oy: round(l.oy), alpha: l.alpha })),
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
  it('frames.json and part.json are as make.py makes them from the files as they are now', () => {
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
      const size = (meta.frames as Record<string, { px: number[]; wL: number; hL: number }>)[f.name]!;
      expect([head.readUInt32BE(16), head.readUInt32BE(20)], f.file).toEqual(size.px);
      expect(size.wL).toBeCloseTo(size.px[0]! / meta.pxPerL, 5);
      expect(size.hL).toBeCloseTo(size.px[1]! / meta.pxPerL, 5);
    }
    expect(part.frames.find((f) => f.name === 'base')).toMatchObject({ alone: true, opaque: true });
    for (const [name, hash] of Object.entries(meta.originals)) expect(sha(join(SRC, name)), name).toBe(hash);
  });

  it('is never drawn larger than it was painted, in any of the four windows', () => {
    for (const v of views) expect(meta.pxPerL, v.name).toBeGreaterThanOrEqual(v.pxPerL - 1e-6);
    expect(Math.max(...views.map((v) => v.pxPerL))).toBeCloseTo(meta.pxPerL, 4);
    expect(TILE_L).toBeCloseTo(meta.frames.base.px[0] / meta.pxPerL, 5);
  });
});

describe('the base: mirrored and repeated, never stretched', () => {
  it('covers the view in every window with each layer, each tile at its own size, each neighbour its mirror image', () => {
    for (const v of views) {
      for (const p of PLACES) {
        const all = tiles(p.cx, p.cy, v.widthL, v.heightL);
        let seen = 0;
        for (const layer of LAYERS) {
          const mine = all.filter((t) => t.alpha === layer.alpha);
          seen += mine.length;
          const ix = (t: FloorPart): number => Math.round((t.x - layer.ox) / TILE_L - 0.5);
          const iy = (t: FloorPart): number => Math.round((t.y - layer.oy) / TILE_L - 0.5);
          const at = new Map(mine.map((t) => [`${ix(t)},${iy(t)}`, t]));
          expect(at.size).toBe(mine.length);
          for (const t of mine) {
            expect(Math.abs(t.sx)).toBe(TILE_L);
            expect(Math.abs(t.sy)).toBe(TILE_L);
            expect(t.rot).toBe(0);
            const right = at.get(`${ix(t) + 1},${iy(t)}`);
            const below = at.get(`${ix(t)},${iy(t) + 1}`);
            if (right) expect(Math.sign(right.sx)).toBe(-Math.sign(t.sx));
            if (right) expect(Math.sign(right.sy)).toBe(Math.sign(t.sy));
            if (below) expect(Math.sign(below.sy)).toBe(-Math.sign(t.sy));
            if (below) expect(Math.sign(below.sx)).toBe(Math.sign(t.sx));
          }
          // The four corners of the view lie in a tile of this layer.
          for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
            const x = p.cx + (dx * v.widthL) / 2 - layer.ox;
            const y = p.cy + (dy * v.heightL) / 2 - layer.oy;
            expect(at.has(`${Math.floor(x / TILE_L)},${Math.floor(y / TILE_L)}`), `${v.name} ${p.tag}`).toBe(true);
          }
        }
        expect(seen).toBe(all.length);
      }
    }
  });

  it('lies in two layers whose edges never meet: the first whole, the second moved and part clear', () => {
    expect(LAYERS.length).toBe(2);
    expect(LAYERS[0]).toEqual({ ox: 0, oy: 0, alpha: 1 });
    expect(LAYERS[1]!.alpha).toBe(SECOND_LAYER.alpha);
    expect(LAYERS[1]!.alpha).toBeGreaterThan(0);
    expect(LAYERS[1]!.alpha).toBeLessThan(1);
    for (const o of [LAYERS[1]!.ox, LAYERS[1]!.oy]) {
      const share = o / TILE_L;
      // An edge of the second layer is no edge and no middle of the first.
      expect(Math.abs(share - Math.round(share * 2) / 2)).toBeGreaterThan(0.1);
    }
    expect(Math.abs(LAYERS[1]!.ox - LAYERS[1]!.oy)).toBeGreaterThan(0.1 * TILE_L);
    // The first tile laid is whole: nothing shows through the base but where two tiles meet between two pixels.
    expect(tiles(0, 0, 10, 10)[0]!.alpha).toBe(1);
  });
});

describe('the decals: fixed to the ground, never on the tile\'s grid, thinned first', () => {
  const BIG = 40 * TILE_L;
  const all = decals(0, 0, BIG, BIG, 1);

  it('lays each at the size it was made, turned as its kind allows: any angle, quarter turns or not at all', () => {
    expect(all.length).toBeGreaterThan(1000);
    const sizes = meta.frames as Record<string, { wL: number; hL: number }>;
    for (const d of all) {
      const size = sizes[d.frame.slice(PART.length + 1)]!;
      expect(d.frame.startsWith(`${PART}/`)).toBe(true);
      expect(Math.abs(d.sx)).toBe(size.wL);
      expect(d.sy).toBe(size.hL);
      const kind = DECALS.find((k) => k.frames.includes(d.frame.slice(PART.length + 1)))!;
      if (kind.turns === 'quarter') expect(Math.abs((d.rot / (Math.PI / 2)) % 1)).toBe(0);
      if (kind.turns === 'none') expect(d.rot).toBe(0);
      expect(d.rot).toBeGreaterThanOrEqual(0);
      expect(d.rot).toBeLessThan(2 * Math.PI);
    }
    // A patch with no side to it lies at many angles, so the patches do not line up with the screen.
    const loose = all.filter((d) => d.frame.includes('earth'));
    expect(new Set(loose.map((d) => d.rot)).size).toBeGreaterThan(100);
    for (const kind of DECALS) for (const f of kind.frames) expect(sizes[f], f).toBeDefined();
    // What was painted with a side to it (a stone's lit top, a flower's stem) is mirrored only, never turned.
    const upright = all.filter((d) => d.frame.includes('flowers') || d.frame.includes('stones'));
    expect(upright.length).toBeGreaterThan(0);
    for (const d of upright) expect(d.rot).toBe(0);
  });

  it('gives the same decals for the same ground, whatever the view over it', () => {
    expect(decals(0, 0, BIG, BIG, 1).map(key)).toEqual(all.map(key));
    const v = views[0]!;
    const here = new Set(decals(3, 2, v.widthL, v.heightL, 1).map(key));
    const moved = decals(3.37, 2.11, v.widthL, v.heightL, 1).map(key);
    const whole = new Set(all.map(key));
    // A decal seen from two places of the camera is the same decal, and each is one of the field's.
    expect(moved.filter((k) => here.has(k)).length).toBeGreaterThan(moved.length / 2);
    for (const k of [...here, ...moved]) expect(whole.has(k), k).toBe(true);
  });

  it('holds no decal that every view over it would miss', () => {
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

  it('repeats no decal with the tile: the decals of one frame do not stand one period apart', () => {
    const period = 2 * TILE_L;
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

  it('is thinned by graphics_quality, and only ever by taking decals away', () => {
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

  it('holds each kind near the share picked for it', () => {
    for (const [k, kind] of DECALS.entries()) {
      const cells = (BIG / kind.cellL) ** 2;
      // What lies under another kind's decals is counted with that kind, not with its own frames' kind.
      let under = 0;
      for (const over of DECALS) {
        if (!over.under?.some((f) => kind.frames.includes(f))) continue;
        under += (BIG / over.cellL) ** 2 * over.share * (over.underShare ?? 1);
      }
      const mine = all.filter((d) => kind.frames.includes(d.frame.slice(PART.length + 1))).length - under;
      expect(mine / cells, kind.name).toBeGreaterThan(kind.share - 0.05);
      expect(mine / cells, kind.name).toBeLessThan(kind.share + 0.05);
      expect(k).toBeLessThan(DECALS.length);
      // A decal's under-picture lies at its own place.
      if (kind.under) {
        const tops = all.filter((d) => kind.frames.includes(d.frame.slice(PART.length + 1)));
        const places = new Set(all.filter((d) => kind.under!.includes(d.frame.slice(PART.length + 1))).map((d) => `${d.x},${d.y}`));
        const with1 = tops.filter((d) => places.has(`${d.x},${d.y}`)).length;
        expect(with1 / tops.length, kind.name).toBeGreaterThan((kind.underShare ?? 1) - 0.06);
        expect(with1 / tops.length, kind.name).toBeLessThan((kind.underShare ?? 1) + 0.06);
      }
    }
  });
});

describe('the painter of the ground', () => {
  afterEach(() => unregisterFloors());

  it('lays one box of the base\'s colour, then the base, then the decals, and changes nothing', () => {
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

  it('reads the word of quality from the sink, and the data\'s own word where the sink has none', () => {
    const v = views[3]!;
    const item = ground(0, 0, v.widthL, v.heightL);
    const count = (q?: string): number => { const s = sinkOf(q); paintGround(item, s.sink); return s.pictures.length; };
    expect(count()).toBe(count(settingWord('graphics_quality')));
    expect(count('low')).toBeLessThan(count('medium'));
    expect(count('medium')).toBeLessThan(count('high'));
  });

  it('is found by the scene for the ground of land 1 and for a ground with no land once registered, for no other land, and not before', () => {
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

  it('named for its pack, stays out of the register until the pack stands (under Node none is loaded)', () => {
    paintFloors();
    for (const land of LANDS) expect(lookFor('ground', land, '')).toBeNull();
  });
});

describe('the floor as pixels at game size (LR330 point 1; floor_pixels.py)', () => {
  const file = join(HERE, 'layouts.json');
  const text = `${JSON.stringify(layouts(), null, 1)}\n`;
  if (process.env.FLOORS_WRITE) writeFileSync(file, text);

  it('layouts.json is what the layout gives today', () => {
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it('the readings were made from these layouts and these pictures, and they pass', () => {
    const r = JSON.parse(readFileSync(join(HERE, 'readings.json'), 'utf8')) as {
      pass: boolean; layouts_sha256: string; frames_sha256: Record<string, string>;
      floor: Record<string, { seam_base_alone: { pass: boolean; lines: number }; seam_with_decals: { pass: boolean; lines: number }; repeat: { pass: boolean; lines: number } }>;
      dummies: Record<string, { found?: boolean }>;
    };
    expect(r.layouts_sha256).toBe(sha(file));
    for (const [name, hash] of Object.entries(meta.files)) expect(r.frames_sha256[name], name).toBe(hash);
    expect(r.pass).toBe(true);
    const names = Object.keys(r.floor);
    for (const w of FOUR) expect(names.some((n) => n.startsWith(`${w}-`)), w).toBe(true);
    let lines = 0;
    for (const v of Object.values(r.floor)) {
      expect(v.seam_base_alone.pass).toBe(true);
      expect(v.seam_with_decals.pass).toBe(true);
      expect(v.repeat.pass).toBe(true);
      lines += v.seam_base_alone.lines;
    }
    expect(lines).toBeGreaterThan(8);
    // A test that cannot fail proves nothing: both dummies were found.
    const found = Object.values(r.dummies).map((d) => d.found).filter((f) => f !== undefined);
    expect(found).toEqual([true, true, true, true]);
  });
});
