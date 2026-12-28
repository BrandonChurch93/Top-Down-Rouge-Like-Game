import type { WorldSink } from '../../contracts/world';

// EN4-1's club and EN9-1's maul share a riveted iron cap. Catch just
// its shoulders outside the body, keeping the middle of the lane clear.
export function driveLA1(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const ink = 0x100c0a;
  // Local fractions of the actual contact, not the locked lane. The first
  // running step can clip even the rivets thinner than their usual size.
  for (const side of [-1, 1]) {
    const across = side * width * (.36 + .025*t);
    const cx = x - dy*across, cy = y + dx*across;
    sink.add('box', cx, cy, .86*depth, .17*width, angle, ink, 1);
    sink.add('box', cx, cy, .6*depth, .134*width, angle, 0x74645d, 1);
    sink.add('box', cx + .22*depth*dx, cy + .22*depth*dy, .16*depth, .134*width, angle, 0xd8c7af, 1);
    const bolt = Math.min(.21*depth, .042*width);
    sink.add('disc', cx, cy, bolt, bolt, 0, ink, 1);
    sink.add('disc', cx, cy, .62*bolt, .62*bolt, 0, 0xe1a36a, 1);
  }
}
