import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, diskShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const fang = 'props-la4/small';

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
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const crown = out.part && frameInfo(fang);
  for (const side of [-1, 1]) {
    for (const col of [-.4, 0, .4]) {
      const root = Math.sqrt(front * front - col * col) + .035;
      const tip = col === 0 ? .55 - .49 * p : .53 - .29 * p;
      const depth = (root - tip) * r;
      const cx = x + col * r, cy = y + side * (root + tip) * r / 2;
      const angle = -side * Math.PI / 2;
      sink.add('tri', cx, cy, depth, .36 * r, angle, n.edge, 1);
      sink.add('tri', cx, cy + side * depth * .05, depth * .72, .24 * r, angle, n.palette.bright, 1);
      // Inset the live obelisk's tapered crown. Leave the bright point,
      // flanks and root visible, and never pass a picture through a cut.
      const h = .52 * depth, hw = .085 * r;
      const point = cy - side * .15 * depth;
      if (out.part && crown?.w === 108 && crown.h === 195 && h > 0 &&
          !cutting(sink, cx, point + side*h/2, Math.max(hw, h/2))) {
        out.part(fang, cx, point, 2*hw*108/72, side*h*195/84, 0, 0xffffff, 1,
          50/108, 0, false, cx-hw, point + Math.min(0, side*h), cx+hw, point + Math.max(0, side*h));
      }
    }
  }
  return true;
}
