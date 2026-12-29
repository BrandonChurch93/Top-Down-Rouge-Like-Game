import type { WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/index';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { ticksOf } from '../../sim/contract/ticks';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const terrace = 'R8. A Terrace Apart, The Dawn Archon';
const pinion = 'field-la8/enemy_la8_the_dawn_archon_phase3';
const hold = ticksOf(lordNumber(terrace, 'hold_s'));
const wings = ticksOf(enemyCardNumber(terrace, 'Strike', 'duration_s'));

/** First Light carries short gold pinions on its leading edge. A Terrace Apart
 * holds longer flight feathers over the live floor, well beyond its dotted hem. */
export function wingsStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, _n: PaintNumbers, w: Widths): void {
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
  const art = sink.part && frameInfo(pinion);
  // The dotted sector receives its extended endAt only on the last wing beat.
  // Unthread the veneer, never the danger wash or the dotted hem.
  const remaining = !sweep && it.lingeringSector && !(it.flags & REDUCE_MOTION_BIT) &&
    it.liveAt !== undefined && it.endAt !== undefined && it.endAt - it.liveAt > wings &&
    sink.now !== undefined ? it.endAt - sink.now : Infinity;
  for (let j = -count; j <= count; j++) {
    const a = card.dir + span * j / count;
    const c = Math.cos(a), s = Math.sin(a);
    const thread = Math.min(1, Math.max(0, remaining / (hold * (.13 + .05 * Math.abs(j)))));
    if (thread === 0) continue;
    const long = length * (sweep ? (j % 2 === 0 ? 1 : 0.75) : 1 - 0.12 * Math.abs(j)) * thread;
    const r = tip - length + long / 2;
    const x = card.x + c * r, y = card.y + s * r;
    const breadth = width * Math.sqrt(thread);
    // One ink-edged primary above the blade (345,151)..(387,172).
    // Its point already faces right. Only the shape version can be cut.
    if (sink.part && art?.w === 397 && art.h === 261 && !cutting(sink, x, y, Math.hypot(long, breadth) / 2)) {
      sink.part(pinion, x, y, art.w * long / 42, art.h * breadth / 21, a, 0xffffff, 1,
        366 / art.w, 161.5 / art.h, false, x - long / 2, y - breadth / 2, x + long / 2, y + breadth / 2);
      continue;
    }
    // Two tapered vanes meet on a narrow, ivory shaft. The contract's
    // diamond reaches 0.36 of its supplied length on either side.
    sink.add('diamond', x, y, long / 0.72, breadth, a, 0x000000, 1);
    for (const side of [-1, 1]) {
      const offset = side * breadth * 0.15;
      sink.add('diamond', x - s * offset, y + c * offset, long * 0.79, breadth * 0.49,
        a, side < 0 ? 0xffdb73 : 0xe2a343, 1);
    }
    sink.add('box', x, y, long * 0.73, breadth * 0.09, a, 0xfff4bb, 1);
  }
}
