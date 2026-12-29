import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const gate = 'walls-la8/gate';

// At full interpolation (including a held frame) the render clock reads the
// next tick. The lit front must stay on the same collision box as the split.
export function hingeFront(box: NonNullable<WorldItem['liveBox']>): Extract<Card, { kind: 'lane' }> {
  const { x, y, hx, hy, w } = box;
  return { kind: 'lane', x, y, x2: x, y2: y, r: w, square: true, reach: Math.hypot(hx, hy), way: Math.atan2(hy, hx) };
}

/** R7. The split in the inlay travels with the live stone, not the locked lane. */
export function hingeStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'R7' || it.form !== 'live' ||
      it.seen === 'spent' || it.line || it.edges || card.kind !== 'lane' || !it.liveBox ||
      sink.now === undefined || it.liveAt === undefined || it.endAt === undefined ||
      sink.now < it.liveAt || sink.now >= it.endAt) return;
  const { x, y, hx, hy, w: width } = it.liveBox;
  const half = Math.hypot(hx, hy);
  // The first slice is only one tick deep. Keep a proportionate lip on
  // that slice instead of waiting for a full stone to emerge.
  const inset = Math.max(w.surround, w.dark + w.pale - n.outsetL);
  const reach = half - Math.min(half*.22, inset);
  const side = width - inset;
  if (!(reach > 0 && side > 0 && Number.isFinite(reach + side))) return;
  const u = hx/half, v = hy/half, turn = Math.atan2(hy, hx);
  // Crack on contact; close the two brass lips at the clipped deadline.
  // Only the gap changes, never the speed or position of the front.
  const gap = side * Math.min(.31, .12 + .05*(sink.now-it.liveAt), .09*(it.endAt-sink.now));
  const breadth = (side-gap)*.72;
  const rider = sink.riderBox?.();
  const art = sink.part && reach >= breadth * .6 && frameInfo(gate);
  for (const sign of [-1, 1]) {
    const offset = sign*(gap+breadth/2);
    const cx = x-v*offset, cy = y+u*offset;
    if (rider) {
      const rx = Math.abs(u)*reach + Math.abs(v)*breadth/2;
      const ry = Math.abs(v)*reach + Math.abs(u)*breadth/2;
      if (cx+rx >= rider.x0 && cx-rx <= rider.x1 && cy+ry >= rider.y0 && cy-ry <= rider.y1) continue;
    }
    const lay = (along: number, across: number, length: number, depth: number, ink: number) =>
      sink.add('box', cx+u*along*reach-v*sign*across*breadth, cy+v*along*reach+u*sign*across*breadth,
        length*reach, depth*breadth, turn, ink, 1);
    lay(0, 0, 2, 1, 0x17151a);
    if (sink.part && art && art.w === 386 && art.h === 138 &&
        !cutting(sink, cx, cy, Math.hypot(reach, breadth / 2))) {
      // Two pins and the brass lip under the terrace gate (94,105)..(138,118).
      // Mirror the lip toward the moving seam, inside the ink on each stone.
      const long = 1.74 * reach, wide = .8 * breadth;
      sink.part(gate, cx, cy, art.w * long / 44, -sign * art.h * wide / 13,
        turn, sign < 0 ? 0xffffff : 0xe1e6f5, 1, 116 / art.w, 111.5 / art.h, false,
        cx - long / 2, cy - wide / 2, cx + long / 2, cy + wide / 2);
    } else {
      lay(-.02, .06, 1.74, .66, sign < 0 ? 0xd4dfeb : 0x8294ad);
      lay(0, -.32, 1.78, .18, 0xc49b55);
    }
    lay(.69, -.05, .22, .7, 0xfff4bb);
  }
}
