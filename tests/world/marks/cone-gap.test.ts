// A CONE WIDER THAN A HALF TURN WITH A HOLE, ITS GAP TOO NARROW FOR THE PAINT (the keeper's row O2707).
//
// The card's own shape is the part of a ring between its two sides; each side begins at the hole's rim, at
// a corner. Grown by a length `g`, the paint is every place no farther than `g` from that shape. In the gap
// that is: the strip beside each side, and the round about each corner. The gap is painted shut where those
// meet across its middle line; nearer the point the hole stays open (where it is wider than the growth), with
// the part of the gap beside it.
//
// THE LAWS, each read by geometry (how far a place lies from the card's own shape), not by the painter's
// own sums:
//   1. the fill (shapes.ts, fill): once on every place of the grown shape, on none outside it;
//   2. the line (shapes.ts, stroke): on every place of the shape no farther than its width from the outline,
//      on none outside the shape, on none deeper in;
//   3. the tell (paint.ts, front): behind the head the gap is under the fill once, never twice, as far as it
//      is painted shut; no fill and no brightening past the grown shape or past the head;
//   4. how far round the shape reaches on a circle about the point (shapes.ts, gapTurn);
//   5. the brightening behind the head is whole rings where the gap is shut, and the cone's own angle elsewhere.
//   6. the head's line runs across the gap as far round as the shape stands under all its width, and no
//      line lies past the shape.
// The cards: the two sides' strips meet over the gap (gaps of 20, 60 and 40 degrees) or do not (120, 90);
// the hole stays open, or the growth shuts it (150 degrees, a hole of 0.3 L).
//
// NOT ASKED: a line wider than the rounds about the two corners reach across the gap's middle line (it is
// laid there as wide as they reach: shapes.ts, stroke); the cone's own angle (cone-fill.test.ts,
// fill-join.test.ts); the fill's joins (fill-join.test.ts).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { fill, stroke, wedgeBuild, type Lay } from '../../../src/world/marks/index';
import { paintNumbers, shockShare } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { gapTurn, holeGap } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';
import { inPart, item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const RAD = Math.PI / 180;
/** The test's own: a point in L; how far apart the places are asked, and off the seams (L). */
const POINT_L = 1 / 96;
const STEP = 0.0193;
const OFF_X = 0.0047;
const OFF_Y = 0.0031;
/** The test's own: how near a border a place is not asked (L): less than half a point. */
const EDGE = 0.004;
/** The test's own: how far round beside the gap, and how far out past its pieces, the ground is asked. */
const BESIDE_RAD = 0.3;
const BESIDE_L = 0.3;
/** The test's own: how far inside the shape, under the head's line, a place is asked to be under it (L): a point. */
const HEAD_SLACK = 1 / 96;
/** The test's own: the shares of the tell asked. */
const SHARES = 16;

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const CORE = n.palette.core;
/** What a wash and a core are grown by (paint.ts, paintDanger: to the middle of the pale edge). */
const under = n.outsetL - w.dark - w.pale / 2;
/** What the head's line hides behind the head (paint.ts, front). */
const hide = w.pale + w.surround;

interface Cone { readonly kind: 'wedge'; readonly r: number; readonly hole: number; readonly half: number; readonly dir: number; readonly x: number; readonly y: number }
const cone = (r: number, hole: number, gapDeg: number, dir: number, x: number, y: number): Cone => ({ kind: 'wedge', r, hole, half: (180 - gapDeg / 2) * RAD, dir, x, y });
const MEET: Record<string, Cone> = {
  'a gap of 20 degrees, a hole of 1.0 L': cone(3, 1.0, 20, 2.6, 0.3, -0.9),
  'a gap of 60 degrees, a hole of 0.6 L': cone(3, 0.6, 60, -0.6, 5.5, 3.5),
  'a gap of 40 degrees, a hole of 0.45 L': cone(1.86, 0.45, 40, 4.39, -7.5, 10.6),
};
const APART: Record<string, Cone> = {
  'a gap of 120 degrees, a hole of 0.42 L': cone(2.4, 0.42, 120, 1.1, -2.2, 1.7),
  'a gap of 90 degrees, a hole of 0.5 L': cone(2, 0.5, 90, 0.2, 1, 1),
};
const SHUT: Record<string, Cone> = {
  'a gap of 150 degrees, a hole of 0.3 L': cone(2, 0.3, 150, 0.9, 2, -1),
};
const ALL: Record<string, Cone> = { ...MEET, ...APART, ...SHUT };

/** How far a place is from the card's own shape, by geometry. */
function farOf(c: Cone, x: number, y: number): number {
  const dx = x - c.x;
  const dy = y - c.y;
  const rho = Math.hypot(dx, dy);
  const turn = Math.atan2(dy, dx) - c.dir;
  if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) <= c.half) return Math.max(0, c.hole - rho, rho - c.r);
  let best = Infinity;
  for (const side of [-1, 1]) {
    const e = c.dir + side * c.half;
    const along = Math.min(c.r, Math.max(c.hole, dx * Math.cos(e) + dy * Math.sin(e)));
    best = Math.min(best, Math.hypot(dx - Math.cos(e) * along, dy - Math.sin(e) * along));
  }
  return best;
}

/** By geometry: the gap's half angle; how far from the point the gap's own pieces reach when grown by `g`; between which two radii the gap is shut. */
function gapOf(c: Cone, g: number): { b: number; meets: boolean; reach: number; shutFrom: number; shutTo: number } {
  const b = Math.PI - c.half;
  const meets = c.hole * Math.tan(b) < g;
  const foot = c.hole * Math.cos(b);
  const deep = Math.sqrt(g * g - (c.hole * Math.sin(b)) ** 2);
  return { b, meets, reach: meets ? g / Math.sin(b) : Math.hypot(c.hole, g), shutFrom: Math.max(0, foot - deep), shutTo: meets ? g / Math.sin(b) : foot + deep };
}

interface Place { readonly x: number; readonly y: number; readonly rho: number; readonly far: number; readonly inGap: boolean }

/** The places asked of a card: the gap as far out as its pieces reach grown by `g`, the hole, and the ground beside them. */
function placesOf(c: Cone, g: number): Place[] {
  const { b, reach } = gapOf(c, g);
  const most = Math.min(c.r, reach) + BESIDE_L;
  const places: Place[] = [];
  for (let y = c.y - most + OFF_Y; y <= c.y + most; y += STEP) {
    for (let x = c.x - most + OFF_X; x <= c.x + most; x += STEP) {
      const rho = Math.hypot(x - c.x, y - c.y);
      if (rho > most) continue;
      const turn = Math.atan2(y - c.y, x - c.x) - c.dir;
      const off = Math.PI - Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
      if (off > b + BESIDE_RAD && rho > c.hole) continue;
      places.push({ x, y, rho, far: farOf(c, x, y), inGap: off < b });
    }
  }
  return places;
}

function laid(paint: (lay: Lay) => void): Part[] {
  const { sink, parts } = recorder();
  paint((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1));
  return parts;
}
const on = (parts: readonly Part[], p: Place): number => parts.reduce((k, part) => k + (inPart(part, p.x, p.y) ? 1 : 0), 0);

/** What the game's painter lays of a card's tell at a share, its wash kept apart: the fill, and the brightening toward the head. */
function tellOf(c: Cone, t: number): { fill: Part[]; glow: Part[]; lines: Part[] } {
  const rec = recorder(POINT_L, 350);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(item('hazard', { form: 'tell', t, x: c.x, y: c.y, look: 'sector.Crushing', size: c.r, size2: c.hole, angle: c.dir, arc: c.half, mark: 'cone.front', liveAt: 400, endAt: 460 } as Partial<WorldItem>), sink);
  return { fill: rec.parts.filter((p) => p.colour === CORE), glow: rec.parts.filter((p) => p.colour !== CORE && p.alpha < 1), lines: rec.parts.filter((p) => p.colour !== CORE && p.alpha >= 1) };
}
const headOf = (c: Cone, t: number): number => Math.min(c.r + under, shockShare(t) * (c.r + n.outsetL));

describe('a cone wider than a half turn with a hole, its gap too narrow for the paint', () => {
  it('a guard: the cards are of the three kinds, and the ones beside them are none', () => {
    for (const g of [n.outsetL, under]) {
      for (const [name, c] of Object.entries(MEET)) {
        expect(wedgeBuild(c, g), name).toBe('closing');
        expect(gapOf(c, g).meets, name).toBe(true);
        // Its hole open: such a card. Shut by the growth: a wedge's shape with no hole, and no such card.
        if (c.hole - g > 0) expect(holeGap(c, g)?.meets, name).toBe(true);
        else expect(holeGap(c, g), name).toBeNull();
      }
      for (const [name, c] of Object.entries(MEET)) expect(c.hole - under, name).toBeGreaterThan(0);
      for (const [name, c] of Object.entries(SHUT)) {
        expect(wedgeBuild(c, g), name).toBe('closing');
        expect(c.hole - g, name).toBeLessThan(0);
        expect(holeGap(c, g)?.meets, name).toBe(false);
        expect(gapOf(c, g).meets, name).toBe(false);
      }
    }
    for (const [name, c] of Object.entries(APART)) {
      expect(wedgeBuild(c, under), name).toBe('closing');
      expect(c.hole - under, name).toBeGreaterThan(0);
      expect(holeGap(c, under)?.meets, name).toBe(false);
      expect(gapOf(c, under).meets, name).toBe(false);
    }
    // Grown by the whole outset, the first of them has its hole shut: the same kind as the last card.
    expect(MEET['a gap of 40 degrees, a hole of 0.45 L']!.hole - n.outsetL).toBeLessThan(0);
    expect(APART['a gap of 120 degrees, a hole of 0.42 L']!.hole - n.outsetL).toBeLessThan(0);
    expect(holeGap(APART['a gap of 120 degrees, a hole of 0.42 L']!, n.outsetL)?.meets).toBe(false);
    // None: a gap broad enough; no hole; nothing grown.
    expect(holeGap(cone(3, 1.0, 120, 2.6, 0.3, -0.9), under)).toBeNull();
    expect(holeGap(cone(1.4, 0, 120, 1.1, -2.2, 1.7), under)).toBeNull();
    expect(holeGap(MEET['a gap of 60 degrees, a hole of 0.6 L']!, 0)).toBeNull();
    expect(EDGE).toBeLessThan(POINT_L / 2);
  });

  for (const [name, c] of Object.entries(ALL)) {
    for (const [how, g] of [['by the outset', n.outsetL], ['as the wash and the core are', under]] as const) {
      it(`the fill of ${name}, grown ${how}: once on every place of the grown shape, on none outside it`, () => {
        const parts = laid((lay) => fill(lay, c, g));
        let inside = 0;
        let outside = 0;
        const wrong: string[] = [];
        for (const p of placesOf(c, g)) {
          if (Math.abs(p.far - g) < EDGE) continue;
          const k = on(parts, p);
          if (p.far < g) inside++;
          else outside++;
          if (k !== (p.far < g ? 1 : 0)) wrong.push(`${k} at ${(p.x - c.x).toFixed(3)}, ${(p.y - c.y).toFixed(3)} from the point, ${p.far.toFixed(3)} L from the shape`);
        }
        expect(inside).toBeGreaterThan(500);
        expect(outside).toBeGreaterThan(50);
        expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
      });
    }

    for (const [how, g, wide] of [['the dark edge', n.outsetL, w.dark], ['the pale edge', n.outsetL - w.dark, w.pale]] as const) {
      it(`the line of ${name}, ${how}: on the grown shape's border as wide as it is, on nothing else`, () => {
        const parts = laid((lay) => stroke(lay, c, g, wide));
        let onLine = 0;
        const wrong: string[] = [];
        for (const p of placesOf(c, g)) {
          if (Math.abs(p.far - g) < EDGE || Math.abs(p.far - (g - wide)) < EDGE) continue;
          // A hole the growth shuts has no border: its ground is as near the shape's own rim as a line's, and no line lies on it.
          if (p.rho < c.hole && !(c.hole - g > 0)) continue;
          const k = on(parts, p) > 0;
          const want = p.far < g && p.far > g - wide;
          if (want) onLine++;
          if (k !== want) wrong.push(`${k ? 'a line' : 'none'} at ${(p.x - c.x).toFixed(3)}, ${(p.y - c.y).toFixed(3)} from the point, ${p.far.toFixed(3)} L from the shape`);
        }
        expect(onLine).toBeGreaterThan(20);
        expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
      });
    }

    it(`the tell of ${name}: behind the head the gap is under the fill once as far as it is shut, and nothing lies past the shape or the head`, () => {
      const places = placesOf(c, under).filter((p) => p.inGap);
      let asked = 0;
      const wrong: string[] = [];
      for (let k = 1; k <= SHARES; k++) {
        const t = k / SHARES;
        const head = headOf(c, t);
        const { fill: fills, glow } = tellOf(c, t);
        let bare = 0;
        let twice = 0;
        let past = 0;
        let ahead = 0;
        let bright = 0;
        for (const p of places) {
          const kf = on(fills, p);
          const kg = on(glow, p);
          if (p.far < under - w.pale / 2 - EDGE && p.rho < head - hide - EDGE) {
            asked++;
            if (kf === 0) bare++;
          }
          if (kf > 1 && Math.abs(p.far - under) > EDGE) twice++;
          if (kf > 0 && p.far > under + EDGE) past++;
          if (kf > 0 && p.rho > head + EDGE) ahead++;
          if (kg > 1 || (kg > 0 && (p.far > under + EDGE || p.rho > head + EDGE))) bright++;
        }
        if (bare + twice + past + ahead + bright > 0) wrong.push(`share ${t.toFixed(3)}, the head at ${head.toFixed(3)} L: ${bare} bare, ${twice} twice, ${past} past the shape, ${ahead} past the head, ${bright} of the brightening`);
      }
      expect(asked).toBeGreaterThan(SHARES * 100);
      expect(wrong, `${wrong.length} of ${SHARES} pictures`).toEqual([]);
    });

    it(`the tell of ${name}, the head short of the gap's far end: the gap is under the fill as far as the head stands`, () => {
      // The shares the game's own run does not stop on: the head set by its radius, from the hole's rim to past the gap's pieces.
      const { reach } = gapOf(c, under);
      const places = placesOf(c, under).filter((p) => p.inGap);
      const first = shockShare(0) * (c.r + n.outsetL);
      let asked = 0;
      let pictures = 0;
      const wrong: string[] = [];
      for (let i = 0; i < SHARES; i++) {
        const want = first + ((reach + 0.1 - first) * (i + 0.5)) / SHARES;
        if (!(want > first)) continue;
        let a = 0;
        let z = 1;
        for (let j = 0; j < 40; j++) {
          const m = (a + z) / 2;
          if (headOf(c, m) < want) a = m;
          else z = m;
        }
        const head = headOf(c, z);
        const { fill: fills } = tellOf(c, z);
        pictures++;
        let bare = 0;
        let twice = 0;
        let stray = 0;
        for (const p of places) {
          const kf = on(fills, p);
          if (p.far < under - w.pale / 2 - EDGE && p.rho < head - hide - EDGE) {
            asked++;
            if (kf === 0) bare++;
          }
          if (kf > 1 && Math.abs(p.far - under) > EDGE) twice++;
          if (kf > 0 && (p.far > under + EDGE || p.rho > head + EDGE)) stray++;
        }
        if (bare + twice + stray > 0) wrong.push(`the head at ${head.toFixed(3)} L: ${bare} bare, ${twice} twice, ${stray} past the shape or the head`);
      }
      // A card whose tell begins with the head past the gap's pieces has no such picture: said, not asked.
      if (pictures === 0) expect(first).toBeGreaterThanOrEqual(reach + 0.1);
      else expect(asked).toBeGreaterThan(pictures * 20);
      expect(wrong, `${wrong.length} of ${pictures} pictures`).toEqual([]);
    });

    it(`the head's line of ${name}: across the gap as far round as the shape stands under all its width, and on nothing past the shape`, () => {
      // The head set by its radius, from where the game's tell begins to past the gap's pieces.
      const { reach } = gapOf(c, under);
      const places = placesOf(c, under).filter((p) => p.inGap);
      const first = shockShare(0) * (c.r + n.outsetL);
      const line = w.pale;
      const around = line + w.surround * 2;
      let asked = 0;
      let pictures = 0;
      const wrong: string[] = [];
      for (let i = 0; i < SHARES * 2; i++) {
        const want = first + ((reach + 0.1 - first) * (i + 0.5)) / (SHARES * 2);
        if (!(want > first)) continue;
        let a = 0;
        let z = 1;
        for (let j = 0; j < 40; j++) {
          const m = (a + z) / 2;
          if (headOf(c, m) < want) a = m;
          else z = m;
        }
        const head = headOf(c, z);
        const mid = head - line / 2;
        const { lines } = tellOf(c, z);
        const pales = lines.filter((part) => part.colour === n.palette.bright);
        pictures++;
        let bare = 0;
        let stray = 0;
        for (const p of places) {
          const k = on(lines, p);
          // No line past the shape; no pale one past the shape's own pale edge.
          if (k > 0 && p.far > n.outsetL + EDGE) stray++;
          else if (p.far > under + w.pale / 2 + EDGE && on(pales, p) > 0) stray++;
          if (p.rho < head - line + EDGE || p.rho > head - EDGE) continue;
          // The shape under the line's whole width, its dark surround with it, on the place's own ray.
          const ux = (p.x - c.x) / p.rho;
          const uy = (p.y - c.y) / p.rho;
          const most = Math.max(...[mid - around / 2, mid, mid + around / 2].map((rho) => farOf(c, c.x + ux * rho, c.y + uy * rho)));
          if (most > under - HEAD_SLACK) continue;
          asked++;
          if (k === 0) bare++;
        }
        if (bare + stray > 0) wrong.push(`the head at ${head.toFixed(3)} L: ${bare} bare, ${stray} past the shape`);
      }
      // A card whose tell begins with the head past the gap's pieces has no such picture: said, not asked.
      if (pictures === 0) expect(first).toBeGreaterThanOrEqual(reach + 0.1);
      else expect(asked).toBeGreaterThan(pictures);
      expect(wrong, `${wrong.length} of ${pictures} pictures`).toEqual([]);
    });

    it(`how far round ${name} reaches on a circle about the point: as the shape itself says`, () => {
      const { b } = gapOf(c, under);
      let within = 0;
      let beyond = 0;
      const wrong: string[] = [];
      for (let rho = 0.013; rho < c.r + under + 0.05; rho += 0.0171) {
        const turn = gapTurn(c, under, rho);
        expect(turn).toBeGreaterThanOrEqual(0);
        for (let a = 0.004; a < b; a += b / 23) {
          if (Math.abs(a - turn) < 0.012 / rho) continue;
          const e = c.dir + c.half + a;
          const far = farOf(c, c.x + Math.cos(e) * rho, c.y + Math.sin(e) * rho);
          const want = far < under;
          if (want) within++;
          else beyond++;
          if (a < turn !== want) wrong.push(`at ${rho.toFixed(3)} L from the point, ${a.toFixed(3)} round from a side: ${turn.toFixed(3)} said, the place ${far.toFixed(3)} L from the shape`);
        }
      }
      expect(within).toBeGreaterThan(200);
      expect(beyond).toBeGreaterThan(200);
      expect(wrong.slice(0, 5), `${wrong.length} places`).toEqual([]);
    });

    it(`the brightening of ${name}: whole rings where the gap is shut, the cone's own angle elsewhere`, () => {
      const { shutFrom, shutTo } = gapOf(c, under);
      let whole = 0;
      let part = 0;
      const wrong: string[] = [];
      for (let k = 1; k <= SHARES * 3; k++) {
        const t = k / (SHARES * 3);
        for (const p of tellOf(c, t).glow) {
          const inner = p.sx * (p.shape === 'annulus' ? p.p0 : p.p1);
          // A ring whose rim stands on one of the two radii, to the rounding of a sum, is not asked.
          if (Math.abs(inner - shutFrom) < 1e-6 || Math.abs(p.sx - shutTo) < 1e-6) continue;
          const want = inner > shutFrom && p.sx < shutTo ? 'annulus' : 'sector';
          if (want === 'annulus') whole++;
          else part++;
          if (p.shape !== want) wrong.push(`share ${t.toFixed(3)}: a ${p.shape} from ${inner.toFixed(3)} to ${p.sx.toFixed(3)} L, the gap shut from ${shutFrom.toFixed(3)} to ${shutTo.toFixed(3)} L`);
        }
      }
      // A card whose tell begins with the head past where the gap is shut has no whole ring: said, not asked.
      if (shockShare(0) * (c.r + n.outsetL) + 0.1 < shutTo) expect(whole).toBeGreaterThan(0);
      expect(part).toBeGreaterThan(0);
      expect(wrong.slice(0, 5), `${wrong.length} rings`).toEqual([]);
    });
  }
});
