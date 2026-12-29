import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { chevronStep, FUSE, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const heading = 'A6. Hung Chain, The Ashen Monarch';
const wind = ticksOf(enemyCardNumber(heading, 'Tell', 'time_s'));
const delay = ticksOf(lordNumber(heading, 'sweepOn_s'));
const cage = 'field-la6/enemy_la6_the_ashen_monarch_phase3_open';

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
export function chainTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.form === 'tell' && it.strikeBeat === 1 && card.kind === 'round') {
    if (!it.lordMark || it.card !== 'A6' || it.seen === 'spent' || card.hole || it.hole || it.cut?.length || !sink.part) return false;
    const bowl = frameInfo(cage);
    if (!bowl || bowl.w !== 320 || bowl.h !== 166) return false;
    // Drop to the live censer's exact seat and scale on the disk clock,
    // never the delayed sweep. Keep the whole descent clear of the rider.
    const { x, y, r } = card;
    const s = Math.min(.82*r, r + n.outsetL - w.dark - w.pale - w.surround);
    if (!(s > 0) || !Number.isFinite(x + y + s + it.t) || cutting(sink, x, y, .7*s)) return false;
    const rider = sink.riderBox?.();
    if (rider && x + .5*s >= rider.x0 && x - .5*s <= rider.x1 &&
        y + .5*s >= rider.y0 && y - .7*s <= rider.y1) return false;
    const scale = s/80;
    const cy = it.flags & REDUCE_MOTION_BIT ? y : y - .3*s*(1 - Math.max(0, Math.min(1, it.t)));
    sink.part(cage, x, cy, bowl.w*scale, bowl.h*scale, 0, 0xffffff, 1,
      262/bowl.w, 139/bowl.h, false, x-20*scale, cy-24*scale, x+20*scale, cy+24*scale);
    // The shared landing front still draws over the iron.
    return false;
  }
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
