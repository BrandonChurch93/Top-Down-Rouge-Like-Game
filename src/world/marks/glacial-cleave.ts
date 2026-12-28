import type { WorldSink } from '../../contracts/world';

// The moving wave buckles plates of ice under the snow. Keep both rims and
// the spent hollow clear; the subsequent axe splinters have their own flight.
export function glacialCleave(sink: WorldSink, x: number, y: number, inner: number, outer: number, t: number): void {
  if (!(outer > inner && inner > 0) || !Number.isFinite(x + y + inner + outer + t)) return;
  const band = outer - inner;
  const p = Math.min(1, Math.max(0, t));
  const lift = p * (2 - p);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + (i % 3 - 1) * .095;
    const c = Math.cos(a), s = Math.sin(a);
    const base = inner + band * (.17 + .12 * lift + (i % 2) * .08);
    const h = band * (.48 + .07 * (i % 3) - .12 * lift);
    const w = Math.min(.73 * band, .48 * base);
    const mid = base + h / 2;
    const bx = x + mid * c, by = y + mid * s;
    sink.add('tri', bx, by, h, w, a, 0x0b1420, 1);
    sink.add('tri', bx - .04 * h * c, by - .04 * h * s, .73 * h, .71 * w, a, 0x5488ad, 1);
    const face = (i % 2 ? -.08 : .08) * w;
    sink.add('tri', bx - face * s, by + face * c, .52 * h, .32 * w, a, 0xdff5ff, 1);
  }
}
