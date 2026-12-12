// THE PIECES OF A CUE ON A WEDGE: WHERE EACH LIES, AND HOW BROAD ITS LINE MAY BE (MARKS, Dec 12, 2026; the
// keeper's rows O2686, O2699: the changed copies of src/world/marks/paint.ts, brokenMark, the wedge, l.2098
// to l.2115, that stood every test reaching them). tests/world/marks/looks.test.ts reads one wedge without a
// hole at a few places of it; HERE the file's own words are asked piece by piece, on wedges with a hole too:
//   "On a wedge: separated pieces that never meet, an arc in the middle of each half of its rim (and of its
//     hole's rim, where the band has room) and a dash in the middle of each side"; "every line lies inside
//     the footprint"; "The side's dash lies on the wedge's own side of its edge"; "The hole's rim, where the
//     band holds two lines and floor between them" (paint.ts, brokenMark);
//   numbers.ts, BRACKET: "`mostOfRoom`: the most a line is wide, of the footprint's lesser half measure (the
//     line is the cue's own, CUE.widthInDarks, where that is narrower)"; "`along` stays the fixture's share
//     for the pieces of a wedge". The room of a wedge's line is the lesser of its band's depth and half its
//     rim's length (paint.ts, brokenMark, `line`).
// The wedges are the test's own; they reach no picture of the game. No picture is read and no look is
// judged (the GUARD).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { BRACKET, CUE, NEUTRAL, paintNumbers } from '../../../src/world/marks/numbers';
import { NEUTRAL_LOOK, warning, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the picture's point (as dark-edge-within.test.ts), the wedges' apex, their bearing and
// half their arc (radians), their radius (L), and the holes asked (L): two that leave a band with room for
// two lines and floor between them, one that leaves a thin band; and half the arc of a narrow wedge.
const POINT = 1 / 96;
// The cue's whole line at this picture (paint.ts, widths; numbers.ts, CUE).
const WIDE = widths(paintNumbers(), POINT, false).dark * CUE.widthInDarks;
const AT = { x: 1, y: -1 } as const;
const DIR = 0.7;
const HALF_ARC = 0.6;
const R = 3;
const ROOMY_HOLES = [0.8, 2.5] as const;
const THIN_HOLE = 2.8;
const NARROW_HALF_ARC = 0.03;
const SAME = 1e-9;

const of = (over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, shape: 'sector', ...AT, size: R, angle: DIR, arc: HALF_ARC, ...over });
const paint = (it0: WorldItem): Part[] => {
  const rec = recorder(POINT, 0);
  warning(it0, rec.sink);
  return rec.parts;
};
/** How far a piece's middle lies from the apex. */
const off = (p: Part): number => Math.hypot(p.x - AT.x, p.y - AT.y);
/** A bearing from the apex as a turn from the wedge's own bearing, between a half turn back and a half turn on. */
const turned = (x: number, y: number): number => {
  const a = Math.atan2(y, x) - DIR;
  return Math.atan2(Math.sin(a), Math.cos(a));
};
/** The half of the wedge a piece's middle lies in: 1 turned on from its bearing, -1 turned back. */
const sideOf = (p: Part): number => (turned(p.x - AT.x, p.y - AT.y) > 0 ? 1 : -1);
/** A radius as a whole number of millionths of an L, so that the pieces of one arc say the same. */
const radiusOf = (p: Part): number => Math.round(off(p) * 1e6);
/**
 * The graphite pieces of a wedge's cue, each a box: a DASH lies along the way out from the apex, a piece of an
 * ARC across it.
 */
function pieces(it0: WorldItem): { dashes: Part[]; arcs: Part[] } {
  const dark = paint(it0).filter((p) => p.colour === NEUTRAL.outer);
  for (const p of dark) expect(p.shape).toBe('box');
  const along = (p: Part): number => Math.abs(Math.cos(p.rot) * (p.x - AT.x) + Math.sin(p.rot) * (p.y - AT.y)) / off(p);
  return { dashes: dark.filter((p) => along(p) > 0.5), arcs: dark.filter((p) => along(p) <= 0.5) };
}
/** The middle bearing of the pieces of one arc, as a turn from the wedge's own bearing: they lie alike on both sides of it. */
function middleOf(own: readonly Part[]): number {
  let x = 0;
  let y = 0;
  for (const p of own) {
    x += p.x - AT.x;
    y += p.y - AT.y;
  }
  return turned(x, y);
}

describe('the pieces of a cue on a wedge', () => {
  it('a wedge with a hole and room in its band: a dash in the middle of each side, inside it and on it; an arc in the middle of each half of its rim and of its hole\'s rim, each on its rim and inside the band', () => {
    for (const hole of ROOMY_HOLES) {
      const say = `a hole of ${hole} L`;
      const deep = R - hole;
      // The test's own patch: the band holds two of the cue's whole lines and floor between them.
      expect(deep, say).toBeGreaterThan(WIDE * 2);
      const { dashes, arcs } = pieces(of({ size2: hole }));
      for (const p of [...dashes, ...arcs]) expect(p.sy, say).toBeCloseTo(WIDE, 9);
      // A dash on each side: `along` of the band long, its middle the band's middle, its outer edge on the side.
      expect(dashes.length, say).toBe(2);
      expect(new Set(dashes.map(sideOf)).size, say).toBe(2);
      for (const d of dashes) {
        const fromSide = HALF_ARC - Math.abs(turned(d.x - AT.x, d.y - AT.y));
        expect(d.sx, say).toBeCloseTo(deep * BRACKET.along, 9);
        expect(off(d) * Math.cos(fromSide), say).toBeCloseTo(hole + deep / 2, 9);
        expect(off(d) * Math.sin(fromSide), say).toBeCloseTo(d.sy / 2, 9);
      }
      // Arcs on two radii: the rim's, their outer edge on the rim; the hole's rim's, their inner edge on it.
      const radii = [...new Set(arcs.map(radiusOf))].sort((a, b) => a - b);
      expect(radii.length, say).toBe(2);
      for (const p of arcs) {
        if (radiusOf(p) === radii[1]) expect(off(p) + p.sy / 2, say).toBeCloseTo(R, 9);
        else expect(off(p) - p.sy / 2, say).toBeCloseTo(hole, 9);
      }
      // On each of the two, each half of the wedge wears one arc, in its own middle.
      for (const radius of radii) {
        for (const side of [-1, 1]) {
          const own = arcs.filter((p) => radiusOf(p) === radius && sideOf(p) === side);
          expect(own.length, `${say}, the radius ${radius / 1e6} L, the half ${side}`).toBeGreaterThan(0);
          expect(middleOf(own), `${say}, the radius ${radius / 1e6} L, the half ${side}`).toBeCloseTo((side * HALF_ARC) / 2, 9);
        }
      }
    }
  });

  it('a band that holds two lines and no floor between them wears no arc on its hole\'s rim', () => {
    // The test's own wedge: its radius four of the cue's lines, its hole two, so that its band is two lines to the last bit.
    const r = WIDE * 4;
    const hole = WIDE * 2;
    expect(r - hole).toBe(WIDE * 2);
    const { dashes, arcs } = pieces(of({ size: r, size2: hole }));
    // The line is the cue's whole one here.
    for (const p of [...dashes, ...arcs]) expect(p.sy).toBeCloseTo(WIDE, 9);
    expect(dashes.length).toBe(2);
    expect(new Set(arcs.map(radiusOf)).size).toBe(1);
    for (const p of arcs) expect(off(p) + p.sy / 2).toBeCloseTo(r, 9);
    for (const side of [-1, 1]) expect(arcs.filter((p) => sideOf(p) === side).length).toBeGreaterThan(0);
  });

  it('a thin band: the line is no wider than `mostOfRoom` of the band\'s depth, and the band wears one line', () => {
    const deep = R - THIN_HOLE;
    // The test's own patch: the band is too thin for the cue's whole line.
    expect(deep * BRACKET.mostOfRoom).toBeLessThan(WIDE);
    const { dashes, arcs } = pieces(of({ size2: THIN_HOLE }));
    expect(dashes.length).toBe(2);
    for (const p of [...dashes, ...arcs]) {
      expect(p.sy).toBeGreaterThan(0);
      expect(p.sy).toBeLessThanOrEqual(deep * BRACKET.mostOfRoom + SAME);
    }
    expect(new Set(arcs.map(radiusOf)).size).toBe(1);
    for (const side of [-1, 1]) expect(arcs.filter((p) => sideOf(p) === side).length).toBeGreaterThan(0);
  });

  it('a narrow wedge without a hole: the line is no wider than `mostOfRoom` of half its rim\'s length', () => {
    // The test's own patch: half the rim is too short for the cue's whole line.
    expect(R * NARROW_HALF_ARC * BRACKET.mostOfRoom).toBeLessThan(WIDE);
    const { dashes, arcs } = pieces(of({ arc: NARROW_HALF_ARC }));
    expect(dashes.length).toBe(2);
    expect(arcs.length).toBeGreaterThan(0);
    for (const p of [...dashes, ...arcs]) {
      expect(p.sy).toBeGreaterThan(0);
      expect(p.sy).toBeLessThanOrEqual(R * NARROW_HALF_ARC * BRACKET.mostOfRoom + SAME);
    }
  });

  it('a wedge with no room for a line (a hole as large as its radius or larger, no arc at all) lays nothing and throws nothing', () => {
    for (const over of [{ size2: R }, { size2: R + 0.5 }, { arc: 0 }] as readonly Partial<WorldItem>[]) {
      let parts: Part[] = [];
      expect(() => { parts = paint(of(over)); }, JSON.stringify(over)).not.toThrow();
      expect(parts, JSON.stringify(over)).toEqual([]);
    }
  });
});
