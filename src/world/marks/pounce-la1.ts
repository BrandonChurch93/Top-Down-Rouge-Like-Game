import type { WorldSink } from '../../contracts/world';

// EN3-4: the foreclaws reach furthest in flight. The two swept stone
// vanes fold back over the knuckle as the hound drops into its crouch.
export function pounceLA1(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  const reach = 4 * t * (1 - t);
  const scale = span * (.82 + .18 * reach);
  const dx = Math.cos(angle) * scale, dy = Math.sin(angle) * scale;
  const ink = 0x100e0c;
  function tip(u: number, v: number, length: number, width: number, tilt: number, colour: number): void {
    sink.add('tri', x + u*dx - v*dy, y + u*dy + v*dx, length*scale, width*scale, angle + tilt, colour, 1);
  }

  const spread = .13 + .055 * reach;
  for (const side of [-1, 1]) {
    const tilt = side * (.15 + .19 * reach);
    tip(-.04, side*spread, .54, .20, tilt, ink);
    tip(-.06, side*spread, .41, .114, tilt, 0xb6ae88);
  }
  tip(.075, 0, .76, .29, 0, ink);
  tip(.054, 0, .62, .183, 0, 0x716d58);
  tip(.09, -.028, .53, .076, 0, 0xeee2cc);
}
