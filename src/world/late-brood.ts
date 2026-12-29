import type { WorldSink } from '../contracts/world';
import { cutting } from './marks/hole';
import { frameInfo } from './sheets/pack';

// Only the late footfall. The neutral broken circle and the child's
// eventual rise belong to the birth painter, not to the dead Splitter.
export function lateBrood(sink: WorldSink, x: number, y: number, r: number,
  t: number, fade: number, still: boolean): void {
  if (!(r > 0 && fade > 0 && t >= 0) || !Number.isFinite(x + y + r + t + fade)) return;
  const key = Math.min(3, Math.floor(t * 4));
  const f = Math.min(1, fade);
  const stir = still || t >= 1 ? 0 : .036 * Math.sin(8 * Math.PI * t);
  const shade = 0x17151c;
  const base = y + .1 * r * (1 - f);
  const width = .23 + .12 * key;
  // A hairline in the soil opens, then shoulders and two tucked feet
  // resolve in the shadow. Flatten the silhouette before the dust clears.
  sink.add('disc', x, base, width * r, (.055 + key * .047) * f * r, 0, shade, .59 * f);
  if (key >= 2) {
    sink.add('disc', x, base - .17 * r * f, .29 * r, .19 * r * f, 0, shade, .66 * f * f);
    if (key === 3) for (const side of [-1, 1]) {
      sink.add('disc', x + side * .28 * r, base + .16 * r * f, .13 * r, .10 * r * f,
        side * .35, shade, .72 * f * f);
    }
  }
  const soil = frameInfo('fx-steel/dust-2') && frameInfo('fx-steel/grit') && !cutting(sink, x, y, r);
  for (const side of [-1, 1]) {
    const dx = side * (width + .07 + stir) * r;
    const dy = (.05 + .025 * key + side * stir) * r * f;
    if (soil) {
      // The grit leaves its lower inside corner as the slit widens.
      // Mirror about the footfall, not the sheet's weapon anchor.
      sink.picture('fx-steel/dust-2', x + dx * .82, base + dy, side * .42 * r, .29 * r * f,
        0, 0xffffff, .54 * f, .5, .5);
      if (key > 0) sink.picture('fx-steel/grit', x + dx, base - dy, side * .39 * r, .31 * r * f,
        0, 0xffffff, .68 * f, .5, .5);
      continue;
    }
    sink.add('disc', x + dx, base - dy, .14 * r, .074 * r * f, side * .2, 0x817568, .62 * f);
    sink.add('disc', x + dx * .82, base + dy, .105 * r, .054 * r * f, 0, 0xc0ad8c, .54 * f);
    if (key > 0) sink.add('disc', x + dx * .89, base - 2.3 * dy, .057 * r, .044 * r * f,
      0, 0xb3a489, .68 * f);
  }
}
