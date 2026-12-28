import type { WorldSink } from '../../contracts/world';

// The body carries the shaft. Only its low bronze point enters the live lane.
export function eliteLA7(sink: WorldSink, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const ink = 0x0b0913;
  const d = Math.min(depth, 1.2 * width), w = Math.min(width, 2 * d);
  // Withdraw into the skid without painting over the leading stripe.
  const brake = Math.max(0, Math.min(1, (t - .68) / .32));
  const tip = depth * .38 - .14 * d * brake;
  function piece(shape: 'box' | 'tri', back: number, side: number, length: number, breadth: number, color: number) {
    const a = tip - back * d, b = side * w;
    sink.add(shape, x + a * c - b * s, y + a * s + b * c, length * d, breadth * w, angle, color, 1);
  }
  piece('box', .52, .025, .36, .116, ink);
  piece('box', .52, .025, .29, .052, 0xb27b3a);
  piece('tri', .24, 0, .48, .31, ink);
  piece('tri', .252, 0, .352, .206, 0xe6b15d);
  piece('tri', .29, .037, .274, .104, 0x95582f);
}
