import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { laneChevrons } from './chevrons';
import { cutting } from './hole';
import { CHEVRON, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card, type Lay } from './shapes';

// The usual Stampede train is for event warnings. D2 is a boss hazard,
// but needs the same FX6-4 arrows through its single locked bank.
export function dustTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.card !== 'D2' || it.form !== 'tell' || it.mark !== 'stampede' || card.kind !== 'lane') return false;
  // Gather the live crest's sand at the entry rim. Only the arrows travel before release.
  const wind = 'floor-la4/wind_1';
  if (card.square && frameInfo(wind)) {
    const { len, reach, turn } = laneFrame(card);
    const inset = Math.max(w.pale, w.dark + w.pale - n.outsetL);
    const half = card.r - inset;
    const depth = half * .46;
    const radius = Math.hypot(half, depth);
    const along = radius + inset - reach;
    const x = card.x + Math.cos(turn) * along, y = card.y + Math.sin(turn) * along;
    const rider = sink.riderBox?.();
    if (half > 0 && len + 2 * reach >= 2 * (radius + inset) && !cutting(sink, x, y, radius)
      && !(rider && x + radius >= rider.x0 && x - radius <= rider.x1 && y + radius >= rider.y0 && y - radius <= rider.y1)) {
      sink.picture(wind, x, y, 2 * half, 2 * depth, turn + Math.PI / 2, 0xffffff, 1, .5, .5);
    }
  }
  const ink = (colour: number, alpha = 1): Lay =>
    (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  return laneChevrons(card, t, ink(n.edge), ink(n.palette.bright), n.outsetL, w, {
    train: true, filled: CHEVRON.filled, groups: 'threes', stepped: (it.flags & REDUCE_MOTION_BIT) !== 0,
  }, ink(n.palette.bright, CHEVRON.fillOf));
}
