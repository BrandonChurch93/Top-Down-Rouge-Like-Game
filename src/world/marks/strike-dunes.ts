import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { laneChevrons } from './chevrons';
import { cutting } from './hole';
import { CHEVRON, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';

// Pharaoh of Dust: the ink and stepped sand shades of finale_la4.
const INK = 0x130f17, SHADE = 0x8f5129, SAND = 0xe4a552, SUN = 0xffda91;

export function dunesStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' || it.line || it.edges) return;
  if (it.card !== 'D2' && it.card !== 'D3') return;
  const rider = sink.riderBox?.();
  const still = (it.flags & REDUCE_MOTION_BIT) !== 0;
  const { liveAt, endAt } = it;
  const age = still || liveAt === undefined || endAt === undefined || endAt <= liveAt || sink.now === undefined
    ? .75 : Math.max(0, Math.min(1, (sink.now - liveAt) / (endAt - liveAt)));
  const margin = Math.max(w.pale, w.dark + w.pale - n.outsetL);

  // A shaded roll with a broken sunlit lip. The ellipse bounds also
  // contain the two arcs; omit the entire roll where the knight stands.
  function roll(x: number, y: number, a: number, b: number, turn: number, curl: number, grit = false): void {
    const r = Math.max(a, b);
    if (rider && x + r >= rider.x0 && x - r <= rider.x1 && y + r >= rider.y0 && y - r <= rider.y1) return;
    sink.add('disc', x, y, a, b, turn, INK, 1);
    sink.add('disc', x, y, a * .83, b * .83, turn, SHADE, 1);
    // Run the painted ridges across the wind. Even the four corners
    // stay inside the ink ellipse (.64² + .74² < 1) on a thin slice.
    const key = grit ? 'floor-la4/grit_2' : 'floor-la4/wind_1';
    if (frameInfo(key) && !cutting(sink, x, y, r)) {
      sink.picture(key, x, y, 1.48*b, 1.28*a, turn + Math.PI/2, 0xffffff, 1, .5, .5);
    } else {
      sink.add('sector', x, y, a * .83, b * .83, turn, SAND, 1, 1.9, .35);
    }
    sink.add('sector', x, y, a * .77, b * .77, turn, SUN, 1, curl, .72);
  }

  if (it.card === 'D2') {
    if (card.kind !== 'lane' || !it.liveBox) return;
    const { x, y, hx, hy, w: width } = it.liveBox;
    const half = Math.hypot(hx, hy);
    if (!(half > 0 && width > margin)) return;
    const ux = hx / half, uy = hy / half;
    // The crest may still be off screen. Keep the tell's arrows facing
    // downwind, pinned to the stop line, and retire whole arrows as it passes.
    if (card.square && card.reach !== undefined) {
      const start = half + n.outsetL;
      const stop = (card.x2 - x) * ux + (card.y2 - y) * uy + card.reach;
      if (stop > start) {
        const ink = (colour: number, alpha: number): Lay =>
          (shape, cx, cy, sx, sy, rot, p0, p1) => sink.add(shape, cx, cy, sx, sy, rot, colour, alpha, p0, p1);
        laneChevrons({ ...card, x: x + ux * start, y: y + uy * start,
          x2: x + ux * stop, y2: y + uy * stop, reach: 0, way: Math.atan2(hy, hx) },
          1, ink(n.edge, .8), ink(SUN, .85), w.dark + w.pale + Number.EPSILON, w,
          { train: true, filled: CHEVRON.filled, groups: 'threes' }, ink(SAND, CHEVRON.fillOf));
      }
    }
    // liveBoxFront leaves its pale line at the leading edge. The bank
    // grows out of the first sliver and flattens against the stop line.
    const line = Math.min(w.pale, half / 2);
    const depth = (half - line / 2) * (1 - .65 * Math.max(0, 10 * age - 9));
    const step = (width - margin) / 4;
    for (let i = -3; i <= 3; i++) {
      const wave = Math.sin(i * 2.3 + age * 12);
      const along = depth * (.09 + .11 * wave) - line / 2;
      roll(x + ux * along - uy * step * i, y + uy * along + ux * step * i,
        depth * (.56 + wave * .09), step * .69, Math.atan2(hy, hx), .66 + .3 * wave);
    }
    return;
  }

  // D3's seam is a separate prop. The final disk goes live halfway
  // through the strike; two dusty shoulders rise either side of the crown.
  if (card.kind !== 'round' || card.hole !== 0) return;
  const room = card.r - margin;
  if (!(room > 0)) return;
  const rise = Math.max(0, 2 * age - 1);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const dx = side * (.29 + .25 * t + .11 * Math.sin(5 * t + rise));
      const dy = .46 - t * (.65 + .78 * rise);
      const size = .21 - .075 * t;
      const x = card.x + room * dx, y = card.y + room * dy;
      if (Math.hypot(dx, dy) + size < 1) roll(x, y, room * size, room * size * .82, -1.57 + side * .55, .78);
      const grit = dx + side * (.21 + .09 * rise);
      if (Math.hypot(grit, dy) + .045 < 1) roll(card.x + room * grit, y, .045 * room, .033 * room, -1.1, .9, true);
    }
  }
}
