import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { headSurround } from './dive';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card, type Lay } from './shapes';

const queen = 'field-la7/enemy_la7_the_gloaming_queen';
const glass = { key: queen + '_phase2_strike', x: 194, y: 57, rx: 12, ry: 19 };
// On the standing painting the mirror sits lower, just above the fingers.
const standing = { key: queen, x: 191, y: 94, rx: 15, ry: 21 };

/** Glass rooted in the one damaging line. The core and crest belong to the parent. */
export function glassStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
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
  const tip = ribbon && !frameInfo(glass.key) ? standing : glass;
  const art = sink.part && frameInfo(tip.key);
  for (let i = 0; i < count; i++) {
    const along = start + inset + radius + i * step;
    const side = i % 2 ? -1 : 1;
    const ripple = timed ? Math.sin(2 * Math.PI * t - i * .8) : 0;
    const rise = ribbon ? 1 : Math.min(1, .55 + t * 6, .25 + (1 - t) * 9);
    const way = turn + side * (ribbon ? .6 : 1.23 + .2 * ripple);
    const x = card.x + ux * along, y = card.y + uy * along;
    const long = radius * 1.72 * rise, wide = radius * .73;
    if (sink.part && art && art.w === 206 && art.h === 320 && !cutting(sink, x, y, radius)) {
      // The pointed mirror above the Queen's grip. Align its diagonal
      // with the thorn and keep the entire crop inside the root's radius.
      const scale = long / (2 * Math.hypot(tip.rx, tip.ry));
      const dx = tip.rx * scale, dy = tip.ry * scale;
      sink.part(tip.key, x, y, art.w * scale, art.h * scale, way + 1.11, 0xffffff, 1,
        tip.x / art.w, tip.y / art.h, false, x - dx, y - dy, x + dx, y + dy);
      continue;
    }
    headSurround(dark, x, y, way, long, wide, w.surround);
    sink.add('tri', x, y, long, wide, way, 0x52777a, 1);
    const offset = side * wide * .17;
    sink.add('tri', x - Math.sin(way) * offset, y + Math.cos(way) * offset,
      long * .74, wide * .33, way, 0xc1b6a4, 1);
  }
}
