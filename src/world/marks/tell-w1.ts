import type { WorldItem, WorldSink } from '../../contracts/world';
import { CHEVRON, REDUCE_MOTION_BIT, chevronStep, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

// W1 is up to three separate flat-ended marks. Only the broad strip carries
// the travelling fork. Its two narrow continuations mark the antler points,
// not two more rushes. Either tip can be shorter than its own width at a wall.
export function antlerTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.card !== 'W1' || it.form !== 'tell' || it.seen === 'spent' ||
      card.kind !== 'lane' || !card.square) return false;

  const { len, turn, reach } = laneFrame(card);
  const length = len + 2 * reach;
  if (!(length > 0 && card.r > 0) || !Number.isFinite(length + turn + card.r)) return false;
  const tip = card.r < .45; // half-widths: .225 L tip, .9 L stem
  const radius = w.pale / 2 + w.surround;
  const inset = radius + Math.max(0, w.dark + w.pale - n.outsetL);
  const run = length - 2 * inset;
  const room = card.r - inset;
  // Suppress a false generic charge even if only the common wash and rim fit.
  if (run <= 0 || room <= 0) return true;
  const share = it.t > 0 ? Math.min(it.t, 1) : 0;
  const t = share < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(share) : share;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const x = card.x + (inset - reach) * ux;
  const y = card.y + (inset - reach) * uy;

  // End caps are discs, so a single radius of clearance suffices at every
  // bearing. No pixel of a tine is drawn in the other card or the notch.
  for (const dark of [true, false]) {
    const r = dark ? radius : w.pale / 2;
    const colour = dark ? n.edge : n.palette.bright;
    function line(a: number, b: number, c: number, d: number): void {
      const xx = x + ux*a - uy*b, yy = y + uy*a + ux*b;
      const dx = ux*(c-a) - uy*(d-b), dy = uy*(c-a) + ux*(d-b);
      sink.add('box', xx + dx/2, yy + dy/2, Math.hypot(dx, dy), 2*r, Math.atan2(dy, dx), colour, 1);
      sink.add('disc', xx, yy, r, r, 0, colour, 1);
      sink.add('disc', xx + dx, yy + dy, r, r, 0, colour, 1);
    }
    const arm = Math.min(CHEVRON.armL, room / (tip ? 1 : 3));
    const depth = Math.min(run * .48, arm * (CHEVRON.back + CHEVRON.tip));
    if (tip) {
      // The point stays at the actual cutoff. Its shaft knits back towards
      // the stem, so a fork-only lock still has timing without a third front.
      line((run - depth) * (1 - t), 0, run, 0);
      line(run - depth, -arm, run, 0);
      line(run - depth, arm, run, 0);
    } else {
      const front = 2 * depth + (run - 2 * depth) * t;
      for (const side of [-1, 1]) {
        const centre = side * 2 * arm;
        line(front - 2 * depth, 0, front, centre);
        line(front - depth, centre + side * arm, front, centre);
      }
    }
  }
  return true;
}
