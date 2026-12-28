import type { WorldSink } from '../../contracts/world';

// EN3-2: a spiked iron collar on the last taut link. All extents use
// the current bite, including when masonry or launch clips its depth.
export function eliteLA1(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const ink = 0x100c0a, steel = 0x867975, rim = 0xd8ad7d;
  const cx = x - .34*depth*dx, cy = y - .34*depth*dy;
  sink.add('annulus', cx, cy, .14*depth, .105*width, angle, ink, 1, .31);
  sink.add('annulus', cx, cy, .114*depth, .083*width, angle, steel, 1, .58);

  // Turn the lateral teeth a quarter turn and swap their scale axes:
  // even on the first step their roots stay inside the short box.
  for (const side of [-1, 1]) {
    const v = side * .335*width, a = angle + side*Math.PI/2;
    sink.add('tri', x - v*dy, y + v*dx, .26*width, .205*depth, a, ink, 1);
    sink.add('tri', x - v*dy, y + v*dx, .16*width, .106*depth, a, steel, 1);
  }
  sink.add('tri', x + .28*depth*dx, y + .28*depth*dy, .23*depth, .24*width, angle, ink, 1);
  sink.add('tri', x + .28*depth*dx, y + .28*depth*dy, .14*depth, .124*width, angle, rim, 1);
  sink.add('annulus', x, y, .264*depth, .323*width, angle, ink, 1, .48);
  sink.add('annulus', x, y, .23*depth, .28*width, angle, steel, 1, .67);
  sink.add('sector', x, y, .224*depth, .272*width, angle, rim, 1, .6 + .7*t, .86);
}
