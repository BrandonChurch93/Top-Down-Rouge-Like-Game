import type { WorldSink } from '../../contracts/world';

/** A split piece of Highdawn paving lifted by the live band. Local u points
 * outward; the caller owns travel, placement and the compass gaps. */
export function crestLA8(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0)) return;
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const lift = 4 * t * (1 - t);
  const stone = (u: number, v: number, w: number, h: number, turn: number, colour: number): void =>
    sink.add('box', x + c*u - s*v, y + s*u + c*v, span*w, span*h, angle + turn, colour, 1);
  const high = .03 + .064 * lift, low = -.066 - .03 * lift;
  stone(high, -.17, .46, .36, .18, 0x000000);
  stone(high, -.17, .34, .25, .18, 0x687388);
  stone(high + .125, -.147, .082, .25, .18, 0xfff1d6);
  stone(high - .025, -.17, .064, .248, -.23, 0xf3bc51);
  stone(low, .18, .37, .295, -.24, 0x000000);
  stone(low, .18, .255, .19, -.24, 0x99a4b7);
  stone(low + .058, .166, .086, .19, -.24, 0xffd16a);
}
