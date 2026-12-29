import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const champion = 'field-la6/enemy_la6_dread_champion';
// Centre rows of five adjoining 19px cuts along the exposed magma sword.
const rows = [106, 111, 116, 121, 124] as const;

/** One of the Dread Champion's two simultaneous X-Cleave sectors.
 * Work from the locked apex and half-angle, never the body's later facing. */
export function xFinish(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, r: number, half: number, t: number): void {
  if (!(r > 0 && half > 0 && t >= 0 && t < 1)) return;
  // Both swords bite at impact. The bevel flares to full breadth on the
  // second key, then thins on the overshoot without sweeping a new front.
  const flare = Math.min(1, .65 + 1.4 * t, 1.6 - 1.2 * t);
  const opacity = Math.min(1, 4 * (1 - t));
  const art = sink.part && frameInfo(champion);
  if (sink.part && art?.w === 320 && art.h === 198 && !cutting(sink, x, y, r)) {
    // Lay one continuous edge on this lock. Its bright lower bevel faces
    // outwards. Bound the end corners by the inner radius, not the rim.
    const inner = (.78 - .106 * flare) * r;
    const depth = .87 * r - inner;
    const radius = inner + depth / 2;
    const step = 1.8 * Math.min(half, .6) / rows.length;
    const width = 2 * .87 * r * Math.tan(step / 2);
    for (let i = 0; i < rows.length; i++) {
      const a = angle + (2 - i) * step;
      const cx = x + radius * Math.cos(a), cy = y + radius * Math.sin(a);
      sink.part(champion, cx, cy, art.w * width / 19, art.h * depth / 24, a - Math.PI / 2,
        0xffffff, opacity, (233.5 + 19 * i) / art.w, rows[i]! / art.h, false,
        cx - width / 2, cy - depth / 2, cx + width / 2, cy + depth / 2);
    }
    return;
  }
  const edge = (reach: number, inner: number, arc: number, colour: number): void => {
    const outer = r * reach;
    sink.add('sector', x, y, outer, outer, angle, colour, opacity, half * arc, inner / reach);
  };
  edge(.88, .78 - .106 * flare, .95, 0x000000);
  edge(.85, .79 - .084 * flare, .91, 0xb22c18);
  edge(.84, .79 - .04 * flare, .87, 0xff7227);
  edge(.83, .805 - .012 * flare, .79, 0xffe2a0);
}
