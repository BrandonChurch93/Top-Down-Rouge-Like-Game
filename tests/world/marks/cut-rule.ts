// The contract's rule of a cut mark, read by the tests (src/contracts/world.ts, WorldItem.paintCut: "a place
// is painted if it lies in the grown mark, inside `ring` where one is given, in a wedge (no farther from `x`,
// `y` than that wedge's `r`) where wedges are given, in no box's body (its capsule) ... Each part takes away;
// none adds ground."), and the small hands the tests of the cut share. Moved here word for word from
// paint-cut.test.ts on Dec 11, 2026, when a second test file came to ask the same rule (wall-cut-family.test.ts).
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard, warning } from '../../../src/world/marks/paint';
import { STRIP } from '../../../src/world/marks/numbers';
import { recorder, type Part } from './raster';

const n = paintNumbers();
const w = widths(n, 0, true, 0);
const TURN = Math.PI * 2;

// How far a round thing that cuts may be laid off its circle (the painter's own word for the holed mark:
// a share of the pale edge's width, numbers.ts, STRIP.rimOff), and how near a cut a place is not asked.
export const OFF = w.pale * STRIP.rimOff;
export const SEAM = OFF + 0.004;
// How far the paint of a piece cut beside a wall may part from a circle of the whole mark (hole.test.ts, ARC).
export const ARC = w.pale / 2;

export type PaintCut = NonNullable<WorldItem['paintCut']>;
export type Box = NonNullable<PaintCut['boxes']>[number];
export type Wedge = NonNullable<PaintCut['wedges']>[number];

/** A wall as the contract says a box: the capsule's two ends, `size` its radius, `size2` half the box that holds it, `angle` its way. */
export function wall(x: number, y: number, x2: number, y2: number, size: number): Box {
  const along = Math.hypot(x2 - x, y2 - y);
  return { x, y, x2, y2, size, size2: along / 2 + size, angle: along > 0 ? Math.atan2(y2 - y, x2 - x) : 0 };
}

export function fromStretch(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / long)) : 0;
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
}

export function paint(it: WorldItem, extra: Partial<WorldSink> = {}): Part[] {
  const r = recorder(0, 0);
  const sink = { ...r.sink, ...extra } as WorldSink;
  if (it.kind === 'warning') warning(it, sink);
  else hazard(it, sink);
  return r.parts;
}

export function byPaint(parts: readonly Part[]): Map<string, Part[]> {
  const out = new Map<string, Part[]>();
  for (const p of parts) {
    const key = `${p.colour.toString(16)} at ${p.alpha}`;
    const list = out.get(key);
    if (list) list.push(p);
    else out.set(key, [p]);
  }
  return out;
}

export function byACircle(parts: readonly Part[], x: number, y: number): boolean {
  for (const p of parts) {
    if (p.shape === 'box' || p.shape === 'tri') continue;
    const d = Math.hypot(x - p.x, y - p.y);
    if (Math.abs(d - p.sx) <= ARC) return true;
    const inner = p.shape === 'annulus' ? p.p0 : p.shape === 'sector' ? p.p1 : 0;
    if (inner > 0 && Math.abs(d - p.sx * inner) <= ARC) return true;
  }
  return false;
}

/** The wedge a way lies in, by the contract's order (once round from the first `from`). */
export function wedgeAt(wedges: readonly Wedge[], way: number): Wedge | null {
  if (wedges.length === 0) return null;
  const first = wedges[0]!.from;
  let a = way - first;
  a -= Math.floor(a / TURN) * TURN;
  for (const g of wedges) if (a >= g.from - first && a < g.to - first) return g;
  return wedges[wedges.length - 1]!;
}

/**
 * The contract's sentence of one place, read by the test: `yes` where the cut leaves the place to the grown
 * mark, `no` where it takes it, `seam` where the place lies too near a cut to be asked.
 */
export function ruled(cut: PaintCut, mark: WorldItem, x: number, y: number): 'yes' | 'no' | 'seam' {
  let taken = false;
  if (cut.ring) {
    const d = Math.hypot(x - cut.ring.x, y - cut.ring.y) - cut.ring.r;
    if (Math.abs(d) <= SEAM) return 'seam';
    if (d > 0) taken = true;
  }
  for (const b of cut.boxes ?? []) {
    const d = fromStretch(x, y, b.x, b.y, b.x2, b.y2) - b.size;
    if (Math.abs(d) <= SEAM) return 'seam';
    if (d < 0) taken = true;
  }
  if (cut.wedges) {
    const d = Math.hypot(x - mark.x, y - mark.y);
    if (d <= SEAM) return 'seam';
    const way = Math.atan2(y - mark.y, x - mark.x);
    for (const g of cut.wedges) {
      for (const side of [g.from, g.to]) {
        const along = Math.cos(way - side) * d;
        if (along > 0 && Math.abs(Math.sin(way - side) * d) <= SEAM) return 'seam';
      }
    }
    const g = wedgeAt(cut.wedges, way);
    if (!g) taken = true;
    else {
      if (Math.abs(d - g.r) <= SEAM) return 'seam';
      if (d > g.r) taken = true;
    }
  }
  return taken ? 'no' : 'yes';
}
