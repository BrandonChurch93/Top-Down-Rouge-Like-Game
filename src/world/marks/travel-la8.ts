import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';

const ink = 0x000000;
type TravelSink = WorldSink & Pick<PictureSink, 'part'>;

// Both editions share these extremities. The strip behind a wall must
// still be cut from primitives, never covered by an uncut picture.
function strikeFrame(sink: TravelSink, pose: string, fw: number, fh: number): string | null {
  if (!sink.part) return null;
  const base = 'field-la8/' + pose;
  const key = frameInfo(base) ? base : 'field-la8-dread/' + pose;
  const art = frameInfo(key);
  return art && art.w === fw && art.h === fh ? key : null;
}

/** Clockwise and Cross Dive: the two lowest ranks of iron flight feathers.
 * Keep the cuts parallel to the lane so even a clipped first step fits. */
export function swoopLA8(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const w = Math.min(0.52, width * 0.22), d = Math.min(depth, w * 1.45);
  const beat = Math.sin(Math.PI * t), fade = Math.min(1, 8 * (1 - t));
  const key = w >= .08 && d >= w * 1.2 &&
    strikeFrame(sink, 'enemy_la8_seraph_of_the_long_watch_strike', 296, 320);
  for (let side = -1; side <= 1; side += 2) {
    if (key && sink.part) {
      // The lower wing's outer fan (26,117)..(98,166) already has both ranks.
      const length = .86 * d, scale = length / 72;
      const along = depth * .5 - d * (.52 - beat * .05);
      const across = side * (width * .5 - w * (.58 - beat * .1));
      const u = x + c * along - s * across, v = y + s * along + c * across;
      // The front reaches the rim before either inset fan. Test the
      // actual feather cut, independently on each side of an oblique dive.
      const hw = length / 2, hh = 24.5 * scale;
      if (!cuttingCrop(sink, u, v, hw, hh, angle)) {
        sink.part(key, u, v, -296 * scale, side * 320 * scale, angle, 0xffffff, fade,
          62 / 296, 141.5 / 320, false, u - hw, v - hh, u + hw, v + hh);
        continue;
      }
    }
    for (let rank = 0; rank < 2; rank++) {
      const length = d * (0.86 - rank * 0.26);
      const along = depth * 0.5 - length * 0.5 - d * (0.09 - beat * 0.05 + rank * 0.28);
      const across = side * (width * 0.5 - w * (0.44 + rank * 0.37 - beat * 0.1));
      const u = x + c * along - s * across, v = y + s * along + c * across;
      sink.add('tri', u, v, length, w * 0.56, angle, ink, fade);
      sink.add('tri', u - c * length * 0.04, v - s * length * 0.04,
        length * 0.8, w * 0.39, angle, 0xe4ac54, fade);
      // Inset the iron toward the body to expose the outer gilt cutting edge.
      sink.add('tri', u - c * length * 0.1 + s * side * w * 0.04,
        v - s * length * 0.1 - c * side * w * 0.04, length * 0.64, w * 0.25, angle, 0x373443, fade);
    }
  }
}

/** Leap the Rail: stagger the marble forelegs, not the width of the hit. */
export function goreLA8(sink: TravelSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const w = Math.min(0.35, width * 0.18), d = Math.min(depth, w * 1.65);
  const stride = Math.cos(4 * Math.PI * t), fade = Math.min(1, 8 * (1 - t));
  const key = w >= .08 && d >= w * 1.3 && !cutting(sink, x, y, Math.hypot(depth, width) / 2) &&
    strikeFrame(sink, 'enemy_la8_treasury_chariot_strike', 320, 248);
  for (let side = -1; side <= 1; side += 2) {
    const along = depth * 0.5 - d * (0.54 + side * 0.1 * stride);
    const across = side * width * 0.32;
    const u = x + c * along - s * across, v = y + s * along + c * across;
    if (key && sink.part) {
      // One unoccluded shoe (139,191)..(172,233), toe turned down the lane.
      const scale = .70 * d / 42;
      sink.part(key, u, v, -side * 320 * scale, 248 * scale, angle - Math.PI / 2, 0xffffff, fade,
        155.5 / 320, 212 / 248, false, u - 16.5 * scale, v - 21 * scale, u + 16.5 * scale, v + 21 * scale);
      continue;
    }
    sink.add('box', u, v, d * 0.66, w * 0.58, angle, ink, fade);
    sink.add('box', u, v, d * 0.55, w * 0.41, angle, 0x514e59, fade);
    sink.add('tri', u, v, d * 0.49, w * 0.18, angle, 0xb7a998, fade);
    const toeX = u + c * d * 0.21, toeY = v + s * d * 0.21;
    sink.add('box', toeX, toeY, d * 0.39, w, angle, ink, fade);
    sink.add('box', toeX, toeY, d * 0.27, w * 0.82, angle, 0xb57430, fade);
    sink.add('box', toeX - c * d * 0.06, toeY - s * d * 0.06, d * 0.08, w * 0.79, angle, 0xffde8b, fade);
  }
}
