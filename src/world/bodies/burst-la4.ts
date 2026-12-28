import type { WorldSink } from '../../contracts/world';

// Broken dome: landing offset, loft, plate width, turn.
const shell = [
  [-.39, -.05, .23, .29, -1.1],
  [.18, -.22, .22, .24, 2.5],
  [.42, .06, .14, .18, .8],
  [-.09, .19, .11, .21, -2.6],
] as const;
const embers = [[-.31, -.43], [.04, -.56], [.43, -.29], [-.49, .18], [.23, .29]] as const;

export function burstLA4(sink: WorldSink, x: number, y: number, h: number, t: number, fade: number, tough: boolean): void {
  if (fade <= 0) return;
  const ink = 0x100d0e, crust = tough ? 0xddd7c6 : 0x393538, hot = tough ? 0xffffff : 0xff9a24;
  const spread = 1 - .72*(1-t)*(1-t), arc = 4*t*(1-t);
  for (const [u, v, lift, width, turn] of shell) {
    const px = x + h*u*spread, py = y + h*(v*spread - lift*arc - .15*(1-t));
    const w = h*width, a = turn*(.46 + t), c = Math.cos(a), s = Math.sin(a);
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
