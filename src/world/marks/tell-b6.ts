import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

type BasinItem = WorldItem & { readonly basinArm?: 'stem' | 'back' | 'forth' | undefined };

// Empty Basin: 5 L to the join, then 3 L down either branch. Keep the split
// simultaneous even when a wall has shortened one of the three segments.
const JOIN = 5 / (5 + 3);

export function basinTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  const arm = (it as BasinItem).basinArm;
  if (card.kind !== 'lane' || !arm) return false;
  const { len, turn, reach } = laneFrame(card);
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const room = card.r - inset;
  // Stay between cap centres on round bolts; flat ends offer extra room.
  const extra = card.square ? reach - inset : 0;
  const thick = Math.max(w.pale, .14 * card.r);
  const head = 3 * thick;
  const tail = 4 * thick;
  const travel = len + 2 * extra - head - tail - 2 * w.surround;
  if (!(travel > 0 && room > head / 2 + w.surround)) return false;

  const t = Math.max(0, Math.min(1, it.t));
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const flow = arm === 'stem' ? Math.min(1, p / JOIN) : Math.max(0, (p - JOIN) / (1 - JOIN));
  const reverse = arm === 'back';
  const angle = turn + (reverse ? Math.PI : 0);
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const x = reverse ? card.x2 : card.x;
  const y = reverse ? card.y2 : card.y;
  const pitch = head + tail + 2 * w.surround + card.r / 2;

  // A complete dash waits at each branch mouth. The full wash remains
  // visible throughout: the current shows direction, not a safe interval.
  for (const dark of [true, false]) {
    const pad = dark ? 2 * w.surround : 0;
    const colour = dark ? n.edge : n.palette.bright;
    for (let d = travel * flow; d >= 0; d -= pitch) {
      const base = d - extra + w.surround + tail;
      const shaft = base - tail / 2;
      const tip = base + head / 2;
      sink.add('box', x + dx * shaft, y + dy * shaft, tail + pad, thick + pad, angle, colour, 1);
      sink.add('tri', x + dx * tip, y + dy * tip, head + pad, head + pad, angle, colour, 1);
    }
  }
  return true;
}
