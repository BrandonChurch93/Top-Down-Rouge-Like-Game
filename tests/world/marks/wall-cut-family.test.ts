// The paint of a mark stops at a wall, asked of a FAMILY of cut marks (the sweep of wall-cut.ts, the keeper's
// row O2699: the wrong changes that lived were of ring walls small beside the mark, of walls with no length
// or no body, of wedges at and near their whole length, of many wedges, and of the places next to a cut;
// paint-cut.test.ts asks five cuts of the game's own sizes on a grid of places). The rule is the contract's
// (src/contracts/world.ts, WorldItem.paintCut; ./cut-rule, `ruled`): "a place is painted if it lies in the
// grown mark, inside `ring` where one is given, in a wedge (no farther from `x`, `y` than that wedge's `r`)
// where wedges are given, in no box's body (its capsule) ... Each part takes away; none adds ground."
// Held here of every card of the family, paint by paint:
//   - nothing is painted where the rule takes the place;
//   - where the rule leaves the place it is painted as the whole mark is;
// at a grid of places over the mark and at places NEXT TO EVERY CUT, on both hands of it: round the ring
// wall, round every wall's body, along every wedge's end and its two sides (wall-cut.ts, its head: "the
// paint may reach that hair into a wall and never ends short of one").
// The family is drawn by a counted hand of the test's own (a seed; no chance): the shapes a mark has, in
// its tell and its strike; a ring wall from a twentieth of the mark's size to twelve times it, about the
// mark's middle or off it; one to three walls, with and without length, with and without body; none to
// eight wedges once round, each at its whole length, a hair short of it, at nothing, or between.
// The sizes and places are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { cardOf, paintNumbers } from '../../../src/world/marks/index';
import { item, reader } from './raster';
import { READ_LIMIT_MS } from './limits';
import { SEAM, byACircle, byPaint, paint, ruled, type PaintCut } from './cut-rule';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const o = paintNumbers().outsetL;
const TURN = Math.PI * 2;
const AT = { x: 10.3, y: 8.1 } as const;

// The test's own numbers: how many cards a clause asks and how many clauses; how many places across a card's
// grid; how far past the paint the grid reaches; how far off a cut the places next to it stand (twice the
// length within which a place is not asked: ./cut-rule, SEAM); how many places round a ring wall, round a
// wall's body, along a wedge's end and along each of its sides.
const CARDS = 40;
const CLAUSES = 8;
const ACROSS = 36;
const PAST = 0.3;
const NEXT = SEAM * 2;
const ROUND_RING = 96;
const ROUND_WALL = 48;
const ALONG_END = 9;
const ALONG_SIDE = 6;
// Places that part from the whole mark beside one of its own circles (./cut-rule, byACircle; paint-cut.test.ts
// allows the same): no more than this share of the places asked in a clause.
const BY_CIRCLE_MOST = 0.004;
// The test's own ceiling of the parts all the cards are laid in, to be told when a change of the cutting lays
// a twentieth more (the sweep: a wrong change that cuts every piece again, where the right one leaves a piece
// that no cut reaches as it is, paints the same ground in a fifth to a quarter more parts). MEASURED Dec 11,
// 2026: 76,343 parts on the 320 cards; the ceiling is that and a twentieth.
const PARTS_MOST = 80160;

/** A counted hand: the same numbers in the same order every time. */
function hand(seed: number): { rnd: () => number; pick: <T>(a: readonly T[]) => T } {
  let s = seed >>> 0;
  const rnd = (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  return { rnd, pick: (a) => a[Math.floor(rnd() * a.length)]! };
}
type Hand = ReturnType<typeof hand>;

function markOf(h: Hand): WorldItem {
  const size = h.pick([0.9, 1.5, 3.4, 6.2]);
  const k = Math.floor(h.rnd() * 7);
  const way = h.rnd() * TURN - Math.PI;
  const x2 = AT.x + Math.cos(way) * size * 2;
  const y2 = AT.y + Math.sin(way) * size * 2;
  if (k === 0) return item('hazard', { look: 'ring.Heavy', ...AT, size, size2: size * h.pick([0.2, 0.5, 0.8]) });
  if (k === 1) return item('hazard', { look: 'sector.Heavy', ...AT, size, size2: size * h.pick([0, 0.2, 0.6]), angle: way, arc: h.pick([0.4, 1.2, 2.75]) });
  if (k === 2) return item('hazard', { look: 'circle.Hit', ...AT, size });
  if (k === 3) return item('hazard', { look: 'sector.Hit', ...AT, size, angle: way, arc: h.pick([0.3, 0.6, 1.4]) });
  if (k === 4) return item('hazard', { look: 'capsule.Heavy', ...AT, x2, y2, size: size * 0.2 });
  if (k === 5) return { ...item('hazard', { look: 'capsule.Hit', ...AT, x2, y2, size: size * 0.2 }), mark: 'boltLine' } as WorldItem;
  return item('warning', { look: 'ring', ...AT, size, size2: size * 0.85, angle: way, arc: 0.4 });
}

type Ring = NonNullable<PaintCut['ring']>;
type Box = NonNullable<PaintCut['boxes']>[number];
type Wedge = NonNullable<PaintCut['wedges']>[number];

function cutOf(h: Hand, m: WorldItem): PaintCut {
  const s = m.size;
  const kind = Math.floor(h.rnd() * 8);
  let ring: Ring | undefined;
  let boxes: Box[] | undefined;
  let wedges: Wedge[] | undefined;
  if (kind === 0 || kind === 3 || kind === 6 || kind === 7) {
    const far = h.pick([0, 0.3, 1, 1.8]) * s;
    const a = h.rnd() * TURN;
    ring = { x: m.x + Math.cos(a) * far, y: m.y + Math.sin(a) * far, r: h.pick([0.05, 0.3, 0.7, 1, 1.6, 3, 12]) * s * (0.8 + 0.4 * h.rnd()) };
  }
  if (kind === 1 || kind === 3 || kind === 5 || kind === 7) {
    boxes = [];
    const count = 1 + Math.floor(h.rnd() * 3);
    for (let i = 0; i < count; i++) {
      const a = h.rnd() * TURN;
      const far = h.rnd() * 1.6 * s;
      const way = h.rnd() * TURN;
      const long = h.pick([0, 0, 0.5, 2, 5]) * s * h.rnd();
      const x = m.x + Math.cos(a) * far;
      const y = m.y + Math.sin(a) * far;
      const size = h.pick([0, 0.05, 0.2, 0.45, 0.9, 1.5]) * (0.5 + h.rnd());
      boxes.push({ x, y, x2: x + Math.cos(way) * long, y2: y + Math.sin(way) * long, size, size2: long / 2 + size, angle: long > 0 ? way : 0 });
    }
  }
  if ((kind === 2 || kind === 5 || kind === 6 || kind === 7) && !m.look.startsWith('capsule')) {
    const whole = s + o;
    const count = Math.floor(h.rnd() * 9);
    const first = h.rnd() * TURN - Math.PI;
    const cuts = Array.from({ length: Math.max(0, count - 1) }, () => h.rnd() * TURN).sort((a, b) => a - b);
    const ends = [0, ...cuts, TURN];
    wedges = [];
    for (let i = 0; i < count; i++) wedges.push({ from: first + ends[i]!, to: first + ends[i + 1]!, r: whole * h.pick([1, 1, 1 - 1e-7, 1 - 3e-6, 0.9999, 0, h.rnd(), h.rnd(), h.rnd()]) });
  }
  return { ...(ring ? { ring } : {}), ...(boxes ? { boxes } : {}), ...(wedges ? { wedges } : {}) };
}

/** The places asked of a card: a grid over the mark, and the places next to every cut on both its hands. */
function placesOf(mark: WorldItem, cut: PaintCut): [number, number][] {
  const card = cardOf(mark);
  const reach = card.r + o + PAST;
  const x2 = card.kind === 'lane' ? card.x2 : card.x;
  const y2 = card.kind === 'lane' ? card.y2 : card.y;
  const x0 = Math.min(card.x, x2) - reach;
  const y0 = Math.min(card.y, y2) - reach;
  const x1 = Math.max(card.x, x2) + reach;
  const y1 = Math.max(card.y, y2) + reach;
  const step = Math.max(x1 - x0, y1 - y0) / ACROSS;
  const out: [number, number][] = [];
  // The grid begins a little off the card's own lines (hole.test.ts: a place on a seam of two pieces says nothing).
  for (let y = y0 + step * 0.413; y <= y1; y += step) for (let x = x0 + step * 0.197; x <= x1; x += step) out.push([x, y]);
  const near = (x: number, y: number): void => {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) out.push([x, y]);
  };
  if (cut.ring) {
    for (let i = 0; i < ROUND_RING; i++) {
      const a = ((i + 0.37) / ROUND_RING) * TURN;
      for (const d of [-NEXT, NEXT]) near(cut.ring.x + Math.cos(a) * (cut.ring.r + d), cut.ring.y + Math.sin(a) * (cut.ring.r + d));
    }
  }
  for (const b of cut.boxes ?? []) {
    const long = Math.hypot(b.x2 - b.x, b.y2 - b.y);
    const ux = long > 0 ? (b.x2 - b.x) / long : 1;
    const uy = long > 0 ? (b.y2 - b.y) / long : 0;
    for (const d of [-NEXT, NEXT]) {
      const r = b.size + d;
      if (!(r > 0)) continue;
      // Once round the body: along its two long sides and round its two ends.
      const round = 2 * long + TURN * r;
      for (let i = 0; i < ROUND_WALL; i++) {
        let at = ((i + 0.37) / ROUND_WALL) * round;
        if (at < long) { near(b.x + ux * at - uy * r, b.y + uy * at + ux * r); continue; }
        at -= long;
        if (at < Math.PI * r) { const a = Math.atan2(uy, ux) + Math.PI / 2 - at / r; near(b.x2 + Math.cos(a) * r, b.y2 + Math.sin(a) * r); continue; }
        at -= Math.PI * r;
        if (at < long) { near(b.x2 - ux * at + uy * r, b.y2 - uy * at - ux * r); continue; }
        at -= long;
        const a = Math.atan2(uy, ux) - Math.PI / 2 - at / r;
        near(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r);
      }
    }
  }
  for (const g of cut.wedges ?? []) {
    for (let i = 0; i < ALONG_END; i++) {
      const a = g.from + ((i + 0.37) / ALONG_END) * (g.to - g.from);
      for (const d of [-NEXT, NEXT]) if (g.r + d > 0) near(mark.x + Math.cos(a) * (g.r + d), mark.y + Math.sin(a) * (g.r + d));
    }
    for (const side of [g.from, g.to]) {
      for (let i = 0; i < ALONG_SIDE; i++) {
        const d = ((i + 0.37) / ALONG_SIDE) * (mark.size + o);
        for (const off of [-NEXT, NEXT]) near(mark.x + Math.cos(side) * d - Math.sin(side) * off, mark.y + Math.sin(side) * d + Math.cos(side) * off);
      }
    }
  }
  return out;
}

const FORMS = [{ form: 'tell', t: 0.15 }, { form: 'tell', t: 0.8 }, { form: 'live', t: 1 }] as const;

/** The cards of one clause, in the hand's order. */
function cardsOf(clause: number): { mark: WorldItem; uncut: WorldItem; paintCut: PaintCut; name: string }[] {
  const h = hand(7001 + clause * 131);
  const out: { mark: WorldItem; uncut: WorldItem; paintCut: PaintCut; name: string }[] = [];
  for (let c = 0; c < CARDS; c++) {
    const mark = markOf(h);
    const uncut = { ...mark, ...h.pick(FORMS) } as WorldItem;
    const paintCut = cutOf(h, mark);
    out.push({ mark, uncut, paintCut, name: `card ${clause * CARDS + c + 1} (${uncut.look} ${uncut.form} ${uncut.t}, size ${mark.size}; ${JSON.stringify(paintCut).slice(0, 200)})` });
  }
  return out;
}

describe('the paint of a mark stops at a wall, of a family of cut marks (the sweep of wall-cut.ts, O2699)', () => {
  for (let clause = 0; clause < CLAUSES; clause++) {
    it(`cards ${clause * CARDS + 1} to ${(clause + 1) * CARDS}: nothing is painted where the rule takes the place, and elsewhere the mark is the whole mark's`, () => {
      const faults: string[] = [];
      let asked = 0;
      let taken = 0;
      let byCircle = 0;
      let cutCards = 0;
      for (const { mark, uncut, paintCut, name } of cardsOf(clause)) {
        const was = paint(uncut);
        const now = paint({ ...uncut, paintCut } as WorldItem);
        const before = byPaint(was);
        const after = byPaint(now);
        const places = placesOf(mark, paintCut).map(([x, y]) => [x, y, ruled(paintCut, mark, x, y)] as const).filter((p) => p[2] !== 'seam');
        let tookHere = 0;
        for (const key of new Set([...before.keys(), ...after.keys()])) {
          const a = reader(before.get(key) ?? []);
          const b = reader(after.get(key) ?? []);
          // A paint at full strength may lie on itself; a thinner one is laid once on every place.
          const full = (before.get(key) ?? after.get(key))![0]!.alpha >= 1;
          for (const [x, y, rule] of places) {
            asked++;
            const ca = a(x, y);
            const cb = b(x, y);
            if (rule === 'no') {
              if (ca > 0) tookHere++;
              if (cb > 0) faults.push(`${name}: ${key} at ${x.toFixed(4)}, ${y.toFixed(4)}: painted where the rule takes the place`);
              continue;
            }
            if (full ? ca > 0 === cb > 0 : ca === cb) continue;
            if (byACircle(was, x, y)) byCircle++;
            else faults.push(`${name}: ${key} at ${x.toFixed(4)}, ${y.toFixed(4)}: ${ca} of the whole mark, ${cb} of the cut one`);
          }
        }
        taken += tookHere;
        if (tookHere > 0) cutCards++;
      }
      expect(faults.slice(0, 5)).toEqual([]);
      // The clause asks something: most of its cards have paint of the whole mark that the cut takes.
      expect(cutCards).toBeGreaterThan(CARDS / 2);
      expect(taken).toBeGreaterThan(0);
      expect(byCircle / asked).toBeLessThan(BY_CIRCLE_MOST);
    });
  }

  it('the whole family is laid in no more parts than its ceiling: a cut that leaves a piece as it is, where it may, stays so', () => {
    let parts = 0;
    for (let clause = 0; clause < CLAUSES; clause++) for (const { uncut, paintCut } of cardsOf(clause)) parts += paint({ ...uncut, paintCut } as WorldItem).length;
    expect(parts).toBeLessThan(PARTS_MOST);
  });
});
