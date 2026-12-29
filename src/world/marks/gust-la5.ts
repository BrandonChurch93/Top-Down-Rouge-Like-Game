import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const drift = 'floor-la5/drift';

// Bull's Trumpet: loose powder, not an ice projectile. Keep even the
// trailing wisp inside the puff's own span so adjacent puffs stay apart.
export function gustLA5(sink: WorldSink, x: number, y: number, angle: number, span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0) || !Number.isFinite(x + y + angle + span + alpha)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const side = seed & 1 ? 1 : -1;
  const curl = seed & 2 ? .06 : .035;
  const a = Math.min(1, alpha);
  // The drift is loose snow without the stones in scree or grit. Inset the
  // long ends just enough for the texture corners to clear the puff circle.
  if (frameInfo(drift) && !cutting(sink, x, y, span/2)) {
    sink.picture(drift, x - .09*u, y - .09*v, .808*span, .13*span, angle, 0xc4d9eb, .48*a, .5, .5);
    sink.picture(drift, x + .16*u, y + .16*v, .63*span, .28*span, angle, 0x86a5c2, .56*a, .5, .5);
    sink.picture(drift, x + .22*u - side*curl*v, y + .22*v + side*curl*u,
      .48*span, .17*span, angle, 0xf5fcff, .92*a, .5, .5);
    sink.picture(drift, x - .06*u + side*.075*v, y - .06*v - side*.075*u,
      .38*span, .12*span, angle, 0xe1f1fb, .75*a, .5, .5);
    return;
  }
  sink.add('disc', x - .09 * u, y - .09 * v, .41 * span, .065 * span, angle, 0xc4d9eb, .48 * a);
  sink.add('disc', x + .16 * u, y + .16 * v, .32 * span, .14 * span, angle, 0x86a5c2, .56 * a);
  sink.add('disc', x + .22 * u - side * curl * v, y + .22 * v + side * curl * u,
    .24 * span, .085 * span, angle, 0xf5fcff, .92 * a);
  sink.add('disc', x - .06 * u + side * .075 * v, y - .06 * v - side * .075 * u,
    .19 * span, .06 * span, angle, 0xe1f1fb, .75 * a);
}
