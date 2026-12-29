import type { State } from '../../sim/contract/index';
import type { DrawItem } from './kinds';
import type { PictureSink } from './table';

/** Crop only the visible paint. Neither moving a pool nor shrinking it
 * to fit the nearest wall would describe the hits on the playable side. */
export function mireEdge(s: PictureSink, pool: DrawItem, state: State): PictureSink {
  const b = state.field.bounds;
  const ring = state.boss?.ring?.locked ? state.boss.ring : undefined;
  if (!b && !ring) return s;
  const left = b?.x0 ?? -Infinity, right = b?.x1 ?? Infinity;
  const top = b?.y0 ?? -Infinity, bottom = b?.y1 ?? Infinity;
  const inside = (x: number, y: number, r: number) =>
    x - r >= left && x + r <= right && y - r >= top && y + r <= bottom &&
    (!ring || Math.hypot(x - ring.x, y - ring.y) + r <= ring.r);
  if (inside(pool.x, pool.y, pool.size)) return s;

  // The scene crops in local texture coordinates. Intersect both ends of
  // each strip with the four wall planes and the circle. Convexity keeps
  // the entire strip inside, even as the Fen rotates. Never re-tint a mark.
  function strips(x: number, y: number, radius: number, rot: number, disc: boolean,
    draw: (l: number, t: number, r: number, b: number) => void) {
    const c = Math.cos(rot), d = Math.sin(rot);
    const rx = ring ? (ring.x - x) * c + (ring.y - y) * d : 0;
    const ry = ring ? (ring.y - y) * c - (ring.x - x) * d : 0;
    const rows = Math.min(64, Math.max(8, Math.ceil(radius / (s.pixelL || .03))));
    const step = 2 * radius / rows;
    let lo: number, hi: number;
    function plane(a: number, gap: number) {
      if (a > 0) hi = Math.min(hi, gap / a);
      else if (a < 0) lo = Math.max(lo, gap / a);
      else if (gap < 0) hi = -Infinity;
    }
    function limit(v: number) {
      const px = x - v * d, py = y + v * c;
      plane(c, right - px); plane(-c, px - left);
      plane(d, bottom - py); plane(-d, py - top);
      if (ring) {
        const square = ring.r ** 2 - (v - ry) ** 2;
        if (square <= 0) { hi = -Infinity; return; }
        const span = Math.sqrt(square);
        lo = Math.max(lo, rx - span); hi = Math.min(hi, rx + span);
      }
    }
    for (let i = 0; i < rows; i++) {
      const t = i * step - radius, u = (i + 1) * step - radius;
      hi = disc ? Math.sqrt(radius ** 2 - ((t + u) / 2) ** 2) : radius;
      lo = -hi;
      limit(t); limit(u);
      if (hi > lo) draw(x + lo, y + t, x + hi, y + u);
    }
  }

  const clip: PictureSink = Object.create(s);
  clip.picture = (key, x, y, w, h, rot, tint, alpha, ax, ay, add) => {
    if (!s.part) return s.picture(key, x, y, w, h, rot, tint, alpha, ax, ay, add);
    strips(x, y, pool.size, rot, false, (l, t, r, b) =>
      s.part?.(key, x, y, w, h, rot, tint, alpha, ax, ay, !!add, l, t, r, b));
  };
  clip.add = (shape, x, y, w, h, rot, colour, alpha, p0, p1) => {
    if (shape !== 'disc' || inside(x, y, w)) return s.add(shape, x, y, w, h, rot, colour, alpha, p0, p1);
    // Resident pool discs before the sheet arrives, plus foam and flecks.
    strips(x, y, w, 0, true, (l, t, r, b) =>
      s.add('box', (l + r) / 2, (t + b) / 2, r - l, b - t, 0, colour, alpha));
  };
  return clip;
}
