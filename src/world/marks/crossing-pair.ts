import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

// Middle toe of the extended near forepaw. Crossing Pair carries no
// land tag, so keep the plain cuts while two land packs overlap.
const hound = { key: 'body-la1-gargoyle-hound-elite/strike-2', w: 173, h: 72, x: 135, y: 63, dx: 6, dy: 8 };
const wolf = { key: 'field-la2/enemy_la2_dire_wolf_strike', w: 192, h: 115, x: 151.5, y: 101, dx: 7, dy: 14 };

function claw() {
  const keep = frameInfo(hound.key), weald = frameInfo(wolf.key);
  if (keep && weald) return;
  if (keep?.w === hound.w && keep.h === hound.h) return hound;
  if (weald?.w === wolf.w && weald.h === wolf.h) return wolf;
}

export function crossingPair(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>): void {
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
  const toe = sink.part && claw();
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
      // Keep the ivory point exposed. The packed claw sits back from
      // the tip inside the black taper and rotates with the corner.
      sink.add('tri', px, py, .66 * length, .19 * unit, rake, 0xf0dbac, 1);
      if (toe && sink.part) {
        const h = .25*length, b = .057*unit;
        const cx = px - .115*length*Math.cos(rake), cy = py - .115*length*Math.sin(rake);
        if (!cutting(sink, cx, cy, Math.hypot(h, b))) {
          sink.part(toe.key, cx, cy, toe.w*2*b/toe.dx, toe.h*2*h/toe.dy, rake - Math.PI/2,
            0xffffff, 1, toe.x/toe.w, toe.y/toe.h, false, cx-b, cy-h, cx+b, cy+h);
        }
      }
    }
  }
}
