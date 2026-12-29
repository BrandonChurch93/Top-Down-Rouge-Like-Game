import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

/** One chip on the live B3/G1 band. The caller owns travel and the open wedge. */
export function crestLA6(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const dx = Math.cos(angle) * span, dy = Math.sin(angle) * span;
  const ink = 0x100d0e;
  function face(out: number, across: number, w: number, h: number, tilt: number, colour: number): void {
    sink.add('box', x + dx * out - dy * across, y + dy * out + dx * across,
      w * span, h * span, angle + tilt, colour, 1);
  }

  // Only the broken basalt below the Citadel gates, not their spikes.
  // Keep one fragment on each bearing as the band advances.
  const rock = 'arena-la6/rim_8';
  if (frameInfo(rock) && !cutting(sink, x, y, .5 * span)) {
    sink.picture(rock, x, y, .76 * span, .54 * span, angle + Math.PI / 2, 0xffffff, 1, .5, .5);
  } else {
    // A low broken step tucked behind the taller slab.
    face(-.065, .205, .37, .32, .23, ink);
    face(-.065, .205, .24, .19, .23, 0x80716b);
    face(0, -.085, .55, .48, -.14, ink);
    face(0, -.085, .41, .34, -.14, 0x574945);
    face(-.1, -.15, .19, .13, -.14, 0x99857a);
  }
  // The outward fracture stays hot as its exposed face narrows.
  face(.115, -.1, .18, .31, -.14, 0xe66924);
  face(.16, -.11, .09, .24 - .13 * t, -.14, 0xffcd75);
}
