import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { headSurround } from './dive';
import { chevronStep, REDUCE_MOTION_BIT, SHOCK_TICKS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';

/** Bellows Close: both beats are legible at lock, even when the arrows stand still. */
export function bellowsTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  const rows = it.strikeBeat;
  if (it.card !== 'A3' || it.form !== 'tell' || card.kind !== 'round' || !(card.hole > 0)
    || (rows !== 1 && rows !== 2) || !Number.isFinite(card.x + card.y + card.r + card.hole + it.t)) return false;

  const { headLongL: long, headAcrossL: across, stepDeg } = SHOCK_TICKS;
  const half = w.pale / 2 + w.surround;
  const gap = 2 * half + w.pale;
  // Even the back corners of the arrows and both outlines stay inside the
  // original band, not in the margin added for the rider's hurt circle.
  const pad = Math.max(Math.hypot(long, across) / 2 + w.surround, (rows - 1) * gap / 2 + half);
  const travel = card.r - card.hole - 2 * pad;
  if (!(travel > 0)) return false;
  const t = Math.min(1, Math.max(0, it.t));
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) ? chevronStep(t) : t;
  const radius = card.r - pad - run * travel;
  // Reserve a gap in each stripe for an arrow. Fit the count at the
  // smallest radius so no arrow pops out as the ring contracts.
  const minStep = Math.max(stepDeg * Math.PI / 180, 2 * (across + 2 * w.surround) / card.hole);
  const count = Math.floor(2 * Math.PI / minStep);
  if (count < 3) return false;
  const step = 2 * Math.PI / count;
  // The live smelter's lower fork, dim beneath the countdown. Use the
  // leading stripe only; never join the two rows into a solid ring.
  const fire = 'fx-steel/spark-1';
  const art = sink.part && frameInfo(fire);
  if (sink.part && art?.w === 163 && art.h === 139) {
    const lead = radius - (rows - 1) * gap / 2;
    const size = Math.min(pad - (rows - 1) * gap / 2, lead * Math.sin(step / 4));
    const rider = sink.riderBox?.();
    for (let i = 0; i < count; i++) {
      const a = (i + .5) * step - Math.PI / 2;
      const x = card.x + lead * Math.cos(a), y = card.y + lead * Math.sin(a);
      if (rider && x+size >= rider.x0 && x-size <= rider.x1 && y+size >= rider.y0 && y-size <= rider.y1) continue;
      if (cutting(sink, x, y, size)) continue;
      const lean = i % 2 ? -1 : 1, scale = size / 37;
      sink.part(fire, x, y, art.w*scale, lean*art.h*scale, a + lean*.56, 0xffffff, .68,
        28/art.w, 100/art.h, false, x-28*scale, y-23*scale, x+28*scale, y+23*scale);
    }
  }
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  for (let i = 0; i < count; i++) {
    const a = i * step - Math.PI / 2;
    const x = card.x + radius * Math.cos(a), y = card.y + radius * Math.sin(a);
    headSurround(dark, x, y, a + Math.PI, long, across, w.surround);
    sink.add('tri', x, y, long, across, a + Math.PI, n.palette.bright, 1);
    for (let row = 0; row < rows; row++) {
      const mid = radius + (row - (rows - 1) / 2) * gap;
      const span = step / 4;
      sink.add('sector', card.x, card.y, mid + half, mid + half, a + step / 2,
        n.edge, 1, span, (mid - half) / (mid + half));
      const outer = mid + w.pale / 2;
      sink.add('sector', card.x, card.y, outer, outer, a + step / 2,
        n.palette.bright, 1, span - w.surround / mid, (mid - w.pale / 2) / outer);
    }
  }
  return true;
}
