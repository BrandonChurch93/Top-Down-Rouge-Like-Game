import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const bells = 'arena-la7/rim_0';

// Rallying Roar: a folded bluebell or ivory petal, with a fleck of moth
// dust behind it. The fold belongs to this puff, even as it settles.
export function gustLA7(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, alpha: number, seed: number): void {
  if (!(span > 0 && alpha > 0) || !Number.isFinite(x + y + angle + span + alpha)) return;
  const turn = seed & 1 ? 1 : -1;
  const blue = (seed & 2) !== 0;
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  const a = Math.min(1, alpha);
  // Two lobes share a narrow base and open toward the leading end.
  const art = sink.part && frameInfo(bells);
  const painted = art && art.w === 48 && art.h === 64 && !cutting(sink, x, y, span / 2);
  function petal(along: number, across: number, length: number, breadth: number, tilt: number, tint: number, opacity: number): void {
    const px = x + along * u - turn * across * v, py = y + along * v + turn * across * u;
    const rot = angle + turn * tilt, half = length * span, wide = breadth * span;
    if (painted && sink.part) {
      // The two left bells on the rim, without stems or mushrooms.
      // Turn the flared hem outward and draw the fold along the wind.
      // Unlike the disc, a rectangular crop has corners at full length.
      const edge = .047 * span;
      sink.part(bells, px, py, turn * 48 * edge * 2 / 9, 64 * half * 2 / 9,
        rot - Math.PI / 2, 0xffffff, opacity * a, 6.5 / 48, (blue ? 13.5 : 31.5) / 64,
        false, px - edge, py - half, px + edge, py + half);
    } else sink.add('disc', px, py, half, wide, rot, tint, opacity * a);
  }
  petal(.10, .043, .35, .076, .17, blue ? 0x9ebcea : 0xd4dcbf, .69);
  petal(.14, -.047, .33, .065, -.16, blue ? 0xe0eaff : 0xfff6db, .86);
  sink.add('disc', x - .38 * u + turn * .058 * v, y - .38 * v - turn * .058 * u,
    .094 * span, .039 * span, angle + turn * .26, 0xe5e2bf, .52 * a);
}
