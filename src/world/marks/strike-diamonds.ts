import type { WorldItem, WorldSink } from '../../contracts/world';
import { SPENT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

// EN25: dark shoulders, a cold blue face and a narrow snow-lit facet.
export function diamond(sink: WorldSink, x: number, y: number, angle: number, long: number, wide: number): void {
  const u = Math.cos(angle), v = Math.sin(angle);
  const rider = sink.riderBox?.();
  if (rider) {
    const dx = Math.max(Math.abs(u) * long, Math.abs(v) * wide);
    const dy = Math.max(Math.abs(v) * long, Math.abs(u) * wide);
    if (x + dx >= rider.x0 && x - dx <= rider.x1 && y + dy >= rider.y0 && y - dy <= rider.y1) return;
  }
  function facet(side: number, scale: number, shift: number, colour: number): void {
    const along = side * scale * long / 2, across = shift * wide;
    sink.add('tri', x + u * along - v * across, y + v * along + u * across,
      scale * long, 2 * scale * wide, side > 0 ? angle : angle + Math.PI, colour, 1);
  }
  facet(1, 1, 0, 0x10151e);
  facet(-1, 1, 0, 0x10151e);
  facet(1, .75, 0, 0x74b3da);
  facet(-1, .75, 0, 0x395679);
  facet(1, .43, -.22, 0xd2e8f0);
  facet(-1, .43, -.22, 0x78b6d7);
}

export function diamondsStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.form !== 'live' || it.seen === SPENT.word) return;
  if (it.card === 'F4' && card.kind === 'lane' && it.liveBox) {
    // Each head emerges at partial depth and stops independently. Keep
    // liveBoxFront's leading stripe visible; never use the untravelled lane.
    const { x, y, hx, hy, w: width } = it.liveBox;
    const half = Math.hypot(hx, hy);
    if (!(half > 0 && width > 0) || !Number.isFinite(x + y + half + width)) return;
    const crest = Math.min(w.pale, half / 2);
    diamond(sink, x - hx * crest / (2 * half), y - hy * crest / (2 * half),
      Math.atan2(hy, hx), (half - crest / 2) * .92, width * .72);
    return;
  }

  // The rules hand over one live sector at a time. A circle enclosing
  // each jewel fits between both arcs and stops short of both wedge rays.
  if (it.card !== 'F7' || card.kind !== 'wedge' || !(card.hole > 0 && card.half > 0 && card.half < Math.PI)) return;
  const radius = (card.r + card.hole) / 2;
  const inset = w.surround + Math.max(0, w.dark + w.pale - n.outsetL);
  const size = Math.min(.46, (card.r - card.hole) * .25);
  if (!(size > inset) || !Number.isFinite(radius + card.x + card.y + card.dir)) return;
  const span = card.half - Math.asin((size + inset) / radius);
  if (!(span > 0)) return;
  const count = Math.ceil(2 * span * radius / (4 * size));
  for (let i = 0; i < count; i++) {
    const angle = card.dir + span * ((2 * i + 1) / count - 1);
    const length = i % 2 === 0 ? size : size * .72;
    diamond(sink, card.x + radius * Math.cos(angle), card.y + radius * Math.sin(angle),
      angle + Math.PI, length, length * .53);
  }
}
