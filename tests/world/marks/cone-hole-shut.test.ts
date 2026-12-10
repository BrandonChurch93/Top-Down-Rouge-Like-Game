// A CONE WIDER THAN A HALF TURN WHOSE HOLE STAYS OPEN BUT IS TOO NARROW FOR THE PAINT: THE GAP WHERE IT SHUTS,
// AND THE HOLE (the keeper's row O2707, lent by the marks' painter for its measure and its failing test).
//
// THE CARD: shapes.ts, wedgeBuild, builds a cone `closing` where it is wider than a half turn and the ground
// between its two sides (the gap) is narrower near the point than twice the paint's growth. It asks nothing of
// the hole there: a cone whose hole grown inward stays open, and whose gap at the hole's rim is too narrow for
// the paint, is built `closing` WITH a hole. The disk with a notch (no hole) is the same build and is cured
// (notch-fill.test.ts, cone-fill.test.ts); the cone with a broad hole is built `band` and is cured.
//
// THE FAULT (MEASURED on the painter's own parts, on the four cards below, places 1 px apart, 96 points to
// the L; the figures stand in the mail of the row, and each test says its own when it is red):
//   - THE TELL: paint.ts, front, shuts the gap with its kite or its fan only where the cone has no hole
//     (`from === 0`). With a hole the shut part of the gap, from the hole's rim to where the gap opens, wears
//     no fill at all: bare wash inside the grown shape, behind the head, under no line.
//   - THE STRIKE: shapes.ts, fill, lays the kite from the cone's POINT, which lies in the hole: the fill of the
//     strike runs across the open hole along the gap, where no place is as near the card's shape as the paint
//     grows.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.132 (the footprint is the card's shape grown by the outset "as a
// true offset with round corners"), l.136 (a shockwave's radial fill); cone-fill.test.ts, THE LAW: "behind the
// head's line ... the fill is whole".
//
// THE LAWS. The shape asked is the card's own, by geometry: the part of a ring between the cone's two sides;
// a place is in the grown shape where it is no farther from that part than the paint grows.
//   1. The tell: every place well inside the grown shape and well behind the head's line is under the fill or
//      under a part of a line laid at full strength.
//   2. The strike: no place farther from the card's shape than the paint grows, and a little, is under the
//      fill, but under a line laid at full strength.
// The same two are asked of a cone with a broad hole (`band`) and of a disk with a notch (`closing`, no hole):
// there they hold, so the measure is no stricter than the cured marks bear.
//
// NOT ASKED, AND SAID: the ring with a gap (the same build, its head crosses the band another way); a mark
// that a wall, a fence, a shadow or a hole of the floor cuts; the two edge lines' own lay at the hole; other
// sizes of a point; the cure, which is the painter's. No card of the game is named here: whether one is such
// is said in the row's mail, not held by this file.
// RED FIRST: the eight laws of the four cards are red on the painter's head
// 097bf80331884f884ca2f1937b576370e4bd489c, where they were written; the guard and the two cards beside
// them are green there.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { wedgeBuild } from '../../../src/world/marks/index';
import { paintNumbers, shockShare } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { inPart, item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const RAD = Math.PI / 180;
/** The test's own: the length of a point in L, and how far apart the places are asked (L): a point, and off the seams. */
const POINT_L = 1 / 96;
const STEP = 0.0104;
const OFF_X = 0.0047;
const OFF_Y = 0.0031;
/** The test's own: how far inside a border a place must lie to be asked (L): more than a point. */
const WELL = 0.012;
/** The test's own: the shares of the tell asked, from the first to the release. */
const SHARES = 12;
/** The test's own: how far round from a side, and how far out from the hole, the ground beside the gap is asked. */
const BESIDE_RAD = 0.5;
const BESIDE_L = 0.3;
/** The rules' tick the row goes live on, and the picture's two moments, before it and on it (the test's own). */
const LIVE_AT = 400;
const NOW = 350;

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const CORE = n.palette.core;
/** What a wash and a core are grown by (paint.ts, paintDanger: to the middle of the pale edge). */
const under = n.outsetL - w.dark - w.pale / 2;
/** What the head's line hides behind the head: its pale breadth and its dark surround (paint.ts, front). */
const hide = w.pale + w.surround;

interface Cone { readonly r: number; readonly hole: number; readonly half: number; readonly dir: number; readonly x: number; readonly y: number }
/** Wider than a half turn, the hole open when grown, the gap at the hole's rim too narrow for the paint. */
const SUCH: Record<string, Cone> = {
  'a gap of 20 degrees, a hole of 1.0 L': { r: 3, hole: 1.0, half: 170 * RAD, dir: 2.6, x: 0.3, y: -0.9 },
  'a gap of 60 degrees, a hole of 0.6 L': { r: 3, hole: 0.6, half: 150 * RAD, dir: -0.6, x: 5.5, y: 3.5 },
  'a gap of 120 degrees, a hole of 0.42 L': { r: 2.4, hole: 0.42, half: 120 * RAD, dir: 1.1, x: -2.2, y: 1.7 },
  'a gap of 40 degrees, a hole of 0.45 L': { r: 1.86, hole: 0.45, half: 160 * RAD, dir: 4.39, x: -7.5, y: 10.6 },
};
/** Beside them, cured: the same gap with a hole broad enough (`band`), and the disk with a notch (`closing`, no hole). */
const CURED: Record<string, Cone> = {
  'a gap of 120 degrees, a hole of 1.0 L': { r: 3, hole: 1.0, half: 120 * RAD, dir: 2.6, x: 0.3, y: -0.9 },
  'a disk with a notch of 120 degrees': { r: 1.4, hole: 0, half: 120 * RAD, dir: 1.1, x: -2.2, y: 1.7 },
};

function row(c: Cone, t: number, form: 'tell' | 'live'): WorldItem {
  return item('hazard', { form, t, x: c.x, y: c.y, look: 'sector.Crushing', size: c.r, size2: c.hole, angle: c.dir, arc: c.half, mark: 'cone.front', liveAt: LIVE_AT, endAt: LIVE_AT + 60 } as Partial<WorldItem>);
}

/** What the game's painter lays of a row, its wash kept apart. */
function laid(it: WorldItem, now: number): Part[] {
  const rec = recorder(POINT_L, now);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}

/** The head of the growing fill at a share of the tell (paint.ts, front: a shockwave's fill). */
function headOf(c: Cone, t: number): number {
  return Math.min(c.r + under, shockShare(t) * (c.r + n.outsetL));
}

/** How far a place is from the card's own shape, the part of a ring between its two sides, by geometry. */
function farOf(c: Cone, x: number, y: number): number {
  const dx = x - c.x;
  const dy = y - c.y;
  const rho = Math.hypot(dx, dy);
  const turn = Math.atan2(dy, dx) - c.dir;
  if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) <= c.half) return Math.max(0, c.hole - rho, rho - c.r);
  // In the gap, narrower than a half turn: the nearest of the shape is on one of its two sides, end and all.
  let best = Infinity;
  for (const side of [-1, 1]) {
    const e = c.dir + side * c.half;
    const along = Math.min(c.r, Math.max(c.hole, dx * Math.cos(e) + dy * Math.sin(e)));
    best = Math.min(best, Math.hypot(dx - Math.cos(e) * along, dy - Math.sin(e) * along));
  }
  return best;
}

interface Place { readonly x: number; readonly y: number; readonly rho: number; readonly far: number }

/** The places asked of a card: the gap, the hole, and the ground beside them. */
function placesOf(c: Cone): Place[] {
  const reach = c.r + n.outsetL + STEP;
  const places: Place[] = [];
  for (let y = c.y - reach + OFF_Y; y <= c.y + reach; y += STEP) {
    for (let x = c.x - reach + OFF_X; x <= c.x + reach; x += STEP) {
      const rho = Math.hypot(x - c.x, y - c.y);
      const turn = Math.atan2(y - c.y, x - c.x) - c.dir;
      if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < c.half - BESIDE_RAD && rho > c.hole + BESIDE_L) continue;
      places.push({ x, y, rho, far: farOf(c, x, y) });
    }
  }
  return places;
}

const px2 = (places: number): string => `${((places * STEP * STEP) / (POINT_L * POINT_L)).toFixed(0)} px2`;

/** The fill of a picture, and its lines at full strength: the brightening toward the head wears the pale colour faintly. */
function parted(parts: readonly Part[]): { fill: Part[]; lines: Part[] } {
  return { fill: parts.filter((p) => p.colour === CORE), lines: parts.filter((p) => p.colour !== CORE && p.alpha >= 1) };
}

/** Law 1 on a card: a line a picture of the tell that has a bare place well inside the grown shape and behind the head. */
function bareOfTell(c: Cone): { asked: number; bad: string[] } {
  const places = placesOf(c);
  const bad: string[] = [];
  let asked = 0;
  for (let k = 1; k <= SHARES; k++) {
    const t = k / SHARES;
    const head = headOf(c, t);
    const { fill, lines } = parted(laid(row(c, t, 'tell'), NOW));
    let bare = 0;
    let near = Infinity;
    let off = 0;
    for (const p of places) {
      if (!(p.far < under - hide - WELL) || !(p.rho < head - hide - WELL)) continue;
      asked++;
      if (fill.some((part) => inPart(part, p.x, p.y)) || lines.some((part) => inPart(part, p.x, p.y))) continue;
      bare++;
      near = Math.min(near, p.rho);
      off = Math.max(off, p.rho);
    }
    if (bare > 0) bad.push(`share ${t.toFixed(3)}, the head at ${head.toFixed(3)} L: ${bare} places bare (${px2(bare)}), ${near.toFixed(2)} to ${off.toFixed(2)} L from the point`);
  }
  return { asked, bad };
}

/** Law 2 on a card: the places of the strike's fill that lie farther from the card's shape than the paint grows, under no line. */
function strayOfStrike(c: Cone): { asked: number; stray: number; deepest: number } {
  const { fill, lines } = parted(laid(row(c, 1, 'live'), LIVE_AT + 1));
  let asked = 0;
  let stray = 0;
  let deepest = 0;
  for (const p of placesOf(c)) {
    if (!(p.far > under + WELL)) continue;
    asked++;
    if (!fill.some((part) => inPart(part, p.x, p.y)) || lines.some((part) => inPart(part, p.x, p.y))) continue;
    stray++;
    deepest = Math.max(deepest, p.far - under);
  }
  return { asked, stray, deepest };
}

describe('a cone wider than a half turn whose hole stays open but is too narrow for the paint', () => {
  it('a guard: the four cards are such, the two beside them are not, and every strike lays a fill', () => {
    for (const [name, c] of Object.entries(SUCH)) {
      expect(c.half, name).toBeGreaterThan(Math.PI / 2);
      // The hole stays open when the paint grows into it.
      expect(c.hole - under, name).toBeGreaterThan(0);
      // The gap is too narrow for the paint at the hole's rim, and broad enough at the cone's reach.
      expect(c.hole * Math.sin(Math.PI - c.half), name).toBeLessThan(under);
      expect(c.r * Math.sin(Math.PI - c.half), name).toBeGreaterThan(under);
      expect(wedgeBuild(c, under), name).toBe('closing');
    }
    expect(wedgeBuild(CURED['a gap of 120 degrees, a hole of 1.0 L']!, under)).toBe('band');
    expect(wedgeBuild(CURED['a disk with a notch of 120 degrees']!, under)).toBe('closing');
    for (const [name, c] of Object.entries({ ...SUCH, ...CURED })) {
      expect(parted(laid(row(c, 1, 'live'), LIVE_AT + 1)).fill.length, name).toBeGreaterThan(0);
      expect(parted(laid(row(c, 1, 'tell'), NOW)).fill.length, name).toBeGreaterThan(0);
      expect(headOf(c, 1), name).toBeGreaterThan(c.hole + hide + WELL);
    }
    // A place asked lies more than a point inside its border.
    expect(WELL).toBeGreaterThan(POINT_L);
    expect(under - hide - WELL).toBeGreaterThan(0);
  });

  for (const [name, c] of Object.entries(SUCH)) {
    it(`the tell of ${name}: the gap where it is shut is under the fill as far as the head stands`, () => {
      const { asked, bad } = bareOfTell(c);
      expect(asked).toBeGreaterThan(SHARES);
      expect(bad, `${bad.length} of ${SHARES} pictures`).toEqual([]);
    });

    it(`the strike of ${name}: no fill lies in the open hole`, () => {
      const { asked, stray, deepest } = strayOfStrike(c);
      expect(asked).toBeGreaterThan(0);
      expect(stray, `${stray} places (${px2(stray)}), up to ${(deepest / POINT_L).toFixed(1)} px beyond the grown shape`).toBe(0);
    });
  }

  for (const [name, c] of Object.entries(CURED)) {
    it(`beside them, cured, ${name}: both laws hold, so the measure asks no more than a cured mark bears`, () => {
      const tell = bareOfTell(c);
      expect(tell.asked).toBeGreaterThan(SHARES);
      expect(tell.bad).toEqual([]);
      const strike = strayOfStrike(c);
      expect(strike.asked).toBeGreaterThan(0);
      expect(strike.stray).toBe(0);
    });
  }
});
