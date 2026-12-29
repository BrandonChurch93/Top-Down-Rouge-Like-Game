import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Reliquary Hart R4. Local down is outward; the chest slews across the
// sweep while the short length of hide stays pulled toward the antlers.
export function swingLA2(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  const ink = 0x211714, brass = 0xc17a23, gold = 0xffcf62;
  const slew = (t - .5) * .52;
  const turn = angle - Math.PI / 2 + slew;
  const c = Math.cos(turn) * span, s = Math.sin(turn) * span;
  function bar(u: number, v: number, w: number, h: number, colour: number, tilt = 0): void {
    sink.add('box', x + c * u - s * v, y + s * u + c * v, span * w, span * h, turn + tilt, colour, 1);
  }

  const pull = -.31 * Math.sin(slew);
  const rise = -.31 * Math.cos(slew);
  bar(pull, rise, .122, .31, ink, -slew);
  bar(pull, rise, .068, .31, 0x96512c, -slew);
  bar(pull, rise, .103, .035, brass, -slew);

  // Pivot the closed chest about its middle, not its loot ground anchor.
  // Pictures bypass mark cutters; use the old bars if a corner could clip.
  const key = 'field-loot/chest_boss';
  const cx = x - s * .07, cy = y + c * .07;
  const width = span * .67, height = span * .46;
  if (frameInfo(key) && !cutting(sink, cx, cy, Math.hypot(width, height) / 2)) {
    // Overlap the curved lid's transparent edge as the strap tilts.
    bar(pull / 2, rise / 2, .122, .12, ink, -slew);
    bar(pull / 2, rise / 2, .068, .12, 0x96512c, -slew);
    sink.picture(key, cx, cy, width, height, turn, 0xffffff, 1, .5, .5);
    return;
  }

  // Hammered lid, recessed front, hinge bands and pointed lock plate.
  bar(0, .07, .67, .46, ink);
  bar(0, .07, .615, .40, brass);
  bar(0, .125, .545, .225, 0x614029);
  bar(0, -.069, .60, .104, 0x99612b);
  bar(0, -.112, .565, .034, gold);
  bar(0, -.004, .63, .043, ink);
  for (const side of [-1, 1]) {
    const u = side * .222;
    bar(u, .064, .105, .425, ink);
    bar(u, .064, .068, .378, brass);
    bar(u, -.054, .068, .11, gold);
    bar(u, .193, .034, .034, gold);
  }
  bar(0, -.081, .085, .15, gold);
  bar(0, .039, .181, .181, ink, Math.PI / 4);
  bar(0, .039, .131, .131, gold, Math.PI / 4);
  bar(0, .039, .061, .061, 0x6b3616, Math.PI / 4);
}
