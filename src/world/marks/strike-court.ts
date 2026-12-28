import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** Last Court: the whole fan is printed, but only its travelling band grows thorns. */
export function courtStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'G8' || it.form !== 'live'
    || it.seen === 'spent' || card.kind !== 'wedge' || !it.part) return;
  const { inner, outer, angle, arc } = it.part;
  if (inner === undefined || outer === undefined || angle === undefined || arc === undefined) return;

  const start = Math.max(card.hole, inner), stop = Math.min(card.r, outer);
  const offset = angle - card.dir;
  const half = Math.min(arc, card.half - Math.abs(Math.atan2(Math.sin(offset), Math.cos(offset))));
  if (!(stop > start && start > 0 && half > 0 && half < Math.PI / 2)) return;

  // The first tick is only a sliver at the refuge. Grow from that sliver,
  // not backward through the refuge or ahead of the moving contact.
  const depth = stop - start;
  const tip = stop - Math.min(w.dark + w.pale, depth * 0.14);
  const full = Math.min(0.24, card.hole * half / 7);
  const breadth = Math.min(full, depth * 1.45);
  const span = half - Math.atan2(full / 2 + w.dark + w.pale, card.hole);
  if (!(span > 0)) return;
  for (let i = -5; i <= 5; i++) {
    const a = angle + span * i / 5;
    const c = Math.cos(a), s = Math.sin(a);
    const tall = i % 2 === 0;
    const length = Math.min(0.4, depth * 0.72) * (tall ? 1 : 0.68);
    const base = tip - length;
    // Fixed bearings keep the same buds throughout the bow. The pale spine
    // sits just to one side of the leaf, inside the dark silhouette.
    const thorn = (along: number, across: number, size: number, width: number, colour: number) => {
      const r = base + length * along, v = breadth * across;
      sink.add('tri', card.x + c * r - s * v, card.y + s * r + c * v,
        length * size, breadth * width, a, colour, 1);
    };
    thorn(0.5, 0, 1, 1, n.edge);
    thorn(0.44, 0, 0.68, 0.64, tall ? 0x388159 : 0x2c7456);
    thorn(0.41, -0.045, 0.5, 0.22, 0xbabc57);
  }
}
