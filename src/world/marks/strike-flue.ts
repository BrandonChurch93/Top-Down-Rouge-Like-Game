import type { WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber, settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const black = 0x160f10, iron = 0x80675b, bronze = 0xbf8550, ember = 0xf5a04c;

export function flueStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent'
    || it.hole || it.cut?.length || (it.card !== 'A1' && it.card !== 'A7')) return;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const rider = sink.riderBox?.();
  const clear = (x: number, y: number, pad: number) => !rider || x + pad < rider.x0
    || x - pad > rider.x1 || y + pad < rider.y0 || y - pad > rider.y1;

  if (card.kind === 'lane' && card.square && it.card === 'A1') {
    // At a close rim stop the whole lane can be shorter than the point.
    // The scene omits liveBox only on that whole-line tick.
    const box = it.liveBox;
    const { turn, len, reach } = laneFrame(card);
    if (!box && len + 2 * reach > settingNumber('lord_moving_head_depth_L') + 1e-8) return;
    const angle = box ? Math.atan2(box.hy, box.hx) : turn;
    const x = box?.x ?? (card.x + card.x2) / 2, y = box?.y ?? (card.y + card.y2) / 2;
    const depth = box ? Math.hypot(box.hx, box.hy) : len / 2 + reach;
    const d = depth - Math.min(depth * .4, w.pale + inset);
    const h = Math.min(.5, (box?.w ?? card.r) - inset);
    if (!(d > 0 && h > 0 && clear(x, y, Math.hypot(d, h)))) return;
    // Forged wings, iron bevel and a hot narrow rib behind the live crest.
    const point = (length: number, width: number, tint: number) =>
      sink.add('tri', x, y, 2 * d * length, 2 * h * width, angle, tint, 1);
    point(1, 1, black);
    point(.76, .65, iron);
    point(.7, .29, black);
    point(.57, .16, ember);
    return;
  }

  if (card.kind !== 'wedge' || !(card.half > 0 && card.half < Math.PI / 2)) return;
  const inward = it.card === 'A7';
  let lo = card.hole + inset, hi = card.r - inset, half = card.half, dir = card.dir;
  let flight = .55;
  if (inward) {
    // The virtual apex and both radii belong to this funnel. Never infer a
    // front from the shared strike clock, including the pause between gates.
    if (it.mark !== 'cone.front' || !it.part || (it.strikeBeat !== 1 && it.strikeBeat !== 2)) return;
    const { inner, outer, angle, arc } = it.part;
    if (inner === undefined || outer === undefined || angle === undefined || arc === undefined) return;
    lo = Math.max(lo, inner);
    hi = Math.min(hi, outer);
    dir = angle;
    const delta = angle - card.dir;
    half = Math.min(arc, half - Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))));
  } else {
    if (card.hole !== 0) return;
    // The charge can be shortened. Only the final spark interval is fixed.
    if (it.endAt !== undefined && sink.now !== undefined) {
      const span = ticksOf(lordNumber('A1. Furnace Lance, The Ashen Monarch', 'sparks_s'));
      const t = 1 - (it.endAt - sink.now) / span;
      if (t < 0 || t >= 1) return;
      if (!(it.flags & REDUCE_MOTION_BIT)) flight = t;
    }
  }
  if (!(hi > lo && half > 0)) return;
  // Each coal fits in a circle wholly inside the moving band and both
  // straight sides. Its bright facet leads; the dark tail points upstream.
  for (let i = -2; i <= 2; i++) {
    const offset = i * half * .36;
    const a = dir + offset;
    const fraction = inward ? .42 + .08 * Math.abs(i) : .34 + .4 * flight + .1 * (i % 2);
    const r = lo + fraction * (hi - lo);
    const pad = Math.min(.3, hi - r, r - lo, r * Math.sin(half - Math.abs(offset)) - inset);
    if (!(pad > 0)) continue;
    const x = card.x + r * Math.cos(a), y = card.y + r * Math.sin(a);
    if (!clear(x, y, pad)) continue;
    const width = Math.min(pad, .39 * r * half);
    const rot = a + Math.PI / 2;
    sink.add('diamond', x, y, width, 2 * pad, rot, black, 1);
    const tip = (inward ? -1 : 1) * .18 * pad;
    sink.add('diamond', x + tip * Math.cos(a), y + tip * Math.sin(a), .63 * width,
      1.3 * pad, rot, i % 2 ? bronze : ember, 1);
  }
}
