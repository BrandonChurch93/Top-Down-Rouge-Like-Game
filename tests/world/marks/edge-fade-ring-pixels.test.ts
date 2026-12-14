// THE EDGE LINES OF A RING LESS THE BOXES, PIXEL BY PIXEL, BY THE SCENE'S OWN OUTLINES (the row named with
// MARKS 117 on Dec 7, 2026: "the same count where a body crosses an ARC, a sheet before any cure, red first
// if it counts any"; the lead's word of 3:34 PM MT: "yes, your pick"; his rule of Dec 5, 2026, 2:20 AM MT:
// "a figure of a builders own probe is STATED until a test holds it").
//
// THE FAULT (STATED: dev stills of Dec 7, 2026, a software GPU; on a real one UNKNOWN; the lay of
// dev/edge-lay.ts with `walk`: a hound's disk, the knight and the maker on its outline, three hounds walking
// in over it, 12 steps): where the edges' listing lays a ring's two lines less the boxes over the ground's
// own lines, single pixels on the lines' three rims stand another colour than the picture with the listing
// not laid, at places where the listing of the whole lines changes nothing (off the weapon's look: under it
// the stills' count asks nothing, so it is a part of the ring's count): 33 to 41 a step on the computer and
// 65 to 71 on the upright phone, most of them standing from step to step (0 to 5 new a step), some of them
// far round the ring from every body.
//
// THE CAUSE THIS TEST HOLDS (geometry, no rasteriser): the scene makes a ring and a sector as OUTLINES OF
// STRAIGHT STEPS (src/scenes/level/shapes.ts, makeDynamicShape: a ring in 8 bands of 12 steps from the way
// 0; a sector in steps of its OWN span from its own first way). The ground's line is the ring's outline.
// Of a cut line the whole stretches are laid as a sector between two ways of a ladder of the painter's own
// (edge-fade.ts) and as straight boxes about their own middles; a fade is a straight box about its own
// middle. None of these has its corners where the ring's outline has them: its sides cross the ring's by a
// part of a device pixel, and a device pixel whose middle lies between the two is painted by the listing
// in a colour the ground's line does not paint it in.
//
// HOW IT IS READ: no picture. The parts a painter laid are read as the outlines THE SCENE MAKES of them
// (the scene's own made shape is asked for a ring and a sector, its outlines read from the shape; a box and
// a fade are their four corners), and each device pixel's middle near the ring is asked which line lies on
// top there: as the whole lines lie (no box), and as the lines less a body's box lie.
// A STRAY PIXEL: the listing less the box lays a line on it and the whole lines' top line there is another
// colour, or none.
// A DRAWER'S ROUNDING: a drawer rounds every corner to a part of a device pixel before it fills. The law is
// asked three ways: of the outlines as made; with every corner rounded to a 16th of a device pixel; and to a
// 256th. STATED (my probe of Dec 7, 2026, the stills' own lay read into this reader and laid over the
// stills pixel by pixel; no test holds it, the stills are no file of the repo): rounded to a 16th the reader
// names all 431 of the computer's stray pixels and 795 of the upright phone's 807, and 100 and 126 more
// on the lines under the weapon's look, each of which differs in the stills from the picture of the whole
// lines; as made or rounded to a 256th it names 274 and 554 of them and as many others beside. So the fault
// is the outlines', at every rounding; WHICH pixels stray is the drawer's. A real GPU's rounding: UNKNOWN.
//
// THE LAW (3): WHAT IS LAID OF A CUT RING'S LINE PAINTS NO DEVICE PIXEL IN A COLOUR THE WHOLE LINE DOES NOT
// PAINT IT IN. RED on the day it was written, at every rounding: the count is said in the failing clause.
// GREEN since the cure of that day (edge-fade.ts, "ON THE RING'S OWN CORNERS"; the lead's word of 4:09 PM MT).
//
// A LANE'S ROUNDS (the row named with MARKS 120: "law 3 on a lane's round ends held by a test"): the round
// ends of a lane, and the round corners of a lane with square ends, are sectors of the scene too, and the
// cure lays them as it lays a cone's far side. The clauses were written on the cure's tree and were GREEN
// at once; that they can be red was MEASURED on Dec 7, 2026 by one run of this file with the cure undone by
// hand (edge-fade.ts, roundOf giving null; restored after): 36 of the 37 clauses red, the lane's twelve
// among them (stray pixels over the four places: round ends 83 to 85 on the computer and 131 to 132 on the
// upright phone; square ends 60 to 66 and 85 to 91).
//
// The sizes and places here are the test's own and reach no picture of the game.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { ACCENT_TICKS } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

type ShapesModule = typeof import('../../../src/scenes/level/shapes');
let shapes: ShapesModule;
beforeAll(async () => {
  // The scene's shapes are made with the drawing library, which asks the machine's name as it loads.
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  shapes = await import('../../../src/scenes/level/shapes');
}, READ_LIMIT_MS);

// The windows the fault was found in: device pixels to one L and device pixels to a point (STATED: the dev
// stills' FACTS.json, `pxPerL`, the computer and the upright phone; edge-fade-pixels.test.ts names the same).
const WINDOWS: [string, number, number][] = [['the computer', 106.66666666666667, 1], ['the upright phone', 128.5889229720473, 3]];
// The test's own: the tick a strike went live and a moment well after it; half the breadth and half the
// height of a walking body's box (L); where a mark stands; how many device pixels about a ring's lines are
// asked on either side.
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const BODY = { halfWide: 0.39, halfHigh: 0.26 } as const;
const AT = { x: 10.3, y: 8.1 } as const;
const LIVE: Partial<WorldItem> = { form: 'live', t: 1, liveAt: LIVE_AT };
const ABOUT_PX = 3;

type Sink = { -readonly [K in keyof WorldSink]: WorldSink[K] };

/** The parts of the edges' listing of a mark in a window, less this box (null: none). */
function edges(mark: WorldItem, px: number, points: number, box: LaidBox | null): Part[] {
  const got = recorder(points / px, LATER);
  const sink = got.sink as Sink;
  sink.flashing = 'on';
  Object.assign(sink, { riderBox: () => box, coverBox: () => null, pixelL: 1 / px });
  hazard({ ...mark, line: true, edges: true } as WorldItem, sink);
  return got.parts;
}
const bodyAt = (x: number, y: number): LaidBox => ({ x0: x - BODY.halfWide, y0: y - BODY.halfHigh, x1: x + BODY.halfWide, y1: y + BODY.halfHigh });

/** An outline in the world: its corners, and the box about them. */
interface Outline { xs: number[]; ys: number[]; x0: number; y0: number; x1: number; y1: number }
/** A part as the scene draws it: its outlines, its colour. */
interface Drawn { outlines: Outline[]; colour: number }

const made = new Map<string, number[][]>();
/** The outlines the scene makes of a ring or a sector of outer radius 1 (src/scenes/level/shapes.ts, makeDynamicShape), read from the made shape. */
function madeOutlines(shape: 'annulus' | 'sector', p0: number, p1: number): number[][] {
  const key = `${shape}:${p0}:${p1}`;
  const kept = made.get(key);
  if (kept) return kept;
  const ctx = shapes.makeDynamicShape(shape, p0, p1);
  const out: number[][] = [];
  for (const ins of ctx.instructions) {
    if (ins.action !== 'fill') continue;
    const path = (ins.data as { path: { instructions: { action: string; data: unknown[] }[] } }).path;
    for (const step of path.instructions) {
      if (step.action === 'moveTo') continue;
      if (step.action !== 'poly') throw new Error(`the made shape "${key}" holds a step "${step.action}": the test reads outlines of corners alone`);
      out.push(Array.from(step.data[0] as number[]));
    }
  }
  if (out.length === 0) throw new Error(`the made shape "${key}" holds no outline`);
  made.set(key, out);
  return out;
}

/** A part as the scene draws it in a window; `parts`: to what part of a device pixel a corner is rounded (0: not rounded). */
function drawn(p: Part, px: number, parts: number): Drawn {
  const near = (v: number): number => (parts > 0 ? Math.round(v * px * parts) / parts / px : v);
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const place = (flat: readonly number[]): Outline => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i < flat.length; i += 2) {
      const u = flat[i]! * p.sx;
      const v = flat[i + 1]! * p.sy;
      xs.push(near(p.x + u * c - v * s));
      ys.push(near(p.y + u * s + v * c));
    }
    return { xs, ys, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  };
  if (p.shape === 'box' || p.shape === 'fade') return { outlines: [place([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5])], colour: p.colour };
  // The cut twins (src/contracts/world.ts, WorldShape; row O1978 (c)): p0 is the end at x = -1/2, p1 the end at x = +1/2, each in
  // shares of the length: "A plus number draws in the corner at y = +1/2, a minus number the corner at y = -1/2"; the other stays.
  if (p.shape === 'boxCut' || p.shape === 'fadeCut') {
    if (Math.abs(p.p0) > 1 || Math.abs(p.p1) > 1 || (p.p0 * p.p1 > 0 && Math.abs(p.p0 + p.p1) > 1)) throw new Error('the test reads no cut whose corners pass an end or cross');
    const low = (n: number): number => (n < 0 ? -n : 0);
    const high = (n: number): number => (n > 0 ? n : 0);
    return { outlines: [place([-0.5 + low(p.p0), -0.5, 0.5 - low(p.p1), -0.5, 0.5 - high(p.p1), 0.5, -0.5 + high(p.p0), 0.5])], colour: p.colour };
  }
  // A piece beside a wall's cut (hole.ts lays such a part as boxes and corners): the scene's own corner (shapes.ts, `tri`).
  if (p.shape === 'tri') return { outlines: [place([0.5, 0, -0.5, -0.5, -0.5, 0.5])], colour: p.colour };
  if (p.shape === 'annulus') return { outlines: madeOutlines('annulus', p.p0, 0).map(place), colour: p.colour };
  if (p.shape === 'sector') return { outlines: madeOutlines('sector', p.p0, p.p1).map(place), colour: p.colour };
  throw new Error(`the test reads no outline of "${p.shape}"`);
}

/** Whether a place lies in an outline (a ray to the right crosses its sides an odd number of times). */
function within(o: Outline, x: number, y: number): boolean {
  if (x < o.x0 || x > o.x1 || y < o.y0 || y > o.y1) return false;
  let odd = false;
  for (let i = 0, j = o.xs.length - 1; i < o.xs.length; j = i++) {
    const yi = o.ys[i]!;
    const yj = o.ys[j]!;
    if (yi > y !== yj > y && x < ((o.xs[j]! - o.xs[i]!) * (y - yi)) / (yj - yi) + o.xs[i]!) odd = !odd;
  }
  return odd;
}

/** The colour of the line that lies on top at a place (the last part laid there, at any strength); -1: none. */
function top(parts: readonly Drawn[], x: number, y: number): number {
  for (let k = parts.length - 1; k >= 0; k--) {
    for (const o of parts[k]!.outlines) if (within(o, x, y)) return parts[k]!.colour;
  }
  return -1;
}

/**
 * The stray pixels of a mark's edges less a box, in a window: the middles of the device pixels about the
 * ring's lines (the pixel grid's corner at the world's own) at which the listing less the box lays a line
 * and the whole lines' top line is another colour or none. `far`: those of them farther from the box than
 * the box is high. `parts`: the drawer's rounding (drawn).
 */
function strays(mark: WorldItem, px: number, points: number, box: LaidBox, parts: number): { all: number; far: number; asked: number; cut: boolean } {
  const whole = edges(mark, px, points, null);
  const less = edges(mark, px, points, box);
  const a = whole.map((p) => drawn(p, px, parts));
  const b = less.map((p) => drawn(p, px, parts));
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const d of a) for (const o of d.outlines) { x0 = Math.min(x0, o.x0); y0 = Math.min(y0, o.y0); x1 = Math.max(x1, o.x1); y1 = Math.max(y1, o.y1); }
  // The whole lines' rims: a pixel is asked where a whole line or a laid part lies within ABOUT_PX of it.
  const reach = ABOUT_PX / px;
  let all = 0;
  let far = 0;
  let asked = 0;
  const high = BODY.halfHigh * 2;
  for (let j = Math.floor((y0 - reach) * px); j <= Math.ceil((y1 + reach) * px); j++) {
    const y = (j + 0.5) / px;
    for (let i = Math.floor((x0 - reach) * px); i <= Math.ceil((x1 + reach) * px); i++) {
      const x = (i + 0.5) / px;
      const mine = top(b, x, y);
      if (mine < 0) continue;
      asked++;
      if (top(a, x, y) === mine) continue;
      all++;
      const dx = Math.max(box.x0 - x, 0, x - box.x1);
      const dy = Math.max(box.y0 - y, 0, y - box.y1);
      if (Math.hypot(dx, dy) > high) far++;
    }
  }
  const sameAs = (p: Part, q: Part): boolean => p.shape === q.shape && p.x === q.x && p.y === q.y && p.sx === q.sx && p.sy === q.sy && p.rot === q.rot && p.colour === q.colour && p.p0 === q.p0 && p.p1 === q.p1;
  return { all, far, asked, cut: less.length !== whole.length || less.some((p, k) => !sameAs(p, whole[k]!)) };
}

describe('what is laid of a cut ring\'s line paints no device pixel in a colour the whole line does not paint it in (law 3), by the outlines the scene makes', () => {
  // Marks with a ring's part in their line: a disk, a ring, a cone (its far side), a ring with its gap; and
  // (the row named with MARKS 120: "law 3 on a lane's round ends held by a test") a lane with round ends
  // and one with square ends, whose corners are rounds: the body stands about the lane's FAR END, the ways
  // counted from the lane's own way, so far from the end's middle (`r`) that its box crosses the round end,
  // and the corners of the square one. And two marks AIMED STRAIGHT UP the picture (row O2140 of
  // work/OWED.md: no mark of this test was aimed so): a cone, and a lane with round ends, the body about its
  // far end as on the lane askew.
  const LANE = { x2: AT.x + 1.6, y2: AT.y + 0.6, size: 0.3 } as const;
  const LANE_WAY = Math.atan2(LANE.y2 - AT.y, LANE.x2 - AT.x);
  const FAR = { about: { x: LANE.x2, y: LANE.y2 }, from: LANE_WAY } as const;
  const MARKS: Record<string, { mark: WorldItem; r: number; about?: { x: number; y: number }; from?: number }> = {
    'a disk': { mark: item('hazard', { look: 'circle.Hit', ...AT, size: 1.3, ...LIVE }), r: 1.3 },
    'a ring': { mark: item('hazard', { look: 'ring.Heavy', ...AT, size: 1.5, size2: 0.6, ...LIVE }), r: 1.5 },
    'a cone': { mark: item('hazard', { look: 'sector.Hit', ...AT, size: 1.5, angle: 0.5, arc: 0.6, ...LIVE }), r: 1.5 },
    'a ring with its gap': { mark: item('hazard', { look: 'sector.Heavy', ...AT, size: 2.4, size2: 1.3, angle: 2.2, arc: 2.75, ...LIVE }), r: 2.4 },
    'a lane with round ends': { mark: { ...item('hazard', { look: 'capsule.Hit', ...AT, ...LANE, ...LIVE }), mark: 'boltLine' } as WorldItem, r: LANE.size, ...FAR },
    'a lane with square ends': { mark: item('hazard', { look: 'capsule.Heavy', ...AT, ...LANE, ...LIVE }), r: LANE.size * 2, ...FAR },
    'a cone aimed straight up': { mark: item('hazard', { look: 'sector.Hit', ...AT, size: 1.5, angle: -Math.PI / 2, arc: 0.6, ...LIVE }), r: 1.5 },
    'a lane with round ends aimed straight up': { mark: { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x, y2: AT.y - 1.7, size: LANE.size, ...LIVE }), mark: 'boltLine' } as WorldItem, r: LANE.size, about: { x: AT.x, y: AT.y - 1.7 }, from: -Math.PI / 2 },
  };
  // The test's own: the ways round the mark's middle (radians, from the mark's own way) at which the body's middle stands on the outer rim.
  const WAYS = [-0.41, -0.13, 0.08, 0.37] as const;

  // The test's own: the drawer's roundings asked, in parts of a device pixel (0: the outlines as made).
  const ROUNDINGS: [string, number][] = [['the outlines as made', 0], ['every corner rounded to a 16th of a device pixel', 16], ['every corner rounded to a 256th of a device pixel', 256]];

  // THE FIRST BEND OF TWO (the lead's ruling of Dec 9, 2026, 12:32 AM MT, "CURE B", (b)). It stood at 0 for every
  // mark at every rounding before that ruling. Since it a whole stretch of a cut STRAIGHT piece is laid as
  // broad as its piece came (edge-fade-pixels.test.ts, laws 1 and 1b, and THE PRICE in its head), so at the
  // rounding to a 16th of a device pixel ALONE a side of a shorter box may fall on a pixel the whole
  // line's side does not: on a cone's two straight sides. COUNTED on the day with that cure (MARKS 178,
  // this test's own run): a cone on the computer 1 pixel at one of the four places of the body (of 7396
  // asked there), a cone on the upright phone 2 pixels at one (of 10761); every other mark, window and
  // rounding 0, and the two cones 0 by the outlines as made and at a 256th. No more than this is let: the
  // marks named here, at a 16th, at most STRAYS_16TH at the four places together; all else stays at 0, but
  // for the second bend under this one.
  const STRAYS_16TH = 2;
  const BENT_AT_16TH: readonly string[] = ['a cone on the computer', 'a cone on the upright phone'];
  // THE BEND FOR A CONE AIMED STRAIGHT UP (row O2140 of work/OWED.md; the lead's word of Dec 9, 2026, 2:35 AM
  // MT: "a ceiling of the tests own for the up cone ALONE as counted on the day (6 at a 16th, 1 at a 256th)
  // ... the lane at 0; every other clause stays where it is, nothing else loosened"). IT IS THE PRICE OF
  // CURE B ON THAT AIM, the price of the bend above on another way: a side of a shorter box may fall on a
  // pixel the whole line's side does not. WHY more stray on this aim than on the cone aimed 0.5, and why
  // one at a 256th, is NOT SOUGHT. IT STOOD AT 0 WITH THE PAINTER OF MAIN (988badfc's edge-fade.ts in the
  // tree's place: this test's two marks aimed up, both windows, every rounding, 0).
  // COUNTED on the day with cure B (MARKS 179 and 180, this test's own run), the four places of the body
  // together: at a 16th, the computer 5 (1 of 7458; 0; 0; 4 of 7492; 4 of the 5 far from the body) and the
  // upright phone 6 (4 of 10876; 0; 0; 2 of 10914; 5 of the 6 far from the body); at a 256th, the computer 1
  // (of 7466) and the upright phone 1 (of 10901), neither far from the body; by the outlines as made 0 in
  // both. No more than this is let: for the mark named here ALONE, in both windows, at most
  // STRAYS_UP_CONE[parts] at the four places together; the lane with round ends aimed up stays at 0 at
  // every rounding, and every other mark where it stood.
  const UP_CONE = 'a cone aimed straight up';
  const STRAYS_UP_CONE: Readonly<Record<number, number>> = { 16: 6, 256: 1 };
  const most = (name: string, window: string, parts: number): number => {
    if (name === UP_CONE) return STRAYS_UP_CONE[parts] ?? 0;
    return parts === 16 && BENT_AT_16TH.includes(`${name} on ${window}`) ? STRAYS_16TH : 0;
  };

  for (const [window, px, points] of WINDOWS) {
    for (const [name, { mark, r, about, from }] of Object.entries(MARKS)) {
      for (const [rounding, parts] of ROUNDINGS) {
        it(`${name}, on ${window}, ${rounding}: with a body on its outer rim no device pixel is laid in a colour the whole lines do not lay it in`, () => {
          const counted: string[] = [];
          let sum = 0;
          let cuts = 0;
          for (const way of WAYS) {
            const a = (from ?? mark.angle) + way;
            const got = strays(mark, px, points, bodyAt((about ?? mark).x + Math.cos(a) * r, (about ?? mark).y + Math.sin(a) * r), parts);
            expect(got.asked, 'the listing less the box lays lines on device pixels').toBeGreaterThan(0);
            if (got.cut) cuts++;
            sum += got.all;
            counted.push(`${got.all} (${got.far} far from the body) of ${got.asked}`);
          }
          expect(cuts, 'the body cuts the lines').toBe(WAYS.length);
          expect(sum, `stray pixels at the ${WAYS.length} places of the body: ${counted.join('; ')}`).toBeLessThanOrEqual(most(name, window, parts));
        });
      }
    }
  }

  it('a guard: with no box near, the listing is the whole lines and no pixel strays; and the scene makes a ring\'s outline of straight steps', () => {
    const [, px, points] = WINDOWS[0]!;
    const { mark } = MARKS['a disk']!;
    for (const [, parts] of ROUNDINGS) {
      const got = strays(mark, px, points, bodyAt(mark.x + 40, mark.y + 40), parts);
      expect(got.cut).toBe(false);
      expect(got.asked).toBeGreaterThan(0);
      expect(got.all).toBe(0);
    }
    // The reader reads outlines of corners: a ring's rim is no circle to the scene.
    const ring = madeOutlines('annulus', 0.5, 0);
    expect(ring.length).toBeGreaterThan(1);
    for (const o of ring) expect(o.length / 2).toBeGreaterThan(4);
  });
});

// A MARK THE ROOM'S WALL CUTS (row O2523 of work/OWED.md; MARKS 205 the count, MARKS 207 the cure): LAW 3
// FOR A MARK ITS OWN CUT PARTS.
// WHAT WAS SEEN (MEASURED, MARKS 203 and 205, stills of the game's own page, a software GPU, the ride LA1.9
// seed 0, the first Great Barrel's warned disk, which the arena's fence cuts; the view still): single pixels
// on the three rims of the disk's two edge lines change from step to step, far round the ring from every
// body, while a body's box or a number of damage moves over another part of the rim.
// THE CAUSE (READ, and counted here without a picture): law 3 above was kept for a ring NO WALL cuts, whose
// ground's line is the scene's whole ring. A mark the room's wall cuts is laid through the wall's cut
// (src/world/marks/hole.ts, `round`): what the wall does not meet is laid as true sectors between the lines
// of a ladder of that cut's own slices, begun wherever a slice begins, each a sector whose corners are steps
// of ITS OWN span; what it meets, as straight pieces a slice. So the ground's line of such a mark is not the
// ring's outline, and the edges' listing (edge-fade.ts) laid its whole stretches on the corners of the ring
// as it was BEFORE the wall's cut, through the same cut, which parted each of them again by its own span.
// The two lays had their corners at other places all the way round, and which pixels strayed changed with
// every step of the body's box.
// THE FAULT AS IT STOOD (MARKS 205; the lead's word of Dec 9, 2026, 10:52 PM MT: "no cure is ordered before
// it is seen in motion"): COUNTED on Dec 9, 2026 (this file's own run), the four places of the body
// together, of 26,196 to 47,403 pixels asked: see FAULT below.
// THE CURE (the lead's order of Dec 10, 2026, 1:08 AM MT: "The cure is your own road B: the listing follows
// the grounds lay"; edge-fade.ts, THE GROUND'S LAY): of such a mark the listing lays what the cut itself
// lays of each line. RED FIRST on Dec 10, 2026: every clause of the twelve with its ceiling at 0 on the
// lay of before (173 to 293 strays a clause); the clauses of the body all the way round on the first lay
// of the cure, which left the slices the wall meets on the ring's corners (1 to 7 strays a place there).
// HELD NOW: no pixel strays, wherever the body stands on the rim, the slices the wall meets among the
// places. (COUNTED on Dec 10, 2026 beyond what these clauses hold: a body at 48 places all the way round,
// the three marks, the two windows, the three roundings: none of 9.3 million pixels asked.)
describe('a mark the room\'s wall cuts: the edges\' listing less a body\'s box and the ground\'s line (row O2523: law 3 for a mark its own cut parts)', () => {
  // The test's own: the room's ring wall, its middle and radius (L): it crosses the left of a mark at AT;
  // and one that stands far about the whole mark.
  const CROSSING = { ring: { x: AT.x + 5, y: AT.y, r: 5.9 } } as const;
  const ABOUT = { ring: { x: AT.x + 0.4, y: AT.y - 0.3, r: 40 } } as const;
  const CUT_MARKS: Record<string, { look: string; size: number; size2?: number }> = {
    'a disk': { look: 'circle.Hit', size: 1.3 },
    'a ring': { look: 'ring.Heavy', size: 1.5, size2: 0.6 },
  };
  // A greater disk, and the wall that crosses it (its middle and radius, L).
  const GREAT = { mark: { look: 'circle.Hit', size: 3.4 }, wall: { ring: { x: AT.x + 5, y: AT.y, r: 7.2 } } } as const;
  // The body's middle on the outer rim, on the side the wall does not cut (radians from the mark's own way).
  const WAYS = [-0.41, -0.13, 0.08, 0.37] as const;
  // And all the way round: beside the wall's two crossings of the rim, on the slices the wall meets, and
  // behind the wall, where the body's box still reaches the lines (six of the 48 places counted on the day).
  const ROUND = [-3.093, -2.57, -2.046, -1.522, 1.75, 2.405] as const;
  const ROUNDINGS: [string, number][] = [['the outlines as made', 0], ['every corner rounded to a 16th of a device pixel', 16], ['every corner rounded to a 256th of a device pixel', 256]];
  // THE FAULT AS IT WAS COUNTED BEFORE THE CURE (stray pixels at the four places of the body together), by
  // mark, window and rounding: history, said in the failure's sentence.
  // (most of them far from the body: the computer, a disk 161 of 173, 198 of 214, 164 of 176; a ring 162 of
  // 180, 180 of 193, 156 of 174; the upright phone, a disk 219 of 241, 233 of 261, 215 of 236; a ring 255 of
  // 285, 266 of 293, 252 of 282.)
  const FAULT: Readonly<Record<string, number>> = {
    'a disk, the computer, 0': 173, 'a disk, the computer, 16': 214, 'a disk, the computer, 256': 176,
    'a ring, the computer, 0': 180, 'a ring, the computer, 16': 193, 'a ring, the computer, 256': 174,
    'a disk, the upright phone, 0': 241, 'a disk, the upright phone, 16': 261, 'a disk, the upright phone, 256': 236,
    'a ring, the upright phone, 0': 285, 'a ring, the upright phone, 16': 293, 'a ring, the upright phone, 256': 282,
  };
  const sumOf = (mark: WorldItem, r: number, px: number, points: number, parts: number, ways: readonly number[] = WAYS): { sum: number; far: number; asked: number; cuts: number } => {
    let sum = 0;
    let far = 0;
    let asked = 0;
    let cuts = 0;
    for (const way of ways) {
      const got = strays(mark, px, points, bodyAt(mark.x + Math.cos(mark.angle + way) * r, mark.y + Math.sin(mark.angle + way) * r), parts);
      sum += got.all;
      far += got.far;
      asked += got.asked;
      if (got.cut) cuts++;
    }
    return { sum, far, asked, cuts };
  };

  for (const [window, px, points] of WINDOWS) {
    for (const [name, m] of Object.entries(CUT_MARKS)) {
      for (const [rounding, parts] of ROUNDINGS) {
        it(`${name} the wall crosses, on ${window}, ${rounding}: with a body on its rim on the side the wall does not cut no pixel strays`, () => {
          const mark = item('hazard', { ...m, ...AT, ...LIVE, paintCut: CROSSING });
          // The wall cuts the mark: its whole lines hold the straight pieces of a wall's cut.
          expect(edges(mark, px, points, null).some((p) => p.shape === 'tri')).toBe(true);
          const got = sumOf(mark, m.size, px, points, parts);
          expect(got.cuts, 'the body cuts the lines').toBe(WAYS.length);
          expect(got.sum, `stray pixels at the ${WAYS.length} places of the body: ${got.sum} (${got.far} far from the body) of ${got.asked}; before the cure ${FAULT[`${name}, ${window}, ${parts}`]}`).toBe(0);
        });
      }
    }
  }

  for (const [window, px, points] of WINDOWS) {
    for (const [name, m, wall] of [...Object.entries(CUT_MARKS).map(([n, c]) => [n, c, CROSSING] as const), ['a great disk', GREAT.mark, GREAT.wall] as const]) {
      for (const [rounding, parts] of ROUNDINGS) {
        it(`${name} the wall crosses, on ${window}, ${rounding}: with a body all the way round its rim, on the slices the wall meets too, no pixel strays`, () => {
          const mark = item('hazard', { ...m, ...AT, ...LIVE, paintCut: wall });
          expect(edges(mark, px, points, null).some((p) => p.shape === 'tri')).toBe(true);
          const got = sumOf(mark, m.size, px, points, parts, ROUND);
          expect(got.cuts, 'the body cuts the lines').toBeGreaterThanOrEqual(4);
          expect(got.asked).toBeGreaterThan(20000);
          expect(got.sum, `stray pixels at the ${ROUND.length} places of the body: ${got.sum} (${got.far} far from the body) of ${got.asked}`).toBe(0);
        });
      }
    }
  }

  // THE PRICE, HELD (edge-fade.ts, THE PRICE, SAID): the met slices are laid of the cut's own pieces, so a body
  // beside the wall's crossing costs more parts than before the cure. Counted on the day of the cure, the most
  // at one place of the body: 322 (a disk, the upright phone, at way 1.75); before the cure 129. The ceiling
  // is the test's own, a tenth over the count: a lay that grows past it is to be looked at, not waved through.
  it('the price, held: at no place of the body does the listing lay more than 355 parts, and the whole listing no more than 51', () => {
    let most = 0;
    for (const [, px, points] of WINDOWS) {
      for (const [m, wall] of [...Object.values(CUT_MARKS).map((c) => [c, CROSSING] as const), [GREAT.mark, GREAT.wall] as const]) {
        const mark = item('hazard', { ...m, ...AT, ...LIVE, paintCut: wall });
        expect(edges(mark, px, points, null).length).toBeLessThanOrEqual(51);
        for (const way of [...WAYS, ...ROUND]) {
          most = Math.max(most, edges(mark, px, points, bodyAt(mark.x + Math.cos(mark.angle + way) * m.size, mark.y + Math.sin(mark.angle + way) * m.size)).length);
        }
      }
    }
    expect(most).toBeGreaterThan(129);
    expect(most).toBeLessThanOrEqual(355);
  });

  it('a guard: a mark the room\'s wall stands far about is laid as one no wall cuts, and no pixel strays (law 3)', () => {
    for (const [, px, points] of WINDOWS) {
      for (const m of Object.values(CUT_MARKS)) {
        const mark = item('hazard', { ...m, ...AT, ...LIVE, paintCut: ABOUT });
        expect(edges(mark, px, points, null).every((p) => p.shape === 'annulus')).toBe(true);
        for (const [, parts] of ROUNDINGS) {
          const got = sumOf(mark, m.size, px, points, parts);
          expect(got.cuts).toBe(WAYS.length);
          expect(got.sum).toBe(0);
        }
      }
    }
  });
});
