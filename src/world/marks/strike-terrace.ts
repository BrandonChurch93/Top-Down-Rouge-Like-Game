import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const ink = 0x151421;
const gold = 0xd69b42;
const ivory = 0xfff2c9;
const strike = 'field-la8/enemy_la8_the_dawn_archon_strike';

/** Ground layer for the Archon's thrust and cross. Never infer a ray from a sibling. */
export function terraceStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.mark !== 'boltLine' || card.kind !== 'lane' || (it.card !== 'R1' && it.card !== 'R2')) return;
  const point = it.card === 'R1';
  let x, y, half, wide, turn;
  if (it.liveBox) {
    const b = it.liveBox;
    x = b.x;
    y = b.y;
    half = Math.hypot(b.hx, b.hy);
    wide = b.w;
    turn = Math.atan2(b.hy, b.hx);
  } else {
    // Whole lines have no liveBox. Only Divide the Terrace lights the full print.
    if (point || !card.square) return;
    const frame = laneFrame(card);
    x = (card.x + card.x2) / 2;
    y = (card.y + card.y2) / 2;
    half = frame.len / 2 + frame.reach;
    wide = card.r;
    turn = frame.turn;
  }
  if (!(half > 0 && wide > 0) || !Number.isFinite(x + y + half + wide + turn)) return;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const art = sink.part && frameInfo(strike);
  const painted = art && art.w === 189 && art.h === 320;
  const shape = (kind: 'tri' | 'box', at: number, length: number, width: number, colour: number, reverse = false) =>
    sink.add(kind, x + ux * at, y + uy * at, length, width, turn + (reverse ? Math.PI : 0), colour, 1);

  if (point) {
    // The first slice is shorter than the blade. Grow both bevels with it;
    // the spear never trails behind the only box which can hit the rider.
    const blade = Math.min(wide * 1.18, half * 2.5);
    if (painted && sink.part && !cutting(sink, x, y, Math.hypot(.93 * half, blade * 11 / 21))) {
      // Just the white light beyond the gauntlet, centred on the tip's row.
      const scale = blade / 21;
      sink.part(strike, x, y, art.w * half * 1.86 / 41, art.h * scale, turn, 0xffffff, 1,
        167.5 / art.w, 181 / art.h, false, x - .93 * half, y - 11 * scale, x + .93 * half, y + 10 * scale);
      return;
    }
    shape('tri', 0, half * 1.86, blade, ink);
    shape('tri', -half * .06, half * 1.56, blade * .74, gold);
    shape('tri', -half * .04, half * 1.44, blade * .38, ivory);
    shape('tri', -half * .62, half * .54, blade * .22, ink, true);
    return;
  }

  // A narrow inlaid thread and pointed gold settings, all on at once. Leave
  // the danger ground visible down both sides, even in the rotated cross.
  const span = half - Math.max(w.point, w.dark + w.pale - n.outsetL);
  const ray = Math.min(wide * .46, Math.max(w.pale * 3, .14));
  if (!(span > wide && ray > 0)) return;
  shape('box', 0, span * 2, ray, ink);
  shape('box', 0, span * 2 - ray, ray * .62, gold);
  shape('box', 0, span * 2 - ray, ray * .29, ivory);
  for (const fraction of [-.72, 0, .72]) {
    const at = fraction * span;
    const length = Math.min(wide * .85, span * .25);
    const cx = x + ux * at, cy = y + uy * at;
    const breadth = wide * 1.08;
    if (painted && sink.part && !cutting(sink, cx, cy, Math.hypot(length, breadth / 2))) {
      // One halo setting per pair of points, never another spear on the ray.
      sink.part(strike, cx, cy, art.w * breadth / 12, art.h * length * 2 / 23, turn - Math.PI / 2,
        0xffffff, 1, 103 / art.w, 43.5 / art.h, false,
        cx - breadth / 2, cy - length, cx + breadth / 2, cy + length);
      continue;
    }
    for (const sign of [-1, 1]) {
      shape('tri', at + sign * length * .5, length, wide * 1.08, ink, sign < 0);
      shape('tri', at + sign * length * .38, length * .76, wide * .75, gold, sign < 0);
      shape('tri', at + sign * length * .25, length * .5, wide * .42, ivory, sign < 0);
    }
  }
}
