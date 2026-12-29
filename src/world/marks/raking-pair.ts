import type { WorldItem, WorldSink } from '../../contracts/world';
import { pickWord } from '../../data/index';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

const cleaver = 'body-la1-boar-raider-elite/strike-1';
const claws = 'field-la2-tough/enemy_la2_briar_thrall_strike';

// Each lock is a new sector with its own clock. Never predict a return
// stroke: the second lock can fail its range or escape check.
export function rakingPair(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  if (it.card !== 'Raking Pair, elite Swarmer' || it.kind !== 'hazard' || it.form !== 'live' ||
      it.seen || it.line || it.edges || card.kind !== 'wedge' || card.hole !== 0) return;
  const { liveAt, endAt } = it, { now } = sink;
  if (liveAt === undefined || endAt === undefined || now === undefined || !(now >= liveAt && now < endAt)) return;
  const { x, y, dir, half, r } = card;
  if (!(r > 0 && half > 0) || !Number.isFinite(x + y + dir + half + r)) return;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : Math.min(1, (now - liveAt) / (endAt - liveAt) * 1.4);
  if (it.contactLand === 'LA2') {
    // EN12: both gnarled hands rake inward on each lock. Keep the
    // shorter outer talons behind the long, pale inner ones.
    const open = (1-t)**2;
    const art = sink.part && frameInfo(claws);
    const painted = art && art.w === 192 && art.h === 179 && !cutting(sink, x, y, r);
    for (const side of [-1, 1]) {
      const knuckle = dir + side*half*(.38 + .12*open);
      const base = (.54 - .12*open)*r;
      sink.add('sector', x, y, base, base, knuckle, 0x170f0c, 1, half*.32, .55);
      sink.add('sector', x, y, base*.96, base*.96, knuckle, 0x865734, 1, half*.23, .65);
      if (painted && sink.part) {
        // The lower fingers hang down on the strike key. Keep the crop
        // inside the fan even at the narrower root of each hand.
        const length = .45 * r, breadth = Math.min(.28 * r, .8 * base * half);
        const d = .84 * base + length / 2;
        const cx = x + d * Math.cos(knuckle), cy = y + d * Math.sin(knuckle);
        sink.part(claws, cx, cy, art.w * breadth / 30, art.h * length / 31,
          knuckle - Math.PI / 2, 0xffffff, 1, 166 / art.w, 126.5 / art.h, false,
          cx - breadth / 2, cy - length / 2, cx + breadth / 2, cy + length / 2);
        continue;
      }
      for (const outer of [false, true]) {
        const turn = knuckle + side*half*(outer ? .17 : -.17);
        const length = (outer ? .33 : .45)*r;
        const width = Math.min(.135*r, base*.48*Math.min(half, .5));
        const d = base*.84 + length/2;
        const px = x + d*Math.cos(turn), py = y + d*Math.sin(turn);
        sink.add('tri', px, py, length, width, turn, 0x170f0c, 1);
        sink.add('tri', px, py, length*.73, width*.57, turn, outer ? 0xc09661 : 0xf2d6ae, 1);
      }
    }
    return;
  }
  const hand = pickWord('elite_boar_raider_weapon_hand') === 'right' ? 1 : -1;
  const side = Math.cos(dir) < 0 ? -hand : hand;
  const bearing = dir + side*half*.55*Math.cos(Math.PI*t);
  const art = sink.part && frameInfo(cleaver);
  if (sink.part && art && art.w === 103 && art.h === 136 && !cutting(sink, x, y, r)) {
    // The upright blade ends just above the fist; keep its black rim.
    const length = .4 * r, breadth = Math.min(.245, .46 * half) * r;
    const cx = x + .73 * r * Math.cos(bearing), cy = y + .73 * r * Math.sin(bearing);
    sink.part(cleaver, cx, cy, art.w * breadth / 22, art.h * length / 34,
      bearing + Math.PI / 2, 0xffffff, 1, 92 / art.w, 17 / art.h, false,
      cx - breadth / 2, cy - length / 2, cx + breadth / 2, cy + length / 2);
    return;
  }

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
