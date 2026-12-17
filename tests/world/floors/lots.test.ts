// THE PAVING AS LOTS OF ITS GROUPS' PIECES (the lead's ruling of Dec 6, 2026, 10:18 AM MT, on the sheet of two ways to
// break the paving groups' repeat: "WAY B, YOUR PICK YES: the pieces in place of the groups (about 0 MB), a few more
// lots so the slabs cover today's share of the window, the worn earth cut to the pieces. ... TWO BOUNDS on B ...: no
// lot of fewer than 3 slabs (the crumbs: a lone or a double slab is joined to a neighbour or left out); and at the
// whole field on the wide window no more than a quarter of the lots wholly in view have a twin ... say both figures
// for the four windows on the hand-in ... red first where a rule can hold it (the two bounds can)").
// The bounds stand in src/world/floors/look.ts (LOT_BOUNDS); the windows are the showcase's, the view's size the
// data's: no figure of either is typed here. With FLOORS_WRITE=1 the figures of the hand-in are written to
// tests/world/floors/lots.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/settings';
import meta from '../../../src/world/floors/frames.json';
import { LOTS, PART, decals, feetOf, floor, lotsIn } from '../../../src/world/floors/layout';
import type { FloorPart, LaidLot } from '../../../src/world/floors/layout';
import { DECALS, LOT_BOUNDS } from '../../../src/world/floors/look';
import { startCourtyard } from './dev/courtyard-ride';

const ROOT = resolve(__dirname, '../../..');
const PAVING = DECALS.find((k) => k.name === 'paving')!;
const WINDOWS = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')).windows as Record<string, { width: number; height: number }>;
/** A window's width and height in L with the whole field in view (src/core/window.ts, visibleArea, by the data's rule of the view). */
const RULE = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
function viewOf(name: string): { w: number; h: number } {
  const win = WINDOWS[name]!;
  const v = visibleArea(win.width, win.height, RULE);
  return { w: v.widthL, h: v.heightL };
}
const FOUR = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
/** Which lots of the row are of one outline with a lot, though they are other lots: measured on the pieces' paint by assets-src/floor-la1/pieces.py (outlines), the sheets' own measure. */
const LIKE: readonly (readonly number[])[] = meta.lots.row.map((l) => l.like);
/** The cut's own list of those pairs (frames.json, lots.outline.pairs), which twins() does not read: the second road the outline's count is held against. */
const PAIRS: readonly (readonly number[])[] = meta.lots.outline.pairs;
/** The lots wholly in a view about (cx, cy); how many of them have a twin there by the row (the same lot, mirrored or not); and how many BY THE OUTLINE (the same lot, or another of one outline with it). */
function twins(cx: number, cy: number, w: number, h: number, feet?: ReturnType<typeof feetOf>): { whole: LaidLot[]; twin: number; alike: number } {
  const whole = lotsIn(cx, cy, w, h, 'high', undefined, feet).filter((l) => Math.abs(l.x - cx) + l.wide / 2 <= w / 2 && Math.abs(l.y - cy) + l.high / 2 <= h / 2);
  const twin = whole.filter((l, i) => whole.some((o, j) => j !== i && o.lot === l.lot)).length;
  return { whole, twin, alike: whole.filter((l, i) => whole.some((o, j) => j !== i && (o.lot === l.lot || LIKE[l.lot]!.includes(o.lot)))).length };
}
/** The places looked at: the views' middles at even steps over a square of open field many windows wide (none a size of the game). */
const PLACES: { x: number; y: number }[] = [];
for (let y = -140; y <= 140; y += 7) for (let x = -140; x <= 140; x += 7) PLACES.push({ x: x + 0.37, y: y + 0.61 });
/** The first Courtyard's legal ground, from one run of the real rules started at a view of 1 BY NAME (dev/courtyard-ride.ts; this file is not about the view's start). */
const SEED = (JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { seed: number }).seed;
const COURT_BOUNDS = startCourtyard(1, SEED, 'computer', 'one').state.field.bounds as { x0: number; y0: number; x1: number; y1: number };
const COURT_MID = { x: (COURT_BOUNDS.x0 + COURT_BOUNDS.x1) / 2, y: (COURT_BOUNDS.y0 + COURT_BOUNDS.y1) / 2 };

describe('the paving lies as lots of its groups\' pieces', () => {
  it('is a kind of lots, of the six groups, and its cell is the one the row\'s order was searched for', () => {
    expect(PAVING.lots).toBe(true);
    expect(PAVING.turns).toBe('none');
    expect(meta.lots.cellL).toBe(PAVING.cellL);
    expect([...new Set(LOTS.map((l) => l.group))].sort()).toEqual([...new Set(PAVING.frames)].sort());
  });

  it('BOUND 1: no lot holds fewer slabs than the bound, and every lot hangs together', () => {
    expect(LOTS.length).toBeGreaterThan(new Set(PAVING.frames).size);
    for (const lot of LOTS) {
      const group = meta.lots.groups[lot.group as keyof typeof meta.lots.groups];
      expect(lot.slabs, `${lot.group} ${lot.pieces.join(',')}`).toBeGreaterThanOrEqual(LOT_BOUNDS.least);
      // its slabs are its pieces' slabs
      expect(lot.slabs).toBe(lot.pieces.reduce((s, i) => s + group.pieces[i]!.slabs, 0));
      // each piece is reached from the first through pieces of the lot that touch
      const reached = new Set([lot.pieces[0]!]);
      for (let grew = true; grew; ) {
        grew = false;
        for (const i of lot.pieces) {
          if (reached.has(i)) continue;
          if (group.touch.some(([a, b]) => (a === i && reached.has(b!)) || (b === i && reached.has(a!)))) { reached.add(i); grew = true; }
        }
      }
      expect(reached.size, `${lot.group} ${lot.pieces.join(',')} hangs together`).toBe(lot.pieces.length);
      // a whole group is its own one picture, as before; a part of one is its pieces' pictures, then the picture of each
      // joint of the group whose two pieces the lot holds, in the group's order, and of no other (pieces.py, A SHORT FACE; O2869)
      if (lot.pieces.length === group.pieces.length) expect(lot.parts.map((p) => p.frame)).toEqual([lot.group]);
      else expect(lot.parts.map((p) => p.frame)).toEqual([...lot.pieces.map((i) => group.pieces[i]!.frame), ...(group.joints as readonly { frame: string; of: readonly number[] }[]).filter((j) => j.of.every((i) => lot.pieces.includes(i))).map((j) => j.frame)]);
    }
    // no lot stands twice in the row
    expect(new Set(LOTS.map((l) => `${l.group} ${l.pieces.join(',')}`)).size).toBe(LOTS.length);
  });

  it('lays every lot whole: the pictures of one lot are that lot\'s, each where the lot puts it, mirrored as one', () => {
    const { w, h } = viewOf('wide');
    for (const at of PLACES.slice(0, 40)) {
      const laid = lotsIn(at.x, at.y, w, h, 'high');
      const pictures = floor(at.x, at.y, w, h, 'high').filter((p) => p.frame.startsWith(`${PART}/paving_`));
      let i = 0;
      for (const l of laid) {
        const lot = LOTS[l.lot]!;
        for (const part of lot.parts) {
          const p = pictures[i++]!;
          expect(p.frame).toBe(`${PART}/${part.frame}`);
          expect(p.x).toBeCloseTo(l.x + (l.mirrored ? -part.xL : part.xL), 9);
          expect(p.y).toBeCloseTo(l.y + part.yL, 9);
          expect(p.sx).toBeCloseTo(l.mirrored ? -part.wL : part.wL, 9);
          expect(p.sy).toBe(part.hL);
          expect(p.rot).toBe(0);
          // inside the lot's box
          expect(Math.abs(p.x - l.x) + part.wL / 2).toBeLessThanOrEqual(l.wide / 2 + 1e-6);
          expect(Math.abs(p.y - l.y) + part.hL / 2).toBeLessThanOrEqual(l.high / 2 + 1e-6);
        }
      }
      expect(i).toBe(pictures.length);
      expect(laid.length).toBeGreaterThan(0);
    }
  });

  it('BOUND 2: with the whole field in view, in each of the four windows, no more than the bound\'s share of the lots wholly in view have a twin, at any place looked at', { timeout: 120000 }, () => {
    const said: Record<string, unknown> = {};
    for (const name of FOUR) {
      const { w, h } = viewOf(name);
      let worst = 0;
      let lots = 0;
      let twin = 0;
      let alike = 0;
      let worstAlike = 0;
      let least = Infinity;
      for (const at of PLACES) {
        const got = twins(at.x, at.y, w, h);
        expect(got.whole.length, `${name} at ${at.x}, ${at.y}`).toBeGreaterThan(0);
        expect(got.twin, `${name} at ${at.x}, ${at.y}: ${got.twin} of ${got.whole.length} have a twin`).toBeLessThanOrEqual(LOT_BOUNDS.twins * got.whole.length);
        worst = Math.max(worst, got.twin / got.whole.length);
        lots += got.whole.length;
        twin += got.twin;
        alike += got.alike;
        worstAlike = Math.max(worstAlike, got.alike / got.whole.length);
        for (const l of got.whole) least = Math.min(least, LOTS[l.lot]!.slabs);
      }
      // the Courtyard about its middle, the pillars' feet kept off
      const court = twins(COURT_MID.x, COURT_MID.y, w, h, feetOf(COURT_BOUNDS));
      expect(court.twin).toBeLessThanOrEqual(LOT_BOUNDS.twins * court.whole.length);
      said[name] = { the_view_L: [Number(w.toFixed(3)), Number(h.toFixed(3))], places_looked_at: PLACES.length, lots_wholly_in_view_mean: Number((lots / PLACES.length).toFixed(2)),
        the_least_slabs_of_a_lot_laid: least, with_a_twin_of_all: Number((twin / lots).toFixed(4)), the_worst_place_share_with_a_twin: Number(worst.toFixed(4)),
        by_the_outline: { with_a_twin_of_all: Number((alike / lots).toFixed(4)), the_worst_place_share_with_a_twin: Number(worstAlike.toFixed(4)), the_courtyard_about_its_middle_with_a_twin: court.alike },
        the_courtyard_about_its_middle: { lots_wholly_in_view: court.whole.length, with_a_twin: court.twin, the_least_slabs: Math.min(...court.whole.map((l) => LOTS[l.lot]!.slabs)) } };
    }
    // every lot of the Courtyard's own ground, for the proof that finds each on the drawn stills (assets-src/floor-la1/proof_lots.py)
    const r6 = (v: number): number => Number(v.toFixed(6));
    const all = lotsIn(COURT_MID.x, COURT_MID.y, COURT_BOUNDS.x1 - COURT_BOUNDS.x0 + 2 * LOTS.reduce((m, l) => Math.max(m, l.wL), 0), COURT_BOUNDS.y1 - COURT_BOUNDS.y0 + 2 * LOTS.reduce((m, l) => Math.max(m, l.hL), 0), 'high', undefined, feetOf(COURT_BOUNDS))
      .map((l) => ({ lot: l.lot, group: LOTS[l.lot]!.group, slabs: LOTS[l.lot]!.slabs, paintL2: LOTS[l.lot]!.paintL2, x: r6(l.x), y: r6(l.y), wide: r6(l.wide), high: r6(l.high), mirrored: l.mirrored }));
    const path = resolve(ROOT, 'tests/world/floors/lots.json');
    const text = `${JSON.stringify({ made_by: 'FLOORS_WRITE=1 npx vitest run tests/world/floors/lots.test.ts', the_bounds: LOT_BOUNDS, lots_in_the_row: LOTS.length, pairs_of_one_outline_in_the_row: meta.lots.outline.pairs, windows: said, the_courtyards_ground: COURT_BOUNDS, the_courtyards_lots: all }, null, 1)}\n`;
    if (process.env.FLOORS_WRITE === '1') writeFileSync(path, text);
    expect(readFileSync(path, 'utf8')).toBe(text);
  });

  // The lead's word of Dec 6, 2026, 11:59 AM MT on the sheet of the lots: "The upright phone's pair by outline: a NAMED LIMIT for T53; the test
  // that counts a twin by outline is your row after it, red first." Two different lots of the row can be of one outline to the eye.
  it('BOUND 2 BY THE OUTLINE: the count takes two different lots of one outline for twins, and still no more than the bound\'s share of the lots wholly in view have a twin', { timeout: 120000 }, () => {
    // the cut's list is one list read from both sides, and no lot is alike to itself
    LIKE.forEach((like, i) => { expect(like).not.toContain(i); for (const j of like) expect(LIKE[j], `${i} and ${j}`).toContain(i); });
    expect(meta.lots.outline.pairs.length).toBe(LIKE.reduce((s, l) => s + l.length, 0) / 2);
    let seen = 0;
    for (const name of FOUR) {
      const { w, h } = viewOf(name);
      for (const at of PLACES) {
        const got = twins(at.x, at.y, w, h);
        // the outline's count by the cut's OTHER list, a road twins() does not take: the same lot again, or the partner of a pair. So the row's
        // word of a lot (like) and the cut's pairs name the same pairs wherever lots lie; and the count is never under the row's own, by its making.
        const byPairs = got.whole.filter((l, i) => got.whole.some((o, j) => j !== i && (o.lot === l.lot || PAIRS.some(([a, b]) => (a === l.lot && b === o.lot) || (b === l.lot && a === o.lot))))).length;
        expect(got.alike, `${name} at ${at.x}, ${at.y}: the outline's count by the row's word of a lot and by the cut's pairs`).toBe(byPairs);
        expect(got.alike, `${name} at ${at.x}, ${at.y}: ${got.alike} of ${got.whole.length} have a twin by the outline`).toBeLessThanOrEqual(LOT_BOUNDS.twins * got.whole.length);
        if (got.alike > got.twin) seen++;
      }
    }
    // where the cut names a pair of one outline, the count has met it: a place where the row's count says no twin and the outline's says two
    if (meta.lots.outline.pairs.length > 0) expect(seen, 'places where two different lots of one outline lie wholly in a view').toBeGreaterThan(0);
  });

  it('keeps two lots apart, box to box, as far as the kind asks, though a lot may be wider than its cell', () => {
    const { w, h } = viewOf('phoneSideways');
    for (const at of PLACES.slice(0, 60)) {
      const laid = lotsIn(at.x, at.y, w, h, 'high');
      for (let i = 0; i < laid.length; i++) for (let j = i + 1; j < laid.length; j++) {
        const a = laid[i]!;
        const b = laid[j]!;
        const near = Math.abs(a.x - b.x) < (a.wide + b.wide) / 2 + PAVING.apartL! && Math.abs(a.y - b.y) < (a.high + b.high) / 2 + PAVING.apartL!;
        expect(near, `${a.x},${a.y} and ${b.x},${b.y}`).toBe(false);
      }
    }
  });

  it('covers with its slabs\' paint no less of the field than nine tenths of what the six groups covered at 9afb20b0\'s lay, with more lots', () => {
    // The groups' lay before the lots (look.ts at main fe55e8f6: the cell 2.8 L, the same stretches): MEASURED there by
    // the same sum over the same square, the paint of the groups laid over the square's area. A reading, not a size of the game.
    const BEFORE = { paint_share: 0.0743, lots_a_100_L2: 7.69 };
    const side = 280;
    const laid = lotsIn(0, 0, side, side, 'high');
    const paint = laid.reduce((s, l) => s + LOTS[l.lot]!.paintL2, 0) / (side * side);
    expect(paint).toBeGreaterThanOrEqual(0.9 * BEFORE.paint_share);
    expect(paint).toBeLessThanOrEqual(1.1 * BEFORE.paint_share);
    expect((laid.length / (side * side)) * 100).toBeGreaterThan(BEFORE.lots_a_100_L2);
  });

  it('draws the worn earth under a lot smaller as the lot is smaller than its group, never larger than it was cut, and under a whole group as before', () => {
    const { w, h } = viewOf('wide');
    const sizes = meta.frames as Record<string, { wL: number; hL: number }>;
    let smaller = 0;
    let whole = 0;
    for (const at of PLACES.slice(0, 40)) {
      const laid = lotsIn(at.x, at.y, w, h, 'high');
      const all: FloorPart[] = decals(at.x, at.y, w, h, 1);
      for (const l of laid) {
        const lot = LOTS[l.lot]!;
        const first = all.findIndex((p) => p.frame === `${PART}/${lot.parts[0]!.frame}` && Math.abs(p.x - (l.x + (l.mirrored ? -lot.parts[0]!.xL : lot.parts[0]!.xL))) < 1e-9 && Math.abs(p.y - (l.y + lot.parts[0]!.yL)) < 1e-9);
        expect(first).toBeGreaterThanOrEqual(0);
        const under = all[first - 1];
        if (!under || !PAVING.under!.some((u) => under.frame === `${PART}/${u}`) || under.x !== l.x || under.y !== l.y) continue;
        const cut = sizes[under.frame.slice(PART.length + 1)]!;
        const group = sizes[lot.group]!;
        const fit = Math.min(1, Math.hypot(l.wide, l.high) / Math.hypot(group.wL, group.hL));
        expect(Math.abs(under.sx)).toBeCloseTo(cut.wL * fit, 9);
        expect(under.sy).toBeCloseTo(cut.hL * fit, 9);
        expect(Math.abs(under.sx)).toBeLessThanOrEqual(cut.wL);
        if (lot.parts.length === 1 && lot.parts[0]!.frame === lot.group) { expect(fit).toBe(1); whole++; } else if (fit < 1) smaller++;
      }
    }
    expect(smaller).toBeGreaterThan(0);
    expect(whole).toBeGreaterThan(0);
  });
});
