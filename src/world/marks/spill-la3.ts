import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const leech = 'field-la3/enemy_la3_marsh_leech';

// Spawn Spill (R1): tiny folds of the marsh leech's amber dorsal stripe.
// No jaws or separate bodies to mistake for targets between the patch stripes.
const brood = [
  [-.21, -.17, -2.35, .22],
  [.23, -.09, -.18, .18],
  [-.04, .21, 1.24, .20],
] as const;

export function spillLA3(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0)) return;
  const time = still ? .5 : t;
  const art = sink.part && frameInfo(leech);
  for (const [dx, dy, tilt, size] of brood) {
    const curl = Math.sin(time * Math.PI * 6 + tilt);
    const a = tilt + .19 * curl, half = 1.14 + .17 * curl;
    const px = x + dx * r, py = y + dy * r, w = size * r;
    if (sink.part && art && art.w === 192 && art.h === 105 && !cutting(sink, px, py, w)) {
      // The curled tail alone (0,23)..(50,105). Keep its diagonal within
      // this fold's footprint; a wall still needs the cuttable sectors.
      const scale = 2 * w / Math.hypot(50, 82);
      sink.part(leech, px, py, art.w * scale, art.h * scale, a + Math.PI, 0xffffff, .98,
        25 / art.w, 64 / art.h, false, px - 25*scale, py - 41*scale, px + 25*scale, py + 41*scale);
      continue;
    }
    sink.add('sector', px, py, w, w, a, 0x160f0b, .98, half, .32);
    sink.add('sector', px, py, w * .87, w * .87, a, 0x594329, .96, half - .1, .53);
    sink.add('sector', px, py, w * .77, w * .77, a + .08, 0xe6ac47, .94, half - .24, .81);
    sink.add('disc', px + Math.cos(a + half) * w * .66, py + Math.sin(a + half) * w * .66,
      w * .34, w * .31, a + half, 0x20160f, .98);
  }
}
