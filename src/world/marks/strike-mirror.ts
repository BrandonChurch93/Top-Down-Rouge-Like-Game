import type { WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { headSurround } from './dive';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';

// Silver bark over the Queen's dark teal train. Keep the hit colour and
// the complete outer rail in the parent painter's hands.
const BARK = 0xc1b6a4;
const TRAIN = 0x52777a;

export function mirrorStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent'
    || it.pale !== undefined || it.line || it.edges || card.kind !== 'round' || card.hole !== 0) return;
  const thorn = it.card === 'G5';
  if (!thorn && it.card !== 'G7') return;

  const room = card.r - Math.max(0, w.dark + w.pale - n.outsetL) - w.surround;
  if (!(room > .55)) return;
  // G5's liveAt is the strike clock, not the instant the shutter bites.
  // The simulation owns activation and expiry, including G7's extended hold.
  const age = sink.now !== undefined && it.liveAt !== undefined
    ? sink.now - it.liveAt - (thorn ? ticksOf(.28) : 0) : Infinity;
  const settle = it.flags & REDUCE_MOTION_BIT ? 1 : Math.min(1, Math.max(0, age / ticksOf(.12)));
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  const blade = (a: number, radius: number, way: number, length: number, width: number, colour: number) => {
    const x = card.x + room * radius * Math.cos(a);
    const y = card.y + room * radius * Math.sin(a);
    headSurround(dark, x, y, way, length * room, width * room, w.surround);
    sink.add('tri', x, y, length * room, width * room, way, colour, 1);
  };
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + i * 2 * Math.PI / 3;
    if (thorn) {
      // Catch the three spirals from Kindly Lie with a hooked, inward blade.
      const angle = a + .32 * settle;
      const r = .64 - .15 * settle;
      blade(angle, r, angle + Math.PI - .38, .55, .19, TRAIN);
      blade(angle - .16, r + .07, angle + Math.PI + .68, .27, .12, BARK);
    } else {
      // The heel splits each converging silver tick into two uneven facets.
      const r = .43 + .21 * settle;
      blade(a, r, a, .42, .15, BARK);
      blade(a + .24, r - .1, a + .55, .23, .12, TRAIN);
    }
  }
}
