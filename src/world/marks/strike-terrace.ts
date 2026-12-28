import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const ink = 0x151421;
const gold = 0xd69b42;
const ivory = 0xfff2c9;

/** Ground layer for the Archon's thrust and cross. Never infer a ray from a sibling. */
export function terraceStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.mark !== 'boltLine' || card.kind !== 'lane' || (it.card !== 'R1' && it.card !== 'R2')) return;
  const point = it.card === 'R1';
  let x, y, half, wide, turn;
  if (it.liveBox) {
    const b = it.liveBox;
    x = b.x;
    y = b.y;
    half = Math.hypot(b.hx, b.hy);
    wide = b.w;
    turn = Math.atan2(b.hy, b.hx);
  } else {
    // Whole lines have no liveBox. Only Divide the Terrace lights the full print.
    if (point || !card.square) return;
    const frame = laneFrame(card);
    x = (card.x + card.x2) / 2;
    y = (card.y + card.y2) / 2;
    half = frame.len / 2 + frame.reach;
    wide = card.r;
    turn = frame.turn;
  }
  if (!(half > 0 && wide > 0) || !Number.isFinite(x + y + half + wide + turn)) return;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const shape = (kind: 'tri' | 'box', at: number, length: number, width: number, colour: number, reverse = false) =>
    sink.add(kind, x + ux * at, y + uy * at, length, width, turn + (reverse ? Math.PI : 0), colour, 1);

  if (point) {
    // The first slice is shorter than the blade. Grow both bevels with it;
    // the spear never trails behind the only box which can hit the rider.
    const blade = Math.min(wide * 1.18, half * 2.5);
    shape('tri', 0, half * 1.86, blade, ink);
    shape('tri', -half * .06, half * 1.56, blade * .74, gold);
    shape('tri', -half * .04, half * 1.44, blade * .38, ivory);
    shape('tri', -half * .62, half * .54, blade * .22, ink, true);
    return;
  }

  // A narrow inlaid thread and pointed gold settings, all on at once. Leave
  // the danger ground visible down both sides, even in the rotated cross.
  const span = half - Math.max(w.point, w.dark + w.pale - n.outsetL);
  const ray = Math.min(wide * .46, Math.max(w.pale * 3, .14));
  if (!(span > wide && ray > 0)) return;
  shape('box', 0, span * 2, ray, ink);
  shape('box', 0, span * 2 - ray, ray * .62, gold);
  shape('box', 0, span * 2 - ray, ray * .29, ivory);
  for (const fraction of [-.72, 0, .72]) {
    const at = fraction * span;
    const length = Math.min(wide * .85, span * .25);
    for (const sign of [-1, 1]) {
      shape('tri', at + sign * length * .5, length, wide * 1.08, ink, sign < 0);
      shape('tri', at + sign * length * .38, length * .76, wide * .75, gold, sign < 0);
      shape('tri', at + sign * length * .25, length * .5, wide * .42, ivory, sign < 0);
    }
  }
}
