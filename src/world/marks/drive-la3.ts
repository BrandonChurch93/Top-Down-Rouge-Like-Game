import type { WorldSink } from '../../contracts/world';

// Breakwater Rush and both Cracked Bell Rush beats: the bell lip parts
// the water. Keep the two shoulders separate, even at a clipped stop.
export function driveLA3(sink: WorldSink, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t <= 1)) return;
  const u = Math.cos(angle), v = Math.sin(angle);
  const reach = Math.min(depth, width * .66);
  const front = depth / 2;
  const ink = 0x121714;
  // Local distances are measured back from the damaging face and across
  // from the centreline. No tilted tips can stick through a thin front.
  function dab(back: number, across: number, long: number, wide: number, colour: number): void {
    const d = front - back * reach, w = across * width;
    sink.add('disc', x + u * d - v * w, y + v * d + u * w, long * reach, wide * width, angle, colour, 1);
  }
  for (const side of [-1, 1]) {
    const roll = Math.sin(6 * Math.PI * t + side);
    const tail = .41 + .06 * roll;
    dab(tail, side * .419, .26, .065, ink);
    dab(tail, side * .419, .216, .043, 0x65877c);
    dab(.216, side * .364, .137, .103, ink);
    dab(.209, side * .364, .098, .083, 0x91b4a9);
    dab(.158, side * .394, .036, .047, 0xe0e6ce);
    dab(.122, side * .285, .102, .072, ink);
    dab(.116, side * .285, .068, .051, 0x99784b);
    dab(.084, side * .285, .022, .042, 0xe0be81);
  }
}
