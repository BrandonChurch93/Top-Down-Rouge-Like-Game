import type { WorldSink } from '../../contracts/world';

// Giant Hook S1–S3: one cut at onset, then carry the nicked edge across
// the contact and let it die away. The body key owns the arm and haft.
export function hookLA1(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number, side: 1 | -1 = 1): void {
  if (!(span > 0) || t >= 1) return;
  const follow = 1 - (1-t) ** 2;
  const turn = angle + side * (-.32 + .85*follow);
  const arc = 1.04 - .42*follow;
  const alpha = 1 - t*t;
  // Shift the pivot back .08 diameters; even the outer ink at .41
  // stays inside the contact disc for any bearing.
  const cx = x - .08*span*Math.cos(angle), cy = y - .08*span*Math.sin(angle);
  function cut(radius: number, inner: number, offset: number, half: number, colour: number): void {
    sink.add('sector', cx, cy, span*radius, span*radius, turn+side*offset, colour, alpha, half, inner/radius);
  }
  const ink = 0x100c09;
  cut(.41, .233, 0, arc, ink);
  cut(.376, .27, 0, arc-.09, 0x987563);
  cut(.376, .30, .03, arc-.13, 0xc5b6a7);
  cut(.376, .34, -.04, arc-.17, 0xefe8da);
  // The notch near the cleaver's leading corner breaks the bright bevel.
  cut(.41, .322, arc-.26, .055, ink);
}
