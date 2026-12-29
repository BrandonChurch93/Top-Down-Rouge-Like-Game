import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** R5: the scene orders the edges clockwise and supplies the beat of each one. */
export function edictsTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  const count = it.strikeBeat;
  if (it.seen === 'spent' || it.form !== 'tell' || card.kind !== 'lane' ||
      (count !== 1 && count !== 2 && count !== 3)) return false;

  const dx = card.x2 - card.x;
  const dy = card.y2 - card.y;
  const length = Math.hypot(dx, dy);
  // Keep the complete train between the vertices, not in the round end caps.
  // The clear gap is measured *outside* the surrounds so all beats stay countable.
  const dash = 0.30 + 2 * w.surround;
  const faceWidth = Math.max(w.pale, .10);
  const breadth = faceWidth + 2 * w.surround;
  const gap = 0.20;
  const pitch = dash + gap;
  const train = dash + (count - 1) * pitch;
  // At each 60° vertex the neighbouring wash and rim cross the dash track.
  // Clear their outside edge by one dash gap, including the near corner of
  // the dark surround. The track already starts reach inside the vertex.
  const clear = (2 * (card.r + n.outsetL + gap) + breadth / 2) / Math.sqrt(3);
  const rim = w.dark + w.pale;
  const margin = Math.max(rim, clear - (card.reach ?? 0));
  const travel = length - train - 2 * margin;
  if (!(travel > 0 && breadth / 2 + rim <= card.r + n.outsetL && card.r > 0)) return false;

  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const progress = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const start = margin + dash / 2 + travel * progress;
  const angle = Math.atan2(dy, dx);
  // One repeat of the live Edict's gilt lip, framed on all four sides
  // by the bright dash. Never bridge the gaps that give the count.
  const key = 'walls-la8/run_top';
  const art = sink.part && frameInfo(key);
  const run = .8 * (dash - 2*w.surround), face = .56 * faceWidth;
  const rider = art && sink.riderBox?.();
  const rx = (Math.abs(dx)*run + Math.abs(dy)*face) / (2*length);
  const ry = (Math.abs(dy)*run + Math.abs(dx)*face) / (2*length);
  for (let pass = 0; pass < 2; pass++) {
    const inset = pass === 0 ? 0 : w.surround;
    const colour = pass === 0 ? n.edge : n.palette.bright;
    for (let j = 0; j < count; j++) {
      const f = (start + pitch * j) / length;
      const x = card.x + f * dx, y = card.y + f * dy;
      sink.add('box', x, y, dash - 2 * inset, breadth - 2 * inset,
        angle, colour, 1);
      if (pass !== 1 || !sink.part || !art || art.w !== 2016 || art.h !== 116 || !(face > 0)) continue;
      if (rider && x+rx >= rider.x0 && x-rx <= rider.x1 && y+ry >= rider.y0 && y-ry <= rider.y1) continue;
      if (cutting(sink, x, y, Math.hypot(dash, breadth)/2)) continue;
      sink.part(key, x, y, art.w*run/126, art.h*face/12, angle, 0xffcc72, .8,
        127/art.w, 64/art.h, false, x-run/2, y-face/2, x+run/2, y+face/2);
    }
  }
  return true;
}
