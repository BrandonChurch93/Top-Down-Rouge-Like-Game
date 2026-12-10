// THE FADING BOX AT A CUT END OF A MARK'S EDGE LINES (the lead's ruling of Dec 7, 2026, 5:20 AM MT: "THE CURE
// IS THE FADING BOX ... ONE new unit shape at the sinks door, a box that fades along its length, one colour,
// full strength at its near end and nothing at its far end, one part an end in place of the three steps";
// of 5:44 AM: "the dark box as broad as the dark line alone, the pale box beside it, one shared straight
// side"; src/contracts/world.ts, WorldShape, `fade`; tests/world/marks/edge-fade.test.ts holds the law).
//
// The steps of before (box-fade.ts) laid a mark's lines once a step, each a cut of every line by every box:
// some hundred parts a body. Here the lines are laid ONCE: where the boxes take nothing of a piece it is
// laid as it came; of a piece they reach (edge-ends.ts) the stretches left whole are laid as shorter pieces
// of the same kind, and each fade is one `fade` along the line.
//
// THE LINES: `band` is the line as ONE stroke (the two edge lines together, or a hole's side line) and says
// where the line runs, where a box covers it and how strong each place is; `strokes` are the same line as
// it is painted, in the order it is laid (the dark edge, then the pale one over it), each piece for piece
// the band's (the same centre and ways, another breadth). A later stroke lies OVER an earlier one at full
// strength and hides it; in a fade it would not, so a fade of a stroke is as broad as the part of it that
// no later stroke covers (law 8): the dark box beside the pale one, one side shared.
//
// ROUND A BEND a fade is straight boxes: a run of a ring's part no longer than keeps its middle within the
// allowed way off the ring (`pad`), one box a run; on a rim of the game a fade is one run. A run that does
// not end in nothing (a fade round a corner, in more runs than one) is a flat box of its lower strength and
// a `fade` of the rest over it. Two straight boxes that meet on a bend lie over one another, or apart, by a
// sliver beside their ends and are nowhere apart (arcRun): KNOWN, named in the report.
// WHOLE STRETCHES OF A RING'S PART are laid as a true sector between the lines of a ladder of ways (so the
// sectors made for a crowd that moves are few made shapes: src/scenes/level/view.ts keeps a made shape by
// its numbers) and straight boxes for what is left to either side; a stretch that holds no step of the
// ladder is straight boxes alone. At full strength a part may lie over its neighbour: a straight stretch
// reaches the part beside it on its whole breadth and the lap more, so no hairline stands open.
// A WHOLE STRETCH OF A CUT STRAIGHT PIECE IS LAID AS BROAD AS ITS PIECE CAME (the lead's ruling of Dec 9,
// 2026, 12:32 AM MT, "CURE B"; tests/world/marks/edge-fade-pixels.test.ts, laws 1 and 1b): the dark stretch
// under the pale one as the whole lines lie, the side the two share and the two outer borders where the
// piece has them. THE RULE BEFORE, undone for the whole stretches (Dec 7 to Dec 9, 2026): each lay inside
// the bare part of its line by the lap on either side, so that no side of a shorter box could fall on a
// pixel the ground's line does not paint. It left a quarter of a device pixel open between the dark and the
// pale line and at each outer border: over a weapon's look, pin holes and notches all along the rest of a
// cut line (MEASURED, MARKS 178, the scene builder's rides of Castellan Vane's sweep, farther than 60 px
// from the lord's box, summed over the warning steps: 22,413 holes on the iPad, 17,641 on the computer,
// 18,002 on the upright phone; 296, 160 and 386 since).
// THE PRICE, TAKEN KNOWINGLY BY THE LEAD: the same lines lie whole on the ground under the listing (the scene
// lays a mark's lines once on the ground and once more above the weapons), and a shorter box about another
// middle is another shape to the drawer, whose side may fall on a pixel the whole line's side does not. So
// a pixel may be painted that the ground's line does not paint, or left, at an outer border, and the pale
// and the dark may change places by a pixel at the side they share, at places that change with every step
// of the body that cuts the line (MEASURED, the same rides and steps, a software GPU: of each kind from
// half a pixel a step on the computer to two on the upright phone; the counts stand in the test's head). To undo: `stretch` as `within` below.
// With no device pixel said the lap is nothing and a stretch is as broad as its piece too.
// A FADE OF A STRAIGHT PIECE, and each flat step of one, STAYS drawn in by the lap on either side of the
// bare part of its line (`inside`; the bare part: what no later stroke covers): so the dark fade and the
// pale one beside it share their side but for a quarter of a device pixel (said to the lead: his word was
// "one shared straight side"; his ruling of Dec 7, 2026, 3:58 PM MT: KEEP; kept again Dec 9). The shapes
// of a join are not drawn in.
// A CUT RING'S PART LIES ON THE RING'S OWN CORNERS (law 3; tests/world/marks/edge-fade-ring-pixels.test.ts).
// The scene makes a ring and a sector as outlines of straight steps (numbers.ts, RING_MADE; `roundOf` says
// the corners of a laid shape), and the ground's line is that outline. So a whole stretch is laid as
// sectors of WHOLE STEPS of those corners, begun on one, each the longest the scene makes in just so many
// steps (said a hair short only where the numbers would give a step more), never one step left alone: the
// ring's own outline there, side for side. What is left beside a cut, and every fade, is a straight box ON
// THE RING'S OWN SIDE of the step it lies in (`sideRun`), a box a step, drawn in by the lap across as a
// straight piece's fade (above; not touched by the ruling of Dec 9, 2026): so on a cut ring too the dark and the pale share their side but for a quarter
// of a device pixel there. Two runs that meet on a corner lie over one another by a sliver beside their
// ends, each line's no broader than its own breadth asks (KNOWN, counted in edge-fade-pixels.test.ts);
// two fades that meet in the midst of one step lie side by side. THE PRICE, SAID: a fade is a run a step, and a run whose weaker end is not
// nothing is two parts (a flat box under its `fade`), where the ladder laid one run a fade. A laid shape
// whose corners are not known (`roundOf` null) keeps the ladder and the runs of before.
// BESIDE THE MARK'S OWN CUT (a hole, a wall: the sink given cuts) a `fade` would be laid whole (hole.ts,
// cut), so there a run is laid in `steps` flat boxes, which the cut cuts (law 9); on a ring's own sides
// the flat steps of the whole fade are shared out among its runs by their share of the way, one a run at
// least.
// A JOIN (the lead's word of Dec 7, 2026, 8:09 AM MT: "the fade on a closing wedge as ONE part"): where the
// two sides of a closing wedge meet, the stroke lays a kite of two `tri` (shapes.ts, stroke), no piece of a
// line. The band's kite JOINS the two ends of the pieces that lie on its sides: the line runs through it and
// it has no length. A box that meets the kite takes the join: nothing of it is laid and the line fades from
// it both ways. A box that stands near the kite and does not meet it: the join says how far (its `gap`), and
// the line fades from that way both ways (edge-ends.ts, the nearest box).
// Else the join wears ONE strength, the line's at that place: whole, every stroke's own kite
// as it came; faded, of every stroke its kite BARE of the later strokes (FadeStroke, `bare`), so that no
// colour lies under a faded line there either (law 8). A stroke narrower than the band reaches further into
// the join than the band's piece does (the pale line's two sides meet nearer the wedge than the dark one's):
// what it reaches beyond the band's piece is laid with the join, at the join's strength.
//
// Every number here is geometry's own: no size of the game is typed.
import type { LaidBox, WorldShape, WorldSink } from '../../contracts/world';
import { edgeEnds, lengthOf, pieceOf, type EdgePiece, type Joint, type Span } from './edge-ends';
import { cutting } from './hole';
import { RING_MADE } from './numbers';
import type { Lay } from './shapes';

/** A shape as a stroke laid it, and the piece of a line it is (null: none). */
export interface Laid {
  readonly shape: WorldShape; readonly x: number; readonly y: number; readonly sx: number; readonly sy: number;
  readonly rot: number; readonly p0: number | undefined; readonly p1: number | undefined; readonly piece: EdgePiece | null;
}
/**
 * One painted line: its colour and its shapes in the order they are laid. `bare`: the same line as broad as
 * the part of it that no later stroke covers, shape for shape; asked for the shapes of a join alone (a
 * faded join lays these). Not given: the stroke's own.
 */
export interface FadeStroke { readonly colour: number; readonly laid: readonly Laid[]; readonly bare?: readonly Laid[] | undefined }
/**
 * How a line is cut and faded: the boxes; the fade's length; how far a straight part may lie off a ring
 * (and how much broader a line is taken to be where a box is asked); how far a straight whole part is laid
 * out over its neighbour more (0: no device pixel said); into how many flat steps a fade beside the mark's
 * own cut is laid.
 */
export interface FadeAsk { readonly boxes: readonly LaidBox[]; readonly length: number; readonly pad: number; readonly lap: number; readonly steps: number }

const TURN = Math.PI * 2;
// How near two numbers are one, as a share of the size they are numbers of.
const SAME = 1e-9;
// The widest run of a ring's part one straight box stands for, whatever the way off allows: so a box never
// turns far from the line it lies on. Geometry's own.
const BEND_MOST = Math.PI / 8;
// How near two breadths, places or ways of two strokes are the same, as a share of the piece's size: the
// shares of a made shape are kept in steps (shapes.ts, share), so two strokes' sides differ by a step.
const NEAR = 1 / 1024;
// How much short of whole steps a sector's half angle is said, as a share of it, so that the scene's count
// of its steps (it rounds up) comes to those steps and not to one more. Geometry's own: far under any pixel.
const SHORT = 1e-12;
// The most steps one walk along a ring's corners takes: a guard, so that a number that is none ends it.
const MOST_STEPS = 4096;

/** The shapes a stroke lays, each with the piece of a line it is. */
export function recorded(lays: (lay: Lay) => void): Laid[] {
  const out: Laid[] = [];
  lays((shape, x, y, sx, sy, rot, p0, p1) => {
    out.push({ shape, x, y, sx, sy, rot, p0, p1, piece: pieceOf(shape, x, y, sx, sy, rot, p0, p1) });
  });
  return out;
}

/** A breadth across a piece: on a ring's part two radii, on a bar two ways across from its middle line. */
type Across = readonly [number, number];

/** `a` less `b`: what of the one the other does not cover. Null: nothing; false: two parts, which no one box is. */
function less(a: Across, b: Across, near: number): Across | null | false {
  if (b[1] <= a[0] + near || b[0] >= a[1] - near) return a;
  const low = b[0] <= a[0] + near;
  const high = b[1] >= a[1] - near;
  if (low && high) return null;
  if (low) return [b[1], a[1]];
  if (high) return [a[0], b[0]];
  return false;
}

/** How a stroke's piece lies on the band's: its breadth in the band's frame, and how far it reaches beyond the band's first end and its last (a bar alone may). */
interface Lies { readonly over: Across; readonly beyond: readonly [number, number] }

/** How a stroke's piece lies on the band's piece, or null where it is no piece of that one (or ends short of it). */
function acrossOf(band: EdgePiece, p: EdgePiece | null): Lies | null {
  if (!p || p.kind !== band.kind) return null;
  if (band.kind === 'arc' && p.kind === 'arc') {
    const near = band.outer * NEAR;
    if (Math.hypot(p.x - band.x, p.y - band.y) > near || Math.abs(p.from - band.from) > NEAR || Math.abs(p.to - band.to) > NEAR) return null;
    return { over: [p.inner, p.outer], beyond: [0, 0] };
  }
  if (band.kind === 'bar' && p.kind === 'bar') {
    const near = band.len * NEAR;
    const ux = Math.cos(band.rot);
    const uy = Math.sin(band.rot);
    const along = (p.x - band.x) * ux + (p.y - band.y) * uy;
    // The same way or the way back: a bar has no first end of its own.
    const turned = Math.abs(Math.cos(p.rot) * uy - Math.sin(p.rot) * ux);
    if (turned > NEAR) return null;
    const b0 = -band.len / 2 - (along - p.len / 2);
    const b1 = along + p.len / 2 - band.len / 2;
    if (b0 < -near || b1 < -near) return null;
    const off = -(p.x - band.x) * uy + (p.y - band.y) * ux;
    return { over: [off - p.wide / 2, off + p.wide / 2], beyond: [b0 > near ? b0 : 0, b1 > near ? b1 : 0] };
  }
  return null;
}

/** A place. */
type Pt = readonly [number, number];

/** The three corners of a `tri` as it is laid: its point the way `rot`, its base across behind it. */
function cornersOf(l: Laid): Pt[] {
  const c = Math.cos(l.rot);
  const n = Math.sin(l.rot);
  const unit: readonly Pt[] = [[0.5, 0], [-0.5, -0.5], [-0.5, 0.5]];
  return unit.map(([u, v]): Pt => [l.x + c * u * l.sx - n * v * l.sy, l.y + n * u * l.sx + c * v * l.sy]);
}

/** Whether the inside of a box meets the inside of a triangle: no line parts them (the two sides of the box, the three of the triangle). */
function triMeets(t: readonly Pt[], b: LaidBox): boolean {
  const xs = t.map((q) => q[0]);
  const ys = t.map((q) => q[1]);
  if (Math.max(...xs) <= b.x0 || Math.min(...xs) >= b.x1 || Math.max(...ys) <= b.y0 || Math.min(...ys) >= b.y1) return false;
  const corners: readonly Pt[] = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
  for (let i = 0; i < t.length; i++) {
    const p = t[i]!;
    const q = t[(i + 1) % t.length]!;
    const nx = q[1] - p[1];
    const ny = p[0] - q[0];
    const mine = t.map((v) => v[0] * nx + v[1] * ny);
    const its = corners.map((v) => v[0] * nx + v[1] * ny);
    if (Math.max(...mine) <= Math.min(...its) || Math.min(...mine) >= Math.max(...its)) return false;
  }
  return true;
}

/** How far a place lies from a triangle: 0 on it or in it. */
function offTri(t: readonly Pt[], x: number, y: number): number {
  let least = Infinity;
  let inside = true;
  let turn = 0;
  for (let i = 0; i < t.length; i++) {
    const p = t[i]!;
    const q = t[(i + 1) % t.length]!;
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const cross = dx * (y - p[1]) - dy * (x - p[0]);
    if (cross !== 0) {
      if (turn === 0) turn = Math.sign(cross);
      else if (Math.sign(cross) !== turn) inside = false;
    }
    const l2 = dx * dx + dy * dy;
    const u = l2 > 0 ? Math.min(1, Math.max(0, ((x - p[0]) * dx + (y - p[1]) * dy) / l2)) : 0;
    least = Math.min(least, Math.hypot(x - p[0] - dx * u, y - p[1] - dy * u));
  }
  return inside ? 0 : least;
}

/** How far a triangle lies from a box: 0 where they meet or touch; no number of a box that is none. */
function triOff(t: readonly Pt[], b: LaidBox): number {
  if (!(b.x1 > b.x0) || !(b.y1 > b.y0)) return Infinity;
  if (triMeets(t, b)) return 0;
  let least = Infinity;
  for (const [x, y] of t) least = Math.min(least, Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)));
  for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) least = Math.min(least, offTri(t, x, y));
  return least;
}

/** The place of a piece's middle at its first end (`end` 0) or its last (1). */
function endAt(p: EdgePiece, end: 0 | 1): Pt {
  if (p.kind === 'arc') {
    const a = end === 0 ? p.from : p.to;
    const mid = (p.outer + p.inner) / 2;
    return [p.x + Math.cos(a) * mid, p.y + Math.sin(a) * mid];
  }
  const h = (end === 0 ? -1 : 1) * (p.len / 2);
  return [p.x + Math.cos(p.rot) * h, p.y + Math.sin(p.rot) * h];
}

/**
 * A straight run of a line: where its ways are counted from (`ox`, `oy`), the way along it (`tx`, `ty`) and
 * across it (`ex`, `ey`), the share `c` its breadths are laid at, and its two ends along.
 */
interface Run { readonly ox: number; readonly oy: number; readonly tx: number; readonly ty: number; readonly ex: number; readonly ey: number; readonly c: number; readonly t0: number; readonly t1: number; readonly rot: number }

/** The run of a bar from the way `a` to the way `b` along it. */
function barRun(p: Extract<EdgePiece, { kind: 'bar' }>, a: number, b: number): Run {
  const tx = Math.cos(p.rot);
  const ty = Math.sin(p.rot);
  return { ox: p.x - tx * (p.len / 2), oy: p.y - ty * (p.len / 2), tx, ty, ex: -ty, ey: tx, c: 1, t0: a, t1: b, rot: p.rot };
}

/**
 * The straight run that stands for a ring's part from the way round `a` to `b`: a box about the middle way,
 * its sides as far inside the ring in the middle as outside it at the two ends, its ends where the two ways
 * meet the band's outer radius: so a run reaches the way at its end on the band's whole breadth and lies
 * over the part beside it by a sliver, never apart from it (a sliver laid twice is a little stronger; a
 * sliver left bare is a break in the line). `in0`, `in1`: that end is drawn in to where the way meets the
 * least radius, so no corner of the box lies beyond the way (a fade's end at a box).
 */
function arcRun(p: Extract<EdgePiece, { kind: 'arc' }>, a: number, b: number, in0: boolean, in1: boolean): Run {
  const am = (a + b) / 2;
  const h = (b - a) / 2;
  const c = (1 + Math.cos(h)) / 2;
  const th = Math.tan(h);
  const ex = Math.cos(am);
  const ey = Math.sin(am);
  return { ox: p.x, oy: p.y, tx: -ey, ty: ex, ex, ey, c, t0: -c * (in0 ? p.inner : p.outer) * th, t1: c * (in1 ? p.inner : p.outer) * th, rot: am + Math.PI / 2 };
}

/** The corners the scene makes of a round laid shape: the way round of the first, the way from one to the next, and how many steps lie between the first and the last (a whole ring: none, they go round). */
interface Corners { readonly from: number; readonly step: number; readonly count: number }

/** In how many steps the scene makes a sector of this span (numbers.ts, RING_MADE). */
function stepsMade(span: number): number {
  const steps = Math.max(RING_MADE.leastSteps, Math.ceil(span / RING_MADE.stepRad));
  const bands = Math.max(1, Math.ceil(span / RING_MADE.bandRad));
  return bands * Math.max(1, Math.ceil(steps / bands));
}

/** The corners of a ring or a sector as it was laid; null: a shape whose corners are not known. */
function roundOf(l: Laid): Corners | null {
  if (l.shape === 'annulus' && l.p0 !== undefined && l.p0 > 0) return { from: l.rot, step: RING_MADE.stepRad, count: Infinity };
  if (l.shape === 'sector' && l.p0 !== undefined && l.p0 > 0) {
    const half = Math.min(l.p0, Math.PI);
    const count = stepsMade(half * 2);
    return { from: l.rot - half, step: (half * 2) / count, count };
  }
  return null;
}

/** A ring's part from the way round `a` to `b`, step by step of its corners: of each step the two ways and the step's middle way. */
function stepsOf(g: Corners, a: number, b: number): (readonly [number, number, number])[] {
  const out: (readonly [number, number, number])[] = [];
  let k = Math.max(0, Math.floor((a - g.from) / g.step + SAME));
  if (k >= g.count) k = g.count - 1;
  let u = a;
  for (let i = 0; i < MOST_STEPS && b - u > SAME; i++) {
    const v = k + 1 >= g.count ? b : Math.min(b, g.from + (k + 1) * g.step);
    if (v - u > SAME) out.push([u, v, g.from + (k + 0.5) * g.step]);
    u = v;
    k += 1;
  }
  return out;
}

/** How a run on a ring's own side ends at a way round (`sideRun`). */
type RunEnd = 'out' | 'in' | 'square';

/**
 * The straight run on the ring's own side of one step of its corners: `am` the step's middle way, `h` half
 * the step, from the way round `u` to `v` (both in the step). Its sides lie on the two straight sides the
 * scene makes of that step. An end `out` reaches its way on the whole breadth from the radius `lo` to `hi`
 * (the breadth of what is laid on the run: so it lies over the part beside it by a sliver no broader than
 * that breadth asks, never apart from it); `in`, it stops where the way first meets that breadth (no
 * corner beyond the way: a fade's end at a box); `square`, it is cut square to the side where the way
 * crosses the band's middle: two runs of ONE step that meet at one way so lie side by side, neither over
 * the other nor apart (two fades that meet between two bodies).
 */
function sideRun(p: Extract<EdgePiece, { kind: 'arc' }>, am: number, h: number, u: number, v: number, e0: RunEnd, e1: RunEnd, lo = p.inner, hi = p.outer): Run {
  const c = Math.cos(h);
  const ex = Math.cos(am);
  const ey = Math.sin(am);
  const mid = (p.outer + p.inner) / 2;
  const r0 = e0 === 'square' ? mid : u - am >= 0 === (e0 === 'in') ? hi : lo;
  const r1 = e1 === 'square' ? mid : v - am >= 0 === (e1 === 'in') ? lo : hi;
  return { ox: p.x, oy: p.y, tx: -ey, ty: ex, ex, ey, c, t0: c * r0 * Math.tan(u - am), t1: c * r1 * Math.tan(v - am), rot: am + Math.PI / 2 };
}

/** A breadth drawn in by `lap` on either side; as it came where it is no broader than twice the lap. */
function inside(over: Across, lap: number): Across {
  return lap > 0 && over[1] - over[0] > lap * 2 ? [over[0] + lap, over[1] - lap] : over;
}

/** A box on a run, from the way `t0` to `t1` along it and over the breadth `over` across it. */
function boxOn(sink: WorldSink, shape: 'box' | 'fade', run: Run, t0: number, t1: number, over: Across, colour: number, alpha: number, back = false): void {
  const long = t1 - t0;
  const wide = (over[1] - over[0]) * run.c;
  if (!(long > 0) || !(wide > 0) || !(alpha > 0)) return;
  const t = (t0 + t1) / 2;
  const e = ((over[0] + over[1]) / 2) * run.c;
  sink.add(shape, run.ox + run.tx * t + run.ex * e, run.oy + run.ty * t + run.ey * e, back ? -long : long, wide, run.rot, colour, alpha);
}

/**
 * One run of a fade: the strength `s0` at its first end and `s1` at its last, even between. Through a sink
 * that cuts so near, flat steps; else one `fade`, over a flat box where its weaker end is not nothing.
 */
function fadeOn(sink: WorldSink, run: Run, over: Across, colour: number, s0: number, s1: number, steps: number): void {
  const lo = Math.min(s0, s1);
  const hi = Math.max(s0, s1);
  if (!(hi > SAME)) return;
  const long = run.t1 - run.t0;
  const t = (run.t0 + run.t1) / 2;
  const e = ((over[0] + over[1]) / 2) * run.c;
  const reach = Math.max(long, (over[1] - over[0]) * run.c) / 2;
  if (cutting(sink, run.ox + run.tx * t + run.ex * e, run.oy + run.ty * t + run.ey * e, reach)) {
    const n = Math.max(1, Math.floor(steps));
    for (let k = 0; k < n; k++) boxOn(sink, 'box', run, run.t0 + (long * k) / n, run.t0 + (long * (k + 1)) / n, over, colour, s0 + ((s1 - s0) * (k + 0.5)) / n);
    return;
  }
  if (hi - lo <= SAME) {
    boxOn(sink, 'box', run, run.t0, run.t1, over, colour, hi);
    return;
  }
  // The near end of a `fade` is its strong one: a fade that rises along the run is laid turned about.
  if (lo > SAME) {
    boxOn(sink, 'box', run, run.t0, run.t1, over, colour, lo);
    boxOn(sink, 'fade', run, run.t0, run.t1, over, colour, (hi - lo) / (1 - lo), s1 > s0);
    return;
  }
  boxOn(sink, 'fade', run, run.t0, run.t1, over, colour, hi, s1 > s0);
}

/** The widest run of a ring's part of the outer radius `r` that a straight box stands for, its middle no farther than `off` from the ring. */
function bendOf(r: number, off: number): number {
  if (!(off > 0) || !(r > off)) return BEND_MOST;
  return Math.min(BEND_MOST, 2 * Math.acos(1 - off / r));
}

/** What of a piece `len` long is left by what is taken, in order; on a closed ring the stretch across its seam is one. */
function leftOf(cut: readonly Span[], len: number, closed: boolean): Span[] {
  const out: Span[] = [];
  let at = 0;
  for (const [a, b] of cut) {
    if (a - at > len * SAME) out.push([at, a]);
    at = Math.max(at, b);
  }
  if (len - at > len * SAME) out.push([at, len]);
  if (closed && out.length > 1 && out[0]![0] === 0 && out[out.length - 1]![1] === len) {
    const first = out.shift()!;
    out[out.length - 1]![1] = len + first[1];
  }
  return out;
}

/**
 * Lay a line left out of boxes, each cut end one fading box (the file's head). `band`: the line as one
 * stroke; `strokes`: the line as it is painted, each shape for shape the band's. Through `sink`, which may
 * cut (the mark's own cut). Gives false, and has laid NOTHING, where it cannot: a shape of the band is no
 * piece of a line and no join of two (the file's head), or a stroke is not the band's shape for shape; the
 * caller lays the line another way.
 * Where the boxes take nothing of the line, every stroke is laid as it came, number for number.
 */
export function fadedLine(sink: WorldSink, band: readonly Laid[], strokes: readonly FadeStroke[], ask: FadeAsk): boolean {
  // The band's pieces in their order, and the place in the band of each; the shapes of its join.
  const pieces: EdgePiece[] = [];
  const placeOf: number[] = [];
  const joinAt: number[] = [];
  band.forEach((b, i) => {
    if (b.piece) {
      pieces.push(b.piece);
      placeOf.push(i);
    } else joinAt.push(i);
  });
  // THE JOIN: every shape that is no piece is a `tri`, and all of them join the two ends that lie on them.
  let joint: Joint | null = null;
  if (joinAt.length > 0) {
    if (joinAt.some((i) => band[i]!.shape !== 'tri')) return false;
    const tris = joinAt.map((i) => cornersOf(band[i]!));
    const on: number[] = [];
    pieces.forEach((p, i) => {
      if (p.kind === 'arc' && p.to - p.from >= TURN - SAME) return;
      const near = (p.kind === 'arc' ? p.outer - p.inner : p.wide) / 4;
      for (const end of [0, 1] as const) {
        const [x, y] = endAt(p, end);
        if (tris.some((t) => offTri(t, x, y) < near)) on.push(i * 2 + end);
      }
    });
    if (on.length !== 2 || (on[0]! >> 1) === (on[1]! >> 1)) return false;
    // The join's gap: how far its triangles lie from the nearest box (nothing where one meets them).
    let gap = Infinity;
    for (const b of ask.boxes) for (const t of tris) gap = Math.min(gap, triOff(t, b));
    joint = { a: on[0]!, b: on[1]!, taken: ask.boxes.some((b) => tris.some((t) => triMeets(t, b))), gap };
  }
  /** Whether an end of a piece lies on the join. */
  const joins = (i: number, end: 0 | 1): boolean => joint !== null && (joint.a === i * 2 + end || joint.b === i * 2 + end);
  // Of every stroke and every piece: its breadth where it is whole, where it fades (less the later strokes),
  // and how far it reaches beyond the band's piece into the join.
  const whole: (Across | null)[][] = [];
  const faded: (Across | null)[][] = [];
  const beyond: (readonly [number, number])[][] = [];
  for (const s of strokes) {
    if (s.laid.length !== band.length || (s.bare && s.bare.length !== band.length)) return false;
    if (joinAt.some((i) => s.laid[i]!.shape !== 'tri' || (s.bare && s.bare[i]!.shape !== 'tri'))) return false;
    const mine: (Across | null)[] = [];
    const more: (readonly [number, number])[] = [];
    for (let i = 0; i < pieces.length; i++) {
      const lies = acrossOf(pieces[i]!, s.laid[placeOf[i]!]!.piece);
      if (!lies) return false;
      if ((lies.beyond[0] > 0 && !joins(i, 0)) || (lies.beyond[1] > 0 && !joins(i, 1))) return false;
      mine.push(lies.over);
      more.push(lies.beyond);
    }
    whole.push(mine);
    beyond.push(more);
  }
  for (let k = 0; k < strokes.length; k++) {
    const mine: (Across | null)[] = [];
    for (let i = 0; i < pieces.length; i++) {
      // Two sides are one where they lie nearer than a quarter of the narrowest stroke here.
      const near = Math.min(...whole.map((w) => w[i]![1] - w[i]![0])) / 4;
      let left: Across | null | false = whole[k]![i]!;
      for (let later = k + 1; later < strokes.length && left; later++) left = less(left, whole[later]![i]!, near);
      if (left === false) return false;
      mine.push(left);
    }
    faded.push(mine);
  }
  const ends = edgeEnds(pieces, ask.boxes, ask.length, ask.pad, joint ? [joint] : []);
  const raw = (s: FadeStroke, l: Laid): void => sink.add(l.shape, l.x, l.y, l.sx, l.sy, l.rot, s.colour, 1, l.p0, l.p1);
  if (ends.every((e) => e.cut.length === 0) && !(joint && joint.taken)) {
    for (const s of strokes) for (const l of s.laid) raw(s, l);
    return true;
  }
  /** The line's strength at an end of a piece: a ramp's that ends there, nothing where a box covers it, else whole. */
  const strengthAt = (e: number): number => {
    const mine = ends[e >> 1]!;
    const len = lengthOf(pieces[e >> 1]!);
    const last = (e & 1) === 1;
    for (const r of mine.ramps) if (last ? r.to >= len : r.from <= 0) return last ? r.end : r.at;
    for (const [a, b] of mine.cut) if (last ? b >= len : a <= 0) return 0;
    return 1;
  };
  // The join's one strength: nothing where a box takes it.
  const joined = joint ? (joint.taken ? 0 : Math.min(strengthAt(joint.a), strengthAt(joint.b))) : 1;
  const joinWhole = joined >= 1 - SAME;
  // A faded join: of every stroke its bare shapes, and what it reaches beyond the band's pieces, at the one strength.
  if (joint && !joinWhole && joined > SAME) {
    for (let k = 0; k < strokes.length; k++) {
      const s = strokes[k]!;
      for (const i of joinAt) {
        const l = (s.bare ?? s.laid)[i]!;
        sink.add(l.shape, l.x, l.y, l.sx, l.sy, l.rot, s.colour, joined, l.p0, l.p1);
      }
      for (const e of [joint.a, joint.b]) {
        const i = e >> 1;
        const p = pieces[i]!;
        const far = beyond[k]![i]![e & 1]!;
        const over = faded[k]![i];
        if (!(far > 0) || !over || p.kind !== 'bar') continue;
        if ((e & 1) === 1) boxOn(sink, 'box', barRun(p, 0, p.len), p.len, p.len + far, over, s.colour, joined);
        else boxOn(sink, 'box', barRun(p, 0, p.len), -far, 0, over, s.colour, joined);
      }
    }
  }
  // The fades first, so that a whole stretch laid out over a fade's strong end lies as the whole line lies.
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i]!;
    for (const r of ends[i]!.ramps) {
      // Of each run: the run itself by the breadth laid on it, its two strengths, and its own count of flat steps.
      const runs: { of: (wide: Across) => Run; s0: number; s1: number; on?: boolean; steps?: number }[] = [];
      if (p.kind === 'bar') {
        const run = barRun(p, r.from, r.to);
        runs.push({ of: () => run, s0: r.at, s1: r.end });
      }
      else {
        const mid = (p.outer + p.inner) / 2;
        const a0 = p.from + r.from / mid;
        const a1 = p.from + r.to / mid;
        const g = roundOf(band[placeOf[i]!]!);
        // On the ring's own corners: a run a step, each on the ring's own side there (the file's head).
        if (g && a1 - a0 > SAME) {
          // How a run ends at a way: at an end of the ramp where another ramp of the piece ends, in the
          // midst of a step, square (the two lie side by side); at nothing, in; else out over what lies beside.
          const meets = (at: number): boolean => ends[i]!.ramps.some((o) => o !== r && (o.from === at || o.to === at));
          const endOf = (way: number, am: number, s: number, at: number | null): RunEnd => {
            if (at !== null && meets(at) && Math.abs(way - am) < g.step / 2 - SAME) return 'square';
            return s > SAME ? 'out' : 'in';
          };
          for (const [u, v, am] of stepsOf(g, a0, a1)) {
            const s0 = r.at + ((r.end - r.at) * (u - a0)) / (a1 - a0);
            const s1 = r.at + ((r.end - r.at) * (v - a0)) / (a1 - a0);
            // Through a sink that cuts so near: the flat steps of the whole fade, shared out by the run's share of the fall (one at least).
            const e0 = endOf(u, am, s0, u === a0 ? r.from : null);
            const e1 = endOf(v, am, s1, v === a1 ? r.to : null);
            runs.push({ of: (wide) => sideRun(p, am, g.step / 2, u, v, e0, e1, wide[0], wide[1]), s0, s1, on: true, steps: Math.max(1, Math.round((ask.steps * (v - u)) / (a1 - a0))) });
          }
        }
        const n = g ? 0 : Math.max(1, Math.ceil((a1 - a0) / bendOf(p.outer, ask.pad) - SAME));
        for (let j = 0; j < n; j++) {
          const s0 = r.at + ((r.end - r.at) * j) / n;
          const s1 = r.at + ((r.end - r.at) * (j + 1)) / n;
          const run = arcRun(p, a0 + ((a1 - a0) * j) / n, a0 + ((a1 - a0) * (j + 1)) / n, !(s0 > SAME), !(s1 > SAME));
          runs.push({ of: () => run, s0, s1 });
        }
      }
      for (const { of, s0, s1, on, steps } of runs) {
        for (let k = 0; k < strokes.length; k++) {
          const over = faded[k]![i];
          if (!over) continue;
          // On a straight piece, and on a ring's own side, inside the bare part by the lap, as the whole stretch beside it (the file's head).
          const wide = p.kind === 'bar' || on ? inside(over, ask.lap) : over;
          fadeOn(sink, of(wide), wide, strokes[k]!.colour, s0, s1, steps ?? ask.steps);
        }
      }
    }
  }
  // Then every stroke in its order: a piece the boxes leave whole as it came, of another its whole stretches;
  // a whole join as it came.
  const pieceAt = new Map(placeOf.map((at, i) => [at, i]));
  for (let k = 0; k < strokes.length; k++) {
    const s = strokes[k]!;
    for (let at = 0; at < band.length; at++) {
      const l = s.laid[at]!;
      const i = pieceAt.get(at);
      if (i === undefined) {
        if (joinWhole) raw(s, l);
        continue;
      }
      const p = pieces[i]!;
      if (ends[i]!.cut.length === 0) {
        raw(s, l);
        continue;
      }
      const over = whole[k]![i]!;
      const len = lengthOf(p);
      const closed = p.kind === 'arc' && p.to - p.from >= TURN - SAME;
      // What the stroke reaches beyond the band's piece into a whole join: laid with the stretch that ends
      // there, or by itself where a fade ends there at the whole strength.
      const far0 = joinWhole && joins(i, 0) ? beyond[k]![i]![0] : 0;
      const far1 = joinWhole && joins(i, 1) ? beyond[k]![i]![1] : 0;
      const left = leftOf(ends[i]!.cut, len, closed);
      // A whole stretch of a cut STRAIGHT piece: as broad as its piece came (`stretch`; the file's head, A
      // WHOLE STRETCH OF A CUT STRAIGHT PIECE). A straight box on a ring's own side: inside the bare part
      // of the line as it came, by the lap (`within`). Nothing of a stroke that the later ones cover whole.
      const bare = faded[k]![i];
      const within = ask.lap > 0 ? (bare ? inside(bare, ask.lap) : null) : over;
      const stretch = ask.lap > 0 && !bare ? null : over;
      if (p.kind === 'bar' && stretch) {
        if (far0 > 0 && !(left.length > 0 && left[0]![0] <= 0)) boxOn(sink, 'box', barRun(p, 0, len), -far0, 0, stretch, s.colour, 1);
        if (far1 > 0 && !(left.length > 0 && left[left.length - 1]![1] >= len)) boxOn(sink, 'box', barRun(p, 0, len), len, len + far1, stretch, s.colour, 1);
      }
      for (const [a, b] of left) {
        // An end of the stretch that is no end of the piece lies at a fade's strong end.
        const out0 = a > 0 || closed;
        const out1 = b < len || closed;
        if (p.kind === 'bar') {
          if (stretch) boxOn(sink, 'box', barRun(p, a, b), a - (out0 ? ask.lap : a <= 0 ? far0 : 0), b + (out1 ? ask.lap : b >= len ? far1 : 0), stretch, s.colour, 1);
          continue;
        }
        const mid = (p.outer + p.inner) / 2;
        const bend = bendOf(p.outer, ask.pad);
        const A = p.from + a / mid;
        const B = p.from + b / mid;
        const g = roundOf(l);
        if (g) {
          // ON THE RING'S OWN CORNERS (the file's head): sectors of whole steps, and a straight box a step
          // on the ring's own side for what is left, inside the bare part by the lap.
          const sides = (u: number, v: number, at0: boolean, at1: boolean): void => {
            if (!within) return;
            const steps = stepsOf(g, u, v);
            steps.forEach(([su, sv, am], j) => {
              const run = sideRun(p, am, g.step / 2, su, sv, 'out', 'out');
              boxOn(sink, 'box', run, run.t0 - (j > 0 || at0 ? ask.lap : 0), run.t1 + (j < steps.length - 1 || at1 ? ask.lap : 0), within, s.colour, 1);
            });
          };
          const i0 = Math.max(0, Math.ceil((A - g.from) / g.step - SAME));
          const i1 = Math.min(g.count, Math.floor((B - g.from) / g.step + SAME));
          if (!(i1 > i0)) {
            sides(A, B, out0, out1);
            continue;
          }
          // The half angle of a sector the scene makes in just `m` steps of this ring's; null: it makes none so.
          // As long as it is where the numbers give the steps so, else shorter by a hair (never a step more).
          const halfOf = (m: number): number | null => {
            const half = (m * g.step) / 2;
            if (stepsMade(half * 2) === m) return half;
            return stepsMade(half * (1 - SHORT) * 2) === m ? half * (1 - SHORT) : null;
          };
          sides(A, g.from + i0 * g.step, out0, true);
          for (let at = i0, n = 0; at < i1 && n < MOST_STEPS; n++) {
            // The longest sector from here that leaves no single step behind it (a single step is a box).
            let m = i1 - at;
            let half: number | null = null;
            for (; m >= RING_MADE.leastSteps; m--) {
              if (i1 - at - m === 1) continue;
              half = halfOf(m);
              if (half !== null) break;
            }
            if (half === null) {
              sides(g.from + at * g.step, g.from + (at + 1) * g.step, true, true);
              at += 1;
              continue;
            }
            sink.add('sector', l.x, l.y, l.sx, l.sy, g.from + at * g.step + (m * g.step) / 2, s.colour, 1, half, l.shape === 'annulus' ? l.p0 : l.p1);
            at += m;
          }
          sides(g.from + i1 * g.step, B, true, out1);
          continue;
        }
        /** Straight boxes from the way round `u` to `v`, laid out over what lies beside at the ends that say so. */
        const straight = (u: number, v: number, at0: boolean, at1: boolean): void => {
          if (!(v - u > SAME)) return;
          const n = Math.max(1, Math.ceil((v - u) / bend - SAME));
          for (let j = 0; j < n; j++) {
            const run = arcRun(p, u + ((v - u) * j) / n, u + ((v - u) * (j + 1)) / n, false, false);
            boxOn(sink, 'box', run, run.t0 - (j > 0 || at0 ? ask.lap : 0), run.t1 + (j < n - 1 || at1 ? ask.lap : 0), over, s.colour, 1);
          }
        };
        // The ladder of ways: equal steps of the piece's own span, none wider than a straight box stands for.
        const count = Math.max(1, Math.ceil((p.to - p.from) / bend - SAME));
        const step = (p.to - p.from) / count;
        const i0 = Math.ceil((A - p.from) / step - SAME);
        const i1 = Math.floor((B - p.from) / step + SAME);
        if (i1 > i0) {
          const half = ((i1 - i0) * step) / 2;
          sink.add('sector', l.x, l.y, l.sx, l.sy, p.from + i0 * step + half, s.colour, 1, half, l.shape === 'annulus' ? l.p0 : l.p1);
          straight(A, p.from + i0 * step, out0, true);
          straight(p.from + i1 * step, B, true, out1);
        } else straight(A, B, out0, out1);
      }
    }
  }
  return true;
}
