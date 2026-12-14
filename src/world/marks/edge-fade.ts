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
// a `fade` of the rest over it. Two straight boxes that meet on a bend would lie over one another by a
// sliver beside their ends (arcRun; sideRun at a corner): a run laid whole is cut along the way there (runOn: `boxCut`,
// `fadeCut`, row O1978 (c)), so the two meet on it. The steps of a run through a sink that cuts so near are
// square boxes still and lie over the part beside them by that sliver: KNOWN, row O1978 (e).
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
// THE GROUND'S LAY (row O2523 of work/OWED.md; the lead's order of Dec 10, 2026, 1:08 AM MT: "The cure is
// your own road B: the listing follows the grounds lay"; tests/world/marks/edge-fade-ring-pixels.test.ts,
// "a mark the room's wall cuts"). A ring's part that the MARK'S OWN CUT meets (a wall, a hole: the sink
// given cuts) is not laid on the ground as the scene's whole ring: the cut (hole.ts, `round`) lays the runs
// it does not meet as true sectors of its own slices, each a sector whose corners are steps of ITS OWN
// span, and the slices it meets as straight pieces. A whole stretch laid on the whole ring's corners
// through that cut has its corners at other places than the ground's line all the way round (MEASURED,
// MARKS 205: single device pixels on the lines' rims, other ones with every step of a box over the rim).
// So of such a piece every stroke's whole stretches are laid AS THE GROUND LAYS THAT STROKE (`Ground`, said
// by the caller: what the cut lays of the stroke's shape, and the sink under the cut): a sector of the
// ground's the stretch holds whole, as it came, number for number; one it holds a part of, on THAT
// sector's own corners (whole steps of them and a box a step beside, as on a ring no cut meets); the
// straight pieces of a run of met slices the stretch holds whole, as they came. All of these go to the sink
// under the cut: they are the cut's own pieces and are not cut again.
// A RUN OF MET SLICES THE STRETCH HOLDS A PART OF (a body's box or its fade ends on the very slices the wall
// meets) is laid of the cut's own straight pieces too, each clipped to the part's wedge of ways (hole.ts,
// `partIn`: a piece wholly inside the wedge goes as it came, number for number; else what the wedge keeps
// of it): no line of the listing there is another line than the ground's but the two straight sides of the
// wedge, where the line is cut anyway.
// AN EARLIER STROKE LIES WHOLE ONLY WHERE EVERY LATER STROKE LIES WHOLE (`wholeAbove`): the strokes of a cut
// piece have each their own corners (a sector's are steps of its own span), so one stroke's sector may end
// where another's has not begun; where a later stroke is a box on its side or a clipped part, the earlier
// one is laid inside its bare part (`insideOf`, `bounds`: clear of the later stroke's circle and of its
// straight sides), so no dark edge shows under a pale part that is drawn in.
// THE FADES OF SUCH A PIECE are laid stroke by stroke, each on the corners of the ground's sector it lies
// in (a box a step on that sector's own side) and, in the slices the cut meets, as flat steps of the cut's
// own pieces clipped to the step's wedge and the stroke's bare part (`metFade`); a fade there is flat steps
// in any case (below, BESIDE THE MARK'S OWN CUT).
// THE PRICE, SAID: a clipped piece has corners the ground's line has not (on the two sides of its wedge),
// and a drawer that rounds corners coarsely may lay a pixel otherwise there; COUNTED: none at a 16th and a
// 256th of a device pixel (the test above: a body at 48 places all the way round, the wall's crossings
// among them, three marks, two windows). More parts where a body stands on the met slices: a wedge a step.
// A MARK NO CUT OF ITS OWN MEETS (`ground` null, or the cut takes nothing) is laid as before, number for
// number.
// A SINK THAT SAYS NO PIXEL (no lap is asked: no sink of the game, which always says `pixelL`; a test's) is
// laid as before too, every stroke on the whole shape's corners. WHY: with no lap a fade lies as broad as
// the bare part of its line, and strokes that stand each on their own corners would then either lie one
// under another by the sag of a step (law 8) or leave that sag open between them; with a lap the fades
// stand a lap apart and the sag falls inside it (`insideOf`). MEASURED on the day of the cure, both ways
// tried: tests/world/marks/edge-fade.test.ts, law 9, red the one way; edges.test.ts, "with a hole and the
// knight's box", four clauses red the other (work/reports/marks_painter.md, MARKS 207).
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
// SEVERAL JOINS, AND ROUND SIDES (row O2707: a cone wider than a half turn with a hole lays two closed lines,
// each with its own kite, and one of the two joins two ROUND pieces): the triangles that touch are one join,
// each join has its own two ends, its own gap and its own strength; a round piece of a narrower stroke may
// reach beyond the band's at a join as a straight one does, and what it reaches is laid the same way: with
// a whole join on the stroke's own corners, with a faded one as a sector at the join's strength.
//
// Every number here is geometry's own: no size of the game is typed.
import type { LaidBox, WorldShape, WorldSink } from '../../contracts/world';
import { edgeEnds, lengthOf, pieceOf, type EdgePiece, type Joint, type Span } from './edge-ends';
import { cutting, partIn, type CutShape } from './hole';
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

/** How a stroke's piece lies on the band's: its breadth in the band's frame, and how far it reaches beyond the band's first end and its last (along a bar a length, round a ring's part an angle). */
interface Lies { readonly over: Across; readonly beyond: readonly [number, number] }

/** How a stroke's piece lies on the band's piece, or null where it is no piece of that one (or ends short of it). */
function acrossOf(band: EdgePiece, p: EdgePiece | null): Lies | null {
  if (!p || p.kind !== band.kind) return null;
  if (band.kind === 'arc' && p.kind === 'arc') {
    const near = band.outer * NEAR;
    if (Math.hypot(p.x - band.x, p.y - band.y) > near) return null;
    const b0 = band.from - p.from;
    const b1 = p.to - band.to;
    if (b0 < -NEAR || b1 < -NEAR) return null;
    return { over: [p.inner, p.outer], beyond: [b0 > NEAR ? b0 : 0, b1 > NEAR ? b1 : 0] };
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
 * across it (`ex`, `ey`), the share `c` its breadths are laid at, and its two ends along. `slant0`, `slant1`:
 * of a run round a bend, how far the way at that end goes along the run for one across it (the tangent of
 * half the bend), where the end lies on that way; none, or 0, where an end is square or drawn in.
 */
interface Run { readonly ox: number; readonly oy: number; readonly tx: number; readonly ty: number; readonly ex: number; readonly ey: number; readonly c: number; readonly t0: number; readonly t1: number; readonly rot: number; readonly slant0?: number; readonly slant1?: number }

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
 * least radius, so no corner of the box lies beyond the way (a fade's end at a box). An end not drawn in
 * carries its `slant`: a fade's whole run is laid cut along the way there and lies over nothing (runOn).
 */
function arcRun(p: Extract<EdgePiece, { kind: 'arc' }>, a: number, b: number, in0: boolean, in1: boolean): Run {
  const am = (a + b) / 2;
  const h = (b - a) / 2;
  const c = (1 + Math.cos(h)) / 2;
  const th = Math.tan(h);
  const ex = Math.cos(am);
  const ey = Math.sin(am);
  return { ox: p.x, oy: p.y, tx: -ey, ty: ex, ex, ey, c, t0: -c * (in0 ? p.inner : p.outer) * th, t1: c * (in1 ? p.inner : p.outer) * th, rot: am + Math.PI / 2, slant0: in0 ? 0 : th, slant1: in1 ? 0 : th };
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
function roundOf(l: CutShape): Corners | null {
  if (l.shape === 'annulus' && l.p0 !== undefined && l.p0 > 0) return { from: l.rot, step: RING_MADE.stepRad, count: Infinity };
  if (l.shape === 'sector' && l.p0 !== undefined && l.p0 > 0) {
    const half = Math.min(l.p0, Math.PI);
    const count = stepsMade(half * 2);
    return { from: l.rot - half, step: (half * 2) / count, count };
  }
  return null;
}

/**
 * The ground's lay of a stroke the mark's own cut parts (the file's head, THE GROUND'S LAY). `of`: what the
 * cut lays of a shape of the stroke at full strength, in the order it lays it (hole.ts, cutParts); null
 * where it does not meet the shape; `whole` false: as it lays it at a strength less than whole (its straight
 * pieces side by side, none laid out over another). `under`: the sink under that cut.
 */
export interface Ground { readonly under: WorldSink; of(l: Laid, whole: boolean): readonly CutShape[] | null }

/** A line of the plane: the places where `nx * x + ny * y` is at most `c` lie on its near side (hole.ts, partIn). */
type Line = readonly [number, number, number];

/** The two lines about the part of the plane from the way round `u` to `v` about x, y (less than half a turn), each moved out by `out0`, `out1`. */
function wedge(x: number, y: number, u: number, v: number, out0: number, out1: number): Line[] {
  return [
    [Math.sin(u), -Math.cos(u), Math.sin(u) * x - Math.cos(u) * y + out0],
    [-Math.sin(v), Math.cos(v), -Math.sin(v) * x + Math.cos(v) * y + out1],
  ];
}

/** The lines square to the way `m` from x, y at the lengths `lo` and `hi` along it (null: none): between them lies what they keep. */
function between(x: number, y: number, m: number, lo: number | null, hi: number | null): Line[] {
  const cx = Math.cos(m);
  const cy = Math.sin(m);
  const out: Line[] = [];
  if (lo !== null) out.push([-cx, -cy, -(lo + cx * x + cy * y)]);
  if (hi !== null) out.push([cx, cy, hi + cx * x + cy * y]);
  return out;
}

// A part of a run of met slices laid whole is parted into wedges no wider than this (each less than half a turn).
const MET_MOST = Math.PI / 2;

/** A run of the ground's lay of a round piece, from a way round to a way round: one true sector, or the straight pieces of a run of met slices. */
interface GroundRun { readonly from: number; readonly to: number; readonly sector: CutShape | null; readonly straight: readonly CutShape[] }

/**
 * The runs of the ground's lay of a round piece, in their order round it (hole.ts, `round`: the piece is
 * walked one way round; a whole ring from a slice the cutter meets). `from`, `to`: the piece's own ends
 * (a whole ring: none, the runs go round). Null: the lay holds no true sector, or a shape that is neither a
 * sector nor a straight piece: the caller lays the piece as before.
 */
function groundRuns(got: readonly CutShape[], ends: readonly [number, number] | null): GroundRun[] | null {
  const runs: GroundRun[] = [];
  let held: CutShape[] = [];
  let lead: CutShape[] | null = null;
  let first = NaN;
  let at = ends ? ends[0] : NaN;
  for (const l of got) {
    if (l.shape === 'tri' || l.shape === 'box') {
      held.push(l);
      continue;
    }
    if (l.shape !== 'sector' || l.p0 === undefined || !(l.p0 > 0)) return null;
    const half = Math.min(l.p0, Math.PI);
    let u = l.rot - half;
    if (Number.isNaN(at)) {
      // A whole ring: what was laid before its first sector lies in the run that ends at it, the last of all.
      lead = held;
      first = u;
    } else {
      // The ways rise round the piece: a sector is said about its own way, which may be whole turns behind.
      u += Math.ceil((at - u) / TURN - NEAR) * TURN;
      if (u - at > TURN * SAME || held.length > 0) runs.push({ from: at, to: u, sector: null, straight: held });
    }
    held = [];
    runs.push({ from: u, to: u + half * 2, sector: l, straight: [] });
    at = u + half * 2;
  }
  if (Number.isNaN(at)) return null;
  const end = ends ? ends[1] : first + TURN;
  const last = lead ? [...held, ...lead] : held;
  if (end - at > TURN * SAME || last.length > 0) runs.push({ from: at, to: end, sector: null, straight: last });
  return runs;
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
 * the other nor apart (two fades that meet between two bodies). An end `out` AT A CORNER of the step (its
 * way is the step's own end) also carries the slant of that way, the tangent of half the step: a layer
 * that reads it (`runOn`) cuts the end along the way, so two sides that meet round the corner lie side
 * by side; a layer that does not (the plain box, with its lap) lays the run as before.
 */
function sideRun(p: Extract<EdgePiece, { kind: 'arc' }>, am: number, h: number, u: number, v: number, e0: RunEnd, e1: RunEnd, lo = p.inner, hi = p.outer): Run {
  const c = Math.cos(h);
  const ex = Math.cos(am);
  const ey = Math.sin(am);
  const mid = (p.outer + p.inner) / 2;
  const r0 = e0 === 'square' ? mid : u - am >= 0 === (e0 === 'in') ? hi : lo;
  const r1 = e1 === 'square' ? mid : v - am >= 0 === (e1 === 'in') ? lo : hi;
  const k = Math.tan(h);
  const slant0 = e0 === 'out' && am - u >= h - SAME ? k : 0;
  const slant1 = e1 === 'out' && v - am >= h - SAME ? k : 0;
  return { ox: p.x, oy: p.y, tx: -ey, ty: ex, ex, ey, c, t0: c * r0 * Math.tan(u - am), t1: c * r1 * Math.tan(v - am), rot: am + Math.PI / 2, slant0, slant1 };
}

/** A breadth drawn in by `lap` on either side; as it came where it is no broader than twice the lap. */
function inside(over: Across, lap: number): Across {
  return lap > 0 && over[1] - over[0] > lap * 2 ? [over[0] + lap, over[1] - lap] : over;
}

/**
 * A breadth of a round piece the mark's own cut parts, drawn in by `lap` (THE GROUND'S LAY, the file's
 * head: the strokes of such a piece have each their own corners). At a side that is the stroke's own rim
 * (`own`: the stroke's whole breadth) as `inside`. At a side that a later stroke's rim sets, clear of that
 * stroke's line wherever ITS corners stand: beyond its circle where it lies below, and within its straight
 * sides where it lies above, for a box a step of the scene's (numbers.ts, RING_MADE) or shorter. Null:
 * nothing is left.
 */
function insideOf(bare: Across, own: Across, lap: number): Across | null {
  if (bare[0] <= own[0] && bare[1] >= own[1]) return inside(bare, lap);
  const c = Math.cos(RING_MADE.stepRad / 2);
  const lo = bare[0] > own[0] ? (bare[0] + lap) / c : bare[0] + lap;
  const hi = bare[1] < own[1] ? (bare[1] * c - lap) * c : bare[1] - lap;
  return hi > lo ? [lo, hi] : null;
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
 * A part on a WHOLE run (row O1978 (c)). Where an end of the run lies on a way round the ring (`slant0`,
 * `slant1`), the part ends ON that way: its box ends where the way meets the line's own outer side, and the
 * corner on its inner side (y = +1/2: a run's turn is a quarter past its middle way, so its +y looks to the
 * ring's middle) is drawn in to where the way meets that side (`boxCut`, `fadeCut`: src/contracts/world.ts,
 * WorldShape). So two runs side by side meet on the way between them: neither lies over the other, nothing
 * is bare. The share drawn in holds the line's two radii alone and no bend: (outer - inner) / (2 outer)
 * between two such ends. Where the ways meet one another, or a way the run's other end, BEFORE the inner
 * side (a run shorter than its corner is drawn in), the part is laid only as broad as the ways have come by
 * then, from the outer side: the true three-cornered part, its shares one in sum, so no share laid ever
 * passes one (the form would hold such a corner at the end, off the way). A run with no such end is laid
 * as `boxOn` lays it, number for number.
 */
function runOn(sink: WorldSink, shape: 'box' | 'fade', run: Run, over: Across, colour: number, alpha: number, back = false): void {
  const k0 = run.slant0 ?? 0;
  const k1 = run.slant1 ?? 0;
  if (!(k0 > 0) && !(k1 > 0)) {
    boxOn(sink, shape, run, run.t0, run.t1, over, colour, alpha, back);
    return;
  }
  const inner = over[0] * run.c;
  const outer = over[1] * run.c;
  const t0 = k0 > 0 ? -outer * k0 : run.t0;
  const t1 = k1 > 0 ? outer * k1 : run.t1;
  const long = t1 - t0;
  const broad = outer - inner;
  if (!(long > 0) || !(broad > 0) || !(alpha > 0)) return;
  // How deep from the outer side the two ways meet one another, or the one way the other end.
  const deep = long / (k0 + k1);
  const held = deep < broad;
  const wide = held ? deep : broad;
  const t = (t0 + t1) / 2;
  const e = held ? outer - wide / 2 : (inner + outer) / 2;
  const c0 = held ? k0 / (k0 + k1) : (wide * k0) / long;
  const c1 = held ? k1 / (k0 + k1) : (wide * k1) / long;
  // A part turned about has its NEAR end at the run's last end: the two cuts change places with it.
  sink.add(shape === 'box' ? 'boxCut' : 'fadeCut', run.ox + run.tx * t + run.ex * e, run.oy + run.ty * t + run.ey * e, back ? -long : long, wide, run.rot, colour, alpha, back ? c1 : c0, back ? c0 : c1);
}

/**
 * One run of a fade: the strength `s0` at its first end and `s1` at its last, even between. Through a sink
 * that cuts so near, flat steps; else one `fade`, over a flat box where its weaker end is not nothing, each
 * laid by `runOn` (cut along the way where an end of the run lies on one).
 */
function fadeOn(sink: WorldSink, run: Run, over: Across, colour: number, at0: number, at1: number, steps: number): void {
  // A strength reckoned along a run may come a hair over the whole by rounding (1 + 2e-14 measured at a
  // ramp's end on a round side's steps, MARKS 237): no part is laid over the whole strength.
  const s0 = Math.min(1, at0);
  const s1 = Math.min(1, at1);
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
    runOn(sink, 'box', run, over, colour, hi);
    return;
  }
  // The near end of a `fade` is its strong one: a fade that rises along the run is laid turned about.
  if (lo > SAME) {
    runOn(sink, 'box', run, over, colour, lo);
    runOn(sink, 'fade', run, over, colour, (hi - lo) / (1 - lo), s1 > s0);
    return;
  }
  runOn(sink, 'fade', run, over, colour, hi, s1 > s0);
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
 * `given`: `sink` cuts, and this is how it lays a stroke on the ground (the file's head, THE GROUND'S LAY);
 * not read where no lap is asked (the file's head, A SINK THAT SAYS NO PIXEL).
 */
export function fadedLine(sink: WorldSink, band: readonly Laid[], strokes: readonly FadeStroke[], ask: FadeAsk, given: Ground | null = null): boolean {
  const ground = ask.lap > 0 ? given : null;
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
  // THE JOINS: every shape that is no piece is a `tri`; the triangles that touch are one join, and each join
  // joins the two ends that lie on it. An end lies on one join at most.
  const joints: Joint[] = [];
  const jointOf = new Map<number, number>();
  if (joinAt.length > 0) {
    if (joinAt.some((i) => band[i]!.shape !== 'tri')) return false;
    const tris = joinAt.map((i) => cornersOf(band[i]!));
    const sizes = tris.map((t) => Math.max(...t.map((c, j) => Math.hypot(c[0] - t[(j + 1) % t.length]![0], c[1] - t[(j + 1) % t.length]![1]))));
    const touch = (a: number, b: number): boolean => tris[a]!.some(([x, y]) => offTri(tris[b]!, x, y) <= Math.max(sizes[a]!, sizes[b]!) * NEAR);
    const of = tris.map((_, j) => j);
    const top = (j: number): number => {
      while (of[j] !== j) j = of[j]!;
      return j;
    };
    for (let a = 0; a < tris.length; a++) for (let b = a + 1; b < tris.length; b++) if (touch(a, b) || touch(b, a)) of[top(b)] = top(a);
    const taken = new Set<number>();
    for (let first = 0; first < tris.length; first++) {
      if (top(first) !== first) continue;
      const mine = tris.filter((_, j) => top(j) === first);
      const on: number[] = [];
      pieces.forEach((p, i) => {
        if (p.kind === 'arc' && p.to - p.from >= TURN - SAME) return;
        const near = (p.kind === 'arc' ? p.outer - p.inner : p.wide) / 4;
        for (const end of [0, 1] as const) {
          const [x, y] = endAt(p, end);
          if (mine.some((t) => offTri(t, x, y) < near)) on.push(i * 2 + end);
        }
      });
      if (on.length !== 2 || (on[0]! >> 1) === (on[1]! >> 1) || on.some((e) => taken.has(e))) return false;
      for (const e of on) taken.add(e);
      // The join's gap: how far its triangles lie from the nearest box (nothing where one meets them).
      let gap = Infinity;
      for (const b of ask.boxes) for (const t of mine) gap = Math.min(gap, triOff(t, b));
      tris.forEach((_, j) => {
        if (top(j) === first) jointOf.set(joinAt[j]!, joints.length);
      });
      joints.push({ a: on[0]!, b: on[1]!, taken: ask.boxes.some((b) => mine.some((t) => triMeets(t, b))), gap });
    }
  }
  /** The join an end of a piece lies on, by its number; -1: none. */
  const joinOn = (e: number): number => joints.findIndex((j) => j.a === e || j.b === e);
  /** Whether an end of a piece lies on a join. */
  const joins = (i: number, end: 0 | 1): boolean => joinOn(i * 2 + end) >= 0;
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
  const ends = edgeEnds(pieces, ask.boxes, ask.length, ask.pad, joints);
  const raw = (s: FadeStroke, l: Laid): void => sink.add(l.shape, l.x, l.y, l.sx, l.sy, l.rot, s.colour, 1, l.p0, l.p1);
  if (ends.every((e) => e.cut.length === 0) && !joints.some((j) => j.taken)) {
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
  // Each join's one strength: nothing where a box takes it.
  const joined = joints.map((j) => (j.taken ? 0 : Math.min(strengthAt(j.a), strengthAt(j.b))));
  const joinWhole = joined.map((strength) => strength >= 1 - SAME);
  // A faded join: of every stroke its bare shapes, and what it reaches beyond the band's pieces, at the one strength.
  joints.forEach((joint, j) => {
    const strength = joined[j]!;
    if (joinWhole[j] || !(strength > SAME)) return;
    for (let k = 0; k < strokes.length; k++) {
      const s = strokes[k]!;
      for (const i of joinAt) {
        if (jointOf.get(i) !== j) continue;
        const l = (s.bare ?? s.laid)[i]!;
        sink.add(l.shape, l.x, l.y, l.sx, l.sy, l.rot, s.colour, strength, l.p0, l.p1);
      }
      for (const e of [joint.a, joint.b]) {
        const i = e >> 1;
        const p = pieces[i]!;
        const far = beyond[k]![i]![e & 1]!;
        const over = faded[k]![i];
        if (!(far > 0) || !over) continue;
        if (p.kind === 'arc') {
          // Round the ring's part: a sector of the stroke's bare breadth, from the band's end to the stroke's own.
          const from = (e & 1) === 1 ? p.to : p.from - far;
          sink.add('sector', p.x, p.y, over[1], over[1], from + far / 2, s.colour, strength, far / 2, over[0] / over[1]);
        } else if ((e & 1) === 1) boxOn(sink, 'box', barRun(p, 0, p.len), p.len, p.len + far, over, s.colour, strength);
        else boxOn(sink, 'box', barRun(p, 0, p.len), -far, 0, over, s.colour, strength);
      }
    }
  });
  const pieceAt = new Map(placeOf.map((at, i) => [at, i]));
  /** Spans in their order, those that meet as one. */
  const merged = (spans: Span[]): Span[] => {
    const out: Span[] = [];
    for (const [u, v] of [...spans].sort((x, y) => x[0] - y[0])) {
      const last = out[out.length - 1];
      if (last && u <= last[1] + SAME) last[1] = Math.max(last[1], v);
      else out.push([u, v]);
    }
    return out;
  };
  /**
   * How a stroke lays the whole stretches of a round piece whose corners are known: `lay`, from the way
   * round `A` to `B`; `only`: the ways where it may lie WHOLE (as the ground's line lies: sectors and the
   * cut's own pieces), null: everywhere; elsewhere it is boxes on its own side inside its bare part; `dry`:
   * nothing is laid. Gives the ways where it lies whole. `cut`: the mark's own cut parts this stroke's piece.
   */
  interface Layer {
    readonly cut: boolean; readonly corners: Corners; readonly runs: readonly GroundRun[] | null;
    lay(A: number, B: number, out0: boolean, out1: boolean, only: readonly Span[] | null, dry: boolean): Span[];
    /** A fade's part in the slices the cut meets, the run `j` of `runs` less whole turns `turn`, from the way `lo` to `hi`: flat steps, `count` of them at least, each at the strength `at` says of its middle way. */
    metFade(j: number, turn: number, lo: number, hi: number, count: number, at: (way: number) => number): void;
  }
  const layers = new Map<number, Layer | null>();
  // THE GROUND'S LAY of a stroke's piece (the file's head): its runs, where the sink's cut meets the piece.
  const grounds = new Map<number, GroundRun[] | null>();
  const groundOf = (k: number, at: number, whole = true): GroundRun[] | null => {
    const key = (k * band.length + at) * 2 + (whole ? 0 : 1);
    const had = grounds.get(key);
    if (had !== undefined) return had;
    const i = pieceAt.get(at);
    const p = i === undefined ? null : pieces[i]!;
    const l = strokes[k]!.laid[at]!;
    const g = p && p.kind === 'arc' ? roundOf(l) : null;
    const cutAs = ground && g ? ground.of(l, whole) : null;
    const runs = cutAs && g && p && p.kind === 'arc' ? groundRuns(cutAs, p.to - p.from >= TURN - SAME ? null : [g.from, g.from + g.step * g.count]) : null;
    grounds.set(key, runs);
    return runs;
  };
  /** Whether the mark's own cut parts a stroke of this piece: its strokes then have each their own corners. */
  const cutAt = (at: number): boolean => strokes.some((_, k) => groundOf(k, at) !== null);
  /** The breadth of a straight box of stroke `k` on a round piece's own side: inside the bare part of its line by the lap (the file's head). */
  const withinOf = (k: number, i: number): Across | null => {
    const bare = faded[k]![i];
    if (!(ask.lap > 0)) return whole[k]![i]!;
    if (!bare) return null;
    return cutAt(placeOf[i]!) ? insideOf(bare, whole[k]![i]!, ask.lap) : inside(bare, ask.lap);
  };
  const layerOf = (k: number, at: number): Layer | null => {
    const key = k * band.length + at;
    const had = layers.get(key);
    if (had !== undefined) return had;
    const at_ = at;
    const made = ((): Layer | null => {
      const i = pieceAt.get(at);
      if (i === undefined) return null;
      const p = pieces[i]!;
      if (p.kind !== 'arc') return null;
      const s = strokes[k]!;
      const l = s.laid[at]!;
      const g = roundOf(l);
      if (!g) return null;
      const within = withinOf(k, i);
      // ON THE CORNERS OF A ROUND SHAPE AS THE SCENE MAKES IT (the file's head, law 3): of the shape `of`, whose
      // corners are `c`, the part from the way round `A` to `B`, through `to`: sectors of whole steps, and a
      // straight box a step on the shape's own side for what is left, inside the bare part by the lap.
      const onCorners = (to: WorldSink, of: CutShape, c: Corners, A: number, B: number, out0: boolean, out1: boolean, only: readonly Span[] | null, dry: boolean): Span[] => {
        const got: Span[] = [];
        const sides = (u: number, v: number, at0: boolean, at1: boolean): void => {
          if (!within || dry) return;
          const steps = stepsOf(c, u, v);
          steps.forEach(([su, sv, am], j) => {
            const run = sideRun(p, am, c.step / 2, su, sv, 'out', 'out');
            boxOn(to, 'box', run, run.t0 - (j > 0 || at0 ? ask.lap : 0), run.t1 + (j < steps.length - 1 || at1 ? ask.lap : 0), within, s.colour, 1);
          });
        };
        // The half angle of a sector the scene makes in just `m` steps of this shape's; null: it makes none so.
        // As long as it is where the numbers give the steps so, else shorter by a hair (never a step more).
        const halfOf = (m: number): number | null => {
          const half = (m * c.step) / 2;
          if (stepsMade(half * 2) === m) return half;
          return stepsMade(half * (1 - SHORT) * 2) === m ? half * (1 - SHORT) : null;
        };
        const part = (A: number, B: number, out0: boolean, out1: boolean): void => {
          const i0 = Math.max(0, Math.ceil((A - c.from) / c.step - SAME));
          const i1 = Math.min(c.count, Math.floor((B - c.from) / c.step + SAME));
          if (!(i1 > i0)) {
            sides(A, B, out0, out1);
            return;
          }
          sides(A, c.from + i0 * c.step, out0, true);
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
              sides(c.from + at * c.step, c.from + (at + 1) * c.step, true, true);
              at += 1;
              continue;
            }
            if (!dry) to.add('sector', of.x, of.y, of.sx, of.sy, c.from + at * c.step + (m * c.step) / 2, s.colour, 1, half, of.shape === 'annulus' ? of.p0 : of.p1);
            got.push([c.from + at * c.step, c.from + (at + m) * c.step]);
            at += m;
          }
          sides(c.from + i1 * c.step, B, true, out1);
        };
        if (!only) {
          part(A, B, out0, out1);
          return got;
        }
        // Whole only where it may be: between those ways, boxes on its own side.
        let from = A;
        for (const [su, sv] of only) {
          const u = Math.max(A, su);
          const v = Math.min(B, sv);
          if (!(v - u > SAME)) continue;
          if (u - from > SAME) sides(from, u, from > A ? true : out0, true);
          part(u, v, u > A ? true : out0, v < B ? true : out1);
          from = v;
        }
        if (B - from > SAME) sides(from, B, from > A ? true : out0, out1);
        return got;
      };
      const runs = groundOf(k, at);
      // The lines that keep a part of this stroke about the way `m`, half as wide as `w`, inside its bare part
      // where a later stroke's rim sets its side (`insideOf`): beyond that stroke's circle, within its
      // straight sides, which in the slices a cut meets lie off its circle by no more than the pad. Null:
      // nothing of the stroke is bare.
      const bounds = (m: number, w: number): Line[] | null => {
        if (!(ask.lap > 0)) return [];
        const bare = faded[k]![i];
        const own = whole[k]![i]!;
        if (!bare) return null;
        const lo = bare[0] > own[0] ? bare[0] + ask.lap : null;
        const hi = bare[1] < own[1] ? (bare[1] - ask.pad - ask.lap) * Math.cos(w) : null;
        if (hi !== null && !(hi > (lo ?? bare[0]))) return null;
        return between(p.x, p.y, m, lo, hi);
      };
      // THE SLICES THE CUT MEETS (the file's head): of the cut's own straight pieces there, what lies from the
      // way `u` to `v`, at the strength `alpha`; `bound`: inside the stroke's bare part only (wedges a step wide).
      const metPut = (shapes: readonly CutShape[], u: number, v: number, o0: number, o1: number, bound: boolean, alpha: number): void => {
        if (!ground || !(v - u > SAME)) return;
        const n = Math.max(1, Math.ceil((v - u) / (bound ? RING_MADE.stepRad : MET_MOST) - SAME));
        for (let j = 0; j < n; j++) {
          const a = u + ((v - u) * j) / n;
          const b = u + ((v - u) * (j + 1)) / n;
          const more = bound ? bounds((a + b) / 2, (b - a) / 2) : [];
          if (!more) return;
          const lines = [...wedge(p.x, p.y, a, b, j > 0 ? ask.lap : o0, j < n - 1 ? ask.lap : o1), ...more];
          for (const q of shapes) {
            if (q.shape !== 'tri' && q.shape !== 'box') continue;
            const all = partIn((sh, x, y, sx, sy, rot) => ground.under.add(sh, x, y, sx, sy, rot, s.colour, alpha), q.shape, q.x, q.y, q.sx, q.sy, q.rot, lines);
            if (all) ground.under.add(q.shape, q.x, q.y, q.sx, q.sy, q.rot, s.colour, alpha, q.p0, q.p1);
          }
        }
      };
      // A part of a run of met slices at the whole strength: whole where it may be, else inside its bare part.
      const met = (shapes: readonly CutShape[], lo: number, hi: number, at0: boolean, at1: boolean, only: readonly Span[] | null, dry: boolean): Span[] => {
        const lap = ask.lap;
        if (!only) {
          if (!dry) metPut(shapes, lo, hi, at0 ? lap : 0, at1 ? lap : 0, false, 1);
          return [[lo, hi]];
        }
        const got: Span[] = [];
        let from = lo;
        for (const [su, sv] of only) {
          const u = Math.max(lo, su);
          const v = Math.min(hi, sv);
          if (!(v - u > SAME)) continue;
          if (!dry) {
            if (u - from > SAME) metPut(shapes, from, u, from > lo || at0 ? lap : 0, lap, true, 1);
            metPut(shapes, u, v, u > lo || at0 ? lap : 0, v < hi || at1 ? lap : 0, false, 1);
          }
          got.push([u, v]);
          from = v;
        }
        if (!dry && hi - from > SAME) metPut(shapes, from, hi, from > lo || at0 ? lap : 0, at1 ? lap : 0, true, 1);
        return got;
      };
      const metFade = (j: number, turn: number, lo: number, hi: number, count: number, at: (way: number) => number): void => {
        const run = runs?.[j];
        if (!run) return;
        // The cut's pieces as it lays them at a strength less than whole (side by side), where it lays the same runs so.
        const side = groundOf(k, at_, false)?.[j];
        const shapes = side && !side.sector && Math.abs(side.from - run.from) <= SAME && Math.abs(side.to - run.to) <= SAME ? side.straight : run.straight;
        const n = Math.max(1, count, Math.ceil((hi - lo) / RING_MADE.stepRad - SAME));
        for (let q = 0; q < n; q++) {
          const a = lo + ((hi - lo) * q) / n;
          const b = lo + ((hi - lo) * (q + 1)) / n;
          const alpha = at((a + b) / 2);
          if (alpha > SAME) metPut(shapes, a - turn, b - turn, 0, 0, true, Math.min(1, alpha));
        }
      };
      const lay = (A: number, B: number, out0: boolean, out1: boolean, only: readonly Span[] | null, dry: boolean): Span[] => {
        if (!runs || !ground) return merged(onCorners(sink, l, g, A, B, out0, out1, only, dry));
        // AS THE GROUND LAYS IT (the file's head): of each run of the ground's lay, what the stretch holds.
        const got: Span[] = [];
        for (const run of runs) {
          for (let turn = Math.ceil((A - run.to) / TURN - NEAR) * TURN; run.from + turn < B - SAME; turn += TURN) {
            const lo = Math.max(A, run.from + turn);
            const hi = Math.min(B, run.to + turn);
            if (!(hi - lo > SAME)) continue;
            // As it came where the stretch holds the run whole and it may lie whole all along.
            const all = lo <= run.from + turn + SAME && hi >= run.to + turn - SAME && (!only || only.some(([u, v]) => u <= lo + SAME && v >= hi - SAME));
            const at0 = lo > A ? true : out0;
            const at1 = hi < B ? true : out1;
            if (all) {
              const laid = run.sector ? [run.sector] : run.straight;
              if (!dry) for (const piece of laid) ground.under.add(piece.shape, piece.x, piece.y, piece.sx, piece.sy, piece.rot, s.colour, 1, piece.p0, piece.p1);
              got.push([lo, hi]);
            } else if (run.sector) {
              // A part of a sector: on its own corners, the ways said about its own.
              const own = roundOf(run.sector)!;
              const off = run.from + turn - own.from;
              const mine = onCorners(ground.under, run.sector, own, lo - off, hi - off, at0, at1, only ? only.map(([u, v]): Span => [u - off, v - off]) : null, dry);
              for (const [u, v] of mine) got.push([u + off, v + off]);
            } else got.push(...met(run.straight, lo - turn, hi - turn, at0, at1, only ? only.map(([u, v]): Span => [u - turn, v - turn]) : null, dry).map(([u, v]): Span => [u + turn, v + turn]));
          }
        }
        return merged(got);
      };
      return { cut: runs !== null, corners: g, runs, lay, metFade };
    })();
    layers.set(key, made);
    return made;
  };
  /**
   * Where the strokes laid over stroke `k` lie WHOLE on a stretch of a round piece the mark's own cut parts
   * (the file's head, THE GROUND'S LAY: each stroke's sectors there are on its OWN corners, so one may end
   * where another has not begun); null: no cut parts the piece (every stroke on the same corners), or no
   * stroke lies over this one.
   */
  const wholeAbove = (k: number, at: number, A: number, B: number, out0: boolean, out1: boolean): Span[] | null => {
    if (!cutAt(at)) return null;
    const above = (j: number): Span[] | null => {
      if (j >= strokes.length) return null;
      const layer = layerOf(j, at);
      return layer ? layer.lay(A, B, out0, out1, above(j + 1), true) : above(j + 1);
    };
    return above(k + 1);
  };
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
        // On the corners `c` of a round shape (the ways of this piece said about its own: less `off`), from
        // the way `lo` to `hi` of this ramp: a run a step, each on the shape's own side there (the file's head).
        const stepRuns = (c: Corners, off: number, lo: number, hi: number, out: typeof runs): void => {
          // How a run ends at a way: at an end of the ramp where another ramp of the piece ends, in the
          // midst of a step, square (the two lie side by side); at nothing, in; else out over what lies beside.
          const meets = (at: number): boolean => ends[i]!.ramps.some((o) => o !== r && (o.from === at || o.to === at));
          const endOf = (way: number, am: number, s: number, at: number | null): RunEnd => {
            if (at !== null && meets(at) && Math.abs(way - am) < c.step / 2 - SAME) return 'square';
            return s > SAME ? 'out' : 'in';
          };
          for (const [u, v, am] of stepsOf(c, lo - off, hi - off)) {
            const s0 = r.at + ((r.end - r.at) * (u + off - a0)) / (a1 - a0);
            const s1 = r.at + ((r.end - r.at) * (v + off - a0)) / (a1 - a0);
            // Through a sink that cuts so near: the flat steps of the whole fade, shared out by the run's share of the fall (one at least).
            const e0 = endOf(u, am, s0, Math.abs(u + off - a0) <= SAME ? r.from : null);
            const e1 = endOf(v, am, s1, Math.abs(v + off - a1) <= SAME ? r.to : null);
            out.push({ of: (wide) => sideRun(p, am, c.step / 2, u, v, e0, e1, wide[0], wide[1]), s0, s1, on: true, steps: Math.max(1, Math.round((ask.steps * (v - u)) / (a1 - a0))) });
          }
        };
        // A PIECE THE MARK'S OWN CUT PARTS (the file's head, THE GROUND'S LAY): every stroke's fade on the
        // corners of what the ground lays of THAT stroke there (a sector of the cut's: its own; the slices
        // the cut meets: the whole shape's, as before), inside its bare part clear of the later strokes' lines.
        if (g && a1 - a0 > SAME && cutAt(placeOf[i]!)) {
          for (let k = 0; k < strokes.length; k++) {
            const wide = withinOf(k, i);
            const layer = layerOf(k, placeOf[i]!);
            if (!wide || !layer) continue;
            const mine: typeof runs = [];
            if (!layer.runs) stepRuns(layer.corners, 0, a0, a1, mine);
            else {
              const parts: (readonly [number, number, Corners | null, number, number])[] = [];
              layer.runs.forEach((run, j) => {
                for (let turn = Math.ceil((a0 - run.to) / TURN - NEAR) * TURN; run.from + turn < a1 - SAME; turn += TURN) {
                  const lo = Math.max(a0, run.from + turn);
                  const hi = Math.min(a1, run.to + turn);
                  if (!(hi - lo > SAME)) continue;
                  const own = run.sector ? roundOf(run.sector) : null;
                  parts.push(own ? [lo, hi, own, run.from + turn - own.from, j] : [lo, hi, null, turn, j]);
                }
              });
              parts.sort((x, y) => x[0] - y[0]);
              for (const [lo, hi, c, off, j] of parts) {
                if (c) stepRuns(c, off, lo, hi, mine);
                // In the slices the cut meets: the cut's own pieces there, in flat steps (the file's head).
                else layer.metFade(j, off, lo, hi, Math.round((ask.steps * (hi - lo)) / (a1 - a0)), (way) => r.at + ((r.end - r.at) * (way - a0)) / (a1 - a0));
              }
            }
            for (const { of, s0, s1, steps } of mine) fadeOn(sink, of(wide), wide, strokes[k]!.colour, s0, s1, steps ?? ask.steps);
          }
          continue;
        }
        if (g && a1 - a0 > SAME) stepRuns(g, 0, a0, a1, runs);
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
  for (let k = 0; k < strokes.length; k++) {
    const s = strokes[k]!;
    for (let at = 0; at < band.length; at++) {
      const l = s.laid[at]!;
      const i = pieceAt.get(at);
      if (i === undefined) {
        if (joinWhole[jointOf.get(at)!]) raw(s, l);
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
      const far0 = joinWhole[joinOn(i * 2)] ? beyond[k]![i]![0] : 0;
      const far1 = joinWhole[joinOn(i * 2 + 1)] ? beyond[k]![i]![1] : 0;
      const left = leftOf(ends[i]!.cut, len, closed);
      // A whole stretch of a cut STRAIGHT piece: as broad as its piece came (`stretch`; the file's head, A
      // WHOLE STRETCH OF A CUT STRAIGHT PIECE). A straight box on a ring's own side: inside the bare part
      // of the line as it came, by the lap (`within`). Nothing of a stroke that the later ones cover whole.
      const bare = faded[k]![i];
      const stretch = ask.lap > 0 && !bare ? null : over;
      if (p.kind === 'bar' && stretch) {
        if (far0 > 0 && !(left.length > 0 && left[0]![0] <= 0)) boxOn(sink, 'box', barRun(p, 0, len), -far0, 0, stretch, s.colour, 1);
        if (far1 > 0 && !(left.length > 0 && left[left.length - 1]![1] >= len)) boxOn(sink, 'box', barRun(p, 0, len), len, len + far1, stretch, s.colour, 1);
      }
      const layer = layerOf(k, at);
      // Round a ring's part the same, on the stroke's own corners: with the stretch that ends there (below), or by itself.
      if (p.kind === 'arc' && layer) {
        if (far0 > 0 && !(left.length > 0 && left[0]![0] <= 0)) layer.lay(p.from - far0, p.from, false, true, wholeAbove(k, at, p.from - far0, p.from, false, true), false);
        if (far1 > 0 && !(left.length > 0 && left[left.length - 1]![1] >= len)) layer.lay(p.to, p.to + far1, true, false, wholeAbove(k, at, p.to, p.to + far1, true, false), false);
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
        const A = p.from + a / mid - (a <= 0 && !closed ? far0 : 0);
        const B = p.from + b / mid + (b >= len && !closed ? far1 : 0);
        if (layer) {
          layer.lay(A, B, out0, out1, wholeAbove(k, at, A, B, out0, out1), false);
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
