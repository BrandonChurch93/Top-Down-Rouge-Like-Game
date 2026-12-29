import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const countess = 'field-la7/enemy_la7_armillary_countess_strike';

// The centre birth occupies 0–.25r; the two flank births can reach
// inward to .50r at any bearing. Snap the clasps between those limits.
export function snareCore(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1) || !Number.isFinite(x + y + r)) return;
  const snap = (1-t)**3;
  const art = sink.part && frameInfo(countess);
  const painted = art && art.w === 243 && art.h === 320 && !cutting(sink, x, y, .5*r);
  for (const turn of [-Math.PI/2, Math.PI/2]) {
    for (const wing of [-1, 1, 0]) {
      const a = turn + wing*(.43 + .24*snap);
      const reach = (wing ? .115 : .17)*r;
      const width = (wing ? .177 : .218)*r;
      const root = (.438 + .033*snap)*r;
      const c = Math.cos(a), s = Math.sin(a);
      if (painted && sink.part) {
        // Gown clasps (123,165)..(134,174) flank the armillary pearl.
        // Local down points inward; the outer corners stay below .50r.
        const cx = x + c*(root - reach/2), cy = y + s*(root - reach/2);
        const hw = (wing ? .068 : .061)*r, hh = reach/2;
        sink.part(countess, cx, cy, art.w*2*hw/(wing ? 11 : 17), art.h*2*hh/(wing ? 9 : 25),
          a + Math.PI/2, 0xffffff, 1, (wing ? 128.5 : 203.5)/art.w, (wing ? 169.5 : 206.5)/art.h,
          false, cx-hw, cy-hh, cx+hw, cy+hh);
        continue;
      }
      const face = (d: number, length: number, wide: number, colour: number) => {
        sink.add('tri', x + c*d, y + s*d, length, wide, a + Math.PI, colour, 1);
      };
      face(root - reach/2, reach, width, 0x1b1222);
      face(root - reach*.47, reach*.71, width*.69, wing ? 0xa67899 : 0xe7ded7);
      face(root - reach*.34, reach*.36, width*.38, wing ? 0xffedd5 : 0x664464);
    }
  }
}
