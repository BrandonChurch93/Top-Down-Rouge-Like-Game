import type { WorldSink } from '../../contracts/world';

// Acid Stampede: the lowered brow drives between the tusks, then rocks
// back as the heels brake. The separately warned pools own all of the bile.
export function eliteLA3(sink: WorldSink, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t <= 1)) return;
  const u = Math.cos(angle), v = Math.sin(angle);
  const ink = 0x100d09;
  const push = Math.sin(Math.PI * Math.min(1, t * 1.3));
  const brow = .036 + .065 * push;
  function part(shape: 'disc' | 'tri', along: number, across: number, length: number, breadth: number, colour: number): void {
    const d = along * depth, w = across * width;
    sink.add(shape, x + u * d - v * w, y + v * d + u * w, length * depth, breadth * width, angle, colour, 1);
  }
  part('disc', brow, 0, .132, .307, ink);
  part('disc', brow, 0, .106, .28, 0x625c37);
  part('disc', brow + .051, 0, .035, .19, 0xb7a77d);
  for (const side of [-1, 1]) {
    part('tri', brow + .102, side * .213, .293, .157, ink);
    part('tri', brow + .089, side * .213, .212, .093, 0xefd19b);
    const kick = .5 + .5 * Math.sin(t * 4 * Math.PI + side);
    const heel = -.189 - .119 * kick, flank = side * (.322 + .078 * kick);
    part('disc', heel, flank, .111, .063, ink);
    part('disc', heel, flank, .084, .042, 0x916640);
  }
}
