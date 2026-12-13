// THE SHAPES' ROOM: what the words of shapes.ts say of four forms that no test asked, asked place by place.
// Written Dec 11, 2026 (MARKS 241) in a sweep of shapes.ts with changed copies (the keeper's row O2699).
//
// THE SWEEP'S FIGURES (MEASURED; the lists lie in out/work/marks/a20/ and a41/, not committed): 1,568 changed
// copies of shapes.ts. 1,084 failed a quick test, 14 ran past the limit, 470 passed. Of the 470, 39 are
// reached by no slow test either: 30 in the line of a form not grown (26 a square-ended lane, 4 a wedge's two
// sides), 4 in the round corner at the rim of a cone whose gap stays open, 5 in `gapTurn`. These rows are for
// those 39: 32 fail them. The 7 that still pass lay the same numbers, by my own read (STATED): four put
// `/ side` for `* side` where the side is 1 or -1; two put `>` for `>=` and `<` for `<=` where the cosine is
// 1 or -1 and the arc cosine gives 0 or a half turn itself; one puts `<=` for `<` at a place the line before
// it has already answered. The other 431 wait on the slow tests' pass: their rows come after.
//
// THE SECOND BATCH (MARKS 243, the same day). The slow tests were run on the 265 of the 431 that few of them
// reach: 192 failed one, 73 passed all. The rows from "such a cone through a sink" on are for those 73: 37
// fail them. The 36 that still pass lay the same picture, by my own read (STATED): 11 put `- pi` for `+ pi`
// in a turn; 17 put `>` for `>=` or the like (15 where a hairline case differs or none, 2 on a way that
// is 1 or -1); 8 change a number or a test where the numbers before it have already settled what is laid
// (a ring's turn, a length that is above nothing wherever the line has a width, a strip that cannot both
// meet and stand off). The other 166 wait on the dear tests.
//
// THE WORDS (src/world/marks/shapes.ts):
//   stroke: "A line of the width `w` inward from the outline of the shape grown by `g`."
//           "Not grown, or drawn in: the outline is a rectangle, its corners square."
//           "A line is no wider than the way to the middle: wider, it would come out past the far outline."
//           "Not grown: the two sides are lines on the card's own sides."
//   fill:   "The shape grown by `g`, in pieces that do not lie over one another."
//   gapFill: "else one strip `g` broad from the corner to the reach, its round corner beyond the reach".
//   gapTurn: "How far round from a side of such a wedge, into the gap, the grown shape reaches on the circle
//            of the radius `rho` about the point: the breadth of the side's strip there, or of the round
//            about the side's nearer end."
//
// THE TEST'S OWN FIGURES, none of them a number of the game or of numbers.ts:
//   STEP: the grid of asked places, in L. EDGE: a place nearer than this to a border of what is asked is not
//         asked (a sum's rounding decides it).
//   CORNER: of a wedge's line not grown, a place nearer than this many widths of the line to a corner of the
//         wedge is not asked. There the two sides' lines end square: a line's end stands out past the rim by
//         up to the width squared over twice the reach, and at a pie's point past the other side. NOT judged
//         here whether that is a fault: no row of this file asks it.
//   SAME: two lengths are the same within this, in L.
//   SHARE_STEPS: NOT the test's own: the figure of shapes.ts's words ("A share is laid in steps of this many to
//         a whole, so that two marks of one card share one made shape"), held here as a copy. An arc's inner
//         border so lies within half a step of the arc's radius of its place: a place so near a border of a
//         wedge's line is not asked.
// What these rows do NOT ask: a wedge's line drawn IN (g under 0), a pie wider than a half turn, any colour
// or strength (shapes.ts lays forms, its caller holds the colour).
import { describe, expect, it, vi } from 'vitest';
import { fill, gapTurn, holeGap, share, squareBand, stroke, wedgeBuild, type Bands, type Card, type Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';
import { count, outside, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const STEP = 0.013;
const EDGE = 1e-6;
const CORNER = 2;
const SAME = 1e-9;
const SHARE_STEPS = 4096;
const RAD = Math.PI / 180;

function laid(paint: (lay: Lay) => void): Part[] {
  const { sink, parts } = recorder();
  paint((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1));
  return parts;
}

/** The parts that show nothing: one with no length or no breadth, a ring or a slice of one with no room between its two circles, a slice of no angle. */
function bare(parts: readonly Part[]): string[] {
  const out: string[] = [];
  for (const p of parts) {
    const none = !(p.sx > 0) || !(p.sy > 0) || (p.shape === 'sector' && (!(p.p0 > 0) || !(p.p1 < 1))) || (p.shape === 'annulus' && !(p.p0 < 1));
    if (none) out.push(`${p.shape} ${p.sx} by ${p.sy}, ${p.p0}, ${p.p1}`);
  }
  return out;
}

/** A rectangle by its own figures: its middle, the way of its length, half its length, half its breadth. */
interface Rect { readonly name: string; readonly card: Extract<Card, { kind: 'lane' }>; readonly mx: number; readonly my: number; readonly way: number; readonly long: number; readonly broad: number }

const RECTS: readonly Rect[] = [
  // Reach and way left out: the rectangle that holds the capsule, r beyond each end.
  { name: 'a level lane 3 L long, 0.5 L to a side', card: { kind: 'lane', x: 1, y: 2, x2: 4, y2: 2, r: 0.5, square: true }, mx: 2.5, my: 2, way: 0, long: 2, broad: 0.5 },
  // Reach and way said.
  { name: 'a lane askew, 0.2 L beyond each end', card: { kind: 'lane', x: -1, y: 0.5, x2: 0.2, y2: 2.1, r: 0.35, square: true, reach: 0.2, way: Math.atan2(1.6, 1.2) }, mx: -0.4, my: 1.3, way: Math.atan2(1.6, 1.2), long: 1.2, broad: 0.35 },
  // Shorter than wide: its two ends in one place.
  { name: 'a rectangle shorter than wide, its ends in one place', card: { kind: 'lane', x: 3, y: -2, x2: 3, y2: -2, r: 0.8, square: true, reach: 0.3, way: 0.7 }, mx: 3, my: -2, way: 0.7, long: 0.3, broad: 0.8 },
];

/** How deep a place lies in a rectangle drawn in by `d`: under 0 outside it. */
function deepIn(q: Rect, d: number, x: number, y: number): number {
  const c = Math.cos(q.way);
  const s = Math.sin(q.way);
  const u = (x - q.mx) * c + (y - q.my) * s;
  const v = -(x - q.mx) * s + (y - q.my) * c;
  return Math.min(q.long - d - Math.abs(u), q.broad - d - Math.abs(v));
}

describe('the line of a square-ended lane not grown, or drawn in', () => {
  for (const q of RECTS) {
    for (const [how, d] of [['not grown', 0], ['drawn in by 0.1 L', 0.1]] as const) {
      for (const [wide, w] of [['a line 0.06 L wide', 0.06], ['a line wider than the way to the middle', 0.9]] as const) {
        it(`${q.name}, ${how}, ${wide}: on every place of the rectangle no deeper in than the line is wide, on no other`, () => {
          const parts = laid((lay) => stroke(lay, q.card, -d, w));
          let onLine = 0;
          let off = 0;
          const wrong: string[] = [];
          const most = q.long + q.broad + 0.2;
          for (let y = q.my - most; y <= q.my + most; y += STEP) {
            for (let x = q.mx - most; x <= q.mx + most; x += STEP) {
              const deep = deepIn(q, d, x, y);
              if (Math.abs(deep) < EDGE || Math.abs(deep - w) < EDGE) continue;
              const want = deep > 0 && deep < w;
              if (want) onLine++;
              else off++;
              if ((count(parts, x, y) > 0) !== want) wrong.push(`${want ? 'none' : 'a line'} at ${x.toFixed(3)}, ${y.toFixed(3)}, ${deep.toFixed(4)} L deep`);
            }
          }
          expect(onLine).toBeGreaterThan(1000);
          expect(off).toBeGreaterThan(1000);
          expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
          // No part of no breadth: it shows nothing.
          for (const p of parts) expect(Math.min(p.sx, p.sy), p.shape).toBeGreaterThan(0);
        });
      }
    }
  }
});

type Wedge = Extract<Card, { kind: 'wedge' }>;
const WEDGES: Record<string, Wedge> = {
  'a pie of 70 degrees': { kind: 'wedge', x: 0.4, y: -1.1, r: 2.2, hole: 0, dir: 0.9, half: 35 * RAD },
  'a band of 120 degrees, a hole of 0.8 L': { kind: 'wedge', x: -3, y: 2, r: 2.6, hole: 0.8, dir: -2.3, half: 60 * RAD },
  'a band of 240 degrees, a hole of 1.1 L': { kind: 'wedge', x: 5, y: 5, r: 2, hole: 1.1, dir: 4, half: 120 * RAD },
};

/** How far a place is from the nearest of a wedge's corners: its sides' ends. */
function cornerOf(c: Wedge, x: number, y: number): number {
  let best = Infinity;
  for (const side of [-1, 1]) {
    const e = c.dir + side * c.half;
    for (const at of [c.hole, c.r]) best = Math.min(best, Math.hypot(x - c.x - Math.cos(e) * at, y - c.y - Math.sin(e) * at));
  }
  return best;
}

/** How deep a place in a wedge lies from its outline: the nearest of its two arcs and its two sides. */
function deepOf(c: Wedge, x: number, y: number): number {
  const rho = Math.hypot(x - c.x, y - c.y);
  let deep = c.r - rho;
  if (c.hole > 0) deep = Math.min(deep, rho - c.hole);
  for (const side of [-1, 1]) {
    const e = c.dir + side * c.half;
    const ax = c.x + Math.cos(e) * c.hole;
    const ay = c.y + Math.sin(e) * c.hole;
    const along = Math.min(c.r - c.hole, Math.max(0, (x - ax) * Math.cos(e) + (y - ay) * Math.sin(e)));
    deep = Math.min(deep, Math.hypot(x - ax - Math.cos(e) * along, y - ay - Math.sin(e) * along));
  }
  return deep;
}

describe('the line of a wedge not grown', () => {
  for (const [name, c] of Object.entries(WEDGES)) {
    for (const [wide, w] of [['a line 0.06 L wide', 0.06], ['a line 0.2 L wide', 0.2]] as const) {
      it(`${name}, ${wide}: away from its corners, on every place of it no deeper in than the line is wide, on no other`, () => {
        const parts = laid((lay) => stroke(lay, c, 0, w));
        let onLine = 0;
        let off = 0;
        const wrong: string[] = [];
        const most = c.r + 0.3;
        const near = EDGE + c.r / (2 * SHARE_STEPS);
        for (let y = c.y - most; y <= c.y + most; y += STEP) {
          for (let x = c.x - most; x <= c.x + most; x += STEP) {
            if (cornerOf(c, x, y) < CORNER * w) continue;
            const far = outside(c, x, y);
            const deep = far > 0 ? -far : deepOf(c, x, y);
            if (Math.abs(deep) < near || Math.abs(deep - w) < near) continue;
            const want = deep > 0 && deep < w;
            if (want) onLine++;
            else off++;
            if ((count(parts, x, y) > 0) !== want) wrong.push(`${want ? 'none' : 'a line'} at ${(x - c.x).toFixed(3)}, ${(y - c.y).toFixed(3)} from the point, ${deep.toFixed(4)} L deep`);
          }
        }
        expect(onLine).toBeGreaterThan(1000);
        expect(off).toBeGreaterThan(1000);
        expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
      });
    }
  }
});

/** A cone wider than a half turn by its gap, as tests/world/marks/cone-gap.test.ts has them. */
const cone = (r: number, hole: number, gapDeg: number, dir: number, x: number, y: number): Wedge => ({ kind: 'wedge', r, hole, half: (180 - gapDeg / 2) * RAD, dir, x, y });
const APART: readonly { readonly name: string; readonly c: Wedge; readonly g: number }[] = [
  { name: 'a gap of 120 degrees, a hole of 0.42 L, grown by 0.4 L', c: cone(2.4, 0.42, 120, 1.1, -2.2, 1.7), g: 0.4 },
  { name: 'a gap of 90 degrees, a hole of 0.5 L, grown by 0.45 L', c: cone(2, 0.5, 90, 0.2, 1, 1), g: 0.45 },
  { name: 'a gap of 150 degrees, a hole of 0.3 L, grown by 0.5 L (the hole shut)', c: cone(2, 0.3, 150, 0.9, 2, -1), g: 0.5 },
];

const MEET: readonly { readonly name: string; readonly c: Wedge; readonly g: number }[] = [
  { name: 'a gap of 20 degrees, a hole of 1.0 L, grown by 0.4 L (the strips meet)', c: cone(3, 1.0, 20, 2.6, 0.3, -0.9), g: 0.4 },
  { name: 'a gap of 60 degrees, a hole of 0.6 L, grown by 0.4 L (the strips meet)', c: cone(3, 0.6, 60, -0.6, 5.5, 3.5), g: 0.4 },
];

describe('the fill of a cone wider than a half turn whose hole stays in its gap, at the rim', () => {
  it('a guard: the cards are such cones, their strips apart or met as named', () => {
    for (const { name, c, g } of APART) {
      expect(wedgeBuild(c, g), name).toBe('closing');
      expect(holeGap(c, g)?.meets, name).toBe(false);
    }
    for (const { name, c, g } of MEET) {
      expect(wedgeBuild(c, g), name).toBe('closing');
      expect(holeGap(c, g)?.meets, name).toBe(true);
    }
  });

  for (const { name, c, g } of [...APART, ...MEET]) {
    it(`${name}: about each side's far end, once on every place of the grown shape, on none outside it`, () => {
      const parts = laid((lay) => fill(lay, c, g));
      for (const side of [-1, 1]) {
        const e = c.dir + side * c.half;
        const ex = c.x + Math.cos(e) * c.r;
        const ey = c.y + Math.sin(e) * c.r;
        let inside = 0;
        let out = 0;
        const wrong: string[] = [];
        const most = g + 0.15;
        for (let y = ey - most; y <= ey + most; y += STEP) {
          for (let x = ex - most; x <= ex + most; x += STEP) {
            const far = outside(c, x, y);
            if (Math.abs(far - g) < EDGE) continue;
            if (far < g) inside++;
            else out++;
            const k = count(parts, x, y);
            if (k !== (far < g ? 1 : 0)) wrong.push(`${k} at ${(x - ex).toFixed(3)}, ${(y - ey).toFixed(3)} from the side's end, ${far.toFixed(4)} L from the shape`);
          }
        }
        expect(inside, `side ${side}`).toBeGreaterThan(1000);
        expect(out, `side ${side}`).toBeGreaterThan(300);
        expect(wrong.slice(0, 5), `side ${side}: ${wrong.length} places`).toEqual([]);
      }
    });
  }
});

describe('such a cone through a sink that cuts the cone, and its parts', () => {
  for (const { name, c, g } of [...APART, ...MEET]) {
    it(`${name}: the cone's own pieces are handed to the cutter by their circles, and the fill lays none of them itself`, () => {
      const seen: number[][] = [];
      const bands: Bands = (x, y, rot, half, radii) => {
        expect([x, y, rot, half]).toEqual([c.x, c.y, c.dir, c.half]);
        seen.push([...radii]);
        return true;
      };
      const parts = laid((lay) => fill(lay, c, g, bands));
      const b = Math.PI - c.half;
      const meets = holeGap(c, g)!.meets;
      // The words: from the hole grown inward to the reach grown outward, parted at the hole, at `from` (the
      // foot of the grown apex) and at the reach, and, where the strips meet, at the reach and `q`.
      const want = meets ? [c.hole - g, c.hole, g / Math.tan(b), c.r, c.r + c.hole * Math.tan(b), c.r + g] : [Math.max(0, c.hole - g), c.hole, c.r, c.r + g];
      expect(seen.length).toBe(1);
      expect(seen[0]!.length).toBe(want.length);
      for (let i = 0; i < want.length; i++) expect(Math.abs(seen[0]![i]! - want[i]!), `circle ${i}`).toBeLessThan(SAME);
      // None of the cone's own: no slice about the point as wide as the cone.
      expect(parts.filter((p) => p.shape === 'sector' && p.x === c.x && p.y === c.y && p.p0 === c.half).length).toBe(0);
      expect(parts.length).toBeGreaterThan(4);
    });

    it(`${name}: no part of its fill or of its line shows nothing`, () => {
      expect(bare(laid((lay) => fill(lay, c, g)))).toEqual([]);
      for (const w of [0.06, 0.2]) expect(bare(laid((lay) => stroke(lay, c, g, w))), `a line ${w} L wide`).toEqual([]);
    });
  }

  it('a hole the growth just shuts, the strips met: no such cone (a wedge with no hole)', () => {
    const c = cone(3, 0.4, 20, 2.6, 0.3, -0.9);
    expect(c.hole * Math.tan(Math.PI - c.half)).toBeLessThan(0.4);
    expect(holeGap(c, 0.4)).toBeNull();
  });
});

describe('the print of a beam\'s fan', () => {
  const FAN: Wedge = { kind: 'wedge', x: 1.5, y: -0.5, r: 3, hole: 0, dir: 0.7, half: 0.3, pad: 0.25 };

  for (const [how, g] of [['grown by 0.4 L', 0.4], ['grown by nothing', 0]] as const) {
    it(`${how}, through a sink that cuts it: its fan is handed to the cutter parted at half the reach and at the reach${g > 0 ? ', and its growth beyond the rim' : ''}`, () => {
      const seen: number[][] = [];
      const turns: number[] = [];
      const bands: Bands = (_x, _y, rot, half, radii) => {
        turns.push(rot, half);
        seen.push([...radii]);
        return true;
      };
      laid((lay) => fill(lay, FAN, g, bands));
      expect(seen).toEqual([g > 0 ? [0, FAN.r / 2, FAN.r, FAN.r + g] : [0, FAN.r / 2, FAN.r]]);
      // As far round as its rim runs: the half angle and the angle its side moved out adds at the rim.
      expect(turns[0]).toBe(FAN.dir);
      expect(Math.abs(turns[1]! - (FAN.half + Math.asin(FAN.pad! / FAN.r)))).toBeLessThan(SAME);
    });
  }

  it('grown by nothing: no part of its fill or of its line shows nothing', () => {
    const fillParts = laid((lay) => fill(lay, FAN, 0));
    expect(fillParts.length).toBeGreaterThan(4);
    expect(bare(fillParts)).toEqual([]);
    for (const w of [0.06, 0.2]) {
      const line = laid((lay) => stroke(lay, FAN, 0, w));
      expect(line.length).toBeGreaterThan(2);
      expect(bare(line), `a line ${w} L wide`).toEqual([]);
    }
  });
});

describe('a share, and how a wedge is built', () => {
  it('a share is held between 0 and 1', () => {
    expect(share(1.5)).toBe(1);
    expect(share(1)).toBe(1);
    expect(share(-0.5)).toBe(0);
    expect(share(0)).toBe(0);
    expect(share(0.5)).toBe(0.5);
  });

  it('a wedge of a whole turn or more is a round, grown or drawn in', () => {
    for (const half of [Math.PI, Math.PI + 0.1]) {
      for (const g of [0.4, 0, -0.1]) expect(wedgeBuild({ r: 2, hole: 0.5, half }, g), `${half}, ${g}`).toBe('round');
    }
  });
});

/** A square-ended lane's own frame: along it from its first end, and across it. */
interface Along { readonly name: string; readonly card: Extract<Card, { kind: 'lane' }>; readonly way: number; readonly len: number; readonly reach: number }
const LANES: readonly Along[] = [
  { name: 'a level lane 3 L long, 0.5 L to a side', card: { kind: 'lane', x: 1, y: 2, x2: 4, y2: 2, r: 0.5, square: true }, way: 0, len: 3, reach: 0.5 },
  { name: 'a lane askew, 0.2 L beyond each end', card: { kind: 'lane', x: -1, y: 0.5, x2: 0.2, y2: 2.1, r: 0.35, square: true, reach: 0.2, way: Math.atan2(1.6, 1.2) }, way: Math.atan2(1.6, 1.2), len: 2, reach: 0.2 },
];
// The growth, and the thinnest slice asked: the test's own.
const GROWN = 0.4;
const THIN = 0.05;
// The test's own: a slice is taken to be no thicker than this many times the thinnest asked.
const SLICE_MOST = 2;

describe('a part of a square-ended lane that ends inside a round corner', () => {
  for (const q of LANES) {
    const parts3: readonly (readonly [string, number, number, number])[] = [
      ['from inside the near round to inside the far round', -q.reach - 0.27, q.len + q.reach + 0.23, 2],
      ['from inside the far round on', q.len + q.reach + 0.1, Infinity, 1],
      ['as far as inside the near round', -Infinity, -q.reach - 0.13, 1],
    ];
    for (const [how, from, to, ends] of parts3) {
      it(`${q.name}, ${how}: within the grown shape and the two places, on no place twice, bare only where a slice ends short of the round`, () => {
        const parts = laid((lay) => squareBand(lay, q.card, GROWN, from, to, THIN));
        const c = Math.cos(q.way);
        const s = Math.sin(q.way);
        let on = 0;
        let off = 0;
        const wrong: string[] = [];
        const most = q.len + q.reach + q.card.r + GROWN + 0.2;
        for (let y = q.card.y - most; y <= q.card.y + most; y += STEP) {
          for (let x = q.card.x - most; x <= q.card.x + most; x += STEP) {
            const u = (x - q.card.x) * c + (y - q.card.y) * s;
            const v = -(x - q.card.x) * s + (y - q.card.y) * c;
            if (Math.abs(u - from) < EDGE || Math.abs(u - to) < EDGE) continue;
            // How far beyond the rectangle's end along the lane, and beside it.
            const past = Math.max(0, -q.reach - u, u - q.len - q.reach);
            const beside = Math.max(0, Math.abs(v) - q.card.r);
            const far = Math.hypot(past, beside);
            if (Math.abs(far - GROWN) < EDGE) continue;
            const within = u > from && u < to && far < GROWN;
            // Laid for certain: within, and still within one slice farther out.
            const sure = within && (past > 0 ? Math.hypot(past + SLICE_MOST * THIN, beside) < GROWN : true);
            const k = count(parts, x, y);
            if (k > 0) on++;
            else off++;
            if (k > 1 || (k === 1 && !within) || (k === 0 && sure)) wrong.push(`${k} at ${u.toFixed(3)} along, ${v.toFixed(3)} across, ${far.toFixed(4)} L from the rectangle`);
          }
        }
        expect(on).toBeGreaterThan(1000);
        expect(off).toBeGreaterThan(1000);
        expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
        // "none thinner than `thin`": but the one that ends the part, in each round the part ends in.
        expect(parts.filter((p) => p.shape === 'box' && p.sx < THIN - SAME).length).toBeLessThanOrEqual(ends);
        expect(bare(parts)).toEqual([]);
      });
    }
  }
});

/** How far the place at the turn `turn` on the circle `rho` lies from a side: the line from `hole` to `r` along the way 0. */
function fromSide(card: { r: number; hole: number }, rho: number, turn: number): number {
  const x = rho * Math.cos(turn);
  const y = rho * Math.sin(turn);
  const along = Math.min(card.r, Math.max(card.hole, x));
  return Math.hypot(x - along, y);
}

describe('gapTurn: how far round from a side the grown shape reaches on a circle', () => {
  it('at that turn the place is as far from the side as the growth; where the circle is all within, a half turn; where none of it is, nothing', () => {
    let between = 0;
    let whole = 0;
    let none = 0;
    const wrong: string[] = [];
    for (const card of [{ r: 2.4, hole: 0.42 }, { r: 2, hole: 0.5 }, { r: 3, hole: 1 }, { r: 1.86, hole: 0.45 }, { r: 2, hole: 0 }]) {
      for (const g of [0.13, 0.4, 0.5, 0.77, 1.3]) {
        for (let rho = 0.011; rho < card.r + g + 0.2; rho += 0.0173) {
          const turn = gapTurn(card, g, rho);
          const say = `r ${card.r}, hole ${card.hole}, grown ${g}, the circle ${rho.toFixed(4)}: ${turn}`;
          if (!(turn >= 0 && turn <= Math.PI)) wrong.push(say);
          else if (turn === 0) {
            none++;
            if (fromSide(card, rho, 0) < g - SAME) wrong.push(say);
          } else if (turn === Math.PI) {
            whole++;
            if (fromSide(card, rho, Math.PI) > g + SAME) wrong.push(say);
          } else {
            between++;
            if (Math.abs(fromSide(card, rho, turn) - g) > SAME) wrong.push(say);
          }
        }
      }
    }
    expect(between).toBeGreaterThan(1000);
    expect(whole).toBeGreaterThan(50);
    expect(none).toBeGreaterThan(50);
    expect(wrong.slice(0, 5), `${wrong.length} circles`).toEqual([]);
  });

  it('at the point itself: a half turn where the growth reaches the point from the side\'s near end, nothing where it does not', () => {
    expect(gapTurn({ r: 2, hole: 0.3 }, 0.5, 0)).toBe(Math.PI);
    expect(gapTurn({ r: 2, hole: 0.5 }, 0.5, 0)).toBe(Math.PI);
    expect(gapTurn({ r: 2, hole: 0 }, 0.5, 0)).toBe(Math.PI);
    expect(gapTurn({ r: 2, hole: 0.7 }, 0.5, 0)).toBe(0);
  });

  it('on a circle the grown shape only touches, the turn is a number: nothing where it touches from without, a half turn where it holds the circle whole', () => {
    let asked = 0;
    const wrong: string[] = [];
    for (let i = 0; i < 400; i++) {
      const hole = 0.3 + i * 0.00371;
      const r = hole + 0.9 + i * 0.00193;
      for (let j = 0; j < 20; j++) {
        const g = 0.05 + j * 0.0137 + i * 0.00011;
        // Touched from without: within the hole, and beyond the reach.
        for (const rho of [hole - g, r + g]) {
          if (!(rho > 0)) continue;
          asked++;
          const turn = gapTurn({ r, hole }, g, rho);
          if (!(Math.abs(fromSide({ r, hole }, rho, turn) - g) <= 1e-6 && turn >= 0 && turn < 1e-3)) wrong.push(`r ${r}, hole ${hole}, grown ${g}, the circle ${rho}: ${turn}`);
        }
        // Held whole: the growth reaches across the point to the circle's far side.
        const big = hole + 0.2 + j * 0.0137;
        asked++;
        const turn = gapTurn({ r, hole }, big, big - hole);
        if (!(turn <= Math.PI && turn > Math.PI - 1e-3)) wrong.push(`r ${r}, hole ${hole}, grown ${big}, the circle ${big - hole}: ${turn}`);
      }
    }
    expect(asked).toBeGreaterThan(20000);
    expect(wrong.slice(0, 5), `${wrong.length} circles`).toEqual([]);
  });
});
