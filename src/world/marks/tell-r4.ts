import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

/** Marble Sentence: the fill tells time; the stamp tells order, even at full tell. */
export function marbleTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  const beat = it.strikeBeat;
  if (it.card !== 'R4' || it.form !== 'tell' || (beat !== 1 && beat !== 2)
    || card.kind !== 'lane' || !card.square) return false;

  // A square box has coincident capsule ends. Its direction and half-length live on the box.
  const { len, reach, turn } = laneFrame(card);
  const half = Math.min(card.r, len / 2 + reach) - w.dark - w.pale;
  const ink = Math.max(w.surround, half * 0.035);
  if (!(half > 6 * (ink + w.pale))) return false;
  const x = (card.x + card.x2) / 2;
  const y = (card.y + card.y2) / 2;
  const c = Math.cos(turn), s = Math.sin(turn);
  function box(u: number, v: number, width: number, height: number, colour: number, alpha = 1): void {
    sink.add('box', x + u * c - v * s, y + u * s + v * c, width, height, turn, colour, alpha);
  }

  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const stud = Math.max(w.pale, half * 0.09);
  const outer = stud + 2 * ink;
  const front = half * (0.5 + 0.5 * p);
  const corner = front - outer / 2;
  box(0, 0, 2 * front, 2 * front, n.palette.core, n.coreStrength);
  for (const u of [-corner, corner]) for (const v of [-corner, corner]) {
    // A rider waiting on the second slab can hide both central bars. Echo
    // the count inward from each corner, never into the neighbouring lane.
    const inset = beat === 2 ? Math.sign(u) * (stud + ink) : 0;
    box(u - inset / 2, v, outer + Math.abs(inset), outer, n.edge);
    box(u, v, stud, stud, n.palette.bright);
    if (beat === 2) box(u - inset, v, stud, stud, n.palette.bright);
  }

  // Keep the second pair's dark slots open while the first rises.
  const bar = half * 0.18;
  const height = half * 0.92;
  for (let i = 0; i < beat; i++) {
    const u = beat === 1 ? 0 : (i === 0 ? -1 : 1) * half * 0.2;
    box(u, 0, bar + 2 * ink, height + 2 * ink, n.edge);
    box(u, 0, bar, height, n.palette.bright);
    if (beat === 2) box(u, 0, bar, Math.max(w.pale, half * 0.12), n.edge);
  }
  return true;
}
