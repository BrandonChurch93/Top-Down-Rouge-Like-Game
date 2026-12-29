import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la8-giant-marble-acolyte/hook-strike-2';

/** Giant Marble Acolyte: carry the short sword tangent to the locked sweep. */
export function hookLA8(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number, side: 1 | -1 = 1): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const fade = Math.min(1, 4 * (1 - t));
  const heading = angle + side * (t - .5) * .64;
  const c = Math.cos(heading) * span, s = Math.sin(heading) * span;
  // Strike two isolates the glove and blade at (108,34)..(184,62).
  // Pictures bypass the wall cutter; the bevel below can be trimmed.
  const art = sink.part && !cutting(sink, x, y, span / 2) && frameInfo(strike);
  if (sink.part && art && art.w === 184 && art.h === 166) {
    const px = x + c * .045, py = y + s * .045;
    const scale = .78 * span / 76;
    sink.part(strike, px, py, art.w * scale, side * art.h * scale, heading + side * Math.PI / 2,
      0xffffff, fade, 146 / art.w, 48 / art.h, false,
      px - 38 * scale, py - 14 * scale, px + 38 * scale, py + 14 * scale);
    return;
  }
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
