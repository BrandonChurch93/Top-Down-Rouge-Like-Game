import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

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
