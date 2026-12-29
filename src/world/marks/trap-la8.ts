import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Arbiter M3: pieces of Highdawn's gold floor inlay fizz in place.
// The striped ground and its lifetime belong to the live patch.
export function trapLA8(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const age = still ? .5 : t;
  const bronze = 0x241921;
  const star = frameInfo('floor-la8/star');
  const grain = frameInfo('floor-la8/leaf');
  const spark = (dx: number, dy: number, size: number, phase: number): void => {
    // Stagger the tips without pulsing the whole patch or adding light.
    const rise = .5 - .5 * Math.cos(Math.PI * 2 * (age * 3 + phase));
    const px = x + dx * r, py = y + (dy - .045 * rise) * r;
    const span = r * size * (.76 + .24 * rise);
    const tilt = (phase - .5) * .5;
    sink.add('diamond', px, py, span * .58, span * 1.12, tilt, bronze, .96);
    sink.add('diamond', px, py, span * .58, span * 1.12, tilt + Math.PI / 2, bronze, .96);
    if (star && !cutting(sink, px, py, Math.hypot(span, span * .96) / 2)) {
      sink.picture('floor-la8/star', px, py, span, span * .96, tilt, 0xffe6ac, 1, .5, .5);
    }
  };
  spark(-.29, -.14, .26, .04);
  spark(.19, -.25, .21, .41);
  spark(.08, .20, .31, .73);
  for (const side of [-1, 1]) {
    const px = x + side * .36 * r, py = y + (.1 - side * .105) * r;
    // The loose gold leaf between the floor stars, at its own aspect.
    // Test each grain separately where two patches share a cast.
    if (grain && !cutting(sink, px, py, .12 * r)) {
      sink.picture('floor-la8/leaf', px, py, .20 * r, .20 * r * 13 / 23,
        side * .61 - .4, 0xffffff, 1, .5, .5);
      continue;
    }
    sink.add('diamond', px, py, .13 * r, .18 * r, side * .61, bronze, 1);
    sink.add('diamond', px, py, .075 * r, .115 * r, side * .61, 0xffbf48, 1);
  }
}
