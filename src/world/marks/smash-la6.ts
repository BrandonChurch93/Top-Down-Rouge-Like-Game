import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la6/enemy_la6_basalt_behemoth_strike';

// Uneven breaks in the floor, not a second landing ring: bearing, reach, chip width.
const breaks = [[.22, .62, .12], [1.32, .46, .08], [2.62, .67, .105],
  [3.47, .53, .14], [5.48, .59, .09]] as const;

/** Column Crush contact. The live disk owns the perimeter and the clock. */
export function smashLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t <= 1)) return;
  const ink = 0x241b1a;
  const spread = t * (2 - t);
  const lift = .32 * t * (1 - t);
  for (const [angle, reach, size] of breaks) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const d = .21 + (reach - .21) * spread;
    const px = x + dx * d * r, py = y + (dy * d - lift) * r;
    const turn = angle + .7 * t;
    sink.add('box', x + dx * d * r * .5, y + dy * d * r * .5, d * r, .027 * r, angle, ink, .85);
    sink.add('box', px, py, size * r, size * .8 * r, turn, ink, 1);
    sink.add('box', px, py - size * .16 * r, size * .73 * r, size * .4 * r, turn, 0x998681, 1);
  }

  // Foreshortened limestone flutes behind the iron-bound foot. Seat it on contact.
  const base = y - .075 * r * (1 - spread);
  // Just the flutes and collar before the fist: (178,124)..(232,166).
  // Turn the collar down, keeping the old top and bottom as it settles.
  const art = sink.part && frameInfo(strike);
  const cy = base - .14 * r;
  if (sink.part && art?.w === 297 && art.h === 320 && !cutting(sink, x, cy, .225 * r)) {
    const scale = .45 * r / 54;
    sink.part(strike, x, cy, art.w * scale, art.h * scale, Math.PI / 2, 0xffffff, 1,
      205 / art.w, 145 / art.h, false, x - 27 * scale, cy - 21 * scale, x + 27 * scale, cy + 21 * scale);
    return;
  }
  sink.add('box', x, base - .17 * r, .31 * r, .39 * r, 0, ink, 1);
  for (const offset of [-.09, 0, .09]) {
    sink.add('box', x + offset * r, base - .17 * r, .069 * r, .33 * r, 0,
      offset === 0 ? 0xe6c8a3 : 0xb28d73, 1);
  }
  sink.add('box', x, base, .44 * r, .17 * r, 0, ink, 1);
  sink.add('box', x, base - .012 * r, .38 * r, .102 * r, 0, 0x775546, 1);
  sink.add('box', x, base - .049 * r, .38 * r, .026 * r, 0, 0xc69973, 1);
}
