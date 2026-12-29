import type { PictureBend, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la4/enemy_la4_sand_khan_of_the_jackals_strike';
// The robe and legs show through the curve of the khopesh. Trace just
// the metal: source column, spine and edge rows, then their radial
// positions in the contact disc. The blade runs from heel to leading tip.
const blade = [
  [122, 194, 206, -.09, -.04],
  [135, 201, 214, .01, .13],
  [150, 207, 224, .08, .24],
  [166, 213, 232, .14, .30],
  [181, 217, 237, .15, .31],
  [195, 220, 239, .12, .28],
  [207, 219, 238, .05, .22],
  [218, 224, 237, .01, .13],
  [226, 224, 232, -.05, .03],
  [232, 221, 222, -.14, -.13],
] as const;
const hook: PictureBend = {
  from: 0, to: 0, dx: 0, dy: 0,
  pins: { columns: blade.length, points: ([0, 1] as const).flatMap(row =>
    blade.map(([col, top, bottom, inner, outer]) => {
      const u = col / 305, v = (row ? bottom : top) / 320;
      return { u, v, du: .5 + (col - 177) * .0076 - u, dv: .5 + (row ? outer : inner) - v };
    })) },
};

// The sweep carries the contact point. In its local frame the convex
// bronze edge faces away from the Khan and the leading point hooks back.
export function reaveLA4(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.max(0, Math.min(1, t));
  const turn = angle + .32 * (p - .5);
  const art = frameInfo(strike);
  if (art && art.w === 305 && art.h === 320 && !cutting(sink, x, y, span/2)) {
    sink.picture(strike, x, y, span, -span, turn + Math.PI/2, 0xffffff, 1, .5, .5, false, 0, hook);
    return;
  }
  const c = Math.cos(turn), s = Math.sin(turn);
  const ink = 0x502b19, bronze = 0xc47c39, bevel = 0xffdf9a;
  const arc = (outer: number, inner: number, half: number, colour: number) => {
    const r = outer * span;
    sink.add('sector', x - .15*span*c, y - .15*span*s, r, r, turn, colour, 1, half, inner/outer);
  };
  // Taper both ends rather than ending the cut with square radial caps.
  const end = (side: number, width: number, reach: number, colour: number) => {
    const u = .088, v = .289 * side;
    const du = -reach * (side > 0 ? .19 + .075*p : .16);
    const dv = reach * side * (side > 0 ? .127 : .161);
    const a = (u + du/2)*span, b = (v + dv/2)*span;
    sink.add('tri', x + a*c - b*s, y + a*s + b*c, Math.hypot(du, dv)*span,
      width*span, turn + Math.atan2(dv, du), colour, 1);
  };
  arc(.462, .292, .95, ink);
  for (const side of [-1, 1]) end(side, .169, 1, ink);
  arc(.438, .316, .925, bronze);
  for (const side of [-1, 1]) end(side, .116, .84, bronze);
  arc(.438, .404, .89, bevel);
  end(1, .038, .78, bevel);
}
