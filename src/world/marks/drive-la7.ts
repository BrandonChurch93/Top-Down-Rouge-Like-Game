import type { WorldSink } from '../../contracts/world';

// The forward stone and braced knuckles are common to both runs. The
// Dread flail trails the Boggart, not the leading edge of its charge.
export function driveLA7(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const u = Math.cos(angle), v = Math.sin(angle);
  const step = Math.sin(4 * Math.PI * Math.max(0, Math.min(1, t)));
  const ink = 0x17151b;
  // Size each axis separately so a clipped front keeps both shoulders.
  const d = Math.min(depth, .62 * width);
  const w = Math.min(width, 2.4 * d);
  function piece(shape: 'tri' | 'box' | 'disc', side: number, along: number, across: number,
    length: number, breadth: number, colour: number): void {
    const a = depth / 2 - (.31 - along) * d;
    const b = side * (.38 * width + across * w);
    sink.add(shape, x + a * u - b * v, y + a * v + b * u, length * d, breadth * w, angle, colour, 1);
  }
  // A dark broken bevel, grey face and pale lip on the levelled slab.
  piece('box', 1, -.105, 0, .32, .174, ink);
  piece('tri', 1, .058, 0, .466, .213, ink);
  piece('box', 1, -.108, 0, .23, .129, 0x777266);
  piece('tri', 1, .036, -.002, .335, .133, 0xbbb29b);
  piece('tri', 1, -.086, -.041, .256, .033, 0xeee0bf);

  const fist = -.045 + .055 * step;
  piece('disc', -1, fist, 0, .21, .101, ink);
  piece('disc', -1, fist, 0, .165, .079, 0x68412c);
  piece('tri', -1, fist - .06, .036, .244, .068, 0x8d943a);
  for (const toe of [-.045, .035]) {
    piece('tri', -1, fist + .144, toe, .231, .088, ink);
    piece('tri', -1, fist + .134, toe, .142, .044, 0xe1c59a);
  }
}
