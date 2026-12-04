// THE GATE'S REV, the bed's reading of a level's escape gates (the lead's order of Dec 4, 2026, 12:18 AM MT;
// src/sim/contract/types.ts, FieldGate; game-plan/BALANCE-feel.md l.307). A pure reading of the bounds, of
// the gates the field hands on and of the solids near a place; it knows nothing of how the field lays a gate.
import { GATE_PASSER, solidGap, stopsGround } from '../../../src/sim/contract/index';
import type { Bounds, FieldGate, Solid } from '../../../src/sim/contract/index';

export interface GatesAsk {
  bounds: Bounds;
  gates: readonly FieldGate[];
  /** The solids of the level near a place, a gate's own among them. */
  near: (x: number, y: number, reach: number) => readonly Solid[];
  /** The plan's width of a gate (escape_gate_width_L), from the data. */
  width: number;
  /** The radius of the body that passes, in L, from the data. */
  body: number;
  /** The places asked across a gate's width and through its depth: only a count of the test. */
  samples: number;
}

/** The rounding let through: the machine's own step of a number, on the size of the places summed. */
function slack(size: number): number {
  return Number.EPSILON * (1 + size) * (1 + size);
}

/** The bound a gate stands in and the way out of the ground there (-1 = toward the lesser), or null. */
function lineOf(b: Bounds, g: FieldGate, eps: number): { face: number; out: number } | null {
  const [lo, hi, at] = g.along === 'x' ? [b.y0, b.y1, g.y] : [b.x0, b.x1, g.x];
  if (lo !== null && Math.abs(at - lo) <= eps) return { face: lo, out: -1 };
  if (hi !== null && Math.abs(at - hi) <= eps) return { face: hi, out: 1 };
  return null;
}

/**
 * The faults of a level's gates, each a line that names the gate. For every gate: its id is its own; its
 * width is the plan's; its middle lies on a bound's line and `along` is that wall's way; its solid is there,
 * of class 'gate', and names the passer; across the whole width the solid's face is ON the line (at no
 * distance from a place on it, a body's radius from a place that far inside); and the opening is clear: a
 * body of radius `body` whose middle keeps that radius from both edges of the opening meets, from the line
 * through the gate's own depth, nothing that stops the passer.
 */
export function gateFaults(ask: GatesAsk): string[] {
  const { bounds: b, gates, near, width, body, samples } = ask;
  const faults: string[] = [];
  const seen = new Set<string>();
  const solids = new Set<number>();
  for (const g of gates) {
    const eps = slack(Math.abs(g.x) + Math.abs(g.y) + width + body);
    const name = `gate ${g.id}`;
    if (seen.has(g.id)) faults.push(`${name}: its id is said twice`);
    seen.add(g.id);
    if (solids.has(g.solid)) faults.push(`${name}: its solid ${g.solid} is another gate's too`);
    solids.add(g.solid);
    if (!(Math.abs(g.width - width) <= eps)) faults.push(`${name}: its width is ${g.width} L, the plan's ${width} L`);
    const line = lineOf(b, g, eps);
    if (line === null) { faults.push(`${name}: its middle (${g.x}, ${g.y}) lies on no bound's line along ${g.along}`); continue; }
    const about = near(g.x, g.y, width + body + body);
    const own = about.find((s) => s.id === g.solid);
    if (own === undefined) { faults.push(`${name}: its solid ${g.solid} is not among the solids near it`); continue; }
    if (own.class !== 'gate') faults.push(`${name}: its solid is of class ${own.class}`);
    if (stopsGround(own, GATE_PASSER)) faults.push(`${name}: its solid does not let the passer through (passableBy ${String(own.passableBy)})`);
    if (!stopsGround(own)) faults.push(`${name}: its solid stops no ground body`);
    const place = (t: number, d: number): readonly [number, number] => (g.along === 'x' ? [g.x + t, line.face + line.out * d] : [line.face + line.out * d, g.y + t]);
    const depth = own.shape.r + own.shape.r;
    for (let k = 0; k < samples; k++) {
      const f = k / (samples - 1);
      // The face: across the whole width, on the line and one body inside it.
      const t = (f - 1 / 2) * width;
      const [fx, fy] = place(t, 0);
      const [ix, iy] = place(t, 0 - body);
      const onLine = solidGap(own.shape, fx, fy);
      const inside = solidGap(own.shape, ix, iy);
      if (!(Math.abs(onLine) <= eps)) faults.push(`${name} at ${t} L of its middle: its face is ${onLine} L off the bound's line`);
      if (!(Math.abs(inside - body) <= eps)) faults.push(`${name} at ${t} L of its middle: ${body} L inside the line its solid is ${inside} L off`);
      // The opening: a body that keeps its radius from both edges, from the line through the depth.
      const u = (f - 1 / 2) * (width - body - body);
      for (let j = 0; j < samples; j++) {
        const [ox, oy] = place(u, (depth * j) / (samples - 1));
        for (const s of about) {
          if (!stopsGround(s, GATE_PASSER)) continue;
          const gap = solidGap(s.shape, ox, oy);
          if (gap < body - eps) faults.push(`${name} at ${u} L of its middle: solid ${s.id} (${s.class}) stands ${gap} L from a passer's middle in the opening`);
        }
      }
    }
  }
  return faults;
}
