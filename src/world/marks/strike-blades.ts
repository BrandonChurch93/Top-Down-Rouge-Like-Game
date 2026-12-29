import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** R3. The signed half-vector already faces the advancing end of each row. */
export function bladesStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'R3' || it.form !== 'live'
    || it.seen === 'spent' || card.kind !== 'lane' || !it.liveBox) return;
  const { x, y, hx, hy, w: width } = it.liveBox;
  const half = Math.hypot(hx, hy);
  const inset = Math.max(w.surround, w.dark + w.pale - n.outsetL);
  const pitch = 2 * (width - inset) / 3;
  // Leave the live core's leading line intact. The first slice grows from
  // the entry edge; at the far rim the stone sinks back into the floor.
  const crest = Math.min(w.pale, half * 0.5);
  const remaining = it.endAt !== undefined && sink.now !== undefined ? it.endAt - sink.now : Infinity;
  // Interpolation can reach endAt while the last live box still hurts.
  // Hold the last sinking pose until the simulation removes that box.
  const span = (2 * (half - inset) - crest) * Math.min(1, Math.max(1, remaining) / 4);
  if (!(span > w.surround && pitch > w.surround * 2 && Number.isFinite(span + pitch))) return;
  const u = hx / half, v = hy / half, turn = Math.atan2(hy, hx);
  const rider = sink.riderBox?.();
  const blade = 'field-la8/enemy_la8_the_dawn_archon';
  const art = sink.part && frameInfo(blade);
  for (let row = -1; row <= 1; row++) {
    const length = span * (row === 0 ? 1 : 0.82);
    const breadth = Math.min(pitch * 0.8, length * 0.62);
    const offset = length / 2 - half + inset;
    const cx = x + u * offset - v * row * pitch;
    const cy = y + v * offset + u * row * pitch;
    if (rider) {
      const rx = (Math.abs(u) * length + Math.abs(v) * breadth) / 2;
      const ry = (Math.abs(v) * length + Math.abs(u) * breadth) / 2;
      if (cx + rx >= rider.x0 && cx - rx <= rider.x1 && cy + ry >= rider.y0 && cy - ry <= rider.y1) continue;
    }
    // The Archon's pale blade and gilt socket stand clear of the folded
    // wing at (163,0)..(189,90). Clip before turning the point down-lane.
    // At a cut edge keep the shape version that can be trimmed to the rim.
    if (sink.part && art && !cutting(sink, cx, cy, Math.hypot(length, breadth) / 2)) {
      sink.part(blade, cx, cy, art.w * breadth / 26, art.h * length / 90,
        turn + Math.PI / 2, 0xffffff, 1, 176 / art.w, 45 / art.h, false,
        cx - breadth / 2, cy - length / 2, cx + breadth / 2, cy + length / 2);
      continue;
    }
    // Highdawn marble with a cool bevel and a narrow brass band at the heel.
    const lay = (shape: 'box' | 'tri', along: number, side: number, l: number, b: number, ink: number) =>
      sink.add(shape, cx + u * along * length - v * side * breadth, cy + v * along * length + u * side * breadth,
        l * length, b * breadth, turn, ink, 1);
    lay('box', -0.25, 0, 0.5, 1, 0x17151a);
    lay('tri', 0.25, 0, 0.5, 1, 0x17151a);
    lay('box', -0.23, 0, 0.42, 0.74, 0xa0abba);
    lay('tri', 0.17, 0, 0.39, 0.74, 0xa0abba);
    lay('box', -0.23, -0.18, 0.42, 0.36, 0xf1e7cf);
    lay('tri', 0.13, -0.12, 0.31, 0.36, 0xf1e7cf);
    lay('box', -0.37, 0, 0.1, 0.78, 0xc49b55);
  }
}
