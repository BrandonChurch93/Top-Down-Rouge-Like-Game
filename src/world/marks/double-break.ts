import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import { laneFrame, type Card } from './shapes';

// Broken ground, exposed face, cut edge and the underside of the raised back.
const rind: Record<string, readonly [number, number, number, number]> = {
  LA2: [0x2d201b, 0x885335, 0xd6ab70, 0x4a3528],
  LA3: [0x182725, 0x635638, 0xbbac72, 0x354348],
  LA4: [0x48321d, 0xc48a46, 0xffda8a, 0x234143],
  LA5: [0x162337, 0x6097b6, 0xdafaff, 0x344662],
};

/** The regional strike sprite owns the head. Break the crust out from under
 * its feet along the locked strip, not along the travelling underground wake. */
export function doubleBreak(it: WorldItem, card: Card, sink: WorldSink): void {
  const { liveAt, endAt, contactLand } = it, now = sink.now;
  const creeper = contactLand === 'LA2' && it.card === 'Double Break, elite Burrower';
  if ((!creeper && it.card !== 'Erupt, Burrower') || it.kind !== 'hazard' || it.form !== 'live' ||
      it.mark !== 'fissure' || it.seen || it.line || it.edges || it.lordMark ||
      card.kind !== 'lane' || !card.square || !contactLand ||
      liveAt === undefined || endAt === undefined || now === undefined || !(now >= liveAt && now < endAt)) return;
  const colours = rind[contactLand];
  if (!colours) return;
  const [dark, face, lip, back] = colours;
  const { len, reach, turn } = laneFrame(card);
  const depth = len + 2 * reach, unit = Math.min(card.r, depth * .18);
  const x = (card.x + card.x2) / 2, y = (card.y + card.y2) / 2;
  if (!(unit > 0) || !Number.isFinite(depth + unit + turn + x + y)) return;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  const c = Math.cos(turn), s = Math.sin(turn);
  function flake(u: number, v: number, l: number, w: number, lean: number, ink: number) {
    sink.add('tri', x + c*u - s*v, y + s*u + c*v, l, w, turn + lean, ink, 1);
  }

  // Both lips split on contact. Only the loose spalls travel; the outcrop
  // behind them folds down as the forefeet catch.
  for (const side of [-1, 1]) {
    flake(-.06*depth, 0, .78*depth, .63*unit, side < 0 ? Math.PI : 0, dark);
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5)*.20*depth + side*.07*unit;
      const lift = Math.max(0, 1 - Math.abs(t - .24 - i*.14)*2.8);
      const v = side*unit*(.21 + .14*lift);
      const lean = side*(.24 + .14*(i % 2) + .27*lift);
      flake(u, v, unit*1.16, unit*.47, lean, dark);
      flake(u, v, unit*.98, unit*.32, lean, face);
      flake(u - .15*unit, v - side*.09*unit, .66*unit, .11*unit, lean, lip);
      const shard = unit*(.10 + .32*lift);
      flake(u + unit*.31, side*unit*(.39 + .22*lift), shard, shard*.54, side*(.7 + lift), i % 2 ? face : lip);
    }
    // Paired digging talons on the clawed bodies; a saw of plates on the ice worm.
    const ice = contactLand === 'LA5';
    for (let j = 0; j < (ice ? 4 : 2); j++) {
      const u = -.25*depth + j*.54*unit;
      const v = side*unit*(.37 - .18*t);
      const lean = side*(ice ? 1.96 : .72 - .38*t);
      flake(u, v, .96*unit, .46*unit, lean, back);
      flake(u, v, .73*unit, .19*unit, lean, lip);
    }
  }
}
