import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, SHOCK_TICKS, SPENT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const crown = 'field-la5/enemy_la5_the_winter_sovereign_phase3_strike';

// EN25: dark shoulders, a cold blue face and a narrow snow-lit facet.
export function diamond(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number,
  long: number, wide: number, liveCrown = false): void {
  const u = Math.cos(angle), v = Math.sin(angle);
  const rider = sink.riderBox?.();
  if (rider) {
    const dx = Math.max(Math.abs(u) * long, Math.abs(v) * wide);
    const dy = Math.max(Math.abs(v) * long, Math.abs(u) * wide);
    if (x + dx >= rider.x0 && x - dx <= rider.x1 && y + dy >= rider.y0 && y - dy <= rider.y1) return;
  }
  // Only the central floating crystal, (181,23)..(201,82). Its diagonal
  // fits the jewel circle and its short axis stays inside the rail inset.
  const art = liveCrown && sink.part && !cutting(sink, x, y, long) && frameInfo(crown);
  if (sink.part && art && art.w === 320 && art.h === 272) {
    const px = Math.min(2*long/Math.hypot(20,59), 2*wide/20);
    const hw = 10*px, hh = 29.5*px;
    if (rider) {
      const dx = Math.abs(u)*hh + Math.abs(v)*hw, dy = Math.abs(v)*hh + Math.abs(u)*hw;
      if (x + dx >= rider.x0 && x - dx <= rider.x1 && y + dy >= rider.y0 && y - dy <= rider.y1) return;
    }
    sink.part(crown, x, y, art.w*px, art.h*px, angle + Math.PI/2, 0xffffff, 1,
      191/art.w, 52.5/art.h, false, x-hw, y-hh, x+hw, y+hh);
    return;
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

// The two guide crystals stay on the same rails from lock to collapse.
// The rest of the crown is spaced around the arc, well away from the gap.
export function rimeRails(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (card.kind !== 'wedge') return;
  const mid = (card.r + card.hole) / 2;
  const wide = SHOCK_TICKS.headAcrossL / 2;
  const inset = wide + w.surround + Math.max(0, w.dark + w.pale - n.outsetL);
  let radius = mid, length: number = SHOCK_TICKS.headLongL;
  if (it.form === 'live' && !(it.flags & REDUCE_MOTION_BIT) &&
      sink.now !== undefined && it.liveAt !== undefined && it.endAt !== undefined) {
    const t = Math.max(0, Math.min(1, (sink.now - it.liveAt) / Math.max(1, it.endAt - it.liveAt)));
    const dive = Math.min(1, 4 * t), collapse = Math.max(0, 4 * t - 3);
    length *= 1 + .5 * dive - .85 * collapse;
    radius -= dive * Math.max(0, mid - card.hole - length - inset);
  }
  for (const side of [-1, 1]) {
    const a = card.dir + side * card.half;
    const u = Math.cos(a), v = Math.sin(a);
    diamond(sink, card.x + radius * u + side * inset * v, card.y + radius * v - side * inset * u,
      a + Math.PI, length, wide, it.form === 'live' && it.card === 'F7');
  }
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
      Math.atan2(hy, hx), (half - crest / 2) * .92, width * .72, true);
    return;
  }

  // The rules hand over one live sector at a time. A circle enclosing
  // each jewel fits between both arcs and stops short of both wedge rays.
  if (it.card !== 'F7' || card.kind !== 'wedge' || !(card.hole > 0 && card.half > 0 && card.half < Math.PI)) return;
  if (sink.now !== undefined && ((it.liveAt !== undefined && sink.now < it.liveAt) ||
      (it.endAt !== undefined && sink.now >= it.endAt))) return;
  const radius = (card.r + card.hole) / 2;
  const inset = w.surround + Math.max(0, w.dark + w.pale - n.outsetL);
  const size = Math.min(.46, (card.r - card.hole) * .25);
  if (!(size > inset) || !Number.isFinite(radius + card.x + card.y + card.dir)) return;
  const span = card.half - Math.asin((size + inset) / radius);
  if (!(span > 0)) return;
  rimeRails(it, card, sink, n, w);
  // Follow the same dive and collapse as the two guides, using each
  // band's own ignition and cutoff. The whole wash stays live: these
  // crystals settle inside it, never a travelling damage front.
  const t = it.flags & REDUCE_MOTION_BIT || sink.now === undefined ||
      it.liveAt === undefined || it.endAt === undefined ? .5
    : Math.max(0, Math.min(1, (sink.now - it.liveAt) / Math.max(1, it.endAt - it.liveAt)));
  const dive = Math.min(1, 4 * t), collapse = Math.max(0, 4 * t - 3);
  const fall = Math.max(0, card.r - radius - size - inset) * (1 - dive) ** 2;
  const reach = radius + fall;
  const count = Math.ceil(2 * span * radius / (4 * size));
  for (let i = 0; i < count; i++) {
    const angle = card.dir + span * ((2 * i + 1) / count - 1);
    const x = card.x + reach * Math.cos(angle), y = card.y + reach * Math.sin(angle);
    const length = (i % 2 === 0 ? size : size * .72) * (.56 + .44 * dive);
    if (it.strikeBeat === 2 && collapse > 0) {
      // Split across the short axis, keeping both shards inside the
      // original jewel's bounding circle until the staff brace.
      for (const side of [-1, 1]) {
        const offset = side * length * (.22 + .35 * collapse);
        const shard = length * (.68 - .36 * collapse);
        diamond(sink, x - offset * Math.sin(angle), y + offset * Math.cos(angle),
          angle + Math.PI + side * collapse, shard, shard * .38, true);
      }
    } else {
      const height = length * (1 - .72 * collapse);
      diamond(sink, x, y, angle + Math.PI, height, height * .53, true);
    }
  }
}
