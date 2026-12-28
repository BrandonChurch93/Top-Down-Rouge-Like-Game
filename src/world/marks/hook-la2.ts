import type { WorldSink } from '../../contracts/world';

// Giant Briar Thrall: the two wrists rake inward together. One beat of
// follow-through, easing back from the overshoot without a second strike.
export function hookLA2(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  const snap = 1 - (1 - t) ** 3 + .12 * Math.sin(Math.PI * t);
  for (const side of [-1, 1]) {
    const turn = angle + side * (.23 - .55 * snap);
    const c = Math.cos(turn) * span, s = Math.sin(turn) * span;
    // The nearer hand sits a knuckle ahead so the two hooks interlock.
    const lead = side * .041;
    function root(ax: number, ay: number, bx: number, by: number, width: number, tip = false): void {
      const u = (ax + bx) / 2 + lead, v = (ay + by) / 2 * side;
      const length = Math.hypot(bx - ax, by - ay);
      const rot = turn + Math.atan2(side * (by - ay), bx - ax);
      const px = x + c * u - s * v, py = y + s * u + c * v;
      const shape = tip ? 'tri' : 'box';
      sink.add(shape, px, py, span * (length + .035), span * width, rot, 0x281913, 1);
      sink.add(shape, px, py, span * length, span * width * .68, rot, tip ? 0xf2d3a4 : 0xb38253, 1);
    }
    root(-.29, .21, -.105, .27, .116);
    root(-.13, .26, .065, .215, .147);
    for (const finger of [-1, 0, 1]) {
      const knuckle = .225 + finger * .067;
      const reach = .242 + finger * .048;
      root(.025, .215 + finger * .045, reach, knuckle, .069);
      root(reach, knuckle, reach + .052, knuckle - .106, .065);
      root(reach + .052, knuckle - .106, reach - .022, knuckle - .211, .075, true);
    }
    root(-.082, .206, .008, .079, .079, true);
  }
}
