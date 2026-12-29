import type { PictureBend, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const ice = 'body-ice/pane-2';
// Follow the sloping crystal from its bright tip to the blue foot.
// Straighten that facet inside the original black spike, leaving both edges clear.
const rows = [[52, 55, 6, .16, .012], [26, 61, 62, .53, .18], [6, 35, 132, .905, .355]] as const;
const facet: PictureBend = {
  dx: 0, dy: 0, from: 0, to: 0,
  pins: { columns: 2, points: rows.flatMap(([left, right, y, depth, half]) =>
    [left, right].map((x, side) => {
      const u = x / 65, v = y / 161;
      return { u, v, du: .5 + (side ? half : -half) - u, dv: depth - v };
    })) },
};

// The moving wave buckles plates of ice under the snow. Keep both rims and
// the spent hollow clear; the subsequent axe splinters have their own flight.
export function glacialCleave(sink: WorldSink, x: number, y: number, inner: number, outer: number, t: number): void {
  if (!(outer > inner && inner > 0) || !Number.isFinite(x + y + inner + outer + t)) return;
  const band = outer - inner;
  const p = Math.min(1, Math.max(0, t));
  const lift = p * (2 - p);
  const pane = frameInfo(ice);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + (i % 3 - 1) * .095;
    const c = Math.cos(a), s = Math.sin(a);
    const base = inner + band * (.17 + .12 * lift + (i % 2) * .08);
    const h = band * (.48 + .07 * (i % 3) - .12 * lift);
    const w = Math.min(.73 * band, .48 * base);
    const mid = base + h / 2;
    const bx = x + mid * c, by = y + mid * s;
    sink.add('tri', bx, by, h, w, a, 0x0b1420, 1);
    if (pane && pane.w === 65 && pane.h === 161 && !cutting(sink, bx, by, Math.hypot(h, w)/2)) {
      sink.picture(ice, bx, by, i % 2 ? -w : w, h, a + Math.PI/2, 0xffffff, 1, .5, .5, false, 0, facet);
      continue;
    }
    sink.add('tri', bx - .04 * h * c, by - .04 * h * s, .73 * h, .71 * w, a, 0x5488ad, 1);
    const face = (i % 2 ? -.08 : .08) * w;
    sink.add('tri', bx - face * s, by + face * c, .52 * h, .32 * w, a, 0xdff5ff, 1);
  }
}
