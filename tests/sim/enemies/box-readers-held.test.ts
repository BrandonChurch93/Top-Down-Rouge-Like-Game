// O780 (work/OWED.md, D's row, "Box readers to mend"): the readers of a box in the enemies' folder, a case a
// reader, written by the elites' builder on the enemies' builder's lent file (his mail of Dec 10, 2026,
// 6:27 AM MT: "one new file, lent by name ... a case a reader"; "If you find a red: the failing test UNMARKED
// on your line"). What the row names still open: "(1) enemies: landrule.ts disksOf l.95 (a chain of discs
// leaves box places unread)", now src/sim/enemies/lands/shared.ts, `disksOf` under `siteFree`; and
// "`burrower.ts` l.95 in the rev that lays the strip as a box".
//
// TWO CASES OF THIS FILE ARE RED ON MAIN 57b00891 AND UNMARKED, by the owner's word; each says so above itself.
//
// No number of the game is typed: every size is a card's own measure by its name (num(heading, field) of
// src/sim/enemies/reads). The counts of pairs, the seeds and the shares of a size are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, Enemy, Hazard, State } from '../../../src/sim/contract/index';
import { digging } from '../../../src/sim/enemies/burrower';
import { keysOf, shapeTouches } from '../../../src/sim/enemies/hand';
import { bodyId } from '../../../src/sim/enemies/index';
import { siteFree } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { VIEW_OF_ONE, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop).
 * The Burrower's cases step the enemies' real module on its own bed.
 */
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const RAM = 'Ram, Telegraphed Charger';
const ERUPT = 'Erupt, Burrower';
const LAND = 'LA2';
const BODY = 'Root Creeper';

type Box = Extract<AnyShape, { kind: 'box' }>;
type Capsule = Extract<AnyShape, { kind: 'capsule' }>;
type Long = Box | Capsule;
interface P { x: number; y: number }

/** A mark in its tell that hurts, of this shape: what a new site may not obscure (tests/sim/enemies/site-box.test.ts). */
const told = (shape: AnyShape): State => ({ hazards: [{ owner: 'enemies', phase: 'tell', own: {}, shape }] }) as unknown as State;

/** The four corners of a box: its middle, its half length as a vector, its half width across (the contract's BoxShape). */
function cornersOf(b: Box): P[] {
  const half = Math.sqrt(b.hx * b.hx + b.hy * b.hy);
  const ux = half > 0 ? b.hx / half : 1;
  const uy = half > 0 ? b.hy / half : 0;
  return ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).map(([a, c]) => ({ x: b.x + a * b.hx - c * uy * b.w, y: b.y + a * b.hy + c * ux * b.w }));
}

/** How far a point lies from a stretch of a line. */
function fromStretch(p: P, s: P, e: P): number {
  const ex = e.x - s.x;
  const ey = e.y - s.y;
  const l2 = ex * ex + ey * ey;
  const t = l2 > 0 ? Math.min(1, Math.max(0, ((p.x - s.x) * ex + (p.y - s.y) * ey) / l2)) : 0;
  return Math.sqrt((p.x - s.x - ex * t) * (p.x - s.x - ex * t) + (p.y - s.y - ey * t) * (p.y - s.y - ey * t));
}

/** How far two stretches of a line lie apart: nothing where they cross. */
function stretchesApart(a: P, b: P, c: P, d: P): number {
  const side = (o: P, p: P, q: P): number => (p.x - o.x) * (q.y - o.y) - (p.y - o.y) * (q.x - o.x);
  const d1 = side(c, d, a);
  const d2 = side(c, d, b);
  const d3 = side(a, b, c);
  const d4 = side(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(fromStretch(a, c, d), fromStretch(b, c, d), fromStretch(c, a, b), fromStretch(d, a, b));
}

/** True where a point lies in a box or on its rim. */
function inBox(p: P, corners: readonly P[]): boolean {
  let sign = 0;
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i]!;
    const b = corners[(i + 1) % corners.length]!;
    const c = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
    if (c === 0) continue;
    if (sign === 0) sign = Math.sign(c);
    else if (Math.sign(c) !== sign) return false;
  }
  return true;
}

/**
 * THE EXACT TEST OF TWO SHAPES, the test's own and no reader of the game: how far a box or a capsule lies from
 * another, nothing where the two meet. A box is its four sides and what they hold; a capsule its middle line
 * and its radius.
 */
function apart(a: Long, b: Long): number {
  const pa = a.kind === 'box' ? cornersOf(a) : [{ x: a.x0, y: a.y0 }, { x: a.x1, y: a.y1 }];
  const pb = b.kind === 'box' ? cornersOf(b) : [{ x: b.x0, y: b.y0 }, { x: b.x1, y: b.y1 }];
  if (a.kind === 'box' && pb.some((p) => inBox(p, pa))) return 0;
  if (b.kind === 'box' && pa.some((p) => inBox(p, pb))) return 0;
  const sides = (s: Long, ps: P[]): [P, P][] => (s.kind === 'box' ? ps.map((p, i) => [p, ps[(i + 1) % ps.length]!] as [P, P]) : [[ps[0]!, ps[1]!]]);
  let least = Infinity;
  for (const [p, q] of sides(a, pa)) for (const [r, s] of sides(b, pb)) least = Math.min(least, stretchesApart(p, q, r, s));
  return Math.max(0, least - (a.kind === 'box' ? 0 : a.r) - (b.kind === 'box' ? 0 : b.r));
}

/** A seeded row of shares between nothing and one: the test's own, so that a red names the same pair twice. */
function shares(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

type Kind = 'box longer than wide' | 'capsule' | 'box shorter than wide';
const KINDS: readonly Kind[] = ['box longer than wide', 'capsule', 'box shorter than wide'];
/** How many pairs each pairing of two kinds is asked with, and how near the rim a pair is left out as neither. */
const PAIRS = 20_000;
const RIM = 1e-9;

/**
 * A shape of a kind on a field as wide as the Ram's lane is long, turned any way: its half width a share of
 * the Ram's own, its half length longer than that (a box longer than wide, a capsule) or shorter (a box
 * shorter than wide).
 */
function shapeOf(kind: Kind, next: () => number): Long {
  const span = num(RAM, 'laneLength_L');
  const wide = num(RAM, 'laneWidth_L') / 2;
  const x = (next() - 0.5) * span;
  const y = (next() - 0.5) * span;
  // A bearing: a point of the square but its middle, set to a length of one.
  let dx = next() - 0.5;
  let dy = next() - 0.5;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d === 0) { dx = 1; dy = 0; } else { dx /= d; dy /= d; }
  const w = wide * (0.1 + next());
  const half = kind === 'box shorter than wide' ? w * (0.05 + next() * 0.9) : w * (1 + next() * 6);
  if (kind === 'capsule') return { kind: 'capsule', x0: x - dx * half, y0: y - dy * half, x1: x + dx * half, y1: y + dy * half, r: w };
  return shapeBox(x - dx * half, y - dy * half, x + dx * half, y + dy * half, w);
}

/** Over the seeded pairs of two kinds: how many meet, how many of those siteFree lets through, how many apart it bars. */
function ask(asked: Kind, against: Kind, seed: number): { meet: number; missed: number; barredApart: number } {
  const next = shares(seed);
  const out = { meet: 0, missed: 0, barredApart: 0 };
  for (let i = 0; i < PAIRS; i++) {
    const a = shapeOf(asked, next);
    const b = shapeOf(against, next);
    const far = apart(a, b);
    if (far > 0 && far < RIM) continue;
    const barred = !siteFree(told(b), a);
    if (far === 0) {
      out.meet += 1;
      if (!barred) out.missed += 1;
    } else if (barred) out.barredApart += 1;
  }
  return out;
}

describe('O780, the land rules\' reader of a site (src/sim/enemies/lands/shared.ts, disksOf under siteFree; ENEMIES-behaviours.md l.519, "may not overlap another pending or live rule footprint")', () => {
  let seed = 780;
  for (const asked of KINDS) for (const against of KINDS) {
    if (asked === 'box shorter than wide' && against === 'box shorter than wide') continue;
    const mine = seed++;
    it(`a ${asked} asked against a ${against}: over ${PAIRS} seeded pairs the site is barred where the two shapes meet and free where they lie apart`, () => {
      const got = ask(asked, against, mine);
      expect(got.meet, 'pairs that meet are among them').toBeGreaterThan(0);
      expect(got.meet, 'pairs that lie apart are among them').toBeLessThan(PAIRS);
      expect({ missed: got.missed, barredApart: got.barredApart }).toEqual({ missed: 0, barredApart: 0 });
    });
  }

  // RED ON MAIN 57b00891, UNMARKED BY THE OWNER'S WORD (the enemies' builder, Dec 10, 2026, 6:27 AM MT). The
  // cure is his, in src/sim/enemies/lands/shared.ts, `disksOf`: a box shorter than wide is read as ONE disc at
  // its middle, as wide as the box is deep, and its four corners; two such that cross as a plus meet at no
  // disc and no corner of either. The comment at disksOf names another place ("only where two long shapes meet
  // sliver on sliver is a meeting missed"): the nine cases above find none there.
  it('two boxes, each shorter than wide, that cross as a plus: the site is barred', () => {
    const w = num(RAM, 'laneWidth_L') / 2;
    // Each box an eighth as deep as it is wide. The one stands across x at the middle; the other is the same
    // box turned a quarter, half the half width up and to the side: it crosses the first well inside both.
    const deep = w / 8;
    const one = shapeBox(0 - deep, 0, deep, 0, w);
    const other = shapeBox(w / 2, w / 2 - deep, w / 2, w / 2 + deep, w);
    expect(apart(one, other), 'the two boxes meet').toBe(0);
    // A point in both, for the eye: the first box's own middle line where the second lies across it.
    expect(shapeTouches(one, { x: 0, y: w / 2 }, 0) && shapeTouches(other, { x: 0, y: w / 2 }, 0), 'a point lies in both').toBe(true);
    expect(siteFree(told(other), one), 'the one asked against the other').toBe(false);
    expect(siteFree(told(one), other), 'the other asked against the one').toBe(false);
  });

  it('over seeded pairs of two boxes, each shorter than wide, no site is barred where the two lie apart', () => {
    expect(ask('box shorter than wide', 'box shorter than wide', seed).barredApart).toBe(0);
  });
});

/** Long enough for a body that stands where its card's "When" holds to begin, and to travel and tell after: the bound of every loop here. */
const waitOf = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s'));

/**
 * A Burrower with the rider standing still to its right, in the middle of its dig band (as
 * tests/sim/enemies/burrower-root-push.test.ts lays it), stepped to the first tick its Fissure strip lies in
 * its tell; null where none was laid within the bound.
 */
function stripInTell(): { bed: Bed; e: Enemy; strip: Hazard } | null {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const rider = bed.state.rider.pos;
  const d = (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2;
  const e = bed.put(bodyId(bed.data, LAND, BODY), 'regular', { x: rider.x - d, y: rider.y });
  const bound = waitOf(bed);
  for (let i = 0; i < bound && !digging(e); i++) bed.step();
  if (!digging(e)) return null;
  for (let i = 0; i < bound && keysOf(e).st !== 'tell'; i++) bed.step();
  const strips = hazardsOf(bed, e).filter((z) => z.phase === 'tell');
  return strips.length === 1 ? { bed, e, strip: strips[0]! } : null;
}

describe('O780, the Burrower\'s Fissure strip (src/sim/enemies/burrower.ts, stripOf; ENEMIES-behaviours.md l.467, "inside a fixed rectangular footprint"; l.468, "No damage beyond the marked strip")', () => {
  it('the strip is laid in its tell, and its mark is the card\'s rectangle: a box as long and as wide as the card says', () => {
    const laid = stripInTell();
    expect(laid, 'a strip in its tell').not.toBeNull();
    const mark = laid!.strip.mark!.shape as Box;
    expect(mark.kind).toBe('box');
    const half = Math.sqrt(mark.hx * mark.hx + mark.hy * mark.hy);
    expect(half * 2).toBeCloseTo(num(ERUPT, 'stripLength_L'));
    expect(mark.w * 2).toBeCloseTo(num(ERUPT, 'stripWidth_L'));
  });

  it('l.468, "No damage beyond the marked strip": a place a quarter of the half width outside each corner of the mark is not in the shape that hurts', () => {
    const laid = stripInTell();
    expect(laid, 'a strip in its tell').not.toBeNull();
    const mark = laid!.strip.mark!.shape as Box;
    const q = mark.w / 4;
    for (const c of cornersOf(mark)) {
      const far = Math.sqrt((c.x - mark.x) * (c.x - mark.x) + (c.y - mark.y) * (c.y - mark.y));
      const out = { x: c.x + (c.x - mark.x) / far * q, y: c.y + (c.y - mark.y) / far * q };
      expect(shapeTouches(mark, out, 0), 'the place is outside the mark').toBe(false);
      expect(shapeTouches(laid!.strip.shape, out, 0)).toBe(false);
    }
  });

  // RED ON MAIN 57b00891, UNMARKED BY THE OWNER'S WORD (the enemies' builder, Dec 10, 2026, 6:27 AM MT). The
  // cure is his, in src/sim/enemies/burrower.ts: `stripOf` lays "the capsule that lies in the strip" (its PICK,
  // "until the lead's word on the boxes"; the manager's BUILD-36, "a lane hurts and is painted as its card's
  // rectangle"), so a rider in a corner of the painted rectangle is not hurt.
  it('l.467, "a fixed rectangular footprint": a place a quarter of the half width inside each corner of the mark is in the shape that hurts', () => {
    const laid = stripInTell();
    expect(laid, 'a strip in its tell').not.toBeNull();
    const mark = laid!.strip.mark!.shape as Box;
    const q = mark.w / 4;
    for (const c of cornersOf(mark)) {
      const far = Math.sqrt((c.x - mark.x) * (c.x - mark.x) + (c.y - mark.y) * (c.y - mark.y));
      const inside = { x: c.x - (c.x - mark.x) / far * q, y: c.y - (c.y - mark.y) / far * q };
      expect(shapeTouches(mark, inside, 0), 'the place is in the mark').toBe(true);
      expect(shapeTouches(laid!.strip.shape, inside, 0), 'the place is in the shape that hurts').toBe(true);
    }
  });
});
