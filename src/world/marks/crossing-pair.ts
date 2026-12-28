import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

export function crossingPair(it: WorldItem, card: Card, sink: WorldSink): void {
  const { liveBox, liveAt, endAt } = it;
  const now = sink.now;
  if (it.card !== 'Crossing Pair, elite Pack Flanker' || it.kind !== 'hazard' || it.form !== 'live' ||
      it.mark !== 'chevrons' || it.seen || it.line || it.edges || it.lordMark || card.kind !== 'lane' ||
      !liveBox || liveAt === undefined || endAt === undefined || now === undefined ||
      !(now >= liveAt && now < endAt)) return;
  const { x, y, hx, hy, w } = liveBox;
  const half = Math.hypot(hx, hy);
  if (!(half > 0 && w > 0) || !Number.isFinite(x + y + half + w)) return;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  // cardBox stores the long axis first. The shallow launch slice runs
  // across the cut; a full square can be stored either way by rounding.
  const shallow = w < half * .99999;
  const angle = Math.atan2(hy, hx) - (shallow ? Math.PI / 2 : 0);
  const along = shallow ? w : half, across = shallow ? half : w;
  const c = Math.cos(angle), s = Math.sin(angle);
  const ink = 0x171317;
  // Splayed toe cuts at each corner: the same print after a quarter-turn
  // of a square. Keep the bright front stripe and the centre clear.
  for (const side of [-1, 1]) {
    for (const foot of [-1, 1]) {
      const spread = .32 + .09 * t;
      const a = foot * spread * along;
      const b = side * spread * across;
      const px = x + a * c - b * s, py = y + a * s + b * c;
      const rake = angle + Math.atan2(side * across, foot * along);
      const unit = Math.min(along, across);
      const length = (.75 - .17 * t) * unit;
      sink.add('tri', px, py, length, .35 * unit, rake, ink, 1);
      sink.add('tri', px, py, .66 * length, .19 * unit, rake, 0xf0dbac, 1);
    }
  }
}
