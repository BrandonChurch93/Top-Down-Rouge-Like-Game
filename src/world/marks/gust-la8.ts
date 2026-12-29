import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

/** Highdawn W2: one wisp of powdered marble. The front owns its travel and fade. */
export function gustLA8(sink: WorldSink, x: number, y: number, angle: number, span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0)) return;
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const bits = Math.imul(seed, 0x9e3779b1);
  const side = bits < 0 ? -1 : 1;
  const shift = ((bits >>> 16) & 255) / 255;
  const a = Math.min(1, alpha);
  // Both pale stone puffs taper toward the banner after mirroring the
  // third frame. Even the corners fit the narrowest (.30 span) wisp.
  const fork = (bits & 2) !== 0;
  const dust = fork ? 'fx-steel/puff-3' : 'fx-steel/puff-2';
  if (frameInfo(dust) && !cutting(sink, x, y, span / 2)) {
    sink.picture(dust, x, y, (fork ? -.92 : .92) * span, side * span * (.24 + .05 * shift),
      angle, 0xe9f2ff, .86 * a, .5, .5);
    return;
  }
  // Disc sizes are radii. A blue-grey tail under the chalky head keeps the
  // pale stone legible on marble without an outline or a point of light.
  sink.add('disc', x, y, span * 0.5, span * 0.068, angle, 0x9aabbe, a * 0.56);
  sink.add('disc', x + c * 0.14, y + s * 0.14, span * 0.35, span * 0.118, angle, 0xe3e6e6, a * 0.69);
  const lead = 0.19 + shift * 0.13;
  sink.add('diamond', x + c * lead - s * side * 0.047, y + s * lead + c * side * 0.047,
    span * 0.26, span * 0.12, angle + side * 0.37, 0xfff9e9, a * 0.87);
  sink.add('diamond', x - c * 0.12 + s * side * 0.083, y - s * 0.12 - c * side * 0.083,
    span * 0.155, span * 0.086, angle - side * shift, 0xd5deeb, a * 0.76);
}
