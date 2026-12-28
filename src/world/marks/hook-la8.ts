import type { WorldSink } from '../../contracts/world';

/** Giant Marble Acolyte: the short sword's gilt bevel hooks across the
 * contact point. The three body keys already carry the sword itself. */
export function hookLA8(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const fade = Math.min(1, 4 * (1 - t));
  const heading = angle + (t - .5) * .64;
  const c = Math.cos(heading) * span, s = Math.sin(heading) * span;
  // Overlap all the ink before laying the bronze and marble facets,
  // so the bend reads as one cut with tapered ends rather than ticks.
  for (const ink of [true, false]) {
    for (let i = -1; i <= 1; i++) {
      const u = i === 0 ? .088 : -.022;
      const v = i * .212;
      const a = heading + Math.PI / 2 + i * .65;
      const cx = x + c * u - s * v, cy = y + s * u + c * v;
      const width = (i === 0 ? .19 : .132) * span;
      if (ink) {
        sink.add('diamond', cx, cy, .618 * span, width, a, 0x000000, fade);
      } else {
        sink.add('diamond', cx, cy, .528 * span, width * .7, a, 0xe2a345, fade);
        sink.add('diamond', cx + c * .012, cy + s * .012, .39 * span, width * .29, a, 0xffefd4, fade);
      }
    }
  }
}
