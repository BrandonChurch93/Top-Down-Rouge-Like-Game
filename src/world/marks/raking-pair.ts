import type { WorldItem, WorldSink } from '../../contracts/world';
import { pickWord } from '../../data/index';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

// Each lock is a new sector with its own clock. Never predict a return
// stroke: the second lock can fail its range or escape check.
export function rakingPair(it: WorldItem, card: Card, sink: WorldSink): void {
  if (it.card !== 'Raking Pair, elite Swarmer' || it.kind !== 'hazard' || it.form !== 'live' ||
      it.seen || it.line || it.edges || card.kind !== 'wedge' || card.hole !== 0) return;
  const { liveAt, endAt } = it, { now } = sink;
  if (liveAt === undefined || endAt === undefined || now === undefined || !(now >= liveAt && now < endAt)) return;
  const { x, y, dir, half, r } = card;
  if (!(r > 0 && half > 0) || !Number.isFinite(x + y + dir + half + r)) return;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : Math.min(1, (now - liveAt) / (endAt - liveAt) * 1.4);
  const hand = pickWord('elite_boar_raider_weapon_hand') === 'right' ? 1 : -1;
  const side = Math.cos(dir) < 0 ? -hand : hand;
  const bearing = dir + side*half*.55*Math.cos(Math.PI*t);

  // EN27's broad, dark-backed cleaver and the single pale steel lip of
  // FX4-1. The heel recedes toward the socket, leaving a hooked toe.
  function bevel(inner: number, outer: number, offset: number, span: number, colour: number): void {
    sink.add('sector', x, y, outer*r, outer*r, bearing + side*offset*half, colour, 1, span*half, inner/outer);
  }
  const toe = bearing - side*.28*half;
  function point(length: number, width: number, colour: number): void {
    const d = (.88 - length/2)*r;
    sink.add('tri', x + d*Math.cos(toe), y + d*Math.sin(toe), length*r,
      Math.min(.12, .8*Math.tan(.14*Math.min(half, 1)))*width*r, toe + Math.PI, colour, 1);
  }
  bevel(.49, .94, .025, .35, 0x181319);
  point(.47, 1, 0x181319);
  bevel(.55, .88, .025, .29, 0x637185);
  bevel(.54, .69, .13, .18, 0x36303a);
  point(.36, .55, 0xc8a075);
  bevel(.79, .90, 0, .295, 0xe5eff9);
}
