import type { WorldSink } from '../../contracts/world';

// Hollow Sentinel, Uproot and Split-Trunk Rush. The pale plates rock
// against each other; the two prongs of each root hand stream aft.
export function driveLA2(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (depth <= 0 || width <= 0) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const reach = Math.min(depth, width * .27);
  const rock = .05 * Math.sin(t * Math.PI * 2);
  const ink = 0x17110c;
  for (const side of [-1, 1]) {
    const front = depth * .5 - reach * (.07 + side * rock);
    function root(shape: 'box' | 'tri', back: number, inset: number, length: number, breadth: number, colour: number): void {
      const u = front - reach * back, v = side * width * (.5 - inset);
      sink.add(shape, x + c * u - s * v, y + s * u + c * v,
        reach * length, width * breadth, angle + Math.PI, colour, 1);
    }
    root('tri', .52, .066, .716, .106, ink);
    root('tri', .44, .146, .51, .115, ink);
    root('tri', .48, .066, .56, .058, 0xb69266);
    root('tri', .404, .146, .37, .062, 0x886143);
    root('box', .198, .099, .38, .134, ink);
    root('box', .194, .099, .264, .097, 0x9d7952);
    root('box', .142, .087, .16, .073, 0xecd6ae);
    root('tri', .302, .141, .314, .061, 0x797222);
  }
}
