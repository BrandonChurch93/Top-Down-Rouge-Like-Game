import type { WorldSink } from '../../contracts/world';

// Bull's Trumpet: loose powder, not an ice projectile. Keep even the
// trailing wisp inside the puff's own span so adjacent puffs stay apart.
export function gustLA5(sink: WorldSink, x: number, y: number, angle: number, span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0) || !Number.isFinite(x + y + angle + span + alpha)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const side = seed & 1 ? 1 : -1;
  const curl = seed & 2 ? .06 : .035;
  const a = Math.min(1, alpha);
  sink.add('disc', x - .09 * u, y - .09 * v, .41 * span, .065 * span, angle, 0xc4d9eb, .48 * a);
  sink.add('disc', x + .16 * u, y + .16 * v, .32 * span, .14 * span, angle, 0x86a5c2, .56 * a);
  sink.add('disc', x + .22 * u - side * curl * v, y + .22 * v + side * curl * u,
    .24 * span, .085 * span, angle, 0xf5fcff, .92 * a);
  sink.add('disc', x - .06 * u + side * .075 * v, y - .06 * v - side * .075 * u,
    .19 * span, .06 * span, angle, 0xe1f1fb, .75 * a);
}
