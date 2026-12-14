// A reader of what a painter laid, for the tests of the marks: the unit shapes of the seam as true shapes
// (a disc is a disc, not its polygon), so a test asks of any place how many parts of a kind lie on it.
import type { WorldItem, WorldShape, WorldSink } from '../../../src/contracts/world';
import type { Card } from '../../../src/world/marks/index';

export interface Part { shape: WorldShape; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number; p1: number }

export function recorder(pointL = 0, now = 0): { sink: WorldSink; parts: Part[] } {
  const parts: Part[] = [];
  const sink: WorldSink = {
    add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture() { throw new Error('a mark lays no picture'); },
    now, pointL,
  };
  return { sink, parts };
}

/**
 * How far an end of a `boxCut` or a `fadeCut` is drawn in at the height v, in shares of the length
 * (src/contracts/world.ts, WorldShape): "A plus number draws in the corner at y = +1/2, a minus number the
 * corner at y = -1/2"; the other corner of that end stays.
 */
function cutIn(p: number, v: number): number {
  return p >= 0 ? p * (v + 0.5) : -p * (0.5 - v);
}

/** Whether the place u, v of the unit box lies in a `boxCut` or a `fadeCut` (one hand for `inPart` and `reader`). */
function inCut(p: Part, u: number, v: number): boolean {
  if (Math.abs(p.p0) > 1 || Math.abs(p.p1) > 1 || (p.p0 * p.p1 > 0 && Math.abs(p.p0 + p.p1) > 1)) throw new Error('the test reads no cut whose corners pass an end or cross');
  return Math.abs(v) <= 0.5 && u >= cutIn(p.p0, v) - 0.5 && u <= 0.5 - cutIn(p.p1, v);
}

/**
 * A part's KIND by its shape's name: 'flat' for `box` and its cut twin `boxCut`, 'fading' for `fade` and its
 * cut twin `fadeCut`, else null. For a test that asks WHAT a part is and not which of the twins was laid.
 * PICK: the plan is silent on how the older tests of this piece learn the two cut names (the lead's scene253
 * of Dec 13, 2026, 6:57 PM MT adds them; row O1978 (c)), so they learn them by this one reader (read by
 * floor reader 2, 9:48:31 PM MT, as a working pick). To undo: this function and its calls; each call was a
 * compare with a plain name.
 */
export function kindOf(shape: string): 'flat' | 'fading' | null {
  return shape === 'box' || shape === 'boxCut' ? 'flat' : shape === 'fade' || shape === 'fadeCut' ? 'fading' : null;
}

/** Whether a place lies in a part. */
export function inPart(p: Part, x: number, y: number): boolean {
  const dx = x - p.x;
  const dy = y - p.y;
  const c = Math.cos(-p.rot);
  const s = Math.sin(-p.rot);
  const u = (dx * c - dy * s) / p.sx;
  const v = (dx * s + dy * c) / p.sy;
  const d = Math.hypot(u, v);
  switch (p.shape) {
    // The fading box lies as `box` does (src/contracts/world.ts, WorldShape).
    case 'box': case 'fade': return Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5;
    // The box with its ends cut aslant: `p0` the NEAR end (x = -1/2), `p1` the FAR one. A cut whose corner
    // would pass an end, or two of one side that would cross, is not read here (no caller lays one).
    case 'boxCut': case 'fadeCut': return inCut(p, u, v);
    case 'disc': case 'discBig': return d <= 1;
    case 'half': return u >= 0 && d <= 1;
    case 'tri': return u >= -0.5 && u <= 0.5 && Math.abs(v) <= 0.5 * (0.5 - u);
    // The unit lozenge (src/scenes/level/shapes.ts, `diamond`): 0.36 of its length each way at its middle.
    case 'diamond': return Math.abs(u) / 0.36 + Math.abs(v) / 0.5 <= 1;
    case 'annulus': return d <= 1 && d >= p.p0;
    case 'sector': return d <= 1 && d >= p.p1 && Math.abs(Math.atan2(v, u)) <= p.p0;
    default: throw new Error(`the test reads no shape "${p.shape}"`);
  }
}

/**
 * How strong a part is at a place in it: its `alpha`, but for the fading box (src/contracts/world.ts,
 * WorldShape, `fade`): "strength falls evenly from the part's `alpha` at its NEAR end (x = -1/2) to nothing
 * at its FAR end (x = +1/2) ... a negative `sx` turns the fall about". 0 outside the part.
 */
export function strengthAt(p: Part, x: number, y: number): number {
  if (!inPart(p, x, y)) return 0;
  // A `fadeCut` falls as `fade` does: "the ramp of the WHOLE box unchanged under it" (WorldShape).
  if (p.shape !== 'fade' && p.shape !== 'fadeCut') return p.alpha;
  const dx = x - p.x;
  const dy = y - p.y;
  const u = (dx * Math.cos(-p.rot) - dy * Math.sin(-p.rot)) / p.sx;
  return p.alpha * Math.min(1, Math.max(0, 0.5 - u));
}

/**
 * The same question of many places: how many of these parts lie on a place, with every part's turn worked
 * once (a holed mark is some thousand parts, and a test asks it of some ten thousand places).
 */
export function reader(parts: readonly Part[]): (x: number, y: number) => number {
  const turned = parts.map((p) => ({ p, c: Math.cos(-p.rot), s: Math.sin(-p.rot) }));
  return (x, y) => {
    let n = 0;
    for (const { p, c, s } of turned) {
      const dx = x - p.x;
      const dy = y - p.y;
      const u = (dx * c - dy * s) / p.sx;
      const v = (dx * s + dy * c) / p.sy;
      const d2 = u * u + v * v;
      let inside: boolean;
      switch (p.shape) {
        case 'box': case 'fade': inside = Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5; break;
        case 'boxCut': case 'fadeCut': inside = inCut(p, u, v); break;
        case 'disc': case 'discBig': inside = d2 <= 1; break;
        case 'half': inside = u >= 0 && d2 <= 1; break;
        case 'tri': inside = u >= -0.5 && u <= 0.5 && Math.abs(v) <= 0.5 * (0.5 - u); break;
        case 'diamond': inside = Math.abs(u) / 0.36 + Math.abs(v) / 0.5 <= 1; break;
        case 'annulus': inside = d2 <= 1 && d2 >= p.p0 * p.p0; break;
        case 'sector': inside = d2 <= 1 && d2 >= p.p1 * p.p1 && Math.abs(Math.atan2(v, u)) <= p.p0; break;
        default: throw new Error(`the test reads no shape "${p.shape}"`);
      }
      if (inside) n++;
    }
    return n;
  };
}

/**
 * Points round a part's rim: a disc's (an ellipse where its two sizes differ, turned as it is) or a box's
 * (as long and as thick as its two sizes say). For a test that asks how far apart two things lie or how long
 * and how broad a thing is, by the shapes as they are laid.
 */
export function outline(p: Part, n = 48): { x: number; y: number }[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const out: { x: number; y: number }[] = [];
  for (let k = 0; k < n; k++) {
    let u: number;
    let v: number;
    if (p.shape === 'disc' || p.shape === 'discBig') {
      const t = (k / n) * Math.PI * 2;
      u = Math.cos(t) * p.sx;
      v = Math.sin(t) * p.sy;
    } else if (p.shape === 'box') {
      // Round the four sides, a quarter of the points to a side.
      const side = Math.floor((k * 4) / n);
      const q = ((k * 4) / n - side) - 0.5;
      u = (side === 0 ? q : side === 1 ? 0.5 : side === 2 ? -q : -0.5) * p.sx;
      v = (side === 0 ? -0.5 : side === 1 ? q : side === 2 ? 0.5 : -q) * p.sy;
    } else throw new Error(`the test reads no rim of "${p.shape}"`);
    out.push({ x: p.x + u * c - v * s, y: p.y + u * s + v * c });
  }
  return out;
}

export function count(parts: readonly Part[], x: number, y: number): number {
  let n = 0;
  for (const p of parts) if (inPart(p, x, y)) n++;
  return n;
}

function toSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * vx + (py - ay) * vy) / len2)) : 0;
  return Math.hypot(px - ax - vx * t, py - ay - vy * t);
}

/** How far a place lies outside a card's shape: 0 inside it. The true distance, by the shape's own geometry. */
export function outside(card: Card, x: number, y: number): number {
  if (card.kind === 'lane') return Math.max(0, toSegment(x, y, card.x, card.y, card.x2, card.y2) - card.r);
  const d = Math.hypot(x - card.x, y - card.y);
  if (card.kind === 'round') return Math.max(0, d - card.r, card.hole - d);
  let phi = Math.atan2(y - card.y, x - card.x) - card.dir;
  while (phi > Math.PI) phi -= Math.PI * 2;
  while (phi < -Math.PI) phi += Math.PI * 2;
  if (Math.abs(phi) <= card.half) return Math.max(0, d - card.r, card.hole - d);
  let best = Infinity;
  for (const side of [-1, 1]) {
    const e = card.dir + side * card.half;
    best = Math.min(best, toSegment(x, y, card.x + Math.cos(e) * card.hole, card.y + Math.sin(e) * card.hole, card.x + Math.cos(e) * card.r, card.y + Math.sin(e) * card.r));
  }
  // Inside the hole and beside the shape's angle, the inner arc's own ends are the two sides' near ends.
  return best;
}

/** The places of a grid about a card, as far out as `reach`. */
export function* grid(card: Card, reach: number, step: number): Generator<[number, number]> {
  const r = card.r + reach;
  const x0 = Math.min(card.x, card.kind === 'lane' ? card.x2 : card.x) - r;
  const x1 = Math.max(card.x, card.kind === 'lane' ? card.x2 : card.x) + r;
  const y0 = Math.min(card.y, card.kind === 'lane' ? card.y2 : card.y) - r;
  const y1 = Math.max(card.y, card.kind === 'lane' ? card.y2 : card.y) + r;
  for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) yield [x, y];
}

export function item(kind: WorldItem['kind'], more: Partial<WorldItem>): WorldItem {
  return { kind, id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, look: '', form: '', t: 0, flags: 0, value: 0, facing: 1, ...more } as WorldItem;
}

/** A straight side of a part, end to end; an arc of a made sector (its rim, and its inner rim where it has one). */
export interface Side { ax: number; ay: number; bx: number; by: number }
export interface Arc { x: number; y: number; r: number; from: number; to: number }
/** How near two ends are one end (L). */
export const SAME_END = 1e-7;

/** The straight sides of a `box`, a `tri` or a `sector`, and a sector's arcs as the circle's own. */
export function sidesOf(p: Part): { sides: Side[]; arcs: Arc[] } {
  if (p.shape === 'sector') {
    const sides: Side[] = [];
    for (const e of [p.rot - p.p0, p.rot + p.p0]) sides.push({ ax: p.x + Math.cos(e) * p.sx * p.p1, ay: p.y + Math.sin(e) * p.sx * p.p1, bx: p.x + Math.cos(e) * p.sx, by: p.y + Math.sin(e) * p.sx });
    const arcs: Arc[] = [{ x: p.x, y: p.y, r: p.sx, from: p.rot - p.p0, to: p.rot + p.p0 }];
    if (p.p1 > 0) arcs.push({ x: p.x, y: p.y, r: p.sx * p.p1, from: p.rot - p.p0, to: p.rot + p.p0 });
    return { sides, arcs };
  }
  const unit = p.shape === 'box' ? [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] : p.shape === 'tri' ? [[0.5, 0], [-0.5, -0.5], [-0.5, 0.5]] : null;
  if (unit === null) throw new Error(`the test reads no sides of "${p.shape}"`);
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at = unit.map(([u, v]) => ({ x: p.x + u! * p.sx * c - v! * p.sy * s, y: p.y + u! * p.sx * s + v! * p.sy * c }));
  return { sides: at.map((q, i) => { const o = at[(i + 1) % at.length]!; return { ax: q.x, ay: q.y, bx: o.x, by: o.y }; }), arcs: [] };
}

/**
 * The part of two sides that lies on both, where they lie on one line and are NOT one side end for end: its
 * two ends, or null. Two sides that only meet at a point give null.
 */
export function lapOf(s: Side, o: Side): Side | null {
  const vx = s.bx - s.ax;
  const vy = s.by - s.ay;
  const len = Math.hypot(vx, vy);
  if (!(len > SAME_END)) return null;
  const off = (x: number, y: number): number => Math.abs((x - s.ax) * vy - (y - s.ay) * vx) / len;
  if (off(o.ax, o.ay) > SAME_END || off(o.bx, o.by) > SAME_END) return null;
  const k = (x: number, y: number): number => ((x - s.ax) * vx + (y - s.ay) * vy) / len;
  const first = Math.min(k(o.ax, o.ay), k(o.bx, o.by));
  const last = Math.max(k(o.ax, o.ay), k(o.bx, o.by));
  const lo = Math.max(0, first);
  const hi = Math.min(len, last);
  if (hi - lo <= SAME_END * 10) return null;
  if (Math.abs(first) <= SAME_END && Math.abs(last - len) <= SAME_END) return null;
  return { ax: s.ax + (vx / len) * lo, ay: s.ay + (vy / len) * lo, bx: s.ax + (vx / len) * hi, by: s.ay + (vy / len) * hi };
}
