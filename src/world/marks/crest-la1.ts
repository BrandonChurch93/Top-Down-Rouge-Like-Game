import type { WorldSink } from '../../contracts/world';

// A broken Keep flagstone rides the front. Its lit face tips outward
// while the smaller half and a fleck of grit fall behind the break.
export function crestLA1(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  const dx = span * Math.cos(angle), dy = span * Math.sin(angle);
  const lift = 4 * t * (1 - t);
  const ink = 0x100d0a;
  function stone(u: number, v: number, w: number, h: number, tilt: number, colour: number): void {
    sink.add('box', x + u*dx - v*dy, y + u*dy + v*dx, span*w, span*h, angle + tilt, colour, 1);
  }

  const lip = .035 + .06 * lift;
  stone(lip, -.095, .39, .49, -.24, ink);
  stone(lip, -.095, .27, .36, -.24, 0x99775a);
  stone(lip + .078, -.115, .11, .36, -.24, 0xf2d9ad);
  stone(-.035, .20, .34, .27, .46, ink);
  stone(-.005, .215, .17, .15, .46, 0xc9aa80);
  const grit = -.25 - .10 * t;
  stone(grit, -.10, .16, .14, t + .35, ink);
  stone(grit, -.10, .08, .07, t + .35, 0xe1c193);
}
