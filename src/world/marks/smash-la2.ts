import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la2/enemy_la2_hollow_sentinel_strike';

/** Twin Root Hammer: two fixed bites in the soil; only the splinters travel. */
export function smashLA2(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const hold = Math.min(1, (1 - t) * 4);
  const art = sink.part && frameInfo(strike);
  for (let side = -1; side <= 1; side += 2) {
    const palm = x + side * 0.28 * r;
    // EN22-3: mirror the free root hand, not the one across the feet.
    // (236,158)..(320,242) stops just below the long middle claw.
    const cy = y + .045 * r, half = .24 * r;
    if (sink.part && art && art.w === 320 && art.h === 260 && !cutting(sink, palm, cy, Math.SQRT2 * half)) {
      const scale = half / 42;
      sink.part(strike, palm, cy, side * art.w * scale, art.h * scale, side * .22, 0xffffff, hold,
        278 / art.w, 200 / art.h, false, palm - half, cy - half, palm + half, cy + half);
      continue;
    }
    sink.add('disc', palm, y - 0.06 * r, 0.235 * r, 0.19 * r, side * 0.22, 0x281910, 0.86 * hold);
    // Three hooked furrows fan out of each palm. Mirror the broken painted
    // edge so the pale wood curls back towards the centre on both hands.
    for (let i = -1; i <= 1; i++) {
      sink.picture('fx-greatsword/cut-110-3', palm + side * i * 0.135 * r, y + 0.045 * r,
        side * 0.145 * r, (i === 0 ? 0.57 : 0.45) * r, -side * (0.14 + i * 0.32),
        i === 0 ? 0xffce81 : 0xd69b5c, hold, 0.5, 0.5);
    }
  }
  // One shared spray. Its largest half-diagonal is 0.75 r.
  const spread = r * (1 - 0.38 * (1 - t) ** 2);
  sink.picture('fx-steel/shards', x, y, 1.2 * spread, 0.9 * spread, -0.18 + 0.34 * t,
    0xf1b36b, hold * (1 - 0.55 * t), 0.5, 0.5);
}
