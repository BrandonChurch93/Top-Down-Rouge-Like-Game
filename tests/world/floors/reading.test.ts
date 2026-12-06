// The packet of the blind reading (game-plan/LEAD-RULINGS.md l.417, LR330 (1), Proof 1: "read by three blind
// readers who mark any line or repeat they see; a dummy with a hard seam is in the set and every reader must
// find it, or the reading does not count"; the lead's order of Dec 3, 2026, 4:12 PM MT: eight pictures at full
// size with the decals on, no label, in a shuffled order, the key apart). This file gives the eight layouts
// (the very pictures the painter lays at eight places of the field) to `assets-src/floor-la1/reading_packet.py`,
// which draws them, and holds the key that script wrote to the layouts as they are today.
//
// TWO PACKETS. The first (4:12 PM MT) showed the floor as it lay then, each tile a picture of its own, and its
// dummy was the tool's take 9 laid without its join; it stays as the record of the first reading. The second
// (the lead's order of Dec 3, 2026, 8:14 PM MT, the manager's BUILD-36B) shows the MENDED floor, the base one
// repeating picture, at eight new places, shuffled by a new seed, and its dummy is the mended floor itself with
// a HARD seam planted in it: "a straight cut where the picture does not carry on (a shift of part of a tile, not
// a soft step of tone) ... keep every planted seam at least a quarter of the window from its edges".
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/settings';
import { LAYERS, PAINTED_L, decals, keepShare, lotsIn, tiles } from '../../../src/world/floors/layout';
import { READ_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const HERE = import.meta.dirname;
const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');
const windows = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
const round = (v: number): number => Math.round(v * 1e6) / 1e6;
const FRAMES = JSON.parse(readFileSync(join(ROOT, 'src', 'world', 'floors', 'frames.json'), 'utf8')) as { pxPerL: number; frames: Record<string, { px: [number, number]; box: [number, number, number, number] }> };

interface Place { readonly lay: 'plain' | 'mirrored' | 'dummy'; readonly window: string; readonly cx: number; readonly cy: number; readonly part?: { readonly at: readonly [number, number] } }

// The eight pictures the lead ordered: which lay, which window, and where the camera stands. The places are
// PICKS of the packet alone (no number of the game; the Open Field of LA1.1 is endless, GAME-PLAN-systems.md
// section 9): eight different places, none on a tile line by design.
const FIRST: readonly Place[] = [
  { lay: 'plain', window: 'wide', cx: 3.7, cy: -2.9 },
  { lay: 'plain', window: 'ipad', cx: -14.2, cy: 8.6 },
  { lay: 'plain', window: 'phoneUpright', cx: 21.4, cy: 17.3 },
  { lay: 'plain', window: 'phoneSideways', cx: -9.5, cy: -19.8 },
  { lay: 'mirrored', window: 'wide', cx: 16.9, cy: -11.2 },
  { lay: 'mirrored', window: 'phoneUpright', cx: -23.6, cy: 4.4 },
  { lay: 'dummy', window: 'wide', cx: 8.3, cy: 24.1 },
  { lay: 'dummy', window: 'phoneUpright', cx: -4.8, cy: -27.5 },
];
// The second packet: eight new places (PICKS of the packet alone, as above). A dummy's `part.at`: where the
// middle of its shifted part lies, as shares of the window's width and height (a PICK of the packet). The two
// dummies' places were chosen among 48 tried (24 a window, none with a tile line within 120 px of a side) for
// how much of the part's sides the floor's decals leave bare.
const SECOND: readonly Place[] = [
  { lay: 'plain', window: 'wide', cx: -18.6, cy: 13.4 },
  { lay: 'plain', window: 'ipad', cx: 26.3, cy: -6.1 },
  { lay: 'plain', window: 'phoneUpright', cx: -7.9, cy: -15.7 },
  { lay: 'plain', window: 'phoneSideways', cx: 12.8, cy: 21.9 },
  { lay: 'mirrored', window: 'wide', cx: -29.4, cy: -8.3 },
  { lay: 'mirrored', window: 'phoneUpright', cx: 31.2, cy: 10.6 },
  { lay: 'dummy', window: 'wide', cx: -17, cy: -28.4, part: { at: [0.56, 0.5] } },
  { lay: 'dummy', window: 'phoneUpright', cx: -28.6, cy: -24.8, part: { at: [0.5, 0.57] } },
];
// PICKS of the second packet's dummy (the lead's order of 8:14 PM MT asks for "a shift of part of a tile"): the
// part is a square of this share of a tile's side, and the ground in it is the ground as it lies this share of
// a tile away, each way (whole pixels of the window, so the part is the very picture, moved).
const PART_SIDE_TILES = 0.5;
const PART_SHIFT_TILES = [0.31, -0.27] as const;
/** The least share of a window between a planted seam and each edge of the window (the lead's order: "at least a quarter"). */
const FROM_EDGE = 0.25;
/** PICKS: the least share of each planted seam, and of the four together, that shows the bare base (no decal's faintest rim over it). */
const BARE_EACH = 1 / 3;
const BARE_ALL = 0.5;
/** The reader's rule of counting (the lead, 4:28 PM MT): a mark finds a line within this many pixels. */
const MARK_PX = 40;

/**
 * THE LAY THE READERS READ: both packets show the base at the side it was painted for (frames.json, `tileL`), as
 * the game laid it on the days of the readings. Since the lead's ruling of Dec 6, 2026, 7:23 AM MT the game lays
 * the base denser (look.ts, BASE_LAY); the packets stay the record of what was read and are held to THAT lay, the
 * decals as the game lays them today. The denser lay has had no blind reading.
 */
const READ_L = PAINTED_L;

const PACKETS = [
  { number: 1, pictures: FIRST, layouts: 'reading_layouts.json', key: 'reading-key.json', names: 'reading-' },
  { number: 2, pictures: SECOND, layouts: 'reading_layouts_2.json', key: 'reading-2-key.json', names: 'reading-2-' },
] as const;
const BUILD_SEED = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { seed: number }).seed;

function layouts(pictures: readonly Place[]): unknown {
  return {
    made_by: 'tests/world/floors/reading.test.ts (FLOORS_WRITE=1 npx vitest run tests/world/floors/reading.test.ts)',
    pictures: pictures.map((p) => {
      const w = windows[p.window]!;
      const v = visibleArea(w.width, w.height, rule);
      const side = Math.round(PART_SIDE_TILES * READ_L * v.pxPerL);
      const x0 = Math.round(p.part ? p.part.at[0] * w.width - side / 2 : 0), y0 = Math.round(p.part ? p.part.at[1] * w.height - side / 2 : 0);
      return {
        lay: p.lay, window: p.window, width: w.width, height: w.height, pxPerL: round(v.pxPerL), cx: p.cx, cy: p.cy, tileL: READ_L, mirrored: false, quality: 'high',
        ...(p.part ? { planted: { x0, y0, x1: x0 + side, y1: y0 + side, shift_px: PART_SHIFT_TILES.map((t) => Math.round(t * READ_L * v.pxPerL)) } } : {}),
        layers: LAYERS.map((l) => ({ ox: round(l.ox), oy: round(l.oy), alpha: l.alpha })),
        parts: decals(p.cx, p.cy, v.widthL, v.heightL, keepShare('high'), tiles(p.cx, p.cy, v.widthL, v.heightL, [], READ_L)).map((q) => ({ frame: q.frame, x: round(q.x), y: round(q.y), sx: round(q.sx), sy: round(q.sy), rot: round(q.rot), alpha: q.alpha })),
      };
    }),
  };
}

interface Row {
  name: string; lay: string; window: string; width: number; height: number; cx: number; cy: number; tile_px: number; lines_x_px: number[]; lines_y_px: number[]; steps_x: number[]; steps_y: number[]; sha256: string;
  floor_lines_x_px?: number[]; floor_lines_y_px?: number[]; bare_x?: number[]; bare_y?: number[];
}
interface Key { layouts_sha256: string; seed: number; packet?: number; base_repeat?: boolean; pictures: Row[] }

describe.each(PACKETS)('packet $number of the blind reading (LR330 (1), Proof 1; reading_packet.py)', (packet) => {
  const PICTURES = packet.pictures;
  const file = join(HERE, packet.layouts);
  // THE PAVING THE READERS READ: the six painted groups, each whole. Since the lead's ruling of Dec 6, 2026,
  // 10:18 AM MT the game lays lots of the groups' pieces in their place (look.ts, `lots`); like the base's side
  // (READ_L) the packets stay the record of what was read: the file is no longer written again, its sha stands in
  // the key, and it is held to today's lay in everything but the paving. The lots have had no blind reading.
  // THE SIDES THE READERS READ (the mend of the stretch, Dec 6, 2026; the lead's word of 3:44 PM MT): a decal was
  // then drawn at the sides of its FILE, where the pack keeps the box of its paint, so each lay 0.5 to 6.9 of 100
  // larger than painted; today it lies at the sides of that box (frames.json, `box`). THIS TEST IS NARROWER SINCE
  // THEN AND SAYS SO: it no longer holds the record's parts EQUAL to today's. It holds, of every part of today but
  // the paving: the same frame, turn and alpha in the record, no farther from its place than half the clear margin
  // of its file (a decal that keeps inside its cell lies by its sides), and the record's sides larger than today's by
  // its file's sides over its box's. What the record holds more are decals whose middle lay outside the window and
  // which reached into it only by their file's clear margin. The stretched decals have had the two readings; the
  // decals as painted have had none.
  const key = (): Key => JSON.parse(readFileSync(join(ROOT, 'assets-src', 'floor-la1', 'proof', packet.key), 'utf8')) as Key;

  it(`${packet.layouts} is the lay that was read: but for the paving (then the six groups, each whole) and the decals' sides (then their files', today their paint's) it is what the layout gives today`, { timeout: READ_MS }, () => {
    expect(existsSync(file)).toBe(true);
    type Part = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number };
    type Picture = { window: string; cx: number; cy: number; parts: Part[] };
    const record = (JSON.parse(readFileSync(file, 'utf8')) as { made_by: string; pictures: Picture[] });
    const today = layouts(PICTURES) as { made_by: string; pictures: Picture[] };
    expect(record.made_by).toBe(today.made_by);
    expect(record.pictures).toHaveLength(today.pictures.length);
    const paved = (q: Part): boolean => q.frame.includes('/paving_');
    const at = (q: { x: number; y: number }): string => `${round(q.x)},${round(q.y)}`;
    const sides = (q: Part): { file: readonly [number, number]; kept: readonly [number, number] } => {
      const f = FRAMES.frames[q.frame.split('/')[1]!]!;
      return { file: f.px, kept: [f.box[2] - f.box[0], f.box[3] - f.box[1]] };
    };
    let groups = 0, held = 0, smaller = 0;
    for (const [i, was] of record.pictures.entries()) {
      const now = today.pictures[i]!;
      expect({ ...was, parts: 0 }).toEqual({ ...now, parts: 0 });
      // the record: a group, and what lies under it at its own place; today: a lot's pieces, and what lies under the lot at the lot's place
      const whole = new Set(was.parts.filter(paved).map(at));
      const w = windows[now.window]!;
      const v = visibleArea(w.width, w.height, rule);
      const lots = new Set(lotsIn(now.cx, now.cy, v.widthL, v.heightL, 'high').map(at));
      for (const q of was.parts.filter(paved)) expect(q.frame, q.frame).toMatch(/\/paving_[a-z]$/);
      const then = was.parts.filter((q) => !paved(q) && !whole.has(at(q)));
      const here = now.parts.filter((q) => !paved(q) && !lots.has(at(q)));
      const met = new Set<number>();
      for (const q of here) {
        const { file: px, kept } = sides(q);
        // half the clear margin of its file, in L, each way (and the rounding of the record's sixth place)
        const nearX = (px[0] - kept[0]) / FRAMES.pxPerL / 2 + 2e-6, nearY = (px[1] - kept[1]) / FRAMES.pxPerL / 2 + 2e-6;
        // turned any way, a decal's box in its cell is its sides turned: no farther than both margins together
        const near = Math.hypot(nearX, nearY);
        const k = then.findIndex((r, j) => !met.has(j) && r.frame === q.frame && r.rot === q.rot && r.alpha === q.alpha && Math.hypot(r.x - q.x, r.y - q.y) <= near);
        expect(k, `${now.window} ${q.frame} at ${at(q)}`).toBeGreaterThanOrEqual(0);
        met.add(k);
        const r = then[k]!;
        expect(Math.abs(r.sx) / Math.abs(q.sx), q.frame).toBeCloseTo(px[0] / kept[0], 4);
        expect(r.sy / q.sy, q.frame).toBeCloseTo(px[1] / kept[1], 4);
        expect(Math.sign(r.sx)).toBe(Math.sign(q.sx));
        if (px[0] > kept[0] || px[1] > kept[1]) smaller++;
        held++;
      }
      // what the record holds more: its middle outside the window, in reach of it only by its file's sides
      for (const [j, r] of then.entries()) {
        if (met.has(j)) continue;
        expect(Math.abs(r.x - now.cx) > v.widthL / 2 || Math.abs(r.y - now.cy) > v.heightL / 2, `${now.window} ${r.frame} at ${at(r)}`).toBe(true);
      }
      expect(then.length - here.length, now.window).toBeGreaterThanOrEqual(0);
      groups += whole.size;
      expect(lots.size).toBeGreaterThan(0);
    }
    expect(groups).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(0);
    expect(smaller).toBeGreaterThan(0);
  });

  it('holds the eight pictures the lead ordered, each at its own place', { timeout: READ_MS }, () => {
    const count = (lay: string, window?: string): number => PICTURES.filter((p) => p.lay === lay && (window === undefined || p.window === window)).length;
    expect(PICTURES).toHaveLength(8);
    for (const w of ['wide', 'ipad', 'phoneUpright', 'phoneSideways']) expect(count('plain', w), w).toBe(1);
    for (const lay of ['mirrored', 'dummy']) for (const w of ['wide', 'phoneUpright']) expect(count(lay, w), `${lay} ${w}`).toBe(1);
    // no two places of the two packets show the same ground: no two are a whole number of tiles apart, each way
    const all = PACKETS.flatMap((q) => (q.number <= packet.number ? [...q.pictures] : []));
    expect(new Set(all.map((p) => `${p.cx},${p.cy}`)).size).toBe(all.length);
    for (const a of PICTURES) for (const b of all) {
      if (a === b) continue;
      const off = (d: number): number => Math.abs(d / READ_L - Math.round(d / READ_L));
      expect(off(a.cx - b.cx) > 0.01 || off(a.cy - b.cy) > 0.01, `${a.cx},${a.cy} and ${b.cx},${b.cy}`).toBe(true);
    }
  });

  it('the key was made from these layouts, names eight shuffled pictures, and says where every line lies', { timeout: READ_MS }, () => {
    const k = key();
    expect(k.layouts_sha256).toBe(sha(file));
    // the build's own seed (config/showcase.json) for the first packet, the next number for the next: no other
    expect(k.seed).toBe(BUILD_SEED + packet.number - 1);
    expect(k.pictures.map((r) => r.name)).toEqual(PICTURES.map((_, i) => `${packet.names}${String(i + 1).padStart(2, '0')}.png`));
    // every ordered picture is in the key once, and not in the order they are written above
    const want = PICTURES.map((p) => `${p.lay} ${p.window} ${p.cx} ${p.cy}`);
    const got = k.pictures.map((r) => `${r.lay} ${r.window} ${r.cx} ${r.cy}`);
    expect([...got].sort()).toEqual([...want].sort());
    expect(got).not.toEqual(want);
    for (const r of k.pictures) {
      expect([r.width, r.height], r.name).toEqual([windows[r.window]!.width, windows[r.window]!.height]);
      expect(r.sha256, r.name).toMatch(/^[0-9a-f]{64}$/);
      // a tile is smaller than every window's longer side, so a line lies in every picture; all inside it, in order
      expect(r.lines_x_px.length + r.lines_y_px.length, r.name).toBeGreaterThan(0);
      const planted = packet.number > 1 && r.lay === 'dummy';
      for (const [lines, most] of [[r.lines_x_px, r.width], [r.lines_y_px, r.height]] as const) {
        for (const at of lines) { expect(at, r.name).toBeGreaterThan(0); expect(at, r.name).toBeLessThan(most); }
        // one tile apart, to a pixel's rounding at each line (a planted part's two sides are the part's side apart)
        if (!planted) for (let i = 1; i < lines.length; i++) expect(Math.abs(lines[i]! - lines[i - 1]! - r.tile_px), r.name).toBeLessThanOrEqual(1);
      }
      expect([r.steps_x.length, r.steps_y.length], r.name).toEqual([r.lines_x_px.length, r.lines_y_px.length]);
    }
    // The key is checked on the pictures' own pixels (reading_packet.py, steps): across every seam of the dummy the
    // colour steps more than across any tile line of the floor laid plainly, and across every fold of the mirrored
    // floor less. So the dummy is the dummy, the mirrored is mirrored, and the lines lie where the key says.
    const steps = (lay: string): number[] => k.pictures.filter((r) => r.lay === lay).flatMap((r) => [...r.steps_x, ...r.steps_y]);
    expect(Math.min(...steps('dummy'))).toBeGreaterThan(Math.max(...steps('plain')));
    // Packet 1, as it was written for it: every fold steps less than every plain tile line (each tile a picture of
    // its own then: the plain lines read 0.92 and more). Packet 2: the mended floor's own lines read like any
    // other line, some under the median, and a fold's step turns on where the fold falls between two pixels (it
    // is least where it falls midway), so a fold is held to step less than the median line of its picture (1).
    expect(Math.max(...steps('mirrored'))).toBeLessThan(packet.number === 1 ? Math.min(...steps('plain')) : 1);
  });

});

describe('packet 2 of the blind reading: the mended floor (the lead\'s order of Dec 3, 2026, 8:14 PM MT)', () => {
  it('shows the mended floor in another order, and its dummy is that floor with a hard seam planted well inside the window', { timeout: READ_MS }, () => {
    const k = JSON.parse(readFileSync(join(ROOT, 'assets-src', 'floor-la1', 'proof', PACKETS[1].key), 'utf8')) as Key;
    expect(k.packet).toBe(2);
    // the mended lay: the base one repeating picture, as the part's own file says
    const part = JSON.parse(readFileSync(join(ROOT, 'assets-src', 'floor-la1', 'part.json'), 'utf8')) as { frames: { name: string; alone?: boolean; opaque?: boolean; repeat?: boolean }[] };
    expect(part.frames.filter((f) => f.repeat !== undefined)).toEqual([expect.objectContaining({ name: 'base', alone: true, opaque: true, repeat: true })]);
    expect(k.base_repeat).toBe(true);
    // another order than the first packet's: which lay in which window stands at each number
    const first = (JSON.parse(readFileSync(join(ROOT, 'assets-src', 'floor-la1', 'proof', PACKETS[0].key), 'utf8')) as Key).pictures.map((r) => `${r.lay} ${r.window}`);
    expect(k.pictures.map((r) => `${r.lay} ${r.window}`)).not.toEqual(first);
    const dummies = k.pictures.filter((r) => r.lay === 'dummy');
    expect(dummies).toHaveLength(2);
    for (const r of dummies) {
      // the part's four sides: two seams down, two across, each at least a quarter of the window from its edges
      expect([r.lines_x_px.length, r.lines_y_px.length], r.name).toEqual([2, 2]);
      for (const [lines, most, own] of [[r.lines_x_px, r.width, r.floor_lines_x_px ?? []], [r.lines_y_px, r.height, r.floor_lines_y_px ?? []]] as const) {
        for (const at of lines) {
          expect(at, r.name).toBeGreaterThanOrEqual(FROM_EDGE * most);
          expect(at, r.name).toBeLessThanOrEqual((1 - FROM_EDGE) * most);
          // and no tile line of the floor itself within two marks of it: a mark on the seam is no mark on a tile line
          for (const line of own) expect(Math.abs(at - line), `${r.name} ${at} ${line}`).toBeGreaterThan(2 * MARK_PX);
        }
        expect(Math.abs(lines[1]! - lines[0]! - PART_SIDE_TILES * r.tile_px), r.name).toBeLessThanOrEqual(1);
      }
      // the decals lie whole over the seam, as they would in the game: enough of every side shows the bare base
      const bare = [...(r.bare_x ?? []), ...(r.bare_y ?? [])];
      expect(bare, r.name).toHaveLength(4);
      for (const share of bare) expect(share, r.name).toBeGreaterThanOrEqual(BARE_EACH);
      expect(bare.reduce((a, b) => a + b, 0) / bare.length, r.name).toBeGreaterThanOrEqual(BARE_ALL);
    }
  });
});
