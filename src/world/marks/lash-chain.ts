import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// EN3-2: open links alternate with links seen edge-on. This is the
// slack-free length behind the striking collar, not a second live lane.
export function lashChain(sink: WorldSink & Pick<PictureSink, 'part'>, x0: number, y0: number, x1: number, y1: number, width: number): void {
  const dx = x1 - x0, dy = y1 - y0;
  const length = Math.hypot(dx, dy);
  if (!(length > 0 && width > 0)) return;
  const angle = Math.atan2(dy, dx);
  const count = Math.min(10, Math.max(1, Math.round(length / (.48 * width))));
  // Neighbours interlock by a quarter pitch. Include both exposed ends
  // in the fit so even the first, single link stops at the collar.
  const pitch = length / (count + .25);
  const a = .625 * pitch, b = Math.min(.14 * width, .38 * pitch);
  const ink = 0x100d0b, iron = 0x817369;
  const key = 'fx-flail/chain';
  const art = sink.part && frameInfo(key);
  for (let i = 0; i < count; i++) {
    const u = (i + .625) / (count + .25);
    const x = x0 + dx*u, y = y0 + dy*u;
    const paint = sink.part && art?.w === 91 && art.h === 14 && !cutting(sink, x, y, Math.hypot(a, b));
    if (i % 2 === 0) {
      sink.add('annulus', x, y, a, b, angle, ink, 1, .32);
      // First open eye (0,1)..(14,13), inside the original ink.
      if (paint && sink.part) {
        const w = .84*a, h = .8*b;
        sink.part(key, x, y, 2*w*91/14, 2*h*14/12, angle, 0xffead6, 1,
          7/91, .5, false, x-w, y-h, x+w, y+h);
      } else sink.add('annulus', x, y, .84*a, .8*b, angle, iron, 1, .58);
    } else {
      sink.add('box', x, y, 2*a, .89*b, angle, ink, 1);
      // The neighbouring narrow eye stands upright on the sheet.
      if (paint && sink.part) {
        const w = .32*b, h = .86*a;
        sink.part(key, x, y, 2*w*91/9, 2*h, angle - Math.PI/2, 0xffead6, 1,
          19.5/91, .5, false, x-w, y-h, x+w, y+h);
      } else sink.add('box', x, y, 1.72*a, .4*b, angle, iron, 1);
    }
  }
}
