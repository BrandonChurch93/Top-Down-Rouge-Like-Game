import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

/** Dive S2–S3: a flat kick of dust, then the spread feet rake inward.
 * The landing has no bearing; mirror the two feet about its own centre. */
export function echoTalons(it: WorldItem, card: Card, sink: WorldSink): void {
  const { liveAt, endAt } = it, { now } = sink;
  if (it.card !== 'Dive, Flier' || it.kind !== 'hazard' || it.mark !== 'dive' ||
      it.form !== 'live' || it.seen || card.kind !== 'round' || card.hole !== 0 || !(card.r > 0) ||
      now === undefined || liveAt === undefined || endAt === undefined || !(liveAt <= now && now < endAt)) return;

  const { x, y, r } = card;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  const sweep = t * (2 - t);
  const ink = 0x301d20, ochre = 0xd48a48, bone = 0xffebc6;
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
    }
  }
}
