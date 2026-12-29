import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';
import { litanyRim } from './tell-a5';

const litany = 'A5. Ember Litany, The Ashen Monarch';
const ember = 'fx-steel/embers';
const cage = 'field-la6/enemy_la6_the_ashen_monarch_phase3_open';
const ink = 0x181315, iron = 0x554741, brass = 0xad8056, coal = 0xe99448;

/** One landing per disk. The two batches share liveAt, even when A4 keeps a ring. */
export function cindersStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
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
    const spark = sink.part && frameInfo(ember);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + (it.strikeBeat === 2 ? .7 : 0);
      const d = s * ((censer ? .46 : .21) + p * (censer ? .29 : .54) - .055 * (i % 3));
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      const length = s * (.36 - .23 * p);
      if (!clear(px, py, length / 2)) continue;
      sink.add('diamond', px, py, .17 * s, length, a + Math.PI / 2, ink, 1);
      if (sink.part && spark && spark.w === 132 && spark.h === 136 && !cutting(sink, px, py, length/2)) {
        // Isolate one diagonal ember. Its 30 × 26 crop fits the same
        // 40 px diameter used for the dark backing and rider clearance.
        const scale = length/40;
        sink.part(ember, px, py, spark.w*scale, spark.h*scale, a + Math.PI/4, i % 2 ? 0xd7ae88 : 0xffe7be, 1,
          54/spark.w, 27/spark.h, false, px-15*scale, py-13*scale, px+15*scale, py+13*scale);
        continue;
      }
      sink.add('diamond', px, py, .095 * s, length * .7, a + Math.PI / 2, i % 2 ? brass : coal, 1);
    }
  }
  if (!censer || !clear(x, y, .5 * s)) return;
  // EN26: hanging eye, bronze collars and a coal grate inside the iron cage.
  const lift = still ? 0 : .1 * Math.max(0, (t - .7) / .3);
  const bar = (dx: number, dy: number, width: number, height: number, color: number) =>
    sink.add('box', x + dx * s, y + (dy - lift) * s, width * s, height * s, 0, color, 1);
  sink.add('disc', x, y + .21 * s, .33 * s, .105 * s, 0, ink, .65);
  const bowl = sink.part && frameInfo(cage);
  if (sink.part && bowl && bowl.w === 320 && bowl.h === 166 && !cutting(sink, x, y, .5*s)) {
    // The same isolated iron cage as the rake. Its 31.25 px corner
    // plus the rebound stays inside the half-size rider clearance.
    const scale = s/80, cy = y - lift*s;
    sink.part(cage, x, cy, bowl.w*scale, bowl.h*scale, 0, 0xffffff, 1,
      262/bowl.w, 139/bowl.h, false, x-20*scale, cy-24*scale, x+20*scale, cy+24*scale);
    return;
  }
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
