import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Before the log crosses the boards. Follow the shield's left edge past
// the troll's brow and knee (left, top, bottom in the 158 x 182 frame).
const shield = 'body-la3-giant-mire-troll/shove-tell-1';
const boards = [
  [121, 26, 34], [113, 34, 40], [105, 40, 47], [100, 47, 76],
  [104, 76, 103], [108, 103, 133], [112, 133, 157],
] as const;

export function shoveLA3(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const along = span * Math.cos(angle), across = span * Math.sin(angle);
  const fade = 1 - .75 * t * t;
  const ink = 0x191612;
  const art = sink.part && frameInfo(shield);
  if (sink.part && art && art.w === 158 && art.h === 182 && !cutting(sink, x, y, span / 2)) {
    const scale = .82 * span / 131;
    for (const [left, top, bottom] of boards) {
      sink.part(shield, x, y, art.w * scale, art.h * scale, angle + .14, 0xffffff, fade,
        129 / art.w, 91.5 / art.h, false, x + (left - 129) * scale, y + (top - 91.5) * scale,
        x + 29 * scale, y + (bottom - 91.5) * scale);
    }
  } else {
    // Pictures bypass cover; keep the cuttable furrow at walls.
    const length = span * (.56 + .2 * t);
    const cx = x - .18 * along, cy = y - .18 * across;
    sink.add('tri', cx, cy, length, .26 * span, angle + Math.PI, ink, fade);
    sink.add('tri', cx, cy, .91 * length, .18 * span, angle + Math.PI, 0xb47a48, fade);
  }
  const r = span * (.23 + .13 * t);
  sink.add('sector', x, y, r, r, angle, ink, fade, 1.32, .56);
  sink.add('sector', x, y, .94 * r, .94 * r, angle, 0xb3d5c5, fade, 1.23, .76);
  for (const side of [-1, 1]) {
    const out = side * (.23 + .2 * t);
    const dx = x + .15 * along - out * across, dy = y + .15 * across + out * along;
    sink.add('disc', dx, dy, .07 * span, .035 * span, angle + side, ink, fade);
    sink.add('disc', dx, dy, .05 * span, .02 * span, angle + side, 0xe6edcf, fade);
  }
}
