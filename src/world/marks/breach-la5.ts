import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// G3: two blunt horn bites in the crust, with a broken fan of ice dust
// on either side. The ram itself carries the curled iron bands.
export function breachLA5(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0) || !Number.isFinite(x + y + r + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const lift = p * (2 - p);
  const ink = 0x101824, snow = 0xd9eef5;
  // The frost frames pivot at the caster. Centre them instead on the
  // moving banks and chips. Only geometry can be cut against cover.
  const spray = 'fx-frost/breath-55', ice = 'fx-frost/fall-45';
  const painted = frameInfo(spray) && frameInfo(ice) && !cutting(sink, x, y, r);
  for (const side of [-1, 1]) {
    const h = side * r;
    const cx = x + .16 * h, cy = y + .036 * h;
    const tilt = Math.PI / 2 + side * .34;
    sink.add('disc', cx, cy, .255 * r, .121 * r, tilt, ink, 1);
    sink.add('disc', cx, cy, .209 * r, .071 * r, tilt, 0x40566b, 1);
    sink.add('tri', cx + .082 * h, cy - .025 * r, .32 * r, .07 * r, tilt, snow, 1);

    const bank = x + h * (.31 + .21 * lift);
    if (painted) {
      sink.picture(spray, bank, y - .08 * h, side * .43 * r, .32 * r, -side * .48,
        0xffffff, .81 - .56 * p, .5, .5);
      sink.picture(ice, bank - .07 * h, y - .13 * h, side * .21 * r, .16 * r, -side * .48,
        0xffffff, .93 - .42 * p, .5, .5);
    } else {
      sink.add('disc', bank, y - .08 * h, .25 * r, .108 * r, -side * .48, 0xa3c6d9, .81 - .56 * p);
      sink.add('disc', bank - .07 * h, y - .13 * h, .14 * r, .062 * r, -side * .48, snow, .93 - .42 * p);
    }

    // Unequal pieces break away from the two pressure points, not the rim.
    for (const sign of [-1, 1]) {
      const dx = (.26 + .25 * lift + .045 * sign) * h;
      const dy = (.16 + .22 * lift) * sign * r + .043 * h;
      const turn = Math.atan2(dy, dx) + side * .48 * p;
      const size = (side === sign ? .207 : .14) * r;
      if (painted) {
        sink.picture(ice, x + dx, y + dy, size, .89 * size, turn, 0xffffff, 1, .5, .5);
        continue;
      }
      sink.add('tri', x + dx, y + dy, size, .74 * size, turn, ink, 1);
      sink.add('tri', x + dx, y + dy, .68 * size, .44 * size, turn, sign > 0 ? 0x82c7de : snow, 1);
    }
  }
}
