import type { WorldSink } from '../../contracts/world';

// Keep both axes in fractions of the live box. Turning individual claws
// off-axis would carry their wide roots over a clipped first step.
function contact(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (shape: 'tri' | 'disc', u: number, v: number, d: number, w: number, colour: number) => {
    sink.add(shape, x + u*depth*c - v*width*s, y + u*depth*s + v*width*c,
      d*depth, w*width, angle, colour, 1);
  };
}

const ink = 0x100e0c;

/** EN5-1: paired stone claws, the long inner toe reaching past the outer. */
export function swoopLA1(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  const part = contact(sink, x, y, angle, depth, width);
  const reach = .10 * t * (1-t);
  for (const side of [-1, 1]) {
    part('tri', -.01 + reach, side*.405, .51, .116, ink);
    part('tri', -.04 + reach, side*.405, .34, .064, 0xaaa47c);
    part('tri', .09 + reach, side*.30, .73, .144, ink);
    part('tri', .06 + reach, side*.30, .55, .088, 0xd5ccaa);
  }
}

/** EN5-3: the boar's ivory points turn out from broad, ochre roots. */
export function goreLA1(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  const part = contact(sink, x, y, angle, depth, width);
  for (const side of [-1, 1]) {
    const v = side * (.345 + .023*t);
    part('disc', -.14, side*.31, .225, .096, ink);
    part('tri', .135, v, .68, .204, ink);
    part('disc', -.14, side*.31, .155, .058, 0xb48250);
    part('tri', .095, v, .51, .119, 0xffe4b3);
  }
}
