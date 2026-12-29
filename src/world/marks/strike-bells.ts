import type { WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/index';
import type { PictureSink } from '../../scenes/level/table';
import { ticksOf } from '../../sim/contract/ticks';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const heading = 'G3. Bad Ground for Dancing, The Gloaming Queen';
const on = ticksOf(lordNumber(heading, 'on_s'));
const off = ticksOf(lordNumber(heading, 'off_s'));

// The bent stalk and three-lobed blue skirt of the fairy ring (pipeline/art/arena_la7.py).
const ink = 0x07151b;
const leaf = 0x85b86a;
const blue = 0x192572;
const petal = 0x3356c0;
const glint = 0x8dcaff;
const bell = 'arena-la7/rim_3';

/** Upright even along the bottom of the arc. All parts fit the unit circle
 * about the site, including when the sprout is compressed towards the foot. */
function sprig(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, size: number, side: number, rise: number): void {
  const s = size * rise;
  const base = y + (size - s) * 0.76;
  const disc = (u: number, v: number, r: number, colour: number): void =>
    sink.add('disc', x + side * u * s, base + v * s, r * s, r * s, 0, colour, 1);
  const stem = (a: number, b: number, c: number, d: number, width: number, colour: number): void =>
    sink.add('box', x + side * (a + c) * s / 2, base + (b + d) * s / 2,
      Math.hypot(c - a, d - b) * s, width * s, Math.atan2(d - b, side * (c - a)), colour, 1);

  const art = sink.part && frameInfo(bell);
  const painted = art && art.w === 48 && art.h === 64 && !cutting(sink, x, y, size);
  for (const outline of [true, false]) {
    const colour = outline ? ink : leaf;
    const width = outline ? 0.25 : 0.095;
    if (painted) {
      stem(-0.12, 0.8, -0.27, 0.13, width, colour);
    } else {
      stem(-0.12, 0.8, -0.3, -0.57, width, colour);
      stem(-0.36, -0.49, 0.1, -0.76, width, colour);
      stem(0.02, -0.76, 0.34, -0.46, width, colour);
    }
    sink.add('tri', x - side * 0.45 * s, base + 0.08 * s, (outline ? 0.67 : 0.43) * s,
      (outline ? 0.43 : 0.22) * s, Math.atan2(-0.66, -side), colour, 1);
  }
  if (painted && sink.part) {
    // Top-left bell and its crook only. Mirror the stalk onto the thorn,
    // keeping the neighbouring cap and the lower blossom out of the band.
    const cx = x + side*.14*s, cy = base - .21*s, px = .063*s;
    sink.part(bell, cx, cy, -side*art.w*px, art.h*px, 0, 0xffffff, 1,
      7.5/art.w, 12/art.h, false, cx-7.5*px, cy-9*px, cx+7.5*px, cy+9*px);
    return;
  }
  disc(0.33, -0.26, 0.36, ink);
  disc(0.33, -0.26, 0.27, blue);
  for (const lobe of [-1, 0, 1]) disc(0.33 + lobe * 0.25, lobe ? 0.05 : 0.15, 0.22, ink);
  disc(0.33, -0.15, 0.24, petal);
  for (const lobe of [-1, 0, 1]) disc(0.33 + lobe * 0.23, lobe ? 0.02 : 0.13, 0.14, lobe ? blue : petal);
  disc(0.24, -0.31, 0.09, glint);
}

export function bellsStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.card !== 'G3' || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent') return;
  if (card.kind !== 'wedge' || !(card.hole > 0 && card.half > Math.PI / 2 && card.half < Math.PI)) return;
  // liveAt is the wand tap, not thorn contact. The scene holds it.t at 1 throughout the strike.
  const age = sink.now !== undefined && it.liveAt !== undefined ? sink.now - it.liveAt : off - 1;
  if (age < on || age >= off || (it.endAt !== undefined && sink.now !== undefined && sink.now >= it.endAt)) return;
  const rise = it.flags & REDUCE_MOTION_BIT ? 1 : 0.46 + 0.54 * Math.min(1, (age - on) / ((off - on) / 4));
  const radius = (card.r + card.hole) / 2;
  const margin = Math.max(w.pale, w.dark + w.pale - n.outsetL);
  const size = Math.min(0.27, (card.r - card.hole) / 2 - margin);
  if (!(size > 2 * w.pale)) return;
  const half = card.half - Math.asin((size + margin) / radius);
  const count = Math.min(16, Math.floor(2 * half * radius / (size * 3.4)) + 1);
  if (!(count >= 2)) return;
  for (let i = 0; i < count; i++) {
    const angle = card.dir + half * (2 * i / (count - 1) - 1);
    sprig(sink, card.x + radius * Math.cos(angle), card.y + radius * Math.sin(angle),
      i % 3 === 1 ? size * 0.82 : size, i % 2 ? -1 : 1, rise);
  }
}
