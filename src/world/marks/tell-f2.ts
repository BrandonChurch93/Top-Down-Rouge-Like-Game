import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { headSurround } from './dive';
import { cutting } from './hole';
import { chevronStep, DIVE, REDUCE_MOTION_BIT, SPENT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';

// A fixed, four-point sight on each actual landing. F5 may rule out either flank;
// no other landing can be inferred from the centre one.
const spokes = [0, Math.PI / 2, Math.PI, -Math.PI / 2];

export function needlesTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.form !== 'tell' || it.seen === SPENT.word || card.kind !== 'round' || card.hole !== 0) return false;
  const { headLongL: length, headAcrossL: width } = DIVE;
  const border = w.surround;
  const line = w.pale;
  // Leave the fixed rim alone. At the first frame even the far corners of
  // the spokes and their ink must fit inside the unpadded impact circle.
  const limit = Math.min(card.r, card.r + n.outsetL - w.dark - line) - border;
  const stop = length + border;
  if (!(limit > stop) || !(line > 0) || !(border > 0) || !Number.isFinite(card.x + card.y + limit)) return false;
  const start = Math.min(limit - line / 2, Math.sqrt(limit * limit - width * width / 4));
  if (!(start > stop + line)) return false;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const progress = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const radius = start + (stop - start) * progress;
  // The falling needle's shadow closes inside the four spoke tips. The
  // live shaft takes its place at contact; cancelled rings leave no ice.
  const shadow = radius - length - border;
  const rider = sink.riderBox?.();
  if (it.lordMark && shadow > border && (!rider ||
      card.x + shadow < rider.x0 || card.x - shadow > rider.x1 ||
      card.y + shadow < rider.y0 || card.y - shadow > rider.y1)) {
    sink.add('disc', card.x, card.y, .64 * shadow, .24 * shadow, 0, n.edge, .65);
    const key = 'field-la5/enemy_la5_the_winter_sovereign_phase3_strike';
    const ice = sink.part && frameInfo(key);
    if (sink.part && ice && ice.w === 320 && ice.h === 272 && !cutting(sink, card.x, card.y, shadow)) {
      // Same crystal as the live F2 shaft. Keep its lower point (188,82)
      // on the landing axis as the sight closes, within the old silhouette.
      const sx = .54*.36*shadow/10, sy = 1.53*shadow/59;
      const x = card.x + 3*sx, y = card.y;
      sink.part(key, x, y, ice.w*sx, ice.h*sy, 0, 0xffffff, 1,
        191/ice.w, 52.5/ice.h, false, x-10*sx, y-29.5*sy, x+10*sx, y+29.5*sy);
    } else {
      sink.add('diamond', card.x, card.y, .73 * shadow, 1.84 * shadow, 0, n.edge, 1);
      sink.add('diamond', card.x, card.y, .54 * shadow, 1.53 * shadow, 0, 0x78b6d7, 1);
      sink.add('diamond', card.x - .06 * shadow, card.y, .21 * shadow, 1.14 * shadow, 0, 0xd2e8f0, 1);
    }
  }
  const ring = (half: number, colour: number) => {
    const r = radius + half;
    sink.add('annulus', card.x, card.y, r, r, 0, colour, 1, Math.max(0, radius - half) / r);
  };
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  const centres = spokes.map(angle => ({
    x: card.x + Math.cos(angle) * (radius - length / 2),
    y: card.y + Math.sin(angle) * (radius - length / 2),
    way: angle + Math.PI,
  }));
  ring(line / 2 + border, n.edge);
  for (const p of centres) headSurround(dark, p.x, p.y, p.way, length, width, border);
  ring(line / 2, n.palette.bright);
  for (const p of centres) sink.add('tri', p.x, p.y, length, width, p.way, n.palette.bright, 1);
  return true;
}
