import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

const sword = 'body-la5-giant-frost-draugr/hook-strike-1';
const hook = 'body-la6-giant-ash-thrall/hook-strike-1';

export function rakeNorth(it: WorldItem, card: Card, sink: WorldSink): void {
  const { liveAt, endAt, contactLand } = it;
  const now = sink.now;
  if (it.card !== 'Raking Pair, elite Swarmer' || it.kind !== 'hazard' || it.form !== 'live' ||
      it.seen || it.line || it.edges || it.lordMark || (contactLand !== 'LA5' && contactLand !== 'LA6') ||
      card.kind !== 'wedge' || card.hole > 0 || !(card.r > 0 && card.half > 0) ||
      liveAt === undefined || endAt === undefined || now === undefined || !(now >= liveAt && now < endAt)) return;
  const { x, y, r, dir, half } = card;
  const frost = contactLand === 'LA5';
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  // Each cut starts afresh on its own locked bearing. Reserve the outer
  // half of the opening for the blade's breadth, even by the socket.
  const angle = dir + (frost ? 1 : -1) * (t - .5) * half;
  const c = Math.cos(angle), s = Math.sin(angle);
  const span = r * Math.min(1, Math.tan(Math.min(.25, half / 2)) / .24);
  const ink = 0x110f18;
  function blade(shape: 'box' | 'tri', at: number, side: number, length: number, width: number, colour: number) {
    sink.add(shape, x + c * at * r - s * side * span, y + s * at * r + c * side * span,
      length * r, width * span, angle, colour, 1);
  }
  blade('box', .4, 0, .28, .086, ink);
  const out: WorldSink & Pick<PictureSink, 'part'> = sink;
  const key = frost ? sword : hook;
  const art = out.part && frameInfo(key);
  if (out.part && art && art.w === (frost ? 287 : 253) && art.h === (frost ? 155 : 165)) {
    // EN18 and EN20: seat each guard on the grip. Flip the Thrall's
    // blade and cant it about the heel so the broken toe leads the cut.
    const heel = (frost ? .401 : .475) * r;
    const along = (frost ? .539 : .447) * r;
    const across = (frost ? .15 : .21) * span;
    const turn = frost ? angle : angle - .15 * span / r;
    const cx = x + heel*c + along/2 * Math.cos(turn);
    const cy = y + heel*s + along/2 * Math.sin(turn);
    if (!cutting(sink, cx, cy, Math.hypot(along, across)/2)) {
      out.part(key, cx, cy, art.w * along / (frost ? 109 : 80), art.h * across / (frost ? 30 : -50),
        turn, 0xffffff, 1, (frost ? 232.5 : 213) / art.w, (frost ? 52 : 40) / art.h, false,
        cx - along/2, cy - across/2, cx + along/2, cy + across/2);
      return;
    }
  }
  if (frost) {
    blade('box', .626, 0, .45, .16, ink);
    blade('tri', .86, 0, .16, .18, ink);
    blade('box', .628, 0, .396, .11, 0x6888a5);
    blade('tri', .668, .027, .45, .058, 0xd8f7ff);
    blade('tri', .61, .054, .068, .048, ink);
  } else {
    // The Thrall's heavy iron edge turns up into a broken hook at the toe.
    blade('box', .674, 0, .398, .214, ink);
    blade('tri', .837, -.077, .17, .198, ink);
    blade('box', .674, 0, .343, .155, 0x795346);
    blade('tri', .812, -.068, .129, .133, 0xb27c57);
    blade('box', .634, -.065, .269, .041, 0xdec5a0);
    blade('tri', .632, -.077, .094, .056, ink);
  }
}
