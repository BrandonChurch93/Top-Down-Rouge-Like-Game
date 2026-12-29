import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const marble = 'props-la8/small';

export function splitInlay(sink: WorldSink, x: number, y: number, r: number): void {
  for (const side of [-1, 1]) {
    const cx = x + side * .19 * r, cy = y + .05 * r;
    sink.add('diamond', cx, cy, .69 * r, .13 * r, side * .24, 0x000000, 1);
    sink.add('diamond', cx, cy, .5 * r, .048 * r, side * .24, 0xd5a249, 1);
  }
}

/** Giant Dawn Lancer G3. Only the buried bronze point and split inlay;
 * the impact pose carries the upright haft and the rider-facing silhouette. */
export function breachLA8(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const ink = 0x000000, fade = Math.min(1, 4 * (1 - t));
  const out = t * (2 - t);
  const down = Math.PI / 2;
  // Jagged break under the point. Keep the gilt seam in two short pieces.
  splitInlay(sink, x, y, r);
  const collar = y - r * (.36 - .064 * out);
  const h = y + .056 * r - collar;
  sink.add('tri', x, collar + h / 2, h, .245 * r, down, ink, fade);
  sink.add('tri', x, collar + h * .42, h * .78, .169 * r, down, 0xb97837, fade);
  sink.add('tri', x - .019 * r, collar + h * .4, h * .72, .063 * r, down, 0xffdb8a, fade);
  sink.add('box', x, collar, .272 * r, .105 * r, 0, ink, fade);
  sink.add('box', x, collar, .215 * r, .05 * r, 0, 0xe2aa54, fade);

  // Broken blue-grey flags lift from the split, showing ivory facets.
  const stone = sink.part && frameInfo(marble);
  const chip = (u: number, v: number, size: number): void => {
    const cx = x + u * r * (.39 + .61 * out);
    const cy = y + r * (v * out - .64 * t * (1 - t));
    const a = u * (1 + 3 * out), w = size * r;
    sink.add('box', cx, cy, w, w * .66, a, ink, fade);
    // Just the chipped ivory cap above the gilt rim. The wall cutter
    // trims primitives, not pictures, so keep each obstructed chip cuttable.
    if (stone && stone.w === 70 && stone.h === 76 && sink.part && !cutting(sink, cx, cy, .6 * w)) {
      const scale = .86 * w / 43;
      sink.part(marble, cx, cy, stone.w * scale, stone.h * scale, a, 0xffffff, fade,
        35.5 / stone.w, 13.5 / stone.h, false,
        cx - 21.5 * scale, cy - 12.5 * scale, cx + 21.5 * scale, cy + 12.5 * scale);
      return;
    }
    sink.add('box', cx, cy, w * .76, w * .44, a, 0x909eb3, fade);
    sink.add('tri', cx, cy, w * .72, w * .42, a, 0xfff1d5, fade);
  };
  chip(-.59, -.19, .177);
  chip(-.33, .39, .128);
  chip(.44, -.33, .132);
  chip(.66, .14, .166);
}
