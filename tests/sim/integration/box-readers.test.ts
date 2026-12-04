// THE READERS OF A BOX WITH A LENGTH (the lead's ask of Dec 3, 2026, 5:01 PM MT, on the manager's BUILD-36:
// "whether every reader of a hazard's shape reads a box with a length rightly is UNKNOWN to me").
// One lattice, one reference. The reference is the rider's own test of a box, boxTouchesRider of
// src/sim/rider/geometry.ts: the rectangle, square at its ends, turned by its half vector. Every reader of a
// hazard's shape that has a door a test can call is asked the same question at every place of the lattice,
// for every box of the lattice, and its answer is held against the reference's.
//
// A place nearer the rectangle's rim than a hair is not held (two sums of the same length differ in their
// last bit); it is counted apart, as `rim`.
//
// No number of the game is typed: every length is a setting of the plan or a sum of settings. The whole
// numbers below count steps of the lattice and name directions by two whole steps; they are no measure of
// the game.
import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { boxDistance, shapeDistance } from '../../../bots/policy';
import { settingNumber } from '../../../src/data/index';
import { inHazardItem } from '../../../src/scenes/level/in-mark';
import { keptLane } from '../../../src/scenes/level/footprint';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { placeOf } from '../../../src/sim/boss/lords/beats';
import { inShape, ownShape as lordsOwnShape } from '../../../src/sim/boss/lords/geometry';
import { ownShape as roleOwnShape } from '../../../src/sim/boss/role';
import { addHazard, bodyInBox, makeFixture, shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape, State } from '../../../src/sim/contract/index';
import { shapeTouches } from '../../../src/sim/enemies/hand';
import { siteFree } from '../../../src/sim/enemies/landrule';
import { boxTouchesRider, shapeAway, shapeDeepest, shapeDepth, shapeGap, shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { fill } from '../../../src/world/marks/shapes';
import { cardOf } from '../../../src/world/marks/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from './limits';

readLimit();

/** The lattice's unit: the rider's hurt circle (the body the hit rule tests). */
const U = settingNumber('rider_hurt_radius_L');
/** A length for a middle that is not the ground's own (0, 0). */
const OFF = settingNumber('prop_min_gap_L');
/** A hair: a place nearer the rim than this is not held. */
const HAIR = U / (1 << 20);

/** The ways a box is turned: each by two whole steps, so no angle is worked. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [0, 1], [1, 1], [3, 4], [-2, 1], [1, -3], [-5, -12], [-1, 0]];
/** The sizes: [half length, half width] in units. Long and thin, a lane, a square, and two shorter than wide. */
const SIZES: readonly (readonly [number, number])[] = [[8, 1], [6, 2], [3, 3], [2, 3], [1, 4]];
const MIDDLES: readonly (readonly [number, number])[] = [[0, 0], [OFF + OFF + OFF, 0 - OFF - U]];
/** The bodies: a point, the rider's hurt circle, and one wider than the narrowest box. */
const RADII: readonly number[] = [0, U, U + U + U / 2];
/** The lattice's step, and how far past the box it runs. */
const STEP = U / 2;
const PAST = U * 4;

interface Asked { box: BoxShape; half: number; turned: boolean; long: boolean }

function boxes(): Asked[] {
  const out: Asked[] = [];
  for (const [mx, my] of MIDDLES) for (const [a, b] of WAYS) for (const [h, w] of SIZES) {
    const far = Math.hypot(a, b);
    const half = h * U;
    const ex = (a / far) * half;
    const ey = (b / far) * half;
    out.push({ box: shapeBox(mx - ex, my - ey, mx + ex, my + ey, w * U), half, turned: a !== 0 && b !== 0, long: h >= w });
  }
  return out;
}

/** The places of the lattice round a box: a square grid about its middle, past its farthest corner. */
function places(a: Asked): { x: number; y: number }[] {
  const reach = a.half + a.box.w + PAST;
  const n = Math.ceil(reach / STEP);
  const out: { x: number; y: number }[] = [];
  // Off the middle by a share of a step, so the grid is not laid on the box's own lines alone.
  for (let i = 0 - n; i <= n; i++) for (let k = 0 - n; k <= n; k++) out.push({ x: a.box.x + i * STEP, y: a.box.y + k * STEP });
  for (let i = 0 - n; i <= n; i++) for (let k = 0 - n; k <= n; k++) out.push({ x: a.box.x + (i + 1 / 3) * STEP, y: a.box.y + (k + 1 / 7) * STEP });
  return out;
}

/** The reference: the rider's test of the box, for a round body of radius `r` at `p`. */
const ref = (b: BoxShape, p: { x: number; y: number }, r: number): boolean => boxTouchesRider(b.x, b.y, b.hx, b.hy, b.w, p, r);

/** The box grown (or drawn in, under zero) by a length on every side. */
function grown(b: BoxShape, by: number): BoxShape | null {
  const half = Math.hypot(b.hx, b.hy);
  if (half + by <= 0 || b.w + by < 0) return null;
  const k = (half + by) / half;
  return { kind: 'box', x: b.x, y: b.y, hx: b.hx * k, hy: b.hy * k, w: b.w + by };
}

/** True where the answer wanted turns within a hair of the place: the rim of the question asked. */
function onRim(want: (b: BoxShape) => boolean, b: BoxShape): boolean {
  const more = grown(b, HAIR)!;
  const less = grown(b, 0 - HAIR);
  return want(more) !== (less === null ? false : want(less));
}

interface Count { reader: string; yes?: number; asked: number; same: number; differ: number; rim: number; rimDiffer: number; missed: number; over: number; note?: string }
const TABLE: Count[] = [];

/**
 * One reader held against the reference over the whole lattice. `says` is the reader's answer; `want` is
 * the reference's for the same question (by default: a body of `r` touches the box). `missed` counts the
 * places the reference says yes and the reader no; `over` the other way.
 */
function hold(
  reader: string, says: (b: BoxShape, p: { x: number; y: number }, r: number) => boolean,
  opts: { radii?: readonly number[]; only?: (a: Asked) => boolean; want?: (b: BoxShape, p: { x: number; y: number }, r: number) => boolean; note?: string } = {},
): Count {
  const c: Count = { reader, asked: 0, same: 0, differ: 0, rim: 0, rimDiffer: 0, missed: 0, over: 0, ...(opts.note === undefined ? {} : { note: opts.note }) };
  for (const a of boxes()) {
    if (opts.only && !opts.only(a)) continue;
    for (const p of places(a)) for (const r of opts.radii ?? RADII) {
      const asks = (b: BoxShape): boolean => (opts.want ? opts.want(b, p, r) : ref(b, p, r));
      const want = asks(a.box);
      const got = says(a.box, p, r);
      if (onRim(asks, a.box)) {
        c.rim++;
        if (got !== want) c.rimDiffer++;
        continue;
      }
      c.asked++;
      if (want) c.yes = (c.yes ?? 0) + 1;
      if (got === want) c.same++;
      else {
        c.differ++;
        if (want) c.missed++;
        else c.over++;
      }
    }
  }
  TABLE.push(c);
  return c;
}

const still = (p: { x: number; y: number }) => ({ x: p.x, y: p.y });

/** A hazard in its tell that is one point of no radius at a place: what siteFree is asked about. */
// disksOf is no door of the module; siteFree is: the site is not free exactly where one of the box's disks
// holds the place.
const point = (p: { x: number; y: number }): State => ({ hazards: [{ owner: 'enemies', phase: 'tell', own: {}, shape: { kind: 'circle', x: p.x, y: p.y, r: 0 } }] }) as unknown as State;

// The marks' painter, through its own door (the painter's ask of Dec 3, 2026, 8:19 PM MT): the card it makes of
// the scene's model's own row of the box (cardOf), filled at no outset (src/world/marks/shapes.ts, fill). The
// rectangle it lays is what is read; a card made here from two ends alone could not see a painter that reads
// the row's `size2` and `angle`.
function painted(b: BoxShape): BoxShape | null {
  // The marks' own door: the card of the scene's model's row of the box (src/world/marks/index.ts, cardOf).
  const row = rows(b).find((it) => it.kind === 'hazard');
  if (!row) return null;
  let got: BoxShape | null = null;
  let laid = 0;
  fill((shape, x, y, sx, sy, rot) => {
    if (shape !== 'box') return;
    laid++;
    const hx = (Math.cos(rot) * sx) / 2;
    const hy = (Math.sin(rot) * sx) / 2;
    got = { kind: 'box', x, y, hx, hy, w: sy / 2 };
  }, cardOf(row as unknown as WorldItem), 0);
  if (laid > 1) throw new Error('the fill at no outset is more than one rectangle');
  return got;
}
const paint = (b: BoxShape, p: { x: number; y: number }): boolean => { const q = painted(b); return q !== null && ref(q, p, 0); };

/**
 * The scene's own rows of a hazard whose shape is the box, taken from the scene's model whole (OWED O803: the
 * item is the model's, not made here, so a field the model adds to it is read): a hazard in its tell on a
 * state of the bed, one tick and one list. in-mark.ts reads the rows.
 */
const ROWS = new Map<BoxShape, DrawItem[]>();
function rows(b: BoxShape): DrawItem[] {
  const kept = ROWS.get(b);
  if (kept) return kept;
  const f = makeFixture();
  const tick = f.state.clock.tick;
  const span = f.ctx.ticks(1);
  const h = addHazard(f.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape: b, liveAt: tick + span, endAt: tick + span + span, once: false, own: {} });
  const model = new SceneModel();
  model.tick(f.state, []);
  const made = model.list(f.state, 0).filter((it) => (it.kind === 'hazard' || it.kind === 'warning') && it.id === h.id).map((it) => ({ ...it }));
  ROWS.set(b, made);
  return made;
}
const inRows = (b: BoxShape, p: { x: number; y: number }): boolean => rows(b).some((it) => inHazardItem(it, p.x, p.y));

/** Where the table is written, when a run asks for it. */
const OUT = process.env['BOX_READERS_OUT'];

describe('a box with a length, read by every reader of a hazard\'s shape, against the rider\'s boxTouchesRider', () => {
  it('the lattice holds boxes turned and not turned, longer than wide and shorter, and the reference is the contract\'s rectangle', () => {
    const all = boxes();
    expect(all.some((a) => a.turned && a.long)).toBe(true);
    expect(all.some((a) => a.turned && !a.long)).toBe(true);
    expect(all.some((a) => !a.turned)).toBe(true);
    // The reference against the contract's own words (types.ts, BoxShape: "its four corners are the middle
    // plus and minus (hx, hy), plus and minus the unit normal of (hx, hy) times `w`"): each corner is
    // touched by a point, and a point a hair past it along either side is not.
    for (const a of all) {
      const b = a.box;
      const nx = (0 - b.hy) / a.half;
      const ny = b.hx / a.half;
      for (const s of [-1, 1]) for (const t of [-1, 1]) {
        const cx = b.x + s * b.hx + t * nx * b.w;
        const cy = b.y + s * b.hy + t * ny * b.w;
        const out = U / (1 << 10);
        expect(ref(grown(b, HAIR)!, { x: cx, y: cy }, 0)).toBe(true);
        expect(ref(b, { x: cx + s * (b.hx / a.half) * out, y: cy + s * (b.hy / a.half) * out }, 0)).toBe(false);
        expect(ref(b, { x: cx + t * nx * out, y: cy + t * ny * out }, 0)).toBe(false);
        // Square, not round: the corner's own point lies farther from the middle line's end than the half width.
        expect(ref(b, { x: cx - s * (b.hx / a.half) * out - t * nx * out, y: cy - s * (b.hy / a.half) * out - t * ny * out }, 0)).toBe(true);
      }
    }
  });

  it('the rider: shapeTouchesRider, shapeAway, shapeGap, shapeDepth, shapeDeepest', () => {
    expect(hold('rider shapeTouchesRider (geometry.ts l.138)', (b, p, r) => shapeTouchesRider(b, still(p), still(p), r)).differ).toBe(0);
    // The distance is a sum of rounded lengths: inside a turned box it reads a last bit over zero, so it is
    // asked with a hair, as the way-out probe asks it (way-out.ts, HAIR); the most it reads inside is noted.
    expect(hold('rider shapeAway.d <= r + a hair (geometry.ts l.220)', (b, p, r) => shapeAway(b, p.x, p.y).d <= r + HAIR).differ).toBe(0);
    expect(hold('rider shapeGap <= r + a hair (geometry.ts l.285)', (b, p, r) => shapeGap(b, p.x, p.y) <= r + HAIR).differ).toBe(0);
    let inside = 0;
    let notZero = 0;
    let most = 0;
    for (const a of boxes()) for (const p of places(a)) {
      if (!ref(a.box, p, 0) || onRim((b) => ref(b, p, 0), a.box)) continue;
      inside++;
      const d = shapeAway(a.box, p.x, p.y).d;
      if (d !== 0) notZero++;
      most = Math.max(most, d);
    }
    TABLE.push({ reader: 'rider shapeAway.d inside the box, 0 to the bit', asked: inside, same: inside - notZero, differ: notZero, rim: 0, rimDiffer: 0, missed: 0, over: 0, note: `the most it reads inside: ${most.toExponential(2)} L` });
    // Depth: over zero exactly where a point is inside; and the depth is the most the box may be drawn in
    // on every side and still hold the place.
    expect(hold('rider shapeDepth > 0 (geometry.ts l.311)', (b, p) => shapeDepth(b, p.x, p.y) > 0, { radii: [0] }).differ).toBe(0);
    let deepWrong = 0;
    let deepAsked = 0;
    for (const a of boxes()) {
      const deepest = Math.min(a.half, a.box.w);
      expect(shapeDeepest(a.box)).toBe(shapeDepth(a.box, a.box.x, a.box.y));
      expect(Math.abs(shapeDeepest(a.box) - deepest)).toBeLessThan(HAIR);
      for (const p of places(a)) {
        const d = shapeDepth(a.box, p.x, p.y);
        if (!(d > HAIR + HAIR) || d > deepest - HAIR - HAIR) continue;
        deepAsked++;
        const inside = grown(a.box, HAIR - d);
        const outside = grown(a.box, 0 - HAIR - d);
        if (inside === null || !ref(inside, p, 0) || (outside !== null && ref(outside, p, 0))) deepWrong++;
      }
    }
    TABLE.push({ reader: 'rider shapeDepth, the depth itself', asked: deepAsked, same: deepAsked - deepWrong, differ: deepWrong, rim: 0, rimDiffer: 0, missed: 0, over: 0 });
    expect(deepAsked).toBeGreaterThan(0);
    expect(deepWrong).toBe(0);
  });

  it('the contract: bodyInBox, a body wholly inside (the hole of a holed shape)', () => {
    // Wholly inside the box = its middle inside the box drawn in by its radius on every side.
    const c = hold('contract bodyInBox (shapes.ts l.33)', (b, p, r) => bodyInBox(b, p.x, p.y, r), {
      want: (b, p, r) => {
        const less = grown(b, 0 - r);
        return less === null ? false : ref(less, p, 0);
      },
    });
    expect(c.differ).toBe(0);
  });

  it('the bots: boxDistance and shapeDistance', () => {
    expect(hold('bots boxDistance <= r (policy.ts l.255)', (b, p, r) => boxDistance(b, p.x, p.y) <= r).differ).toBe(0);
    expect(hold('bots shapeDistance <= r (policy.ts l.266)', (b, p, r) => shapeDistance(b, p.x, p.y) <= r).differ).toBe(0);
    expect(hold('bots boxDistance < 0, inside (policy.ts l.255)', (b, p) => boxDistance(b, p.x, p.y) < 0, { radii: [0] }).differ).toBe(0);
  });

  it('the enemies: shapeTouches', () => {
    expect(hold('enemies shapeTouches (hand.ts l.238)', (b, p, r) => shapeTouches(b, p, r)).differ).toBe(0);
  });

  it('the lords: inShape and placeOf', () => {
    expect(hold('lords inShape, grow r (lords/geometry.ts l.181)', (b, p, r) => inShape(b, p, r)).differ).toBe(0);
    for (const a of boxes()) expect(placeOf(a.box)).toEqual({ x: a.box.x, y: a.box.y });
  });

  // Held since the landed t36 (the table of Dec 3, 2026, 8:15 PM MT on trial/t36: rows 1, 2 and 4 mended by
  // their owners; red first here on the tree before it, where each differed).
  it('the lords: ownShape hands a box on, and what it hands on reads as the box', () => {
    // Row 4. The reader threw on every box; now the shape handed on is read by the lords' own inShape.
    for (const a of boxes()) expect(() => lordsOwnShape(a.box)).not.toThrow();
    expect(hold('lords ownShape handed on, read by inShape (lords/geometry.ts l.171)', (b, p, r) => inShape(lordsOwnShape(b), p, r)).differ).toBe(0);
  });

  it('the enemies: siteFree of a box against a point, boxes long and shorter than wide', () => {
    // Row 1. disksOf is no door of the module; siteFree is. What is held is a box against ONE point of no
    // radius (a disk or a point is its own chain, so the box is read whole, landrule.ts l.135): two long
    // shapes that meet sliver on sliver stay the module's own pick (landrule.ts, disksOf's comment).
    expect(hold('enemies disksOf through siteFree, long boxes (landrule.ts l.97, l.135)', (b, p) => !siteFree(point(p), b), { radii: [0], only: (a) => a.long }).differ).toBe(0);
    expect(hold('enemies disksOf through siteFree, boxes shorter than wide', (b, p) => !siteFree(point(p), b), { radii: [0], only: (a) => !a.long }).differ).toBe(0);
  });

  it('the scene: inHazardItem of the model\'s own rows of a box', () => {
    // Row 2. The rows are the scene's model's, whole (OWED O803); in-mark.ts reads them.
    for (const a of boxes()) expect(rows(a.box).length).toBeGreaterThan(0);
    expect(hold('scene inHazardItem of the model\'s rows of the box, boxes longer than wide (in-mark.ts l.44)', inRows, { radii: [0], only: (a) => a.half > a.box.w }).differ).toBe(0);
    expect(hold('scene inHazardItem of the model\'s rows of the box, boxes not longer than wide', inRows, { radii: [0], only: (a) => a.half <= a.box.w }).differ).toBe(0);
  });

  // Held since the landed t37 (rows 5 and 3 of the table, mended by the boss roles' agent and the marks'
  // painter; red first here on the landed t36, where each differed).
  it('the boss roles: ownShape hands a box on, and what it hands on reads as the box', () => {
    // Row 5. The reader gave no shape for a box; now the shape handed on is read by the rider's own reader.
    for (const a of boxes()) expect(roleOwnShape(a.box)).not.toBeNull();
    expect(hold('boss ownShape handed on, read by the rider\'s shapeTouchesRider (role.ts l.376)', (b, p, r) => {
      const s = roleOwnShape(b);
      return s !== null && shapeTouchesRider(s, still(p), still(p), r);
    }).differ).toBe(0);
  });

  it('the marks\' painter: the rectangle it lays of the model\'s own row of a box, through cardOf and fill', () => {
    // Row 3. Through the painter's own door (the painter's ask of Dec 3, 2026, 8:19 PM MT): one rectangle at
    // no outset for every box, read against the reference at a point.
    for (const a of boxes()) expect(painted(a.box)).not.toBeNull();
    expect(hold('marks cardOf of the model\'s row + fill, boxes longer than wide (marks/index.ts cardOf)', paint, { radii: [0], only: (a) => a.half > a.box.w }).differ).toBe(0);
    expect(hold('marks cardOf of the model\'s row + fill, a square box not turned', paint, { radii: [0], only: (a) => a.half === a.box.w && !a.turned }).differ).toBe(0);
    expect(hold('marks cardOf of the model\'s row + fill, a square box turned', paint, { radii: [0], only: (a) => a.half === a.box.w && a.turned }).differ).toBe(0);
    expect(hold('marks cardOf of the model\'s row + fill, boxes shorter than wide', paint, { radii: [0], only: (a) => a.half < a.box.w }).differ).toBe(0);
  });

  it('the scene: keptLane cuts a lane at the box\'s hindmost corner', () => {
    // keptLane: the lane is cut at the hindmost point of the box that hurts, along the lane. A lane along +x
    // from far behind the box to far ahead; the cut's place against the hindmost place of the lattice in the box.
    let kept = 0;
    let keptWrong = 0;
    let worst = 0;
    for (const a of boxes()) {
      const b = a.box;
      const reach = a.half + b.w + PAST;
      const lane = { x0: b.x - reach - reach, y0: b.y, x1: b.x + reach + reach, y1: b.y, r: U };
      const cut = keptLane(lane, b, null);
      const back = cut.x0 - lane.r;
      let hind = Infinity;
      for (const p of places(a)) if (ref(b, p, 0) && p.x < hind) hind = p.x;
      // And to the bit: the hindmost of the four corners the first test held the reference to.
      const nx = (0 - b.hy) / a.half;
      let corner = Infinity;
      for (const s of [-1, 1]) for (const t of [-1, 1]) corner = Math.min(corner, b.x + s * b.hx + t * nx * b.w);
      kept++;
      const off = hind - back;
      if (off < 0 - HAIR || off > STEP || Math.abs(corner - back) > HAIR) keptWrong++;
      worst = Math.max(worst, Math.abs(corner - back));
    }
    TABLE.push({ reader: 'scene keptLane, the cut at the box\'s hindmost corner (footprint.ts l.140)', asked: kept, same: kept - keptWrong, differ: keptWrong, rim: 0, rimDiffer: 0, missed: 0, over: 0, note: `farthest from the hindmost corner ${worst.toExponential(2)} L` });

    expect(keptWrong).toBe(0);
  });

  it('the table of this run is written where BOX_READERS_OUT names a file', () => {
    if (OUT !== undefined) writeFileSync(OUT, JSON.stringify({ U, STEP, HAIR, boxes: boxes().length, table: TABLE }, null, 1));
    expect(TABLE.length).toBeGreaterThan(0);
  });
});

// A reader of an AnyShape that is handed a box by its type alone; named so that tsc holds the list whole.
const _typed: (s: AnyShape) => boolean = (s) => s.kind === 'box';
void _typed;
