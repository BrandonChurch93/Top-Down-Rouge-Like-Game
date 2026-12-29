import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** A7's sector is centred on the taper's virtual apex, not the arena centre. */
export function draughtTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  const count = it.strikeBeat;
  if (card.kind !== 'wedge' || (count !== 1 && count !== 2)) return false;
  const { x, y, dir, half, hole, r } = card;
  if (!(hole > 0 && r > hole && half > 0 && half < Math.PI / 2) || !Number.isFinite(x + y + dir + r)) return false;

  // Keep both sides of the dark surround inside the unexpanded print, even when
  // the highlighted outer rim eats into it. Reserve a fixed row for launch order.
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const radius = w.pale / 2 + w.surround;
  const gap = Math.max(w.pale, .08);
  const mouth = r - inset;
  const row = mouth - radius - gap;
  const start = row - 2 * radius - gap;
  const stop = hole + inset + radius;
  if (!(start > stop && radius > 0 && w.pale > 0 && w.surround >= 0)) return false;

  // A fixed angular span tapers naturally. Check its tightest point at the throat
  // before emitting any shapes, so fallback never leaves half a sign behind.
  const span = half - Math.asin(inset / (hole + inset));
  const room = span * (row - radius);
  const notch = Math.min(.42, (2 * room - (count - 1) * gap) / count);
  if (!(notch > 2 * radius && span * hole > radius)) return false;
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const front = start + (stop - start) * run;
  sink.add('sector', x, y, mouth, mouth, dir, n.palette.core, n.coreStrength, span, front / mouth);

  // Seat the live flue's caged ember beneath each fixed notch. Reserve
  // the space between gates and the full sweep of the advancing stripe.
  const pitch = (notch + gap) / (row - radius);
  const coal = 'field-la6/enemy_la6_the_ashen_monarch_phase3_strike';
  const art = sink.part && !it.hole && !it.cut?.length && frameInfo(coal);
  if (sink.part && art && art.w === 320 && art.h === 166) {
    const rider = sink.riderBox?.();
    const depth = radius + .8 * gap;
    const width = Math.min(depth, (row-depth) * Math.sin(notch / (2*(row-radius))));
    const pad = Math.hypot(width, depth);
    if (width > 0 && Math.hypot(row+depth, width) <= mouth) {
      for (let i = 0; i < count; i++) {
        const a = dir + (i - (count - 1) / 2) * pitch;
        const cx = x + row*Math.cos(a), cy = y + row*Math.sin(a);
        if (rider && cx+pad >= rider.x0 && cx-pad <= rider.x1 && cy+pad >= rider.y0 && cy-pad <= rider.y1) continue;
        if (cutting(sink, cx, cy, pad)) continue;
        sink.part(coal, cx, cy, art.w*width/13, art.h*depth/13, a + Math.PI/2, 0xffffff, .9,
          256/art.w, 117/art.h, false, cx-width, cy-depth, cx+width, cy+depth);
      }
    }
  }

  // The pale arcs are shorter at both ends so their dark caps stay visible.
  for (const dark of [true, false]) {
    const colour = dark ? n.edge : n.palette.bright;
    const width = dark ? radius : w.pale / 2;
    const cap = dark ? 0 : w.surround;
    const arc = (at: number, angle: number, sweep: number): void => {
      const outer = at + width;
      sink.add('sector', x, y, outer, outer, angle, colour, 1,
        sweep - cap / (at - radius), (at - width) / outer);
    };
    arc(front, dir, span);
    for (let i = 0; i < count; i++) {
      arc(row, dir + (i - (count - 1) / 2) * pitch, notch / (2 * (row - radius)));
    }
  }
  return true;
}
