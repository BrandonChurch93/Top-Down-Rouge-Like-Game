import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Muzzle only, just below the eyes. The widest gape is the second strike.
const open = { key: 'body-la2-giant-dire-wolf/pounce-strike-2', w: 175, h: 103, cx: 156.5, cy: 42, width: 29, height: 26, tilt: .32 };
const closing = { key: 'body-la2-giant-dire-wolf/pounce-strike-1', w: 169, h: 100, cx: 157.5, cy: 41.5, width: 23, height: 19, tilt: .12 };
const shut = { key: 'body-la2-giant-dire-wolf/pounce-strike-3', w: 175, h: 96, cx: 163.5, cy: 57.5, width: 23, height: 15, tilt: .38 };

export function pounceLA2(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const bite = t * (2 - t);
  const jaw = bite < .5 ? open : bite < .88 ? closing : shut;
  const art = sink.part && frameInfo(jaw.key);
  if (sink.part && art && art.w === jaw.w && art.h === jaw.h && !cutting(sink, x, y, span / 2)) {
    const scale = .64 * span / jaw.width;
    const dx = .32 * span, dy = jaw.height * scale / 2;
    sink.part(jaw.key, x, y, art.w * scale, art.h * scale, angle - jaw.tilt, 0xffffff, 1,
      jaw.cx / art.w, jaw.cy / art.h, false, x - dx, y - dy, x + dx, y + dy);
    return;
  }
  for (const side of [-1, 1]) {
    for (const leading of [true, false]) {
      const u = leading ? .123 : -.131;
      const v = side * ((leading ? .234 : .194) - .074 * bite);
      const px = x + c * u - s * v, py = y + s * u + c * v;
      const turn = angle - side * ((leading ? .29 : .17) + .38 * bite);
      const length = span * (leading ? .44 : .266);
      const width = span * (leading ? .212 : .153);
      sink.add('tri', px, py, length, width, turn, 0x1b100c, 1);
      sink.add('tri', px, py, length * .72, width * .58, turn, leading ? 0xffedc5 : 0xd5ae81, 1);
    }
  }
}
