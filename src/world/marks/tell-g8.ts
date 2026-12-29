import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { arcLine, type Card, type Lay } from './shapes';
import { chevronStep, coneShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';

/** Last Court: the locked sector carries its strike count throughout the tell. */
export function courtTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  const count = it.strikeBeat;
  if (card.kind !== 'wedge' || (count !== 1 && count !== 2)) return false;
  const { x, y, dir, hole, r } = card;
  const around = w.pale + 2 * w.surround;
  // Reserve the second crescent's track before moving either, so the two never
  // merge at lock or run into the rim at full extension.
  const gap = Math.max(2 * around, (r - hole) * 0.12);
  const margin = Math.max(n.coneInsetL, w.dark + w.pale + around);
  const start = hole + margin + (count - 1) * gap;
  const stop = r - margin;
  const half = card.half - n.coneSideRad;
  if (!(hole > 0 && start < stop && half > 0 && half < Math.PI)) return false;

  const t = it.t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(it.t) : it.t;
  const front = start + coneShare(t) * (stop - start);
  // The bronze thorn cradling the glass in the wind-up. Use the very
  // same chords as the ink, leaving half the surround black on each side.
  // The bright count line still runs uninterrupted over the wood.
  const wand = 'field-la7/enemy_la7_the_gloaming_queen_phase3_tell';
  const art = sink.part && frameInfo(wand);
  const dark: Lay = (shape, px, py, length, width, turn) => {
    sink.add(shape, px, py, length, width, turn, n.edge, 1);
    if (!sink.part || art?.w !== 206 || art.h !== 320) return;
    const h = width - w.surround;
    if (cutting(sink, px, py, Math.hypot(length, h)/2)) return;
    sink.part(wand, px, py, art.w*length/39, art.h*h/13, turn, 0xffffff, 1,
      47.5/art.w, 50.5/art.h, false, px-length/2, py-h/2, px+length/2, py+h/2);
  };
  const pale: Lay = (shape, a, b, sx, sy, angle) => sink.add(shape, a, b, sx, sy, angle, n.palette.bright, 1);
  for (let i = 0; i < count; i++) {
    const radius = front - i * gap;
    arcLine(dark, x, y, radius, dir - half, dir + half, around, w.pale);
    arcLine(pale, x, y, radius, dir - half, dir + half, w.pale);
  }
  return true;
}
