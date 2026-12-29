import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { headSurround } from './dive';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, SHOCK_TICKS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';
import { ticksRoom } from './shock';

const wake = 'finale-la3/enemy_la3_the_drowned_baron_k6';

export function gatesTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (card.kind !== 'wedge' || !(card.hole > 0 && card.half > 0 && card.half < Math.PI)) return false;
  const { headLongL: long, headAcrossL: across } = SHOCK_TICKS;
  // Unlike an outward shockwave the two base corners, not the tip, run
  // against the outer circle. Reserve their full radius plus dark caps.
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const outer = card.r - inset - w.surround;
  if (!(outer > across / 2)) return false;
  const r = Math.sqrt(outer * outer - (across / 2) ** 2) + w.surround;
  const room = ticksRoom({ ...card, r }, Math.min(0, n.outsetL), w);
  if (!room) return false;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const radius = room.to + (room.from - room.to) * run;
  // Carry the live band's 100 x 22 foam cut between successive rows.
  // Bound the whole rotated cut by its half-diagonal, even on the two
  // bearings beside the causeway. Lay the direction signs over the water.
  const art = sink.part && frameInfo(wake);
  if (art && sink.part && art.w === 320 && art.h === 223) {
    const margin = Math.max(w.pale, inset);
    const rider = sink.riderBox?.();
    for (let row = 1; row < room.rows; row++) {
      const at = radius - (row - .5) * room.gap;
      const side = at * Math.sin(Math.min(card.half, SHOCK_TICKS.stepDeg * Math.PI / 360));
      const bound = Math.min(.42, side - margin, at - card.hole - margin, card.r - at - margin);
      if (!(bound > across / 2)) continue;
      const scale = bound / Math.hypot(50, 11);
      const dx = 50 * scale, dy = 11 * scale;
      for (const a of room.angles) {
        const x = card.x + at * Math.cos(a), y = card.y + at * Math.sin(a);
        if (rider && x + bound >= rider.x0 && x - bound <= rider.x1 && y + bound >= rider.y0 && y - bound <= rider.y1) continue;
        if (cutting(sink, x, y, bound)) continue;
        sink.part(wake, x, y, art.w * scale, art.h * scale, a + Math.PI / 2, 0xffffff, .92,
          198 / art.w, 171 / art.h, false, x - dx, y - dy, x + dx, y + dy);
      }
    }
  }
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  // Keep the same bearings throughout, so neither bank drifts into the gap.
  for (const outline of [true, false]) {
    for (const a of room.angles) {
      const ux = Math.cos(a), uy = Math.sin(a);
      for (let row = 0; row < room.rows; row++) {
        const at = radius - row * room.gap;
        const x = card.x + ux * at, y = card.y + uy * at;
        if (outline) headSurround(dark, x, y, a + Math.PI, long, across, w.surround);
        else sink.add('tri', x, y, long, across, a + Math.PI, n.palette.bright, 1);
      }
    }
  }
  return true;
}
