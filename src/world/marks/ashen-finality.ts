import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const champion = 'field-la6/enemy_la6_dread_champion';

// Bearing, outward travel and size of each broken plate.
const plates = [[-.16, .28, .16], [.99, .2, .22], [1.85, .32, .13],
  [2.9, .22, .19], [3.92, .3, .13], [4.78, .23, .21], [5.51, .33, .11]] as const;

/** Dread Champion death impact only. The clipped danger pass owns both rims. */
export function ashenFinality(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const iron = 0x1c141b, red = 0xbd3116, ember = 0xff8724, hot = 0xfff4c5;
  const out = t * (2 - t), heat = 1 - .68 * t * t;

  // The molten edges of the two blades tear through a dark crust.
  sink.add('disc', x, y, .39*r, .33*r, -.16, iron, 1);
  sink.add('disc', x, y, .34*r, .28*r, -.16, red, 1);
  for (const a of [-.7, .76, 2.46, 3.94]) {
    const length = (.62 + .12*out) * r;
    const dx = Math.cos(a)*length, dy = Math.sin(a)*length;
    sink.add('tri', x + dx*.5, y + dy*.5, length, .27*r, a, iron, 1);
    sink.add('tri', x + dx*.44, y + dy*.44, .88*length, .19*r, a, ember, 1);
    sink.add('tri', x + dx*.35, y + dy*.35, .7*length, .105*r, a, hot, heat);
  }
  sink.add('disc', x, y, .23*r*heat, .2*r*heat, -.16, ember, 1);
  sink.add('disc', x, y, .16*r*heat, .14*r*heat, -.16, hot, 1);

  // Plates peel away from the core. Their inward faces stay incandescent.
  const art = sink.part && frameInfo(champion);
  const tint = Math.round(255 * heat) * 0x010101;
  for (const [a, travel, span] of plates) {
    const dx = Math.cos(a)*r, dy = Math.sin(a)*r;
    const d = .37 + travel*out, w = span*r;
    const px = x + dx*d, py = y + dy*d - .26*t*(1-t)*r;
    const turn = a + .56*t;
    if (sink.part && art?.w === 320 && art.h === 198 && !cutting(sink, px, py, Math.hypot(.42, .5)*w)) {
      // Small splinters take the exposed tip, larger plates the steel
      // just behind it. Turn the blade's hot lower edge toward the core.
      const tip = span < .16;
      sink.part(champion, px, py, art.w*w/(tip ? 36 : 30), art.h*.84*w/24,
        turn + Math.PI/2, tint, 1, (tip ? 301 : 270)/art.w, (tip ? 122 : 115)/art.h, false,
        px - .5*w, py - .42*w, px + .5*w, py + .42*w);
      continue;
    }
    sink.add('box', px, py, .84*w, w, turn, iron, 1);
    sink.add('box', px + dx*span*.09, py + dy*span*.09, .42*w, .67*w, turn, 0x695355, 1);
    sink.add('box', px - dx*span*.26, py - dy*span*.26, .2*w, .78*w, turn, ember, heat);
  }
}
