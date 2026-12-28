import type { WorldSink } from '../../contracts/world';

// Giant Dire Wolf: pale canines close around the leading edge of the
// muzzle. The shorter teeth trail behind, leaving the bite open between.
export function pounceLA2(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const bite = t * (2 - t);
  for (const side of [-1, 1]) {
    for (const leading of [true, false]) {
      const u = leading ? .123 : -.131;
      const v = side * ((leading ? .234 : .194) - .074 * bite);
      const px = x + c * u - s * v, py = y + s * u + c * v;
      const turn = angle - side * ((leading ? .29 : .17) + .38 * bite);
      const length = span * (leading ? .44 : .266);
      const width = span * (leading ? .212 : .153);
      sink.add('tri', px, py, length, width, turn, 0x1b100c, 1);
      sink.add('tri', px, py, length * .72, width * .58, turn, leading ? 0xffedc5 : 0xd5ae81, 1);
    }
  }
}
