// The mark of a thing that will stand solid (the look `solid` of the row `warning`: paint.ts, brokenMark),
// or with MARKS_LOOK=neutral the mark of a hazard with another effect (the look `neutral`),
// laid by the painter itself and read as what it adds to any floor, as on-floor.ts reads a danger lane. No
// built page lays one yet (no maker of the rules writes the effect solid), so this is how it is looked at.
//
//   MARKS_BOX=<long>x<thick> MARKS_PX=<px a L> MARKS_OUT=/tmp/solid [MARKS_LOOK=solid|neutral] \
//   npx vitest run -c src/world/marks/dev/solid-on-floor.config.ts
//   python3 src/world/marks/dev/on-floor.py /tmp/solid <floor picture> <marked.png> <bare.png>
//
// MARKS_BOX is the footprint of the box in L, its long side and its thickness, as its card words them (the
// Sand Ridges: game-plan/ENEMIES-behaviours.md l.562); the data holds no length of it, so no number of the
// game is typed here and the command says it. The box is laid twice, level and askew; beside it stand the
// tool's own footprints of the other shapes (a larger box, a circle, a ring, a wedge and a wedge with a
// hole), sized by the box alone: they are cases of the painter and reach no picture of the game.
// The parts are read and written by lay-parts.ts (`<out>.bin`, `<out>.json`), which on-floor.py lays on a floor picture.
import { it } from 'vitest';
import type { WorldItem } from '../../../contracts/world';
import { item, recorder } from '../../../../tests/world/marks/raster';
import { NEUTRAL_LOOK, SOLID_LOOK, warning } from '../paint';
import { writeAdds } from './lay-parts';

it('lays the solid\'s bracket on every shape and writes what it adds to a floor', () => {
  const env = process.env;
  const look = env.MARKS_LOOK === NEUTRAL_LOOK ? NEUTRAL_LOOK : SOLID_LOOK;
  const box = /^([0-9.]+)x([0-9.]+)$/.exec(env.MARKS_BOX ?? '');
  if (!box) throw new Error('MARKS_BOX=<long>x<thick>, in L, as the card words the footprint');
  const long = Number(box[1]);
  const thick = Number(box[2]);
  const px = Number(env.MARKS_PX ?? '80');
  const out = env.MARKS_OUT ?? '/tmp/solid';
  const r = thick / 2;
  const reach = long / 2 - r;
  // The places, in the box's own long side: a row of cells, each as wide as the widest thing in it.
  const cell = long * 2;
  const w = Math.ceil(cell * 5.5 * px);
  const h = Math.ceil(cell * 1.5 * px);
  const { sink, parts } = recorder(1 / px);
  const lay = (more: Partial<WorldItem>): void => warning(item('warning', { look, form: 'tell', ...more }), sink);
  const row = (i: number, up: number): [number, number] => [cell * (0.6 + i), cell * up];
  let [x, y] = row(0, 0.4);
  lay({ shape: 'capsule', x: x - reach, y, x2: x + reach, y2: y, size: r });
  [x, y] = row(0, 1.05);
  lay({ shape: 'capsule', x: x - reach * Math.SQRT1_2, y: y - reach * Math.SQRT1_2, x2: x + reach * Math.SQRT1_2, y2: y + reach * Math.SQRT1_2, size: r });
  [x, y] = row(1, 0.4);
  lay({ shape: 'capsule', x: x - long / 2, y, x2: x + long / 2, y2: y, size: thick });
  [x, y] = row(1, 1.05);
  lay({ shape: 'circle', x, y, size: thick });
  [x, y] = row(2.1, 0.75);
  lay({ shape: 'ring', x, y, size: long, size2: long * 0.6 });
  [x, y] = row(3.1, 1.2);
  lay({ shape: 'sector', x, y, size: long * 1.4, angle: -Math.PI / 2, arc: 0.6 });
  [x, y] = row(4.1, 1.35);
  lay({ shape: 'sector', x, y, size: long * 1.7, size2: long * 0.9, angle: -Math.PI / 2, arc: 0.5 });
  writeAdds(parts, w, h, px, out, { attack: `the look ${look}, box ${env.MARKS_BOX}`, t: 0, look: 'steady', lengthL: long, radiusL: r });
});
