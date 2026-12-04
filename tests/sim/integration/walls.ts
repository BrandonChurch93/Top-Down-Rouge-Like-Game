// THE WALLS' SEAM, the bed's reading of a level's walls (the lead's order of Dec 3, 2026, 10:42 PM MT; his
// word (c) of 10:49 PM MT: "each wall's and gate's inner face equals its bound, the side covered whole, an
// open way none"). A pure reading of the bounds and of the solids near a place; it knows nothing of how the
// field shapes a wall: it asks only how far the nearest wall is from places on a face and one step inside.
import { solidGap, stopsFlier } from '../../../src/sim/contract/index';
import type { Bounds, Solid } from '../../../src/sim/contract/index';

/** The solids near a place that are of the perimeter: those that stop a flier (a wall, and a gate as the wall). */
export type NearWalls = (x: number, y: number, reach: number) => readonly Solid[];

export interface WallsAsk {
  bounds: Bounds;
  near: NearWalls;
  /** How far inside a face the second place is asked, in L: a body's radius, from the data. */
  step: number;
  /** The stretch asked along a way that is open, about `mid`, in L: the view's width, from the state. */
  span: number;
  mid: { x: number; y: number };
  /** The places asked along each face, ends and all: only a count of the test. */
  samples: number;
}

/** The rounding let through: the machine's own step of a number, on the size of the places summed. */
function slack(size: number): number {
  return Number.EPSILON * (1 + size) * (1 + size);
}

/** The least and the most of the legal ground along one way; an open way is asked over `span` about `mid`. */
function stretch(lo: number | null, hi: number | null, mid: number, span: number): readonly [number, number] {
  return [lo ?? mid - span / 2, hi ?? mid + span / 2];
}

/** How far (x, y), a place inside the ground or on its edge, lies from the nearest face that is there. */
export function faceGap(b: Bounds, x: number, y: number): number {
  let gap = Infinity;
  if (b.x0 !== null) gap = Math.min(gap, x - b.x0);
  if (b.x1 !== null) gap = Math.min(gap, b.x1 - x);
  if (b.y0 !== null) gap = Math.min(gap, y - b.y0);
  if (b.y1 !== null) gap = Math.min(gap, b.y1 - y);
  return gap;
}

/** How far a place lies from the nearest wall of the list; Infinity with none. */
export function wallGap(walls: readonly Solid[], x: number, y: number): number {
  let gap = Infinity;
  for (const s of walls) if (stopsFlier(s)) gap = Math.min(gap, solidGap(s.shape, x, y));
  return gap;
}

/**
 * The faults of a level's walls against its bounds, each a line that names the place. For every edge that is
 * there, at `samples` places along it from end to end: the nearest wall is at no distance from the place on
 * the edge (the face is ON the line and the edge is covered whole), and one step inside, the nearest wall is
 * as far as the nearest face of the bounds (the face is flat and no round end reaches into the ground).
 * Along a way that is open, at the same count of places down the middle: no wall nearer than the faces.
 */
export function wallFaults(ask: WallsAsk): string[] {
  const { bounds: b, near, step, samples } = ask;
  const faults: string[] = [];
  const [x0, x1] = stretch(b.x0, b.x1, ask.mid.x, ask.span);
  const [y0, y1] = stretch(b.y0, b.y1, ask.mid.y, ask.span);
  const size = Math.abs(x0) + Math.abs(x1) + Math.abs(y0) + Math.abs(y1) + step;
  const at = (name: string, x: number, y: number): void => {
    const want = faceGap(b, x, y);
    const got = wallGap(near(x, y, want + step + step), x, y);
    if (!(Math.abs(got - want) <= slack(size))) faults.push(`${name} (${x}, ${y}): the nearest wall is ${got} L off, the nearest face of the bounds ${want} L`);
  };
  const along = (k: number, lo: number, hi: number): number => lo + ((hi - lo) * k) / (samples - 1);
  const inward = (v: number, lo: number, hi: number): number => Math.min(Math.max(v, lo + step), hi - step);
  for (let k = 0; k < samples; k++) {
    const x = along(k, x0, x1);
    const y = along(k, y0, y1);
    if (b.y0 !== null) { at('the y0 face', x, b.y0); at('a step inside y0', b.x0 === null && b.x1 === null ? x : inward(x, x0, x1), b.y0 + step); }
    if (b.y1 !== null) { at('the y1 face', x, b.y1); at('a step inside y1', b.x0 === null && b.x1 === null ? x : inward(x, x0, x1), b.y1 - step); }
    if (b.x0 !== null) { at('the x0 face', b.x0, y); at('a step inside x0', b.x0 + step, b.y0 === null && b.y1 === null ? y : inward(y, y0, y1)); }
    if (b.x1 !== null) { at('the x1 face', b.x1, y); at('a step inside x1', b.x1 - step, b.y0 === null && b.y1 === null ? y : inward(y, y0, y1)); }
    if (b.x0 === null && b.x1 === null) at('the open way along x', x, (y0 + y1) / 2);
    if (b.y0 === null && b.y1 === null) at('the open way along y', (x0 + x1) / 2, y);
  }
  return faults;
}
