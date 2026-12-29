import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const troll = 'field-la3/enemy_la3_bile_belly_troll_strike';
const veteran = 'field-la3-veteran/enemy_la3_bile_belly_troll_strike';

// The same acid clinging to the Troll's trailing hip, before and after
// the landing. Leave the crimson lips and the dark bead edge intact.
function crust(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, side: number): boolean {
  const key = frameInfo(troll) ? troll : veteran;
  const art = sink.part && frameInfo(key);
  if (!sink.part || !art || art.w !== 320 || art.h !== 280 || cutting(sink, x, y, r)) return false;
  const half = .66*r;
  sink.part(key, x, y, side*art.w*2*half/11, art.h*2*half/14, 0, 0xffffff, 1,
    86.5/art.w, 187/art.h, false, x-half, y-half, x+half, y+half);
  return true;
}

// Keep the same inset lips as the live pool. Only the crust swells:
// the middle stays clear for the landing clock, not a live olive disk.
export function trollBileTell(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0)) return;
  const band = (outer: number, inner: number, colour: number): void =>
    sink.add('annulus', x, y, outer*r, outer*r, 0, colour, 1, inner/outer);
  band(.79, .55, 0x310e17);
  band(.74, .67, 0xc32642);
  band(.61, .55, 0xeb4353);
  const key = t < 1/3 ? 0 : t < 2/3 ? 1 : 2;
  const bead = (.07 + key*.04)*r;
  for (const side of [-1, 1]) {
    const bx = x + side*.33*r, by = y - side*.17*r;
    sink.add('disc', bx, by, bead, bead, 0, 0x25250d, 1);
    if (!crust(sink, bx, by, bead, side)) sink.add('disc', bx, by, .7*bead, .7*bead, 0, 0xb8ca1e, 1);
  }
}

// Acid Stampede and Flank Bile Spill share one active key. The patch
// outside the crust keeps its own stripes and draining lifetime edge.
export function trollBile(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  function oval(u: number, v: number, w: number, h: number, colour: number, alpha = 1): void {
    sink.add('disc', x + u * r, y + v * r, w * r, h * r, 0, colour, alpha);
  }
  // Two lips of crimson crust, not a second expanding hazard.
  oval(0, 0, .79, .79, 0x310e17, .85);
  oval(0, 0, .74, .74, 0xc32642, .88);
  oval(0, 0, .67, .67, 0x480f1e);
  oval(0, 0, .61, .61, 0xeb4353);
  oval(0, 0, .55, .55, 0x25250d);
  oval(0, 0, .49, .48, 0x79831a);
  oval(-.04, .13, .4, .24, 0xa3aa21);
  oval(.12, .31, .17, .043, 0xe1e755);

  // A heavy blister with a smaller one breaking against its shoulder.
  function blister(u: number, v: number, size: number): void {
    oval(u, v, size, size, 0x25250d);
    if (!crust(sink, x + u*r, y + v*r, size*r, Math.sign(u))) {
      oval(u, v, .77 * size, .77 * size, 0xb8ca1e);
    }
    oval(u - .22 * size, v - .28 * size, .34 * size, .27 * size, 0xf8f4a1);
  }
  blister(-.13, -.17, .31);
  blister(.23, -.03, .19);
}
