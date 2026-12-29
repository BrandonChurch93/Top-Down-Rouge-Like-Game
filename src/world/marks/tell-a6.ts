import type { WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { chevronStep, FUSE, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const heading = 'A6. Hung Chain, The Ashen Monarch';
const wind = ticksOf(enemyCardNumber(heading, 'Tell', 'time_s'));
const delay = ticksOf(lordNumber(heading, 'sweepOn_s'));

// Both hazards carry the disk's liveAt. Only the reverse fan waits for lance entry.
export function chainDelay(it: WorldItem): number {
  return it.lordMark && it.card === 'A6' && it.strikeBeat === 2 ? delay : 0;
}

export function chainShare(it: WorldItem, sink: WorldSink): number {
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const age = sink.now === undefined || it.liveAt === undefined ? 0 : Math.max(0, sink.now - it.liveAt);
  return Math.min(1, (wind * t + age) / (wind + delay));
}

/** Leave FX6-7 on the disk and the actual moving head on the live sweep.
 * Both tells receive the shared order notches after their front. */
export function chainTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.form !== 'tell' || it.strikeBeat !== 2 || card.kind !== 'wedge' || card.hole !== 0) return false;
  const { x, y, r, dir, half } = card;
  if (!(half > 0 && half < Math.PI / 2 && r > 0) || !Number.isFinite(x + y + dir + r)) return false;

  const share = chainShare(it, sink);
  const run = share < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(share) : share;

  const band = w.pale / 2 + w.surround;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const notchInner = r + n.outsetL - FUSE.insetL - w.pale * FUSE.cordOfPale / 2 - w.surround;
  const stop = Math.min(r - inset, notchInner - w.pale) - band;
  const start = Math.max(.2 * r, 2 * band + inset);
  const span = half - Math.max(n.coneSideRad, Math.asin(inset / (start - band)));
  if (!(stop > start && span * (start - band) > band)) return false;
  const at = start + (stop - start) * run;
  sink.add('sector', x, y, at + band, at + band, dir, n.edge, 1, span, (at - band) / (at + band));
  const outer = at + w.pale / 2;
  sink.add('sector', x, y, outer, outer, dir, n.palette.bright, 1,
    span - w.surround / (at - band), (at - w.pale / 2) / outer);
  return true;
}
