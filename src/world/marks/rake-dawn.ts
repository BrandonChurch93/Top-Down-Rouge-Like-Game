import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { pickWord } from '../../data/index';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { hookLA7 } from './hook-la7';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

const strike = 'field-la8/enemy_la8_marble_acolyte_strike';
// Below the guard: follow the notch rather than pulling the robe into
// the blade. Source left/right and row, then reach and half-width in the fan.
const edge = [
  [61, 71, 131, .425, .064], [64, 77, 144, .59, .064],
  [69, 79, 150, .66, .042], [67, 81, 154, .72, .064],
  [70, 81, 160, .773, .058], [79, 80, 166, .914, .004],
] as const;
const sword: PictureBend = {
  dx: 0, dy: 0, from: 0, to: 0,
  pins: { columns: 2, points: edge.flatMap(([left, right, row, reach, width]) =>
    [left, right].map((col, i) => {
      const u = col/88, v = row/192;
      return { u, v, du: .5 + (i ? width : -width)/.17 - u, dv: .5 + (reach - .68)/.54 - v };
    })) },
};

export function rakeDawn(it: WorldItem, card: Card, sink: WorldSink): void {
  const { contactLand, liveAt, endAt } = it, { now } = sink;
  if ((contactLand !== 'LA7' && contactLand !== 'LA8') || it.card !== 'Raking Pair, elite Swarmer' ||
      it.kind !== 'hazard' || it.form !== 'live' || it.seen || it.line || it.edges ||
      card.kind !== 'wedge' || card.hole !== 0 || liveAt === undefined || endAt === undefined ||
      now === undefined || !(now >= liveAt && now < endAt)) return;
  const { x, y, dir, half, r } = card;
  if (!(r > 0 && half > 0) || !Number.isFinite(x + y + dir + half + r)) return;

  // Follow the striking hand's snap on this lock only, including the mirrored pose.
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : Math.min(1, 1.4 * (now - liveAt) / (endAt - liveAt));
  const hand = pickWord('elite_boar_raider_weapon_hand') === 'right' ? 1 : -1;
  const side = Math.cos(dir) < 0 ? -hand : hand;
  const a = dir + side * half * Math.cos(Math.PI * t) * (contactLand === 'LA7' ? .38 : .52);
  const c = r * Math.cos(a), s = r * Math.sin(a);
  const fit = Math.min(1, half / (55 * Math.PI / 360));
  if (contactLand === 'LA7') {
    // Same open pruning hook as the giant Redcap, scaled to the smaller fan.
    hookLA7(sink, x + .71*c, y + .71*s, a, .48*r*fit, .5 + side*(.5 - t));
    return;
  }

  // Marble Acolyte: dark bronze fuller between a warm spine and an ivory edge.
  // The guard and hand already sit on the strike picture.
  function blade(width: number, offset: number, tip: number, colour: number): void {
    const v = side * offset * fit;
    sink.add('box', x + .59*c - v*s, y + .59*s + v*c, .36*r, width*r*fit, a, colour, 1);
    const u = .76 + tip/2;
    sink.add('tri', x + u*c - v*s, y + u*s + v*c, tip*r, width*r*fit, a, colour, 1);
  }
  blade(.17, 0, .19, 0x15121a);
  const art = frameInfo(strike);
  const px = x + .68*c, py = y + .68*s;
  if (art && art.w === 88 && art.h === 192 && !cutting(sink, px, py, .29*r)) {
    // The bright right edge of the downward strike faces the leading hand.
    sink.picture(strike, px, py, side*.17*r*fit, .54*r, a - Math.PI/2, 0xffffff, 1, .5, .5, false, 0, sword);
    return;
  }
  blade(.128, 0, .146, 0xd49a51);
  blade(.081, .006, .111, 0x67412a);
  blade(.032, -.05, .063, 0xffedbe);
}
