import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const heap = 'walls-la1/block_heap_grit';
const stones = 'walls-la1/block_heap_stones';

// A broken Keep flagstone rides the front. Its lit face tips outward
// while the smaller half and a fleck of grit fall behind the break.
export function crestLA1(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  const dx = span * Math.cos(angle), dy = span * Math.sin(angle);
  const lift = 4 * t * (1 - t);
  const ink = 0x100d0a;
  function stone(u: number, v: number, w: number, h: number, tilt: number, colour: number): void {
    sink.add('box', x + u*dx - v*dy, y + u*dy + v*dx, span*w, span*h, angle + tilt, colour, 1);
  }

  const lip = .035 + .06 * lift;
  const grit = -.25 - .10 * t;
  // Even at full lift or trailing spin, offset + half-diagonal is < .48 span.
  // Leave any intersecting crest to the cuttable shapes below.
  const slab = sink.part && !cutting(sink, x, y, .48*span) && frameInfo(heap);
  const chip = slab && frameInfo(stones);
  if (sink.part && slab && slab.w === 94 && slab.h === 27 && chip && chip.w === 101 && chip.h === 35) {
    const draw = sink.part;
    const piece = (key: string, frame: { w: number; h: number }, left: number, top: number,
      w: number, h: number, u: number, v: number, scale: number, tilt: number) => {
      const cx = x + u*dx - v*dy, cy = y + u*dy + v*dx;
      const px = span*scale/w, hw = w*px/2, hh = h*px/2;
      draw(key, cx, cy, frame.w*px, frame.h*px, angle + tilt, 0xffffff, 1,
        (left+w/2)/frame.w, (top+h/2)/frame.h, false, cx-hw, cy-hh, cx+hw, cy+hh);
    };
    piece(heap, slab, 25, 0, 17, 13, lip, -.095, .48, Math.PI/2 - .24);
    piece(stones, chip, 67, 3, 12, 11, -.035, .20, .33, .46);
    piece(heap, slab, 49, 0, 6, 5, grit, -.10, .16, t + .35);
    return;
  }
  stone(lip, -.095, .39, .49, -.24, ink);
  stone(lip, -.095, .27, .36, -.24, 0x99775a);
  stone(lip + .078, -.115, .11, .36, -.24, 0xf2d9ad);
  stone(-.035, .20, .34, .27, .46, ink);
  stone(-.005, .215, .17, .15, .46, 0xc9aa80);
  stone(grit, -.10, .16, .14, t + .35, ink);
  stone(grit, -.10, .08, .07, t + .35, 0xe1c193);
}
