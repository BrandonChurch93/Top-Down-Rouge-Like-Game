import type { WorldItem, WorldSink } from '../../contracts/world';
import { pickWord } from '../../data/index';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { hookLA4 } from './hook-la4';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

const crook = 'body-la3-giant-bog-drowned/hook-strike-1';

// Each lock is already a separate fan: never add the second turn again.
export function rakeSouth(it: WorldItem, card: Card, sink: WorldSink): void {
  const { contactLand, liveAt, endAt } = it, now = sink.now;
  if (it.card !== 'Raking Pair, elite Swarmer' || (contactLand !== 'LA3' && contactLand !== 'LA4') ||
      it.kind !== 'hazard' || it.form !== 'live' || it.line || it.edges || it.seen || it.lordMark ||
      card.kind !== 'wedge' || card.hole || !(card.r > 0 && card.half > .38) ||
      now === undefined || liveAt === undefined || endAt === undefined || !(now >= liveAt && now < endAt)) return;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  const { x, y, r, dir } = card;
  const hand = pickWord('elite_boar_raider_weapon_hand') === 'right' ? 1 : -1;
  const side = hand * (Math.cos(dir) < 0 ? -1 : 1);
  const angle = dir + side * (1 - 2 * t) * (card.half - .38);
  const c = r * Math.cos(angle), s = r * Math.sin(angle);
  if (contactLand === 'LA4') {
    // EN16-1: same cobalt sockets and gold nippers as the giant cut.
    hookLA4(sink, x + .71 * c, y + .71 * s, angle, .46 * r, t);
    return;
  }

  // EN14-1: thrust the rusty crook out, then haul the back-pointing
  // tooth across. Only the exposed end of the two-handed pole moves.
  const reach = .675 + .082 * Math.sin(Math.PI * t);
  const px = x + reach * c, py = y + reach * s;
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const art = out.part && frameInfo(crook);
  const cx = px - .1*c, cy = py - .1*s;
  if (out.part && art && art.w === 207 && art.h === 178 && !cutting(sink, cx, cy, .24*r)) {
    // Past the knuckles (143,26)..(207,62). Level the pole on the
    // locked sweep and mirror the returning tooth with the weapon hand.
    const scale = .0065*r;
    out.part(crook, cx, cy, art.w*scale, side*art.h*scale, angle + side*.17, 0xffffff, 1,
      175/art.w, 44/art.h, false, cx - 32*scale, cy - 18*scale, cx + 32*scale, cy + 18*scale);
    return;
  }
  const ink = 0x180f0c, rust = 0xb16a3f;
  const shaft = (length: number, width: number, colour: number) =>
    sink.add('box', px - .15*c + side*.118*s, py - .15*s - side*.118*c,
      length*r, width*r, angle, colour, 1);
  shaft(.31, .104, ink);
  shaft(.29, .052, rust);
  const turn = angle + side * .24;
  sink.add('sector', px, py, .17*r, .17*r, turn, ink, 1, 1.94, .42);
  sink.add('sector', px, py, .146*r, .146*r, turn, rust, 1, 1.81, .64);
  sink.add('sector', px, py, .145*r, .145*r, angle - side*.53, 0xf4cf9f, 1, .51, .83);
}
