import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const snarl = 'body-la7-giant-gloam-hound/pounce-tell-3';
const snap = 'body-la7-giant-gloam-hound/pounce-recovery-1';

// One snap per bound. The leading canines reach forward together, then
// close on landing; their roots stay apart so the bite reads in profile.
export function pounceLA7(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const reach = 4 * p * (1 - p);
  const close = Math.max(0, (p - .5) * 2);
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  // Just the muzzle. On landing, step around the foreleg above the nose.
  // Keep the crop inside the live capsule's end disc; pictures bypass cuts.
  const shut = close >= .5;
  const key = shut ? snap : snarl;
  const art = sink.part && frameInfo(key);
  if (sink.part && art && art.w === (shut ? 189 : 155) && art.h === (shut ? 72 : 133) &&
      !cutting(sink, x, y, span / 2)) {
    const lead = .12 * reach - .06;
    const cx = x + lead * u, cy = y + lead * v;
    const scale = .62 * span / 35;
    const turn = angle - .48 + .14 * close;
    const ax = shut ? 138.5 : 136.5, ay = shut ? 54.5 : 37.5;
    const draw = (left: number, top: number, right: number, bottom: number) =>
      sink.part!(key, cx, cy, art.w * scale, art.h * scale, turn, 0xffffff, 1,
        ax / art.w, ay / art.h, false, cx + (left - ax) * scale, cy + (top - ay) * scale,
        cx + (right - ax) * scale, cy + (bottom - ay) * scale);
    if (shut) {
      draw(121, 42, 144, 50);
      draw(121, 50, 150, 55);
      draw(126, 55, 156, 67);
    } else {
      draw(119, 21, 154, 43);
      draw(126, 43, 154, 54);
    }
    return;
  }
  for (const side of [-1, 1]) {
    const hook = .72 + .48 * close;
    const joint = .10 + .12 * reach + (side < 0 ? .025 : 0);
    const gap = .188 - .048 * close;
    function tooth(a: number, b: number, length: number, width: number, tilt: number, colour: number): void {
      sink.add('tri', x + a * u - side * b * v, y + a * v + side * b * u,
        span * length, span * width, angle - side * tilt, colour, 1);
    }
    const tip = joint + .057 * Math.cos(hook);
    const inner = gap - .057 * Math.sin(hook);
    tooth(joint - .176, gap + .027, .52, .245, .15, 0x14121a);
    tooth(tip, inner, .36, .175, hook, 0x14121a);
    tooth(joint - .18, gap + .026, .35, .137, .15, 0xb7afaa);
    tooth(tip, inner, .225, .091, hook, 0xf6e6cd);
  }
}
