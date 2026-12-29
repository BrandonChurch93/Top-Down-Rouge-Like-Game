import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la5/enemy_la5_avalanche_ettin_strike';

// Glacier Rush and Twin Avalanche expose the ends of the same braced pine trunk.
export function driveLA5(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const thick = Math.min(.8 * depth, .15 * width);
  const roll = .07 * Math.sin(4 * Math.PI * t);
  const art = sink.part && depth >= .07 * width && frameInfo(strike);
  const pine = art && art.w === 284 && art.h === 320 && !cutting(sink, x, y, Math.hypot(depth, width) / 2);
  const ink = 0x100f16;
  for (const side of [-1, 1]) {
    const h = side > 0 ? thick : .72 * thick;
    const lead = depth / 2 - thick * (.58 + side * roll);
    const across = side * .38 * width;
    const bx = x + c * lead - s * across, by = y + s * lead + c * across;
    const out = angle + side * Math.PI / 2;
    if (pine && sink.part) {
      // Two strips of snowy bark before the hand. Turn both together so
      // the snow stays on the leading edge and the trunk tip faces out.
      const mid = side < 0 ? 40 : 110, length = side < 0 ? 52 : 64;
      const half = .11 * width;
      sink.part(strike, bx, by, art.w * 2 * half / length, art.h * h / 28, angle + Math.PI / 2,
        0xffffff, 1, mid / art.w, 151 / art.h, false, bx - half, by - h/2, bx + half, by + h/2);
      continue;
    }
    sink.add('box', bx, by, h, .22 * width, angle, ink, 1);
    sink.add('box', bx, by, .74 * h, .198 * width, angle, 0x553b32, 1);
    sink.add('tri', bx - .12 * h * c, by - .12 * h * s, .18 * width, .23 * h, out, 0x98694b, 1);

    // Dark rawhide near the grip, with a broken lip of snow on the driving face.
    const gx = bx + s * side * .043 * width, gy = by - c * side * .043 * width;
    sink.add('box', gx, gy, .86 * h, .036 * width, angle, ink, 1);
    sink.add('box', gx, gy, .72 * h, .019 * width, angle, 0xa58c7c, 1);
    sink.add('tri', bx + .235 * h * c, by + .235 * h * s, .2 * width, .35 * h, out, 0x85a9c9, 1);
    sink.add('tri', bx + .32 * h * c, by + .32 * h * s, .17 * width, .16 * h, out, 0xe2f4fc, 1);
  }
}
