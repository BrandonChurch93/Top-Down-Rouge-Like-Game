// MARKS 215. THE GROWING FILL OF A CONE WITH A HOLE, AND OF EVERY CONE'S TWO GROWN SIDES: WHOLE BEHIND THE
// HEAD'S LINE (the keeper's row O2650; MARKS 211's "NOT ASKED, AND SAID": "the round corners beyond the
// card's rim" and "the end of each grown side's box short of the head's arc").
//
// THE FAULT (MEASURED on a tool's raster of the painter's own parts, out/work/marks/a21/, and on the items
// the stored ride of level 5 of Land 7 lists for its Ring, laid by the game's own row `warning`): the
// footprint's wash and the strike's fill hold each grown side whole (shapes.ts, fill: the side's box and a
// round corner at each of its ends); the tell's GROWING fill (paint.ts, front) laid the fan and ONE box a
// side from the hole to where the box's far corner meets the fill's circle. So, behind the head's line,
// bare wash stood in three places of each side:
//   - THE HOLE'S ROUND CORNER, never laid: a quarter of a disc as broad as the paint is grown, from the tick
//     the head reaches it to the release;
//   - THE BOX'S END, bare short of the head's arc and deeper than the line hides while the head is near the
//     middle (the keeper's row);
//   - THE RIM'S ROUND CORNER, never laid: bare behind the line from the tick the head passes the card's rim
//     to the release.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.136 (a shockwave's radial fill: "the same share of the painted
// footprint's ... radius as the fixture's is of the card's"), l.132 (the footprint is the card's shape grown
// by the outset "as a true offset with round corners").
//
// THE LAW, on the tell of a cone that wears the growing fill (a cone with a hole; a disk with a notch):
//   - behind the head's line (its dark surround's inner edge) the fill is whole: every place of the grown
//     shape there that the mark's own pale edge line does not cover is laid once: the fan, the two grown
//     sides, the round corners at the hole and beyond the rim;
//   - no place of the mark is laid twice by the fill, none ahead of the head, none outside the footprint,
//     and beside the fan (on the two grown sides and their corners) none outside the fill's own grown shape;
//   - a round corner, at the hole or beyond the rim, that the head has passed whole is the strike's own
//     piece, so nothing of it moves at release, and it is not laid before;
//   - where one box's end lies under the head's line, and the head stands between the hole's corner and the
//     rim, a side is the ONE box it was, from the hole to where its far corner meets the fill's circle.
//
// NOT ASKED, AND SAID: the fill's inner end at a hole, which is kept in steps under the hole's two edge lines
// (paint.ts, front); what lies under the head's line itself and under the mark's pale edge line (a side
// that ends on a round is laid in strips whose steps lie under that line: paint.ts, front); the brightening
// toward the head, which is laid on the fan's own angle alone; a fan wider than a half turn whose hole stays
// open but too narrow for the paint (fill-join.test.ts says the same of it); a mark the room's wall or a
// standing stone cuts; a cone that wears a swept edge, a Shockwave ring's ticks or the Toll's signs in the
// fill's place. The cards are the test's own; the numbers of the paint are read by name.
// RED FIRST, AND WHAT WAS NOT: the laws of the small, the narrow, the broad, the wide and the long cone and
// of the disk were written BEFORE the cure and were red on the painter of MARKS 214. The ring with a gap
// (found after the cure, in the stored ride of level 1 of Land 1) and the law of the rim's round corner
// (found by unhooking the cure piece by piece: no law held that piece) were written AFTER it; the whole
// file was then run on the kept painter of MARKS 214 and is red there in 16 of its 37. No picture is read.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { fill, wedgeBuild, type Card, type Lay } from '../../../src/world/marks/index';
import { paintNumbers, ringShare, shockShare } from '../../../src/world/marks/numbers';
import { cardOf, hazard, warning, widths } from '../../../src/world/marks/paint';
import { READ_LIMIT_MS } from './limits';
import { count, item, recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const RAD = Math.PI / 180;
const QUARTER = Math.PI / 4;
/** The test's own: the length of a point in L; how fine the places are asked (L); how near a border a place is not asked (L). */
const POINT_L = 1 / 96;
const STEP = 0.0137;
const AWAY = 0.004;
/** The rules' tick the row goes live on, and the picture's moment, before it (the test's own). */
const LIVE_AT = 400;
const NOW = 350;

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const CORE = n.palette.core;
/** What a wash and a core are grown by (paint.ts, paintDanger: to the middle of the pale edge). */
const under = n.outsetL - w.dark - w.pale / 2;
/** What the head's line hides behind the head: its pale breadth and its dark surround (paint.ts, front). */
const hide = w.pale + w.surround;
/**
 * What the head's line hides AS IT IS LAID (O2708's find, floor reader 2's head-line-laid.test.ts): the dark
 * is laid in straight pieces whose ends stand off the circle by up to an eighth of the line's whole width
 * (shapes.ts, arcLine), and the painter takes that off what a strip's end may be deep (paint.ts, front).
 */
const hideLaid = hide - (w.pale + w.surround * 2) / 8;

interface Cone { readonly r: number; readonly hole: number; readonly half: number; readonly dir: number; readonly x: number; readonly y: number; readonly ring?: true }
// The test's own. A small cone of the size the Ring's pieces have on level 5 of Land 7 (MEASURED in the stored
// ride: out/work/marks/a21/); a narrow one, a broad one, one wider than a half turn; a long one whose hole is
// small; a ring with a gap of the size the stored ride of level 1 of Land 1 lists (a `warning` of the look
// `ring`: its head crosses the band by the band's own share, numbers.ts, ringShare); and a disk with a notch,
// which has no hole and the rim's corners.
const CONES: Record<string, Cone> = {
  'a small cone with a hole': { r: 1.86, hole: 0.66, half: 54.6 * RAD, dir: 4.39, x: -7.5, y: 10.6 },
  'a narrow cone with a hole': { r: 3, hole: 0.6, half: 30 * RAD, dir: 0.4, x: 3.3, y: -1.7 },
  'a broad cone with a broad hole': { r: 2.4, hole: 0.9, half: 80 * RAD, dir: -1.9, x: 10.3, y: 8.1 },
  'a cone wider than a half turn with a hole': { r: 3, hole: 1.0, half: 120 * RAD, dir: 2.6, x: 0.3, y: -0.9 },
  'a long cone with a small hole': { r: 6, hole: 0.45, half: 45 * RAD, dir: -0.6, x: 5.5, y: 3.5 },
  'a ring with a gap': { r: 4.16, hole: 3.76, half: 165.5 * RAD, dir: 1.04, x: -9.6, y: 0.96, ring: true },
  'a disk with a notch of 120 degrees': { r: 1.4, hole: 0, half: 120 * RAD, dir: 1.1, x: -2.2, y: 1.7 },
};
/** The shares of the tell asked: the lock, the release, and so many between. */
const SHARES = Array.from({ length: 61 }, (_, i) => i / 60);

function row(c: Cone, t: number, form: 'tell' | 'live' = 'tell'): WorldItem {
  // A ring with a gap is given by its gap: the gap's bearing and half its arc (paint.ts, CARD_OF).
  if (c.ring) return item('warning', { form, t, x: c.x, y: c.y, look: 'ring', size: c.r, size2: c.hole, angle: c.dir - Math.PI, arc: Math.PI - c.half, liveAt: LIVE_AT, endAt: LIVE_AT } as Partial<WorldItem>);
  return item('hazard', { form, t, x: c.x, y: c.y, look: 'sector.Crushing', size: c.r, size2: c.hole, angle: c.dir, arc: c.half, mark: 'cone.front', liveAt: LIVE_AT, endAt: LIVE_AT + 60 } as Partial<WorldItem>);
}

/** What the game's painter lays of a row, its wash kept apart. */
function laid(it: WorldItem, now = NOW): Part[] {
  const rec = recorder(POINT_L, now);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  if (it.kind === 'warning') warning(it, sink);
  else hazard(it, sink);
  return rec.parts;
}

/** The card grown by `g` as the wash and the core are (shapes.ts, fill). */
function print(card: Card, g: number): Part[] {
  const { sink, parts } = recorder();
  const lay: Lay = (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1);
  fill(lay, card, g);
  return parts;
}

/** The head of the growing fill at a share of the tell (paint.ts, front: a shockwave's fill). */
function headOf(c: Cone, t: number): number {
  const open = c.hole - n.outsetL;
  if (c.ring) return Math.min(c.r + under, open + ringShare(t) * (c.r + n.outsetL - open));
  return Math.min(c.r + under, shockShare(t) * (c.r + n.outsetL));
}

/** Where a side's box begins along the side: at the hole, or at the foot of the grown apex of a closed notch. */
function startOf(c: Cone): number {
  return c.hole > 0 ? c.hole : under / Math.tan(Math.PI - c.half);
}

/** A place in a side's own frame: `along` the side from the middle, `off` it away from the fan. */
function place(c: Cone, side: number, along: number, off: number): [number, number] {
  const e = c.dir + side * c.half;
  const o = e + side * (Math.PI / 2);
  return [c.x + Math.cos(e) * along + Math.cos(o) * off, c.y + Math.sin(e) * along + Math.sin(o) * off];
}

const core = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === CORE);
const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');

describe('the growing fill of a cone: the cases', () => {
  it('a guard: every cone with a hole leaves it open with a round corner at each side, and the disk with a notch is painted closed at its apex', () => {
    for (const [name, c] of Object.entries(CONES)) {
      const card = cardOf(row(c, 0));
      expect(card.kind, name).toBe('wedge');
      if (card.kind !== 'wedge') continue;
      expect(wedgeBuild(card, under), name).toBe(c.hole > 0 ? 'band' : 'closing');
      expect(card.ring === true, name).toBe(c.ring === true);
      expect(Math.cos(card.dir - c.dir), name).toBeCloseTo(1, 12);
      expect(c.r, name).toBeGreaterThan(startOf(c) + under);
    }
  });

  it('a guard: the tell wears the growing fill (a fill of the core that is larger at a later share)', () => {
    for (const [name, c] of Object.entries(CONES)) {
      const size = (t: number): number => core(laid(row(c, t))).reduce((a, p) => a + (p.shape === 'sector' ? p.sx * p.sx * p.p0 * (1 - p.p1 * p.p1) : 0), 0);
      expect(size(0.5), name).toBeGreaterThan(size(0.1));
      expect(size(1), name).toBeGreaterThan(size(0.5));
    }
  });

  it("a guard: on every cone with a hole the head crosses the hole's round corner and the rim's inside the shares asked", () => {
    for (const [name, c] of Object.entries(CONES)) {
      expect(headOf(c, 1), name).toBeGreaterThan(c.r + hide);
      if (c.hole > 0) expect(headOf(c, 1), name).toBeGreaterThan(Math.hypot(c.hole, under));
    }
  });
});

describe("the growing fill of a cone: whole behind the head's line", () => {
  for (const [name, c] of Object.entries(CONES)) {
    it(`${name}: every place of the grown shape nearer the middle than the line's dark inner edge, and clear of the mark's pale edge line, is laid once`, () => {
      const card = cardOf(row(c, 0));
      // Clear of the pale edge line: inside the card grown by so much less (a true offset lies inside a larger one).
      const shape = print(card, under - w.pale / 2 - AWAY);
      const start = startOf(c);
      // The fill's inner end at a hole is kept in steps under the hole's two edge lines (paint.ts, front): not asked.
      const low = c.hole > 0 ? c.hole - under + (w.dark + w.pale) / 2 + AWAY : 0;
      let fan = 0;
      let corner = 0;
      let strip = 0;
      let rim = 0;
      for (const t of SHARES) {
        const head = headOf(c, t);
        const far = head - hide - AWAY;
        if (!(far > 0)) continue;
        const parts = core(laid(row(c, t)));
        const bad: string[] = [];
        const ask = (x: number, y: number, where: string): boolean => {
          const rho = Math.hypot(x - c.x, y - c.y);
          if (rho > far || rho < low || count(shape, x, y) === 0) return false;
          const k = count(parts, x, y);
          if (k !== 1) bad.push(`${k} ${where} at ${x.toFixed(3)}, ${y.toFixed(3)} (${rho.toFixed(3)} L from the middle, the head at ${head.toFixed(3)} L)`);
          return true;
        };
        // The whole mark, coarsely.
        const step = Math.max(STEP, far / 90);
        for (let y = c.y - far; y <= c.y + far; y += step) for (let x = c.x - far; x <= c.x + far; x += step) if (ask(x, y, 'in the mark')) fan++;
        // The two grown sides, finely: from behind the hole's corner to beyond the rim's.
        for (const side of [-1, 1]) {
          for (let off = STEP / 3; off < under; off += STEP) {
            for (let along = start - under; along < c.r + under; along += STEP) {
              const [x, y] = place(c, side, along, off);
              const where = along < start ? "at the hole's corner" : along > c.r ? "at the rim's corner" : 'on a grown side';
              if (!ask(x, y, where)) continue;
              if (along < start) corner++; else if (along > c.r) rim++; else strip++;
            }
          }
        }
        expect(bad.slice(0, 5), `share ${t.toFixed(3)}: ${bad.length} places`).toEqual([]);
      }
      expect(fan).toBeGreaterThan(20000);
      expect(strip).toBeGreaterThan(20000);
      expect(rim).toBeGreaterThan(1000);
      if (c.hole > 0) expect(corner).toBeGreaterThan(10000);
    });
  }
});

describe('the growing fill of a cone: laid once, behind the head, inside the footprint', () => {
  for (const [name, c] of Object.entries(CONES)) {
    it(`${name}: no place is laid twice, none ahead of the head, none outside the footprint, and beside the fan none outside the fill's own grown shape`, () => {
      const card = cardOf(row(c, 0));
      // The footprint, to the dark edge's outside: the fill's inner end at a hole is kept in steps under the
      // hole's two edge lines (paint.ts, front). Beside the fan, the fill's own grown shape.
      const foot = print(card, n.outsetL);
      const grown = print(card, under);
      const start = startOf(c);
      let on = 0;
      for (const t of SHARES) {
        const head = headOf(c, t);
        const parts = core(laid(row(c, t)));
        const bad: string[] = [];
        const ask = (x: number, y: number, shape: readonly Part[] = foot): void => {
          const k = count(parts, x, y);
          if (k === 0) return;
          on++;
          const rho = Math.hypot(x - c.x, y - c.y);
          if (k > 1) bad.push(`${k} at ${x.toFixed(3)}, ${y.toFixed(3)}`);
          else if (rho > head + AWAY) bad.push(`ahead of the head at ${x.toFixed(3)}, ${y.toFixed(3)} (${rho.toFixed(3)} L out, the head at ${head.toFixed(3)} L)`);
          else if (count(shape, x, y) === 0) bad.push(`outside the ${shape === foot ? 'footprint' : 'grown shape'} at ${x.toFixed(3)}, ${y.toFixed(3)}`);
        };
        const reach = c.r + under + 0.2;
        const step = Math.max(STEP, reach / 70);
        for (let y = c.y - reach; y <= c.y + reach; y += step) for (let x = c.x - reach; x <= c.x + reach; x += step) ask(x, y);
        // About the two grown sides, finely, and past them on every hand.
        for (const side of [-1, 1]) {
          for (let off = AWAY; off < under + 0.1; off += STEP) {
            for (let along = start - under - 0.1; along < c.r + under + 0.1; along += STEP) ask(...place(c, side, along, off), grown);
          }
        }
        expect(bad.slice(0, 5), `share ${t.toFixed(3)}: ${bad.length} places`).toEqual([]);
      }
      expect(on).toBeGreaterThan(50000);
    });
  }
});

describe("the growing fill of a cone with a hole: the hole's round corner is the strike's own", () => {
  for (const [name, c] of Object.entries(CONES)) {
    if (!(c.hole > 0)) continue;
    it(`${name}: from the share the head has passed it whole the tell lays the quarter the strike lays there, piece for piece, and never before`, () => {
      // The strike's own two (shapes.ts, fill: "The round corner where the side ends on the hole").
      const own = (p: Part): boolean => p.shape === 'sector' && Math.abs(p.sx - under) < 1e-9 && Math.abs(p.p0 - QUARTER) < 1e-9 && p.p1 === 0 && Math.abs(Math.hypot(p.x - c.x, p.y - c.y) - c.hole) < 1e-9;
      // The ring with a gap is a warning and has no strike of its own row: there, the footprint's own two.
      const struck = (c.ring ? print(cardOf(row(c, 0)), under) : core(laid(row(c, 1, 'live'), LIVE_AT + 1))).filter(own).map(key).sort();
      expect(struck.length).toBe(2);
      let before = 0;
      let after = 0;
      for (const t of SHARES) {
        const head = headOf(c, t);
        const whole = Math.hypot(c.hole, under);
        if (Math.abs(head - whole) < 1e-6) continue;
        const quarters = core(laid(row(c, t))).filter(own).map(key).sort();
        if (head < whole) { before++; expect(quarters, `share ${t.toFixed(3)}`).toEqual([]); } else { after++; expect(quarters, `share ${t.toFixed(3)}`).toEqual(struck); }
      }
      expect(after).toBeGreaterThan(0);
      if (headOf(c, 0) < Math.hypot(c.hole, under)) expect(before).toBeGreaterThan(0);
    });
  }
});

describe("the growing fill of a cone: the rim's round corner is the strike's own", () => {
  for (const [name, c] of Object.entries(CONES)) {
    it(`${name}: where the head passes it whole the tell lays the quarter the strike lays there, piece for piece, and never before`, () => {
      // The strike's own two (shapes.ts, fill: the round corner where a side ends beyond the card's rim).
      const own = (p: Part): boolean => p.shape === 'sector' && Math.abs(p.sx - under) < 1e-9 && Math.abs(p.p0 - QUARTER) < 1e-9 && p.p1 === 0 && Math.abs(Math.hypot(p.x - c.x, p.y - c.y) - c.r) < 1e-9;
      const struck = (c.ring ? print(cardOf(row(c, 0)), under) : core(laid(row(c, 1, 'live'), LIVE_AT + 1))).filter(own).map(key).sort();
      expect(struck.length).toBe(2);
      let before = 0;
      let after = 0;
      for (const t of SHARES) {
        const head = headOf(c, t);
        const quarters = core(laid(row(c, t))).filter(own).map(key).sort();
        if (head < c.r + under - 1e-9) { before++; expect(quarters, `share ${t.toFixed(3)}`).toEqual([]); } else { after++; expect(quarters, `share ${t.toFixed(3)}`).toEqual(struck); }
      }
      expect(before).toBeGreaterThan(0);
      // The head ends as far out as the paint is grown where the card is small (numbers.ts, shockShare).
      expect(after > 0, 'the head passes it whole').toBe(headOf(c, 1) >= c.r + under - 1e-9);
    });
  }

  it('a guard: on the small cone, the ring with a gap and the disk with a notch the head passes the rim\'s round corner whole; on the long cone it does not', () => {
    for (const name of ['a small cone with a hole', 'a ring with a gap', 'a disk with a notch of 120 degrees']) expect(headOf(CONES[name], 1), name).toBeGreaterThanOrEqual(CONES[name].r + under - 1e-9);
    expect(headOf(CONES['a long cone with a small hole'], 1)).toBeLessThan(CONES['a long cone with a small hole'].r + under - 1e-6);
  });
});

describe("the growing fill of a cone with a hole: one box a side where its end lies under the head's line", () => {
  for (const [name, c] of Object.entries(CONES)) {
    if (!(c.hole > 0)) continue;
    it(`${name}: between the hole's corner and the rim, with the head so far out that one box's end is hidden, each side is one box from the hole to where its far corner meets the fill's circle`, () => {
      let asked = 0;
      for (const t of SHARES) {
        const head = headOf(c, t);
        // One box's end is as deep behind the head as the head is farther out than the box's far corner is along the side.
        // Hidden: under the line as laid, not under the true circle's (between the two a side is strips still).
        const reach = Math.sqrt(Math.max(0, head * head - under * under));
        if (!(head - reach < hideLaid - 1e-6) || !(reach > c.hole + 1e-6) || !(head < c.r - 1e-6)) continue;
        asked++;
        const boxes = core(laid(row(c, t))).filter((p) => p.shape === 'box');
        expect(boxes.length, `share ${t.toFixed(3)}`).toBe(2);
        for (const b of boxes) {
          expect(Math.abs(b.sx), `share ${t.toFixed(3)}: its length`).toBeCloseTo(reach - c.hole, 9);
          expect(Math.abs(b.sy), `share ${t.toFixed(3)}: its breadth`).toBeCloseTo(under, 9);
        }
      }
      expect(asked).toBeGreaterThan(5);
    });
  }
});
