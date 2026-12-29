import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'body-la1-giant-gargoyle-hound/pounce-strike-1';

// EN3-4: the stone foreclaws reach furthest in flight.
export function pounceLA1(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  const reach = 4 * t * (1 - t);
  const scale = span * (.82 + .18 * reach);
  const art = sink.part && frameInfo(strike);
  if (sink.part && art && art.w === 190 && art.h === 106 && !cutting(sink, x, y, span / 2)) {
    // (144,86)..(172,106) clears the broken chain. Turn the paw from
    // down-right onto the lane; the 28x20 diagonal stays inside the tip.
    const px = scale / 36;
    sink.part(strike, x, y, art.w * px, art.h * px, angle - .73, 0xffffff, 1,
      158 / art.w, 96 / art.h, false, x - 14 * px, y - 10 * px, x + 14 * px, y + 10 * px);
    return;
  }

  const dx = Math.cos(angle) * scale, dy = Math.sin(angle) * scale;
  const ink = 0x100e0c;
  function tip(u: number, v: number, length: number, width: number, tilt: number, colour: number): void {
    sink.add('tri', x + u*dx - v*dy, y + u*dy + v*dx, length*scale, width*scale, angle + tilt, colour, 1);
  }

  const spread = .13 + .055 * reach;
  for (const side of [-1, 1]) {
    const tilt = side * (.15 + .19 * reach);
    tip(-.04, side*spread, .54, .20, tilt, ink);
    tip(-.06, side*spread, .41, .114, tilt, 0xb6ae88);
  }
  tip(.075, 0, .76, .29, 0, ink);
  tip(.054, 0, .62, .183, 0, 0x716d58);
  tip(.09, -.028, .53, .076, 0, 0xeee2cc);
}
