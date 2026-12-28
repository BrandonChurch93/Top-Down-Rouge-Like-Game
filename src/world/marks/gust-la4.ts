import type { WorldSink } from '../../contracts/world';
import { mix32 } from '../../core/rng';
import { frameInfo } from '../sheets/pack';

// Sun-Disc Flare lifts the fine sand already on the court. The front owns
// travel and settling; the same tuft keeps its comb and grains throughout.
export function gustLA4(sink: WorldSink, x: number, y: number, angle: number,
  span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0) || !Number.isFinite(x + y + angle + span + alpha)) return;
  const h = mix32(seed);
  const tail = 'floor-la4/wind_' + h % 3;
  const lip = 'floor-la4/wind_' + (h + 1) % 3;
  const grains = 'floor-la4/grit_' + ((h >>> 8) % 3);
  const dx = span * Math.cos(angle), dy = span * Math.sin(angle);
  const curl = h & 1 ? .05 : -.05;
  const a = Math.min(1, alpha);
  if (frameInfo(tail))
    sink.picture(tail, x, y, span, .22 * span, angle, 0xffedcf, a * .78, .5, .5);
  if (frameInfo(lip))
    sink.picture(lip, x + .18*dx - curl*dy, y + .18*dy + curl*dx,
      .59 * span, .33 * span, angle, 0xffffff, a, .5, .5);
  // Cuts 0–2 are loose grit; 3–5 include rooted tufts.
  if (frameInfo(grains))
    sink.picture(grains, x + .25*dx + curl*dy, y + .25*dy - curl*dx,
      .46 * span, .24 * span, angle, 0xfff6dd, a, .5, .5);
}
