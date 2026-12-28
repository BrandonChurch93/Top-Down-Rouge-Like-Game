import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** First Light carries short gold pinions on its leading edge. A Terrace Apart
 * holds longer flight feathers over the live floor, well beyond its dotted hem. */
export function wingsStrike(it: WorldItem, card: Card, sink: WorldSink, _n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent'
    || (it.card !== 'R6' && it.card !== 'R8') || card.kind !== 'wedge') return;

  const sweep = it.card === 'R6';
  // A retained preview cone describes the whole future floor, not contact.
  if (sweep && it.strikeBeat === 2 && it.mark === 'cone' && it.part?.outer === undefined) return;
  const outer = Math.min(card.r, it.part?.outer ?? card.r);
  const inner = Math.max(card.hole, it.part?.inner ?? card.hole);
  const depth = outer - inner;
  const margin = w.dark + w.pale;
  if (!(inner > 0 && depth > 2 * margin && card.half > 0 && card.half < Math.PI / 2)) return;

  const length = Math.min(sweep ? 0.78 : 1.85, depth - 2 * margin);
  const width = Math.min(sweep ? 0.245 : 0.34, length * 0.45);
  const tip = outer - margin - (sweep ? 0 : depth * 0.18);
  const span = card.half - Math.atan2(margin + width / 2, tip - length);
  if (!(span > 0 && tip - length > inner)) return;
  const count = sweep ? 4 : 3;
  for (let j = -count; j <= count; j++) {
    const a = card.dir + span * j / count;
    const c = Math.cos(a), s = Math.sin(a);
    const long = length * (sweep ? (j % 2 === 0 ? 1 : 0.75) : 1 - 0.12 * Math.abs(j));
    const r = tip - length + long / 2;
    const x = card.x + c * r, y = card.y + s * r;
    // Two tapered vanes meet on a narrow, ivory shaft. The contract's
    // diamond reaches 0.36 of its supplied length on either side.
    sink.add('diamond', x, y, long / 0.72, width, a, 0x000000, 1);
    for (const side of [-1, 1]) {
      const offset = side * width * 0.15;
      sink.add('diamond', x - s * offset, y + c * offset, long * 0.79, width * 0.49,
        a, side < 0 ? 0xffdb73 : 0xe2a343, 1);
    }
    sink.add('box', x, y, long * 0.73, width * 0.09, a, 0xfff4bb, 1);
  }
}
