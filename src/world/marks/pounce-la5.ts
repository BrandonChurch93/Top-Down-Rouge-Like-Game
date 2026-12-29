import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la5-giant-snow-stalker/pounce-strike-1';

// Three frost-pale claws reach together, then rake down and spread at contact.
export function pounceLA5(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const land = Math.max(0, Math.min(1, (t - .55) / .45));
  const hook = angle + .32 + .34 * land;
  const art = sink.part && frameInfo(strike);
  if (sink.part && art && art.w === 151 && art.h === 107 && !cutting(sink, x, y, span / 2)) {
    // The three claws below the jaw, (105,82)..(142,107). Level the
    // downward wrist before raking; keep the spread inside the cap.
    const reach = .04 - .065 * land;
    const px = x + reach * u, py = y + reach * v;
    const w = (.72 - .06 * land) * span, h = (.49 + .076 * land) * span;
    sink.part(strike, px, py, art.w * w / 37, art.h * h / 25, hook - .84, 0xffffff, 1,
      123.5 / art.w, 94.5 / art.h, false, px - w/2, py - h/2, px + w/2, py + h/2);
    return;
  }
  const hx = Math.cos(hook) * span, hy = Math.sin(hook) * span;
  const ink = 0x0b0c13;
  for (let toe = -1; toe <= 1; toe++) {
    const reach = (toe === 0 ? .17 : .075) - .065 * land;
    const side = toe * (.195 + .038 * land) - .04;
    const bx = x + reach * u - side * v, by = y + reach * v + side * u;
    // Overlap the taper and hooked point so their black edges join at the bend.
    sink.add('tri', bx - .17 * u, by - .17 * v, .45 * span, .178 * span, angle + Math.PI, ink, 1);
    sink.add('tri', bx + .107 * hx, by + .107 * hy, .31 * span, .175 * span, hook, ink, 1);
    sink.add('tri', bx - .128 * u, by - .128 * v, .335 * span, .098 * span, angle + Math.PI, 0x9da7bc, 1);
    sink.add('tri', bx + .071 * hx, by + .071 * hy, .205 * span, .095 * span, hook, 0xe1ebf4, 1);
  }
}
