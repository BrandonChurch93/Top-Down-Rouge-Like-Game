import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';
import { sweepPart } from './sweep';

const HORN = 0xcfa978, BRONZE = 0xa16a3c, BEVEL = 0xe3c68d;
const strike = 'field-la2/enemy_la2_the_horned_warden_strike';

export function stagStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent') return;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const art = sink.part && frameInfo(strike);
  const painted = art && art.w === 320 && art.h === 234;
  if (it.card === 'W1' && card.kind === 'lane' && card.square) {
    // laneCard already follows the moving head. A rim-shortened tine
    // can occupy its entire lane, in which case there is no liveBox.
    const { len, reach, turn } = laneFrame(card);
    const half = len / 2 + reach;
    const run = half - inset - Math.min(w.pale, half / 2);
    const room = card.r - inset;
    if (!(run > 0 && room > 0)) return;
    const x = (card.x + card.x2) / 2, y = (card.y + card.y2) / 2;
    const c = Math.cos(turn), s = Math.sin(turn);
    const tip = card.r < .45;
    if (sink.part && painted && !cutting(sink, x, y, Math.hypot(run, room))) {
      // Mirror just the outer fork across the broad front, not the skull.
      // Once split, each narrow head carries one upright tine instead.
      const length = 1.8 * run, width = (tip ? 1.42 : .91) * room;
      for (const side of tip ? [0] : [-1, 1]) {
        const px = x - s*side*.47*room, py = y + c*side*.47*room;
        const sx = tip ? width / 19 : -side * width / 57;
        sink.part(strike, px, py, art.w*sx, art.h*length/(tip ? 43 : 49), turn + Math.PI/2,
          0xffffff, 1, (tip ? 182.5 : 144.5)/art.w, (tip ? 41.5 : 42.5)/art.h, false,
          px - width/2, py - length/2, px + width/2, py + length/2);
      }
      return;
    }
    // The broad crown branches out. Once it lifts, each narrow box
    // carries a single point; nothing spans the gap between them.
    for (const dark of [true, false]) {
      function point(a: number, b: number, u: number, v: number, width: number): void {
        const along = (a + u) * run / 2, across = (b + v) * room / 2;
        const dx = (u - a) * run, dy = (v - b) * room;
        sink.add('tri', x + c*along - s*across, y + s*along + c*across,
          Math.hypot(dx, dy) * (dark ? 1 : .78), width * (dark ? 1 : .55),
          turn + Math.atan2(dy, dx), dark ? n.edge : HORN, 1);
      }
      if (tip) point(-.94, 0, .96, 0, 1.42 * room);
      else for (const side of [-1, 1]) {
        point(-.64, side * .08, .88, side * .85, Math.min(.68 * run, .36 * room));
        point(-.15, side * .34, .91, side * .28, Math.min(.5 * run, .24 * room));
      }
    }
  }
  if (it.card !== 'W2' || card.kind !== 'wedge' || !(card.hole > 0)) return;
  const part = sweepPart(it);
  if (!part) return;
  // W2 sweeps towards increasing angles. The toe rides just behind
  // that edge, never ahead of it or on the harmless floor under the haft.
  const outer = card.r - inset;
  const depth = outer - card.hole - inset;
  if (!(depth > 0)) return;
  const span = Math.min(.42, 2 * part.arc);
  const start = part.angle + part.arc - span;
  if (sink.part && painted) {
    // Only the bronze toe, never the haft. The inner corners limit its
    // angle; the outer corners limit its radius at full sweep.
    const mid = start + span/2, near = outer - .74*depth, far = outer - .09*depth;
    const across = Math.min(near * Math.tan(.46*span), Math.sqrt(outer*outer - far*far), .48*depth);
    const px = card.x + Math.cos(mid)*(near+far)/2, py = card.y + Math.sin(mid)*(near+far)/2;
    const along = (far-near)/2;
    if (!cutting(sink, px, py, Math.hypot(along, across))) {
      sink.part(strike, px, py, art.w*along/15, art.h*2*across/43, mid + Math.PI,
        0xffffff, 1, 298/art.w, 83.5/art.h, false, px-along, py-across, px+along, py+across);
      return;
    }
  }
  function blade(from: number, to: number, inner: number, rim: number, colour: number): void {
    const r = outer - rim * depth;
    sink.add('sector', card.x, card.y, r, r, start + (from + to) * span / 2,
      colour, 1, (to - from) * span / 2, (outer - inner * depth) / r);
  }
  blade(.04, .98, .40, .05, n.edge);
  blade(.10, .92, .34, .11, BRONZE);
  blade(.10, .92, .19, .11, BEVEL);
  // Inward hook. Bound the base by the angle available even on the
  // first, very narrow slice. Its nearest point is the toe itself.
  const angle = start + .76 * span;
  const base = outer - .27 * depth, toe = outer - .76 * depth;
  const width = 2 * base * Math.tan(.20 * span);
  for (const dark of [true, false]) {
    const mid = (base + toe) / 2;
    sink.add('tri', card.x + Math.cos(angle) * mid, card.y + Math.sin(angle) * mid,
      (base - toe) * (dark ? 1 : .75), width * (dark ? 1 : .52), angle + Math.PI,
      dark ? n.edge : BRONZE, 1);
  }
}
