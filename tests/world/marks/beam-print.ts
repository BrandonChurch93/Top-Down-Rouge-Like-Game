// THE PRINT OF A BEAM'S FAN, in the tests' own words (the lead's order of Dec 6, 2026, 11:59 AM MT: "under the
// word sweep.beam the printed fan is the plan s cone widened by half of part.wide a side and round about its
// point, the rim not moved out"; the contract builder's mails of 11:58 AM and 12:03 PM MT: "every place within
// wide/2 of the fan and no farther from the point than the radius"; "what hurts is a capsule whose middle line
// runs from wide/2 to radius - wide/2 from the point along part.angle (its round ends begin AT the point and
// end AT the rim), r = wide/2; part.angle goes from one side of the fan to the other, the sides themselves
// included").
//
// THE CONTRACT'S OWN FUNCTION of the same set is `inBeamPrint(mark, x, y)` (src/sim/contract/marks.ts, the
// contract's 6b6c6664, the base of T54): `inPrint` here says it in the tests' own geometry, with no hair at
// its outline, and sweep-beam-print.test.ts holds the one against the other and asks the paint of both.
import type { Card } from '../../../src/world/marks/index';
import { outside } from './raster';

/** A fan with no hole: its point, its radius, its middle and its half angle. */
export interface Fan { readonly x: number; readonly y: number; readonly r: number; readonly dir: number; readonly half: number }

const wedge = (f: Fan): Card => ({ kind: 'wedge', x: f.x, y: f.y, r: f.r, hole: 0, dir: f.dir, half: f.half });

/** Whether a place lies in the print: no farther than half the breadth from the fan, and no farther from its point than its radius. */
export function inPrint(f: Fan, wide: number, x: number, y: number): boolean {
  return Math.hypot(x - f.x, y - f.y) <= f.r && outside(wedge(f), x, y) <= wide / 2;
}

function toSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * vx + (py - ay) * vy) / len2)) : 0;
  return Math.hypot(px - ax - vx * t, py - ay - vy * t);
}

/** How far a place lies from a piece of a circle about cx, cy: `mid` its middle's way, `span` its half angle. */
function toArc(px: number, py: number, cx: number, cy: number, r: number, mid: number, span: number): number {
  let phi = Math.atan2(py - cy, px - cx) - mid;
  phi -= Math.round(phi / (Math.PI * 2)) * Math.PI * 2;
  if (Math.abs(phi) <= span) return Math.abs(Math.hypot(px - cx, py - cy) - r);
  let best = Infinity;
  for (const side of [-1, 1]) best = Math.min(best, Math.hypot(px - cx - Math.cos(mid + side * span) * r, py - cy - Math.sin(mid + side * span) * r));
  return best;
}

/**
 * How far a place lies outside the print: 0 inside it. The true distance, by the print's own outline (of a
 * fan narrower than a half turn, whose print has no dent): its rim, as far round as the two sides moved out
 * meet it; the two sides moved out by half the breadth; the round about the point between them, behind.
 */
export function outsidePrint(f: Fan, wide: number, x: number, y: number): number {
  if (inPrint(f, wide, x, y)) return 0;
  const h = wide / 2;
  const more = Math.asin(Math.min(1, h / f.r));
  const along = Math.sqrt(Math.max(0, f.r * f.r - h * h));
  let best = toArc(x, y, f.x, f.y, f.r, f.dir, f.half + more);
  best = Math.min(best, toArc(x, y, f.x, f.y, h, f.dir + Math.PI, Math.PI / 2 - f.half));
  for (const side of [-1, 1]) {
    const e = f.dir + side * f.half;
    const nx = Math.cos(e + (side * Math.PI) / 2) * h;
    const ny = Math.sin(e + (side * Math.PI) / 2) * h;
    best = Math.min(best, toSegment(x, y, f.x + nx, f.y + ny, f.x + Math.cos(e) * along + nx, f.y + Math.sin(e) * along + ny));
  }
  return best;
}

/** How far a place lies from the middle stretch of the rules' beam at a middle line: the beam is every place nearer than half its breadth. */
export function fromBeam(f: Fan, wide: number, line: number, x: number, y: number): number {
  const r = wide / 2;
  const ux = Math.cos(line);
  const uy = Math.sin(line);
  return toSegment(x, y, f.x + ux * r, f.y + uy * r, f.x + ux * (f.r - r), f.y + uy * (f.r - r));
}
