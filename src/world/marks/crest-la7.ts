import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const thorn = 'field-la7/enemy_la7_briar_boggart_strike';
const dread = 'field-la7-dread/enemy_la7_briar_boggart_strike';

// One torn clod rolling under a hooked blackthorn. The band supplies
// all travel; the root and its pale cut edge cant together in place.
export function crestLA7(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const turn = angle + .46 * (Math.min(1, Math.max(0, t)) - .5);
  const key = frameInfo(thorn) ? thorn : dread;
  const art = sink.part && frameInfo(key);
  if (sink.part && art && art.w === 320 && art.h === 304 && !cutting(sink, x, y, span / 2)) {
    // Two slices of the outer briar above the Boggart's brow, stepping
    // around the mushroom caps. The 74 x 100 crop fits a 125px disc.
    // Vary by locked bearing, never by distance travelled or the clock.
    const scale = span * (.9 + .09 * Math.cos(3 * angle)) / 125;
    const side = Math.sin(4 * angle + .35) < 0 ? -1 : 1;
    const rot = turn + side * (2.15 + .13 * Math.sin(5 * angle));
    const left = x - 37 * scale, right = x + 37 * scale;
    const seam = y + 3 * scale;
    sink.part(key, x, y, side * 320 * scale, 304 * scale, rot, 0xffffff, 1,
      252 / 320, 78 / 304, false, left, y - 50 * scale, right, seam);
    sink.part(key, x, y, side * 320 * scale, 304 * scale, rot, 0xffffff, 1,
      252 / 320, 78 / 304, false, side > 0 ? x - 9 * scale : left, seam,
      side > 0 ? right : x + 9 * scale, y + 50 * scale);
    return;
  }
  const u = span * Math.cos(turn), v = span * Math.sin(turn);
  const ink = 0x12131a;
  function cut(a: number, b: number, length: number, width: number, tilt: number, colour: number): void {
    sink.add('tri', x + a * u - b * v, y + a * v + b * u,
      span * length, span * width, turn + tilt, colour, 1);
  }
  cut(.042, -.028, .62, .39, -.34, ink);
  cut(.313, -.047, .294, .196, .69, ink);
  cut(.044, -.032, .442, .215, -.34, 0x764934);
  cut(.299, -.055, .165, .071, .69, 0xd9bb81);

  const cx = x - .185 * u - .057 * v, cy = y - .185 * v + .057 * u;
  sink.add('box', cx, cy, .283 * span, .47 * span, turn + .28, ink, 1);
  cut(-.174, .033, .357, .189, 1.85, 0x616f39);
  cut(-.132, .058, .311, .092, 1.85, 0xb4bb70);
}
