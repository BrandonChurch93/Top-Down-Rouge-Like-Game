import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// R4: a piece of the Dread sled's bolted tail rail skids broadside.
export function swingLA5(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const rail = angle + Math.PI / 2;
  const ink = 0x0c111b;
  const kick = Math.min(1, Math.max(0, t));

  // The frost fan's normal pivot is outside the painting. Centre it on
  // the broken crest instead: even the corners stay within half a span.
  const cx = x - .13 * u + .13 * v, cy = y - .13 * v - .13 * u;
  const key = 'fx-frost/breath-60', frost = frameInfo(key);
  const radius = .29 * span;
  if (frost && !cutting(sink, cx, cy, radius)) {
    const scale = 2 * radius / Math.hypot(frost.wL, frost.hL);
    sink.picture(key, cx, cy, frost.wL * scale, frost.hL * scale, angle + Math.PI + .55,
      0xffffff, .95, .5, .5);
  } else {
    // A picture bypasses wall cuts; the two snow strokes can be clipped.
    sink.add('disc', cx, cy, .22 * span, .09 * span, rail - .42, 0x80a2bd, .95);
    sink.add('disc', x - .17 * u + .16 * v, y - .17 * v - .16 * u,
      .16 * span, .056 * span, rail - .55, 0xe0eff7, .95);
  }
  // Two chips peel off the trailing end independently of the spray.
  const lift = .21 + .12 * kick;
  sink.add('tri', x - lift * u + .19 * v, y - lift * v - .19 * u,
    .13 * span, .082 * span, angle - 2.7, 0xf1f7fc, 1);
  sink.add('tri', x - .14 * u + lift * v, y - .14 * v - lift * u,
    .095 * span, .064 * span, rail + 2.7, 0xc3ddec, 1);

  sink.add('box', x, y, .78 * span, .16 * span, rail, ink, 1);
  sink.add('box', x, y, .72 * span, .088 * span, rail, 0x535e72, 1);
  for (const side of [-1, 1]) {
    const bx = x - side * .177 * v, by = y + side * .177 * u;
    const tx = bx + .135 * u + .042 * v, ty = by + .135 * v - .042 * u;
    sink.add('tri', tx, ty, .35 * span, .207 * span, angle - .34, ink, 1);
    sink.add('tri', tx, ty, .24 * span, .119 * span, angle - .34, 0x95b4ce, 1);
    sink.add('disc', bx, by, .034 * span, .034 * span, 0, 0xc4d8e5, 1);
  }
}
