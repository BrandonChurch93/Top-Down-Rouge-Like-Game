import type { WorldItem, WorldShape, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** Only the steel projection travels. The haft belongs to Vane's body key. */
export function gateStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, _n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' || it.edges || it.line
    || (it.card !== 'V2' && it.card !== 'V4') || card.kind !== 'lane' || !it.liveBox) return;
  const { x, y, hx, hy, w: across } = it.liveBox;
  const half = Math.hypot(hx, hy);
  if (!(half > 0 && across > 0) || !Number.isFinite(x + y + half + across)) return;

  // Keep the crest of liveBoxFront visible. The first slice grows from
  // zero depth, so shrink the whole head rather than trail into safe floor.
  const crest = Math.min(w.pale, half / 2);
  const length = Math.min(2 * half - crest, 1.5 * across);
  const angle = Math.atan2(hy, hx);
  const dx = hx / half, dy = hy / half;
  const back = half - crest - length;
  const thrust = it.card === 'V2';
  const key = thrust ? 'body-la1-castellan-vane/p1-v2-strike-2' : 'body-la1-castellan-vane/p3-v4-strike-2';
  const art = sink.part && frameInfo(key);
  if (sink.part && art && art.w === (thrust ? 346 : 246) && art.h === (thrust ? 185 : 151)
    && !cutting(sink, x, y, Math.hypot(half, across))) {
    // Register the steel point on the old .98 tip. Stop above the blue
    // pennant on V2 and just past the forward glove on V4.
    const tip = back + .98 * length;
    const px = x + dx * tip, py = y + dy * tip;
    const wide = .95 * length;
    const scale = wide / (thrust ? 55 : 45);
    const height = length * (thrust ? .015 : .02);
    sink.part(key, px, py, art.w * scale, art.h * height, angle, 0xffffff, 1,
      1, (thrust ? 59 : 50) / art.h, false, px - wide, py - (thrust ? 29 : 12) * height, px, py + 15 * height);
    return;
  }
  const ink = 0x100e0d, steel = 0x878486, honed = 0xe0dace, brass = 0xb18349;
  function piece(shape: WorldShape, u: number, v: number, a: number, b: number, colour: number,
    turn = 0, span = 0, hole = 0) {
    const along = back + u * length, side = v * length;
    sink.add(shape, x + dx * along - dy * side, y + dy * along + dx * side,
      a * length, b * length, angle + turn, colour, 1, span, hole);
  }

  // Swept upper axe cheek on the thrust; the short downturned hook on Last Gate.
  const side = thrust ? -1 : 1;
  const radius = thrust ? 0.43 : 0.32;
  const turn = -side * 0.78;
  piece('sector', 0.19, side * radius, radius, radius, ink, turn, 0.87, 0.48);
  piece('sector', 0.19, side * radius, radius * 0.91, radius * 0.91, steel, turn, 0.77, 0.65);
  piece('sector', 0.19, side * radius, radius * 0.91, radius * 0.91, honed, turn, 0.69, 0.89);
  piece('tri', 0.56, 0, 0.84, 0.36, ink);
  piece('tri', 0.53, 0, 0.68, 0.24, steel);
  piece('tri', 0.49, -0.027, 0.59, 0.092, honed);
  piece('box', 0.14, 0, 0.23, 0.26, ink);
  piece('box', 0.14, 0, 0.15, 0.18, brass);
  piece('box', 0.14, -0.045, 0.15, 0.035, honed);
}
