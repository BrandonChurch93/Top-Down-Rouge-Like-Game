import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

// Dive has no shooter picture on the mark. Only use an unambiguous
// loaded foot, never a second land's claw during a pack handover.
const gargoyle = { key: 'body-la1-rookery-gargoyle/strike-1', w: 83, h: 77, x: 73.5, y: 66, dx: 7, dy: 8 };
const owl = { key: 'field-la2/enemy_la2_night_owlkin_strike', w: 192, h: 141, x: 117, y: 129.5, dx: 6, dy: 13 };

function loaded(foot: typeof owl) {
  const art = frameInfo(foot.key);
  return art?.w === foot.w && art.h === foot.h;
}

/** Dive S2–S3: a flat kick of dust, then the spread feet rake inward.
 * The landing has no bearing; mirror the two feet about its own centre. */
export function echoTalons(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  const { liveAt, endAt } = it, { now } = sink;
  if (it.card !== 'Dive, Flier' || it.kind !== 'hazard' || it.mark !== 'dive' ||
      it.form !== 'live' || it.seen || card.kind !== 'round' || card.hole !== 0 || !(card.r > 0) ||
      now === undefined || liveAt === undefined || endAt === undefined || !(liveAt <= now && now < endAt)) return;

  const { x, y, r } = card;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  const sweep = t * (2 - t);
  const ink = 0x301d20, ochre = 0xd48a48, bone = 0xffebc6;
  const keep = loaded(gargoyle), weald = loaded(owl);
  const foot = keep === weald ? null : keep ? gargoyle : owl;
  for (const side of [-1, 1]) {
    // Low, barred fans like the Owlkin's outer flight feathers.
    for (let i = 0; i < 3; i++) {
      const a = -.55 + i*.28 + .18*sweep;
      const reach = .52 + .14*sweep - .05*Math.abs(i - 1);
      const turn = side > 0 ? a : Math.PI - a;
      const u = x + side*r*reach*Math.cos(a), v = y + r*reach*Math.sin(a);
      const len = (.48 - .16*sweep)*r, width = (.16 - .06*sweep)*r;
      sink.add('tri', u, v, len, width, turn, ink, .88);
      sink.add('tri', u, v, len*.78, width*.55, turn, i === 1 ? bone : ochre, 1);
    }
    // Three unequal cuts per foot; the long middle tine leads the pull.
    for (let i = -1; i <= 1; i++) {
      const u = x + side*r*(.31 + .155*i - .075*sweep);
      const v = y + r*(.30 + .13*sweep - .065*i);
      const turn = Math.PI/2 + side*(.35 + .16*i + .18*sweep);
      const len = r*(.47 + .16*sweep - .12*Math.abs(i));
      sink.add('tri', u, v, len, .15*r, turn, ink, 1);
      sink.add('tri', u, v, len*.82, .085*r, turn, bone, 1);
      // Leave a pale cutting edge under the dark nail. Its tip trails
      // the existing point; the two feet curl in opposite directions.
      const h = .35*len, b = .039*r;
      if (foot && sink.part && !cutting(sink, u, v, Math.hypot(h, b))) {
        sink.part(foot.key, u, v, side*foot.w*2*b/foot.dx, foot.h*2*h/foot.dy,
          turn - Math.PI/2, 0xffffff, .86, foot.x/foot.w, foot.y/foot.h, false,
          u-b, v-h, u+b, v+h);
      }
    }
  }
}
