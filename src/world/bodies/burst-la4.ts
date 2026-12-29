import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';

// Broken dome: landing offset, loft, plate width, turn, then EN16-5
// shell bounds. Both tiers share the fissures above the legs and jaws.
const shell = [
  [-.39, -.05, .23, .29, -1.1, 44, 82, 84, 112],
  [.18, -.22, .22, .24, 2.5, 84, 58, 134, 92],
  [.42, .06, .14, .18, .8, 136, 67, 171, 101],
  [-.09, .19, .11, .21, -2.6, 78, 95, 117, 123],
] as const;
const embers = [[-.31, -.43], [.04, -.56], [.43, -.29], [-.49, .18], [.23, .29]] as const;

export function burstLA4(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, h: number, t: number, fade: number, tough: boolean): void {
  if (fade <= 0) return;
  const ink = 0x100d0e, crust = tough ? 0xddd7c6 : 0x393538, hot = tough ? 0xffffff : 0xff9a24;
  const spread = 1 - .72*(1-t)*(1-t), arc = 4*t*(1-t);
  const key = (tough ? 'field-la4-tough/' : 'field-la4/') + 'enemy_la4_cinder_scarab';
  const cut = sink.part && frameInfo(key);
  for (const [u, v, lift, width, turn, left, top, right, bottom] of shell) {
    const px = x + h*u*spread, py = y + h*(v*spread - lift*arc - .15*(1-t));
    const w = h*width, a = turn*(.46 + t), c = Math.cos(a), s = Math.sin(a);
    if (cut && cut.w === 192 && cut.h === 174 && sink.part) {
      const scale = .9*w / (right-left), dy = (bottom-top)*scale/2;
      sink.part(key, px, py, cut.w*scale, cut.h*scale, a, 0xffffff, fade,
        (left+right)/(2*cut.w), (top+bottom)/(2*cut.h), false,
        px-.45*w, py-dy, px+.45*w, py+dy);
      continue;
    }
    // Rounded outer lip, jagged broken edge and a fork of the exposed seam.
    sink.add('disc', px, py, .45*w, .35*w, a, ink, fade);
    sink.add('tri', px + .24*w*c, py + .24*w*s, .83*w, .66*w, a, ink, fade);
    sink.add('disc', px, py, .35*w, .25*w, a, crust, fade);
    sink.add('tri', px + .19*w*c, py + .19*w*s, .6*w, .38*w, a, hot, fade);
    sink.add('tri', px + .12*w*s, py - .12*w*c, .39*w, .14*w, a - 1.97, hot, fade);
  }
  for (const [u, v] of embers) {
    const px = x + h*u*spread, py = y + h*(v*spread - .18*(1-t));
    const a = Math.atan2(v, u) + Math.PI/2;
    sink.add('diamond', px, py, .105*h, .12*h, a, ink, fade);
    sink.add('diamond', px, py, .063*h, .08*h, a, tough ? hot : 0xffcf48, fade);
  }
}
