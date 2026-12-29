import type { PictureBend, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Trace the Judicator's left cutting edge and the ivory cap above the
// pillar's gilt lip. Both taper into the existing ink, not across it.
function facet(key: string, w: number, h: number, rows: [number, number, number][]) {
  const bend: PictureBend = {
    dx: 0, dy: 0, from: 0, to: 0,
    pins: { columns: 2, points: rows.flatMap(([left, right, y], i) =>
      [left, right].map((x, side) => {
        const u = x/w, v = y/h, progress = i/(rows.length-1);
        return { u, v, du: .5 + (side ? 1 : -1)*(.31 - .30*progress) - u, dv: .08 + .72*progress - v };
      })) },
  };
  return { key, w, h, bend };
}
const bronze = facet('field-la8/enemy_la8_judicator_of_the_gate_strike', 228, 320,
  [[24, 35, 255], [26, 34, 278], [39, 40, 305]]);
const marble = facet('props-la8/small', 70, 76, [[17, 52, 12], [25, 48, 16], [37, 39, 20]]);

// One broken marble seam, from the Judicator's boots toward the wall.
const fault = [[-0.43, 0], [-0.21, -0.09], [-0.12, 0.13], [0.12, -0.07], [0.22, 0.09], [0.45, -0.04]] as const;

export function halberdCross(sink: WorldSink, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const ink = 0x000000, fade = Math.min(1, 4 * (1 - t));
  // The whole fault opens at once. Limit its bevel by BOTH dimensions
  // so a turned corner cannot poke through a wall-shortened end.
  const gauge = Math.min(depth * 0.08, width * 0.14) * (1 - 0.32 * t);
  for (let i = 1; i < fault.length; i++) {
    const [a, b] = fault[i - 1]!, [u, v] = fault[i]!;
    const along = (a + u) * depth / 2, across = (b + v) * width / 2;
    const dx = (u - a) * depth, dy = (v - b) * width;
    const dir = angle + Math.atan2(dy, dx), len = Math.hypot(dx, dy);
    const px = x + c * along - s * across, py = y + s * along + c * across;
    sink.add('box', px, py, len, gauge, dir, ink, fade);
    sink.add('box', px - Math.sin(dir) * gauge * 0.24, py + Math.cos(dir) * gauge * 0.24,
      len * 0.91, gauge * 0.3, dir, i % 2 ? 0xe1d9c9 : 0x928fa7, fade);
  }
  // Paired bronze cuts at the root, with stone and brass thrown out sideways.
  const lift = 4 * t * (1 - t);
  function paint(material: typeof bronze, px: number, py: number, d: number, w: number, side: number) {
    const art = frameInfo(material.key);
    if (!art || art.w !== material.w || art.h !== material.h || cutting(sink, px, py, Math.hypot(d,w)/2)) return false;
    sink.picture(material.key, px, py, side*w, d, angle - Math.PI/2, 0xffffff, fade, .5, .5, false, 0, material.bend);
    return true;
  }
  for (let side = -1; side <= 1; side += 2) {
    const along = depth * -0.35, across = side * width * 0.14;
    const bx = x + c * along - s * across, by = y + s * along + c * across;
    sink.add('tri', bx, by, depth * 0.23, width * 0.24, angle, ink, fade);
    if (!paint(bronze, bx, by, depth * .23, width * .24, side)) {
      sink.add('tri', bx - c * depth * 0.014, by - s * depth * 0.014,
        depth * 0.17, width * 0.15, angle, 0xe3a34c, fade);
    }
    const out = side * width * (0.19 + 0.16 * lift), at = depth * (side * 0.18 + 0.09 * t);
    const px = x + c * at - s * out, py = y + s * at + c * out;
    sink.add('tri', px, py, depth * 0.075, width * 0.21, angle, ink, fade);
    if (!paint(side < 0 ? bronze : marble, px, py, depth * .075, width * .21, side)) {
      sink.add('tri', px, py, depth * 0.048, width * 0.12, angle, side < 0 ? 0xffcf77 : 0xc8c2b8, fade);
    }
  }
}
