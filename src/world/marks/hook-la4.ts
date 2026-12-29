import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la4-giant-sand-skitterer/hook-strike-1';
const ink = 0x110e10, cobalt = 0x273d59, gold = 0xd89742, glint = 0xffda91;

// Mandible Shear: the sockets stay planted. Cross the two cutting edges
// early in the hit and leave the uncrossing to the body's recovery keys.
export function hookLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const c = Math.cos(angle)*span, s = Math.sin(angle)*span;
  const open = Math.max(0, 1 - 2*Math.max(0, t)) ** 2;
  const art = sink.part && !cutting(sink, x, y, span/2) && frameInfo(strike);
  for (const side of [-1, 1]) {
    const rootX = x - .294*c - side*.164*s, rootY = y - .294*s + side*.164*c;
    const bend = side*(.218 + .072*open);
    const dx = .49, dy = side*(.34*open - .21) - bend;
    const turn = angle + Math.atan2(dy, dx);
    const length = span*Math.hypot(dx, dy);
    const edge = (reach: number, width: number, colour: number) => {
      const u = -.20 + dx*reach/2, v = bend + dy*reach/2;
      sink.add('tri', x + u*c - v*s, y + u*s + v*c, length*reach, width*span, turn, colour, 1);
    };
    if (sink.part && art && art.w === 176 && art.h === 100) {
      // Lower mandible only, (140,61)..(159,70). Undo the tooth's own
      // slope so its cutting ridge follows the socket-to-tip line.
      const u = -.20 + dx/2, v = bend + dy/2;
      const px = x + u*c - v*s, py = y + u*s + v*c;
      const scale = length/19, half = 4.5*scale;
      sink.part(strike, px, py, art.w*scale, -side*art.h*scale, turn + side*.24,
        0xffffff, 1, 149.5/art.w, 65.5/art.h, false,
        px - length/2, py - half, px + length/2, py + half);
    } else {
      edge(1, .25, ink);
      edge(.88, .166, gold);
      edge(.67, .085, 0x80431f);
      edge(.57, .033, glint);
    }
    sink.add('disc', rootX, rootY, .137*span, .112*span, angle, ink, 1);
    sink.add('disc', rootX, rootY, .102*span, .078*span, angle, gold, 1);
    sink.add('disc', rootX - .018*c, rootY - .018*s, .076*span, .063*span, angle, cobalt, 1);
  }
}
