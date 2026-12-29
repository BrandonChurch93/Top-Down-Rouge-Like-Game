import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la6-giant-ash-thrall/hook-strike-1';

/** Giant Hook: one hot trace of the cleaver's hooked edge, not another weapon. */
export function hookLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const heat = 1 - .72 * t;
  const art = sink.part && frameInfo(strike);
  if (sink.part && art && art.w === 253 && art.h === 165 && !cutting(sink, x, y, span / 2)) {
    // From the guard to the hooked tip (173,15)..(253,65), clear of the fist.
    // The notch turns inward as the leading edge crosses the contact arc.
    const scale = span / 100, turn = angle + Math.PI / 2 + .14;
    sink.part(strike, x, y, art.w * scale, art.h * scale, turn, 0xffffff, 1,
      213 / art.w, 40 / art.h, false, x - 40 * scale, y - 25 * scale, x + 40 * scale, y + 25 * scale);
    const c = Math.cos(turn) * scale, s = Math.sin(turn) * scale;
    sink.add('disc', x - 10*c - 12*s, y - 10*s + 12*c, .23 * span, .013 * span, turn - .26, 0xffca70, heat);
    return;
  }
  const dx = Math.cos(angle) * span, dy = Math.sin(angle) * span;
  const ink = 0x100d0d;
  // Positions in radial and tangential shares of the contact diameter.
  function cut(out: number, across: number, length: number, width: number, tilt: number,
    colour: number, alpha: number): void {
    sink.add('disc', x + dx * out - dy * across, y + dy * out + dx * across,
      length * span, width * span, angle + Math.PI / 2 + tilt, colour, alpha);
  }

  // Turn the leading tip inward. Lay both black silhouettes before the coal seam.
  cut(.025, -.07, .404, .092, -.13, ink, 1);
  cut(.005, .295, .17, .076, .89, ink, 1);
  cut(.025, -.07, .369, .058, -.13, 0xc55526, 1);
  cut(.005, .295, .134, .043, .89, 0xdf6729, 1);
  cut(.049, -.06, .268, .026, -.13, 0xffca70, heat);
  cut(.023, .292, .089, .018, .89, 0xffde90, heat);
  cut(-.018, .161, .066, .041, 1.08, ink, 1);
}
