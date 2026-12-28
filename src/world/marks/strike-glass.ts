import type { WorldItem, WorldSink } from '../../contracts/world';
import { headSurround } from './dive';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card, type Lay } from './shapes';

/** Glass rooted in the one damaging line. The core and crest belong to the parent. */
export function glassStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent'
    || it.line || it.edges || it.pale !== undefined || card.kind !== 'lane' || !card.square
    || (it.card !== 'G2' && it.card !== 'G6')) return;
  const ribbon = it.card === 'G2';
  // The scene omits liveBox for a whole line (including G2's final hold).
  // Project the actual contact onto the printed lane, never extrapolate by time.
  const { len, turn, reach } = laneFrame(card);
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const box = it.liveBox;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL) + w.surround;
  let start = -reach, end = len + reach, width = card.r;
  if (box) {
    const x = box.x - card.x, y = box.y - card.y;
    const mid = x * ux + y * uy;
    const half = Math.abs(box.hx * ux + box.hy * uy);
    if (Math.abs(box.hy * ux - box.hx * uy) > 1e-6) return;
    if (mid - half > start + 1e-8) start = mid - half;
    end = Math.min(end, mid + half);
    const shift = Math.abs(y * ux - x * uy);
    width = Math.min(width, box.w - (shift > 1e-8 ? shift : 0));
  }
  const room = width - inset;
  if (!(room > .12 && end - start > 2 * inset) || !Number.isFinite(end - start + room)) return;
  const timed = !ribbon && !(it.flags & REDUCE_MOTION_BIT) && sink.now !== undefined
    && it.liveAt !== undefined && it.endAt !== undefined && it.endAt > it.liveAt;
  const t = timed ? Math.max(0, Math.min(1, (sink.now! - it.liveAt!) / (it.endAt! - it.liveAt!))) : .5;
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  // A single alternating comb of silver-bark tips with a smoked teal facet.
  // Root spacing never depends on the moving end: traversed points stay put.
  const step = ribbon ? .66 : .55;
  const radius = Math.min(room * .88, step * .42);
  const count = 1 + Math.floor((end - start - 2 * (inset + radius)) / step);
  for (let i = 0; i < count; i++) {
    const along = start + inset + radius + i * step;
    const side = i % 2 ? -1 : 1;
    const ripple = timed ? Math.sin(2 * Math.PI * t - i * .8) : 0;
    const rise = ribbon ? 1 : Math.min(1, .55 + t * 6, .25 + (1 - t) * 9);
    const way = turn + side * (ribbon ? .6 : 1.23 + .2 * ripple);
    const x = card.x + ux * along, y = card.y + uy * along;
    const long = radius * 1.72 * rise, wide = radius * .73;
    headSurround(dark, x, y, way, long, wide, w.surround);
    sink.add('tri', x, y, long, wide, way, 0x52777a, 1);
    const offset = side * wide * .17;
    sink.add('tri', x - Math.sin(way) * offset, y + Math.cos(way) * offset,
      long * .74, wide * .33, way, 0xc1b6a4, 1);
  }
}
