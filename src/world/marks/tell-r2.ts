import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { fill, laneFrame, type Card } from './shapes';

const archon = 'field-la8/enemy_la8_the_dawn_archon_strike';

/** Divide the Terrace supplies four independent lanes, each ordered centre to rim. */
export function divideTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.card !== 'R2' || it.form !== 'tell' || card.kind !== 'lane') return false;
  const { len, turn, reach } = laneFrame(card);
  const inset = w.dark + w.pale;
  const room = card.r - inset;
  const tile = room * 0.8;
  if (!(len > 0 && tile > 2 * w.surround + w.pale) || !Number.isFinite(len)) return false;

  // laneOf insets the two ends of the box. Bolt lines can still be painted as capsules:
  // only extend a tile into a rounded cap as far as its two outer corners fit.
  const extra = card.square ? reach - inset : Math.sqrt(room * room - tile * tile);
  const span = len + 2 * extra;
  const count = Math.round(span / (2 * room));
  if (!Number.isFinite(count) || count < 2) return false;
  const pitch = span / count;
  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const c = Math.cos(turn), s = Math.sin(turn);
  const box = (at: number, length: number, half: number, colour: number): void =>
    sink.add('box', card.x + c * at, card.y + s * at, length, 2 * half, turn, colour, 1);

  // All four rays ignite in full together. Never clear behind a tile or open gaps
  // between stones: the uninterrupted bed and the caller's wash and rim stay put.
  fill((shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.palette.core, n.coreStrength), card, -inset);
  const edge = w.surround;
  const lip = w.pale + 2 * edge;
  // Carry the live ray's halo stone at one fixed scale. Keep it on the
  // previous tile until the next has room behind its bright leading lip.
  const unit = Math.min((pitch - 3*edge - lip) * .72 / 23, (tile - edge) / 12);
  let lead: number | undefined;
  for (let i = 0; i < count; i++) {
    const start = i * pitch - extra + edge;
    const length = Math.min(pitch, span * p - i * pitch) - 2 * edge;
    if (length <= lip) break;
    box(start + length / 2, length, tile, n.edge);
    box(start + length / 2, length - 2 * edge, tile - edge, n.palette.core);
    box(start + length - lip / 2, lip, tile * 0.65, n.edge);
    box(start + length - lip / 2, w.pale, tile * 0.65 - edge, n.palette.bright);
    if (length - lip - edge >= 23*unit) lead = start + length - lip - 11.5*unit;
  }
  if (lead === undefined || !(unit > 0) || !sink.part || it.seen === 'spent') return true;
  const art = frameInfo(archon);
  if (art?.w !== 189 || art.h !== 320) return true;
  const x = card.x + c*lead, y = card.y + s*lead;
  const pad = 13*unit; // half-diagonal of the 12 by 23 setting, rounded up
  const rider = sink.riderBox?.();
  if (rider && x+pad >= rider.x0 && x-pad <= rider.x1 && y+pad >= rider.y0 && y-pad <= rider.y1) return true;
  if (!cutting(sink, x, y, pad)) {
    sink.part(archon, x, y, art.w*unit, art.h*unit, turn - Math.PI/2, 0xffffff, 1,
      103/art.w, 43.5/art.h, false, x-6*unit, y-11.5*unit, x+6*unit, y+11.5*unit);
  }
  return true;
}
