import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

/** R3: the simulation already reverses the second chord. Never swap its ends again. */
export function processionTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (card.kind !== 'lane' || it.form !== 'tell' || it.seen === 'spent') return false;
  const { len, turn, reach } = laneFrame(card);
  const ux = Math.cos(turn), uy = Math.sin(turn);
  // Keep the transverse bars inside the unexpanded strip, including their ink.
  // Only square-ended cards can use the full distance out to the flat ends.
  const end = card.square ? reach : 0;
  const inset = Math.max(w.surround, w.dark + w.pale - n.outsetL);
  const span = 2 * (card.r - inset);
  const head = w.pale + 2 * w.surround;
  const tail = .22;
  const pitch = tail + head + .55;
  const count = 4;
  const travel = len + 2 * (end - inset) - (count - 1) * pitch - tail - head;
  if (!(len > 0 && span > head && travel > 0)) return false;

  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const start = inset - end + travel * run;
  // A core tail behind each pale leading edge keeps direction readable even
  // during a reduced-motion hold. The caller supplies the wash and both rims.
  for (let pass = 0; pass < 3; pass++) {
    const depth = pass === 0 ? tail : pass === 1 ? head : w.pale;
    const breadth = pass === 2 ? span - 2 * w.surround : span;
    const offset = pass === 0 ? tail / 2 : tail + head / 2;
    const colour = pass === 0 ? n.palette.core : pass === 1 ? n.edge : n.palette.bright;
    for (let j = 0; j < count; j++) {
      const along = start + j * pitch + offset;
      sink.add('box', card.x + ux * along, card.y + uy * along, depth, breadth, turn,
        colour, pass === 0 ? n.stripeStrength : 1);
    }
  }
  return true;
}
