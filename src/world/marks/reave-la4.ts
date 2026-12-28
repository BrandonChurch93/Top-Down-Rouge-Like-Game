import type { WorldSink } from '../../contracts/world';

// The sweep carries the contact point. In its local frame the convex
// bronze edge faces away from the Khan and the leading point hooks back.
export function reaveLA4(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.max(0, Math.min(1, t));
  const turn = angle + .32 * (p - .5);
  const c = Math.cos(turn), s = Math.sin(turn);
  const ink = 0x502b19, bronze = 0xc47c39, bevel = 0xffdf9a;
  const arc = (outer: number, inner: number, half: number, colour: number) => {
    const r = outer * span;
    sink.add('sector', x - .15*span*c, y - .15*span*s, r, r, turn, colour, 1, half, inner/outer);
  };
  // Taper both ends rather than ending the cut with square radial caps.
  const end = (side: number, width: number, reach: number, colour: number) => {
    const u = .088, v = .289 * side;
    const du = -reach * (side > 0 ? .19 + .075*p : .16);
    const dv = reach * side * (side > 0 ? .127 : .161);
    const a = (u + du/2)*span, b = (v + dv/2)*span;
    sink.add('tri', x + a*c - b*s, y + a*s + b*c, Math.hypot(du, dv)*span,
      width*span, turn + Math.atan2(dv, du), colour, 1);
  };
  arc(.462, .292, .95, ink);
  for (const side of [-1, 1]) end(side, .169, 1, ink);
  arc(.438, .316, .925, bronze);
  for (const side of [-1, 1]) end(side, .116, .84, bronze);
  arc(.438, .404, .89, bevel);
  end(1, .038, .78, bevel);
}
