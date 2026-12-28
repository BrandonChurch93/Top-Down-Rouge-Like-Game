import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, diskShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

export function jawTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (!it.lordMark || it.card !== 'D4' || it.kind !== 'hazard' || it.form !== 'tell' ||
      it.seen === 'spent' || it.edges || it.line || card.kind !== 'round' || card.hole !== 0) return false;
  const { x, y } = card;
  const r = Math.min(card.r, card.r + n.outsetL - w.dark - w.pale);
  const half = w.pale / 2 + w.surround;
  if (!(r > 6 * half) || !Number.isFinite(x + y + r)) return false;
  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) ? chevronStep(t) : t;
  // Run the disk fill inward to the roots of the fangs. The parent keeps
  // the entire landing washed and its short edge fixed, even beside D6.
  const front = .80 - .30 * diskShare(p);
  const radius = r * front;
  sink.add('annulus', x, y, r, r, 0, n.palette.core, n.coreStrength, front);
  for (const span of [half, w.pale / 2]) {
    const outer = radius + span;
    sink.add('annulus', x, y, outer, outer, 0, span === half ? n.edge : n.palette.bright,
      1, (radius - span) / outer);
  }

  // Same three columns and bite axis as cryptStrike. Only the live
  // painter joins the middle pair; the outside teeth trail the snap.
  for (const side of [-1, 1]) {
    for (const col of [-.4, 0, .4]) {
      const root = Math.sqrt(front * front - col * col) + .035;
      const tip = col === 0 ? .55 - .49 * p : .53 - .29 * p;
      const depth = (root - tip) * r;
      const cx = x + col * r, cy = y + side * (root + tip) * r / 2;
      const angle = -side * Math.PI / 2;
      sink.add('tri', cx, cy, depth, .36 * r, angle, n.edge, 1);
      sink.add('tri', cx, cy + side * depth * .05, depth * .72, .24 * r, angle, n.palette.bright, 1);
    }
  }
  return true;
}
