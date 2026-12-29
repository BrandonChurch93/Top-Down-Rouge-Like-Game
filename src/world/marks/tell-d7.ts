import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const cap = 'field-la4/enemy_la4_pharaoh_of_dust_phase2_strike';

/** D7: one tiled stripe on the first axis, two on the returning axis.
 * Keep the count visible along the entire lane, even at the instant of lock.
 */
export function pillarsTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  const rows = it.strikeBeat;
  if (card.kind !== 'lane' || (rows !== 1 && rows !== 2)) return false;

  const { len, turn, reach } = laneFrame(card);
  // Stay in the straight part of a capsule. On square lanes we can also
  // use the end rectangles, including when the centres coincide.
  const inset = w.dark + w.pale;
  const end = card.square ? reach : 0;
  const run = len + 2 * (end - inset);
  const room = card.r - inset;
  const border = w.surround;
  const thick = Math.min(0.29, room * 0.76);
  if (!(thick > 2 * border + w.pale && run > thick) || !Number.isFinite(run + turn)) return false;

  const count = Math.min(24, Math.max(1, Math.round(run / 0.76)));
  const pitch = run / count;
  const tile = pitch * 0.82;
  const inner = tile - 2 * border;
  if (inner < w.pale) return false;
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const progress = it.t > 0 ? Math.min(1, it.t) : 0;
  const slide = (it.flags & REDUCE_MOTION_BIT) !== 0 ? 0.5 : progress;
  const light = inner * 0.42;
  const shift = (slide - 0.5) * (inner - light);
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const art = out.part && frameInfo(cap);
  const height = thick - 2 * border;
  const radius = Math.hypot(inner, height) / 2;
  for (let k = 0; k < count; k++) {
    const along = inset - end + (k + 0.5) * pitch;
    // Colour advances down the tiles even when travel is disabled.
    const charge = Math.max(0, Math.min(1, progress * count - k));
    for (let row = 0; row < rows; row++) {
      const across = rows === 1 ? 0 : (row - 0.5) * room;
      const x = card.x + ux * along - uy * across;
      const y = card.y + uy * along + ux * across;
      sink.add('box', x, y, tile, thick, turn, n.edge, 1);
      // The same outer stone as sunStrike, still inside the tiled rim.
      // Keep the travelling lock above it and never bridge a cut with art.
      if (out.part && art?.w === 285 && art.h === 320 && !cutting(sink, x, y, radius)) {
        out.part(cap, x, y, inner * art.w / 68, height * art.h / 34, turn, 0xffffff, 1,
          250 / art.w, 74 / art.h, false, x - inner / 2, y - height / 2, x + inner / 2, y + height / 2);
      } else {
        sink.add('box', x, y, inner, height, turn, n.palette.core, n.stripeStrength);
      }
      sink.add('box', x + ux * shift, y + uy * shift, light, height,
        turn, n.palette.bright, 0.55 + 0.45 * charge);
    }
  }
  return true;
}
