import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cuttingCrop } from './hole';

const strike = 'body-la6-giant-hellhound/pounce-strike-1';

/** Ashen Citadel: the Hellhound's bared fangs close on the last third of
 * each lunge. Only the tips turn in; the roots stay at the painted muzzle. */
export function pounceLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const snap = Math.max(0, 3 * t - 2);
  const art = sink.part && frameInfo(strike);
  for (const side of [-1, 1]) {
    const a = angle - side * (.13 + .32 * snap);
    const u = Math.cos(a) * span, v = Math.sin(a) * span;
    const bx = x - .205 * c - side * .252 * s;
    const by = y - .205 * s + side * .252 * c;
    const upper = side < 0;
    const scale = .026 * span;
    const half = (upper ? 5 : 4) * scale;
    const length = (upper ? 20 : 17) * scale;
    if (art?.w === 188 && art.h === 114 && sink.part &&
        !cuttingCrop(sink, bx + .5*length*Math.cos(a), by + .5*length*Math.sin(a), .5*length, half, a)) {
      // Split at the open bite, clear of the eye above and the paw below.
      // Anchor each tooth row at its rear edge so the roots stay put.
      sink.part(strike, bx, by, art.w * scale, art.h * scale, a, 0xffffff, 1,
        (upper ? 154 : 144) / art.w, (upper ? 70 : 78) / art.h, false,
        bx, by - half, bx + length, by + half);
      continue;
    }
    const fang = (at: number, length: number, width: number, colour: number): void =>
      sink.add('tri', bx + at*u, by + at*v, length*span, width*span, a, colour, 1);
    fang(.28, .56, .215, 0x000000);
    fang(.226, .407, .128, 0xe86a27);
    fang(.27, .35, .105, 0xfff1d9);
  }
}
