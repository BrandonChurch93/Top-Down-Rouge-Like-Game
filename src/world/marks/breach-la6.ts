import type { WorldSink } from '../../contracts/world';

// Split directions from the two gauntlets, with unequal slabs of basalt at their tips.
const splits = [[-.48, -.31, .115], [-.42, .38, .15], [-.08, .46, .09],
  [.28, -.43, .12], [.49, .16, .14], [.29, .45, .1]] as const;

/** G3 stop only. The Juggernaut's own slam pose supplies the arms and fists. */
export function breachLA6(sink: WorldSink, x: number, y: number, r: number, t: number): void {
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
