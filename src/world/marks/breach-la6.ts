import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const slam = 'body-la6-giant-iron-juggernaut/breaker-strike-2';

// Split directions from the two gauntlets, with unequal slabs of basalt at their tips.
const splits = [[-.48, -.31, .115], [-.42, .38, .15], [-.08, .46, .09],
  [.28, -.43, .12], [.49, .16, .14], [.29, .45, .1]] as const;

/** G3 stop only. The Juggernaut's own slam pose supplies the arms and fists. */
export function breachLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t <= 1)) return;
  const ink = 0x130f10;
  const spread = .46 + .54 * t * (2 - t);
  const lift = .4 * t * (1 - t);
  for (const [dx, dy, size] of splits) {
    const root = x + Math.sign(dx) * .16 * r;
    const px = root + dx * spread * r, py = y + dy * spread * r;
    const angle = Math.atan2(dy, dx);
    sink.add('box', (root + px) / 2, (y + py) / 2, Math.hypot(dx, dy) * spread * r,
      .031 * r, angle, ink, .93);
    const top = py - lift * r, w = size * r;
    const tilt = angle + Math.sign(dy) * t;
    sink.add('box', px, top, w, w * .76, tilt, ink, 1);
    sink.add('box', px, top - .1 * w, w * .74, w * .48, tilt, 0x82716a, 1);
    sink.add('box', px, top, w * .6, .17 * w, tilt, 0xe28642, 1);
  }

  // Stamp only the two rows of knuckles, not the arms above them. Keep
  // both impressions and the flying sparks cuttable as a unit at walls.
  const frame = sink.part && frameInfo(slam);
  if (sink.part && frame && frame.w === 214 && frame.h === 150 && !cutting(sink, x, y, .55 * r)) {
    const scale = .006 * r;
    for (const side of [-1, 1]) {
      const cx = x + side * .18 * r;
      const u = side < 0 ? 127 : 186;
      sink.part(slam, cx, y, frame.w * scale, frame.h * scale, side * .16, 0xe5aa85, 1,
        u / frame.w, 136 / frame.h, false, cx - 25 * scale, y - 14 * scale, cx + 25 * scale, y + 14 * scale);
    }
    const embers = frameInfo('fx-steel/embers');
    if (embers) {
      const size = .72 * spread * r / Math.max(embers.wL, embers.hL);
      sink.picture('fx-steel/embers', x, y - lift * r, embers.wL * size, embers.hL * size,
        0, 0xffffff, 1 - t, .5, .5);
    }
    return;
  }

  // Two flat, black-edged bites in the floor with the visor's burnt iron on the studs.
  for (const side of [-1, 1]) {
    const cx = x + side * .18 * r;
    sink.add('box', cx, y, .295 * r, .19 * r, side * .16, ink, 1);
    sink.add('box', cx, y - .02 * r, .25 * r, .105 * r, side * .16, 0x613d2e, 1);
    for (const i of [-1, 0, 1]) {
      const px = cx + i * .085 * r, py = y + (.052 + side * i * .014) * r;
      sink.add('box', px, py, .079 * r, .079 * r, Math.PI / 4, ink, 1);
      sink.add('box', px, py, .048 * r, .048 * r, Math.PI / 4, 0xc68d63, 1);
    }
  }
}
