import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const thrall = 'field-la6/enemy_la6_ash_thrall';

// Soot and worn bone from the Thrall. Keep the floor visible between the curls:
// this is a place an add will rise, not a landing hit.
export function callLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0)) return;
  const art = sink.part && frameInfo(thrall);
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 3; i++) {
      const a = arm * Math.PI + 3.8 * t + .62 * i;
      const d = r * (.62 - .21 * t - .11 * i);
      const cx = x + Math.cos(a) * d;
      const cy = y + Math.sin(a) * d;
      const turn = a + Math.PI / 2 + .34;
      const length = r * (.20 - .035 * i);
      sink.add('disc', cx, cy, length, .082 * r, turn, 0x000000, .86);
      // Worn bone between elbow and shoulder (38,39)..(66,51).
      // Level the slant along the soot curl, never over its open centre.
      if (sink.part && art?.w === 192 && art.h === 164 && !cutting(sink, cx, cy, length)) {
        const scale = .78 * length / 14;
        sink.part(thrall, cx, cy, art.w * scale, art.h * scale, turn + .36, 0xffffff, .91,
          52 / art.w, 45 / art.h, false, cx - 14 * scale, cy - 6 * scale, cx + 14 * scale, cy + 6 * scale);
      } else {
        sink.add('disc', cx, cy, length - .03 * r, .048 * r, turn, 0xd2c0ab, .91);
      }
    }
  }

  // Stagger the drops and fade them at both ends so none jumps back up.
  for (let i = -1; i <= 1; i++) {
    const fall = (t + .5 + .33 * i) % 1;
    const alpha = Math.sin(Math.PI * fall);
    const cx = x + i * r * (.36 - .14 * fall);
    const cy = y + (fall - .5) * 1.05 * r;
    sink.add('diamond', cx, cy, .26 * r, .29 * r, .21, 0x000000, alpha);
    sink.add('diamond', cx, cy, .15 * r, .18 * r, .21, 0xe9b873, alpha);
  }
}
