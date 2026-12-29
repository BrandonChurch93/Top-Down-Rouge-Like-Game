import type { WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';
import { litanyRim } from './tell-a5';

const litany = 'A5. Ember Litany, The Ashen Monarch';
const ink = 0x181315, iron = 0x554741, brass = 0xad8056, coal = 0xe99448;

/** One landing per disk. The two batches share liveAt, even when A4 keeps a ring. */
export function cindersStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent'
    || card.kind !== 'round' || card.hole !== 0 || it.hole || it.cut?.length
    || sink.now === undefined || it.liveAt === undefined) return;
  const censer = it.card === 'A6';
  if (!(censer || it.card === 'A5') || !(it.strikeBeat === 1 || (!censer && it.strikeBeat === 2))) return;
  const delay = it.strikeBeat === 2 ? ticksOf(lordNumber(litany, 'secondOn_s')) : 0;
  const age = sink.now - it.liveAt - delay;
  // The short spray ends independently of the one disk carried into A4.
  if (!censer && it.strikeBeat === 2 && it.lingeringSector && age >= 0 &&
      it.endAt !== undefined && sink.now < it.endAt) {
    litanyRim(sink, card.x, card.y, card.r + n.outsetL - w.dark - w.pale, n, w);
  }
  const span = ticksOf(censer ? lordNumber('A6. Hung Chain, The Ashen Monarch', 'diskOff_s')
    : lordNumber(litany, 'firstOff_s'));
  if (!(age >= 0 && age < span)) return;

  const { x, y, r } = card;
  const s = Math.min(.82 * r, r + n.outsetL - w.dark - w.pale - w.surround);
  if (!(s > 0)) return;
  const rider = sink.riderBox?.();
  const clear = (px: number, py: number, pad: number) => !rider || px + pad < rider.x0
    || px - pad > rider.x1 || py + pad < rider.y0 || py - pad > rider.y1;
  const still = (it.flags & REDUCE_MOTION_BIT) !== 0;
  const t = age / span;
  // A short fan of cooling splinters, not another ring. A5 leaves the core alone after the spray.
  if (t < .72) {
    const p = still ? .43 : t / .72;
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + (it.strikeBeat === 2 ? .7 : 0);
      const d = s * ((censer ? .46 : .21) + p * (censer ? .29 : .54) - .055 * (i % 3));
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      const length = s * (.36 - .23 * p);
      if (!clear(px, py, length / 2)) continue;
      sink.add('diamond', px, py, .17 * s, length, a + Math.PI / 2, ink, 1);
      sink.add('diamond', px, py, .095 * s, length * .7, a + Math.PI / 2, i % 2 ? brass : coal, 1);
    }
  }
  if (!censer || !clear(x, y, .5 * s)) return;
  // EN26: hanging eye, bronze collars and a coal grate inside the iron cage.
  const lift = still ? 0 : .1 * Math.max(0, (t - .7) / .3);
  const bar = (dx: number, dy: number, width: number, height: number, color: number) =>
    sink.add('box', x + dx * s, y + (dy - lift) * s, width * s, height * s, 0, color, 1);
  sink.add('disc', x, y + .21 * s, .33 * s, .105 * s, 0, ink, .65);
  sink.add('annulus', x, y - (.27 + lift) * s, .11 * s, .11 * s, 0, ink, 1, .43);
  bar(0, 0, .5, .46, ink);
  bar(0, 0, .42, .38, iron);
  for (let i = -1; i <= 1; i++) {
    bar(i * .12, 0, .105, .28, ink);
    bar(i * .12, .02, .055, i ? .13 : .2, coal);
  }
  for (const end of [-.19, .19]) {
    bar(0, end, .59, .12, ink);
    bar(0, end, .51, .055, brass);
  }
}
