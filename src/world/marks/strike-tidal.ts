import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { TOLL_SIGNS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

// The broken water lips and foam of the Baron's painted wake (finale_la3).
const INK = 0x172a25, WATER = 0x94b29a, FOAM = 0xdee4c6;
const wake = 'finale-la3/enemy_la3_the_drowned_baron_k6';

export function tidalStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' || it.line || it.edges) return;
  const gates = it.card === 'B2';
  if ((!gates && it.card !== 'B5') || card.kind !== 'wedge' || !it.part) return;
  const { inner, outer, angle, arc } = it.part;
  if (inner === undefined || outer === undefined || angle === undefined || arc === undefined) return;
  // Keep the Toll's two dotted stripes uncovered, including their dark beds.
  const margin = Math.max(w.pale, w.dark + w.pale - n.outsetL);
  const reserve = gates ? margin : TOLL_SIGNS.rowGapL + TOLL_SIGNS.dotL + 2 * w.surround + margin;
  const lo = Math.max(inner, card.hole + margin);
  const hi = Math.min(outer, card.r - reserve);
  const depth = hi - lo;
  const width = Math.min(gates ? .105 : .08, depth / 4);
  if (!(width >= w.pale && arc > 0 && arc < Math.PI)) return;

  // The same bearings ride the actual band in either direction, including
  // the clipped first and last ticks. No separate clock or screen motion.
  const rider = sink.riderBox?.();
  const art = sink.part && frameInfo(wake);
  const count = gates ? 16 : 9;
  const step = 2 * arc / count;
  for (let i = 0; i < count; i++) {
    const a = angle - arc + (i + .5) * step;
    const r = lo + depth * (gates ? .37 : .5) + width * .25 * Math.sin(i * 4);
    const span = Math.min(step * .34, (.28 + .055 * Math.cos(i * 5)) / r);
    const lip = Math.min(width, r * span * .75);
    if (lip < w.pale) continue;
    // A conservative box around the whole curl, spray included. Drop a
    // curl as a unit rather than cutting a pale sliver across the rider.
    const x = card.x + r * Math.cos(a), y = card.y + r * Math.sin(a);
    const bound = r * span + lip;
    if (rider && x + bound >= rider.x0 && x - bound <= rider.x1 && y + bound >= rider.y0 && y - bound <= rider.y1) continue;

    const stroke = (mid: number, half: number, turn: number, sweep: number, colour: number): void => {
      const radius = mid + half;
      sink.add('sector', card.x, card.y, radius, radius, turn, colour, .92, sweep, (mid - half) / radius);
    };
    stroke(r, lip, a, span, INK);
    stroke(r, lip * .57, a, span * .86, WATER);
    // The upper bubble line of the Baron's wake, tangent to the live
    // sector. Limit both its chord and thickness before laying the lip.
    if (sink.part && art && art.w === 320 && art.h === 223) {
      const scale = Math.min(r * span * 1.5 / 100, lip / 22);
      const dx = 50 * scale, dy = 11 * scale;
      if (!cutting(sink, x, y, Math.hypot(dx, dy))) {
        sink.part(wake, x, y, art.w * scale, art.h * scale, a + Math.PI / 2, 0xffffff, .92,
          198 / art.w, 171 / art.h, false, x - dx, y - dy, x + dx, y + dy);
      }
    }
    stroke(r - lip * .2, lip * .25, a - span * .32, span * .33, FOAM);
    const curl = a + span * .66;
    const px = card.x + r * Math.cos(curl), py = card.y + r * Math.sin(curl);
    // Near the seal a fixed-size drop can overhang its angular slice.
    const drop = Math.min(lip * .89, r * Math.sin(step * .5 - span * .66) * .9);
    sink.add('disc', px, py, drop, drop, 0, INK, 1);
    sink.add('disc', px, py, drop * .64, drop * .64, 0, FOAM, .92);
  }
}
