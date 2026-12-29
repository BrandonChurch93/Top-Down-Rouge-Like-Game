import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const lance = 'field-la6/enemy_la6_the_ashen_monarch_strike';

function progress(t: number, flags: number): number {
  const p = t > 0 ? Math.min(1, t) : 0;
  return p < 1 && (flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(p) : p;
}

/** A1 locks two different origins: the lance starts at the foot, the fan at the predicted body stop. */
export function furnaceTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const border = w.surround;
  const line = w.pale + 2 * border;
  if (card.kind === 'lane' && card.square) {
    const { len, reach, turn } = laneFrame(card);
    const length = len + 2 * reach - 2 * inset;
    const half = card.r - inset;
    const head = Math.min(.52, length * .31, half);
    const shaft = Math.min(1.55, length * .42);
    if (!(head > 3 * border + w.pale && shaft > line && half > line)) return false;
    const ux = Math.cos(turn);
    const uy = Math.sin(turn);
    const run = progress(it.t, it.flags);
    const from = -reach + inset;
    const tail = from + run * (length - shaft - head);
    const tip = tail + shaft + head;
    const along = (at: number) => [card.x + ux * at, card.y + uy * at] as const;
    sink.add('box', ...along((from + tip) / 2), tip - from, 2 * half, turn, n.palette.core, n.coreStrength);
    // One shaft with a 90-degree point. The inset of the pale tip is measured
    // normal to the two sloped edges, not along the lane.
    for (const dark of [true, false]) {
      const pad = dark ? 0 : border;
      const colour = dark ? n.edge : n.palette.bright;
      const depth = head - (1 + Math.SQRT2) * pad;
      sink.add('box', ...along(tail + shaft / 2 + pad), shaft, line - 2 * pad, turn, colour, 1);
      sink.add('tri', ...along(tip - Math.SQRT2 * pad - depth / 2), depth, 2 * depth, turn, colour, 1);
      if (dark || !it.lordMark || !sink.part || it.hole || it.cut?.length) continue;
      const blade = frameInfo(lance);
      if (!blade || blade.w !== 320 || blade.h !== 166) continue;
      // Same 36 × 20 point as the live thrust. Even the forward corners
      // sit inside the bright slopes: .36 + .32 + .32*10/18 < 1.
      const [x, y] = along(tail + shaft + pad + .36*depth);
      const scale = .32*depth/18;
      const radius = Math.hypot(18, 10)*scale;
      const rider = sink.riderBox?.();
      if (cutting(sink, x, y, radius) || (rider && x + radius >= rider.x0 && x - radius <= rider.x1 &&
          y + radius >= rider.y0 && y - radius <= rider.y1)) continue;
      sink.part(lance, x, y, blade.w*scale, blade.h*scale, turn, 0xffffff, 1,
        302/blade.w, 94/blade.h, false, x-18*scale, y-10*scale, x+18*scale, y+10*scale);
    }
    return true;
  }

  if (card.kind !== 'wedge' || card.hole !== 0 || !(card.half > 0 && card.half < Math.PI / 2)) return false;
  // Both marks share liveAt. The rear cone stays in tell during the charge,
  // whose actual duration shrinks at the rim. Its direction is already reversed.
  const { liveAt, endAt } = it;
  let travel = 0;
  if (liveAt !== undefined && endAt !== undefined && sink.now !== undefined && sink.now > liveAt) {
    const sparks = ticksOf(lordNumber('A1. Furnace Lance, The Ashen Monarch', 'sparks_s'));
    travel = progress((sink.now - liveAt) / Math.max(1, endAt - liveAt - sparks), it.flags);
  }
  const gap = Math.max(.28, line * 1.6);
  const first = card.r * .36;
  const last = card.r - inset - line / 2 - gap;
  const span = card.half - Math.max(n.coneSideRad, Math.asin(inset / (first - line / 2)));
  if (!(last > first && (first - line / 2) * span > line)) return false;
  const inner = first + (last - first) * travel;
  for (const dark of [true, false]) {
    const width = dark ? line : w.pale;
    for (const at of [inner, inner + gap]) {
      const outer = at + width / 2;
      const arc = span - (dark ? 0 : border / (at - line / 2));
      sink.add('sector', card.x, card.y, outer, outer, card.dir, dark ? n.edge : n.palette.bright,
        1, arc, (at - width / 2) / outer);
    }
  }
  return true;
}
