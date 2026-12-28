import type { WorldSink } from '../../contracts/world';

const ink = 0x100b09;

// Work back from the leading face. The two axes scale separately so even
// the first sliver entering the lane contains the entire contact.
function contact(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number) {
  const u = Math.cos(angle), v = Math.sin(angle);
  const reach = Math.min(depth, width * .65);
  return (shape: 'disc' | 'tri', back: number, side: number, length: number, breadth: number, colour: number) => {
    const d = depth / 2 - back * reach, w = side * width;
    sink.add(shape, x + u * d - v * w, y + v * d + u * w, length * reach, breadth * width, angle, colour, 1);
  };
}

// Lance-Beak Dive and each Double-Whine Cross: one needle, forelegs
// folding towards it. Only the tip breaks the clear strip between them.
export function swoopLA3(sink: WorldSink, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const dab = contact(sink, x, y, angle, depth, width);
  const tuck = Math.sin(Math.PI * t);
  dab('tri', .169, 0, .324, .093, ink);
  dab('tri', .19, 0, .259, .042, 0xc5a483);
  for (const side of [-1, 1]) {
    const off = side * (.325 - .046 * tuck);
    dab('disc', .36, off, .173, .032, ink);
    dab('disc', .36, off, .144, .012, 0xa48165);
    dab('tri', .206, off - side * .021, .155, .084, ink);
    dab('tri', .218, off - side * .021, .092, .039, 0xdeb78a);
  }
}

// Toad Wheel Leap: speckled ochre wrists and three blunt, spreading pads.
export function goreLA3(sink: WorldSink, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const dab = contact(sink, x, y, angle, depth, width);
  const stretch = Math.sin(Math.PI * t);
  for (const side of [-1, 1]) {
    const palm = .34 - .045 * stretch;
    dab('disc', palm, side * .335, .181, .099, ink);
    dab('disc', palm, side * .335, .155, .078, 0xbd792b);
    dab('disc', palm + .052, side * .36, .038, .019, 0x503514);
    for (const toe of [-1, 0, 1]) {
      const off = side * (.335 + toe * (.072 + .018 * stretch));
      const back = palm - (toe === 0 ? .157 : .098);
      dab('disc', back, off, .131, .039, ink);
      dab('disc', back, off, .104, .023, 0xf0b553);
    }
  }
}
