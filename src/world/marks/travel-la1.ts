import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';

type Front = WorldSink & Pick<PictureSink, 'part'>;
const claw = 'body-la1-battlement-gargoyle/swoop-strike-1';
const tusk = 'body-la1-fox-plunder-rider/gore-strike-1';
// Follow the taper of the near tusk, excluding the cheek and the far tooth.
const ivory = [[148,101,152,104], [145,104,152,107], [144,107,153,113]] as const;

// Keep both axes in fractions of the live box. Turning individual claws
// off-axis would carry their wide roots over a clipped first step.
function contact(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (shape: 'tri' | 'disc', u: number, v: number, d: number, w: number, colour: number) => {
    sink.add(shape, x + u*depth*c - v*width*s, y + u*depth*s + v*width*c,
      d*depth, w*width, angle, colour, 1);
  };
}

const ink = 0x100e0c;

/** EN5-1: paired stone claws, the long inner toe reaching past the outer. */
export function swoopLA1(sink: Front, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  const reach = .10 * t * (1-t);
  // Keep the cut fallback for a hole through the centre. At the rim the
  // outside foot can cross the wall while its partner is entirely in play.
  const px = Math.min(.76*depth/49, .40*width/34);
  const art = sink.part && depth >= .4 && width >= .6 && !cutting(sink, x, y, px/2) && frameInfo(claw);
  const u = (.09 + reach)*depth, c = Math.cos(angle), s = Math.sin(angle);
  const part = contact(sink, x, y, angle, depth, width);
  for (const side of [-1, 1]) {
    if (sink.part && art && art.w === 216 && art.h === 96) {
      // One outstretched foot (166,62)..(215,96), mirrored across the lane.
      const v = side*.29*width, cx = x + u*c - v*s, cy = y + u*s + v*c;
      if (!cuttingCrop(sink, cx, cy, 24.5*px, 17*px, angle)) {
        sink.part(claw, cx, cy, art.w*px, -side*art.h*px, angle, 0xffffff, 1,
          190.5/art.w, 79/art.h, false, cx-24.5*px, cy-17*px, cx+24.5*px, cy+17*px);
        continue;
      }
    }
    part('tri', -.01 + reach, side*.405, .51, .116, ink);
    part('tri', -.04 + reach, side*.405, .34, .064, 0xaaa47c);
    part('tri', .09 + reach, side*.30, .73, .144, ink);
    part('tri', .06 + reach, side*.30, .55, .088, 0xd5ccaa);
  }
}

/** EN5-3: the boar's ivory points turn out from broad, ochre roots. */
export function goreLA1(sink: Front, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  const art = sink.part && depth >= .4 && width >= .6 && !cutting(sink, x, y, Math.hypot(depth,width)/2) && frameInfo(tusk);
  if (sink.part && art && art.w === 188 && art.h === 142) {
    const px = Math.min(.68*depth/12, .32*width/9);
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const side of [-1, 1]) {
      for (const [l, top, r, bottom] of ivory) {
        const ax = (l+r)/2, ay = (top+bottom)/2;
        const u = .135*depth + (107-ay)*px;
        const v = side*((.30 + .023*t)*width + (ax-148.5)*px);
        const cx = x + u*c - v*s, cy = y + u*s + v*c;
        const hw = (r-l)*px/2, hh = (bottom-top)*px/2;
        sink.part(tusk, cx, cy, side*art.w*px, art.h*px, angle + Math.PI/2,
          0xffffff, 1, ax/art.w, ay/art.h, false, cx-hw, cy-hh, cx+hw, cy+hh);
      }
    }
    return;
  }
  const part = contact(sink, x, y, angle, depth, width);
  for (const side of [-1, 1]) {
    const v = side * (.345 + .023*t);
    part('disc', -.14, side*.31, .225, .096, ink);
    part('tri', .135, v, .68, .204, ink);
    part('disc', -.14, side*.31, .155, .058, 0xb48250);
    part('tri', .095, v, .51, .119, 0xffe4b3);
  }
}
