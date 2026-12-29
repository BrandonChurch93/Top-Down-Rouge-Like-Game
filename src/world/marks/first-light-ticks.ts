import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** R6: one row of rays or two rows of hollow notches. The second clock
 * stays at zero throughout preview and runs for the actual handover. */
export function firstLightTicks(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  const beat = it.strikeBeat;
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'R6' || it.form !== 'tell' || it.seen === 'spent'
    || (beat !== 1 && beat !== 2) || card.kind !== 'wedge' || !(card.hole > 0)) return;
  const line = Math.max(.035, w.pale);
  const edge = w.surround;
  const wide = Math.max(.135, 1.9 * line + 2 * edge);
  const long = wide * 1.45;
  const step = 2 * long + .12;
  const pad = long + Math.max(.08, w.dark + w.pale - n.outsetL);
  const start = card.hole + pad;
  const travel = card.r - pad - start - (beat - 1) * step;
  // The first sweep's wash grows across both shared rays. Keep even the
  // outermost hollow notch on unfilled marble, not inside that live wash.
  // Use the starting radius so both rows keep their bearings at handover.
  const sidePad = beat === 2 ? Math.max(pad, n.outsetL + long + w.dark) : pad;
  const span = card.half - Math.asin(sidePad / start);
  if (!(travel > 0 && span > 0) || !Number.isFinite(card.x + card.y + card.dir + span + travel)) return;
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const progress = (it.flags & REDUCE_MOTION_BIT) && t < 1 ? chevronStep(t) : t;
  const count = Math.min(7, Math.floor(2 * span * start / (2 * wide + .12)) + 1);
  for (let i = 0; i < count; i++) {
    const a = card.dir + (count === 1 ? 0 : span * (2 * i / (count - 1) - 1));
    for (let row = 0; row < beat; row++) {
      const radius = start + progress * travel + row * step;
      const x = card.x + radius * Math.cos(a), y = card.y + radius * Math.sin(a);
      if (beat === 1) {
        // Point out of the refuge even at a held Reduce Motion step.
        // Both layers share the radial centre and the same outward tip axis.
        sink.add('tri', x, y, 1.32 * long, 1.5 * wide, a, n.edge, 1);
        sink.add('tri', x, y, long, wide - edge, a, n.palette.bright, 1);
      } else {
        // Both strokes are hollow, including the dark surround. Nothing
        // masks the safe floor through the middle of a preview tick.
        // The shorter trailing notch points the pair toward the longer
        // leading one without filling the preview or changing either clock.
        const reach = row === 0 ? wide : long;
        sink.add('annulus', x, y, reach, wide, a, n.edge, 1, 1 - (line + 2 * edge) / wide);
        const inner = wide - edge;
        sink.add('annulus', x, y, reach * inner / wide, inner, a, n.palette.bright, 1, 1 - line / inner);
      }
    }
  }
}
