import type { WorldItem, WorldSink } from '../../contracts/world';
import { pickWord } from '../../data/index';
import { hookLA7 } from './hook-la7';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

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
  blade(.128, 0, .146, 0xd49a51);
  blade(.081, .006, .111, 0x67412a);
  blade(.032, -.05, .063, 0xffedbe);
}
