import type { WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/index';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const cage = 'field-la6/enemy_la6_the_ashen_monarch_phase3_open';

// Same grille as monarchSwing, without the live links. The crop's farthest
// corner is under 32 source pixels from its centre, even on a turned rake.
function censer(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, turn: number): void {
  if (!sink.part || !(r > 0)) return;
  const art = frameInfo(cage);
  if (art?.w !== 320 || art.h !== 166 || cutting(sink, x, y, r)) return;
  const rider = sink.riderBox?.();
  if (rider && x+r >= rider.x0 && x-r <= rider.x1 && y+r >= rider.y0 && y-r <= rider.y1) return;
  const u = r / 32;
  sink.part(cage, x, y, art.w*u, art.h*u, turn, 0xffffff, 1, 262/320, 139/166, false,
    x-20*u, y-24*u, x+20*u, y+24*u);
}

/** The two censer tells replace only the generic front, between wash and rim. */
export function ironTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.form !== 'tell' || it.seen === 'spent' || !Number.isFinite(it.t + card.x + card.y + card.r)) return false;
  const t = Math.max(0, Math.min(1, it.t));
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const band = w.surround + w.pale / 2;
  if (it.card === 'A2' && card.kind === 'wedge' && card.hole === 0) {
    const { x, y, dir, half, r } = card;
    if (!(half > 0 && half < Math.PI / 2 && Number.isFinite(dir))) return false;
    // The locked fan swings from dir-half to dir+half. Its weight must fit
    // whole at either end, including its shadow beside the straight edges.
    const weight = lordNumber('A2. Iron Thurible, The Ashen Monarch', 'ball_L') / 2;
    const at = r - inset - weight;
    const swing = half - Math.asin((weight + inset) / at);
    if (!(at > weight && swing > 0 && weight > 2 * band)) return false;
    const angle = dir - swing + 2 * swing * run;
    const start = dir - half + Math.asin(inset / (at - weight));
    const arc = (outer: number, inner: number, colour: number, strength: number) =>
      sink.add('sector', x, y, outer, outer, (start + angle) / 2, colour, strength,
        (angle - start) / 2, inner / outer);
    arc(at + weight, at - weight, n.palette.core, n.coreStrength);
    arc(at + band, at - band, n.edge, 1);
    arc(at + w.pale / 2, at - w.pale / 2, n.palette.bright, 1);
    const bx = x + at * Math.cos(angle), by = y + at * Math.sin(angle);
    sink.add('disc', bx, by, weight, weight, 0, n.edge, 1);
    const rim = weight - w.surround;
    sink.add('disc', bx, by, rim, rim, 0, n.palette.bright, 1);
    sink.add('disc', bx, by, rim - w.pale, rim - w.pale, 0, n.palette.core, 1);
    censer(sink, bx, by, rim - w.pale, 0);
    return true;
  }

  if (it.card !== 'A4' || card.kind !== 'lane' || !card.square) return false;
  const { turn, reach, len } = laneFrame(card);
  const length = len + 2 * reach - 2 * inset;
  // A wall can shorten the rectangle until both spine ends coincide.
  // Use the locked heading and the actual available reach, not the rider.
  const depth = lordNumber('A4. Rake the Furnace, The Ashen Monarch', 'depth_L');
  const radius = Math.min(depth / 2, card.r - inset, length / 3);
  if (!(radius > 1.5 * band && Number.isFinite(length + turn))) return false;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const from = inset - reach;
  const at = from + radius + run * (length - 2 * radius);
  const cx = card.x + ux * at, cy = card.y + uy * at;
  const mid = from + length / 2;
  sink.add('box', card.x + ux * mid, card.y + uy * mid, length, 2 * band, turn, n.edge, 1);
  sink.add('box', card.x + ux * mid, card.y + uy * mid, length - 2 * w.surround,
    w.pale, turn, n.palette.core, 1);
  sink.add('disc', cx, cy, radius, radius * .8, turn, n.edge, 1);
  // The tip glints on the leading half, leaving a dark heel; no damaging trail.
  const tip = radius - w.surround;
  sink.add('tri', cx + ux * tip * .18, cy + uy * tip * .18, tip * 1.5, tip, turn, n.palette.bright, 1);
  censer(sink, cx, cy, tip * .8, turn);
  return true;
}
