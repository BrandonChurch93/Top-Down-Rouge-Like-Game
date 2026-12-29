import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la3-giant-bog-drowned/hook-strike-1';

// Giant Bog Drowned, hook-strike-1..3: a wet cut curling back under the
// iron tip. The hands stay on the giant's own picture.
export function hookLA3(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const a = angle + .42 * (t - .5);
  const u = span * Math.cos(a), v = span * Math.sin(a);
  const fade = 1 - .68 * t * t;
  const ink = 0x100e0c;
  const cut = (radius: number, turn: number, half: number, inner: number, colour: number): void => {
    const r = span * radius;
    sink.add('sector', x, y, r, r, a + turn, colour, fade, half, inner);
  };
  const art = sink.part && frameInfo(strike);
  if (sink.part && art && art.w === 207 && art.h === 178 && !cutting(sink, x, y, span / 2)) {
    // Beyond the last knuckle: (143,26)..(207,62). Level the raised
    // shaft before applying the sweep. The crop fits the contact disc.
    const scale = .76 * span / 64;
    sink.part(strike, x, y, art.w * scale, art.h * scale, a + .17, 0xffffff, fade,
      175 / art.w, 44 / art.h, false, x - 32 * scale, y - 18 * scale, x + 32 * scale, y + 18 * scale);
  } else {
    cut(.365, .38, 1.61, .54, ink);
    cut(.332, .38, 1.51, .71, 0x9e5834);
    cut(.319, .86, .91, .89, 0xf2c38e);
    cut(.338, -.64, .45, .81, 0xa1c7bf);
  }

  const trail = .32 + .08 * t;
  const px = x - .09 * u + trail * v, py = y - .09 * v - trail * u;
  sink.add('disc', px, py, .083 * span, .05 * span, a + .27, ink, fade);
  sink.add('disc', px, py, .057 * span, .027 * span, a + .27, 0xbfded5, fade);
}
