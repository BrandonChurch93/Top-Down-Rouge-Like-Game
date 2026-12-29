import type { WorldItem, WorldSink } from '../../contracts/world';
import { boxHole, cutSink, lessOf, sidesOf } from './hole';
import { REDUCE_MOTION_BIT, STRIP, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

// LA4 weathered stone, EN24 bronze fittings and the Pharaoh's blue-green inlay.
const stone = 0xb58253, bronze = 0x825535, sand = 0xe2bf83, glass = 0x477e77;

// The same six teeth collapse into loose sand. No outline, upright
// points or damage colour once the short edge is free to ride over.
export function jawGrit(it: WorldItem, sink: WorldSink): void {
  const ring = it.paintCut?.ring;
  const fall = it.flags & REDUCE_MOTION_BIT ? 1 : 1 - (1 - it.t) ** 2;
  const r = it.size;
  for (const side of [-1, 1]) for (const col of [-.4, 0, .4]) {
    for (const chip of [-1, 0, 1]) {
      const x = it.x + r * (col + chip * (.072 + .07 * fall));
      const y = it.y + r * (side * (.19 + .12 * fall) + .09 * fall + .04 * chip);
      if (ring && Math.hypot(x - ring.x, y - ring.y) + .08 * r > ring.r) continue;
      sink.add('diamond', x, y, r * (chip ? .092 : .15), .048 * r, chip * .24,
        chip ? sand : stone, .9 * (1 - it.t * it.t));
    }
  }
}

export function cryptStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.edges || it.line || card.kind !== 'round' || card.hole !== 0) return;
  const jaw = it.card === 'D4';
  if (!jaw && (it.card !== 'D6' || (it.strikeBeat !== 1 && it.strikeBeat !== 2))) return;
  const unit = Math.min(card.r, card.r + n.outsetL - w.dark - w.pale);
  if (!(unit > 0) || !Number.isFinite(card.x + card.y + unit)) return;

  // The scene supplies each glass's own impact tick.
  // The live flag owns cutoff; a lingering second glass stays up without replay.
  const age = sink.now === undefined || it.liveAt === undefined ? Infinity : sink.now - it.liveAt;
  const phase = it.flags & REDUCE_MOTION_BIT ? 1 : Math.min(1, Math.max(0, age / 5));
  const rise = 1 - (1 - phase) ** 2;
  const rider = sink.riderBox?.();
  const hole = rider && boxHole(rider.x0, rider.y0, rider.x1, rider.y1);
  const into = hole ? cutSink(sink, lessOf(sidesOf(hole)), w.pale * STRIP.rimOff) : sink;
  function box(x: number, y: number, width: number, height: number, colour: number): void {
    into.add('box', card.x + x * unit, card.y + y * unit, width * unit, height * unit, 0, colour, 1);
  }
  function point(x: number, y: number, length: number, width: number, side: number, colour: number): void {
    into.add('tri', card.x + x * unit, card.y + y * unit, length * unit, width * unit,
      side * Math.PI / 2, colour, 1);
  }

  if (jaw) {
    // The middle fangs meet on impact. The two shorter pairs bite inward
    // behind them, with dark seams between individual blocks of sandstone.
    for (const side of [-1, 1]) {
      const rail = side * (.47 - .12 * rise);
      box(0, rail, 1.28, .22, n.edge);
      box(0, rail, 1.20, .14, bronze);
      for (const x of [-.4, 0, .4]) {
        const base = rail + side * .04;
        const tip = x === 0 ? 0 : side * (.24 - .21 * rise);
        const mid = (base + tip) / 2;
        const depth = Math.abs(base - tip);
        point(x, mid, depth, .42, -side, n.edge);
        point(x, mid + side * .024, depth * .76, .30, -side, stone);
        point(x - .035, mid + side * .044, depth * .57, .13, -side, sand);
      }
    }
    return;
  }

  // One glass per actual impact, never a guessed second disk. The waist
  // rises from a fixed plinth. The two tapered bowls face one another.
  const height = .60 + .54 * rise;
  const mid = .55 - height / 2;
  const flow = it.strikeBeat === 2 ? -1 : 1;
  for (const side of [-1, 1]) {
    const y = mid + side * height / 4;
    point(0, y, height * .54, .68, -side, n.edge);
    point(0, y + side * .025, height * .42, .50, -side, glass);
    point(0, y + side * height * .09, height * .25, .34, -side, sand);
    const cap = mid + side * height / 2;
    box(0, cap, .80, .16, n.edge);
    box(0, cap, .71, .085, stone);
    box(-.20 * flow, cap - .018, .21, .038, sand);
  }
  box(0, mid, .054, height * .48, sand);
}
