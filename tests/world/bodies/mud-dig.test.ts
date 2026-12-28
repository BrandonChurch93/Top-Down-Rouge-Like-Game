import { afterAll, beforeAll, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import pack from '../../../public/assets/la3/pack.json';
import { item, recorder } from '../marks/raster';

const land = pack as unknown as PackJson;
const look = 'enemy_la3_mud_lurker';
beforeAll(() => hold(land));
afterAll(() => drop(land));

function dig(tick: number, facing: 1 | -1 = 1, flags = 0) {
  const pictures: Parameters<WorldSink['picture']>[] = [];
  fieldPainter(look)!(item('enemy', { look, form: 'regular', state: 'dig', size: .3,
    flags, facing, stateSince: 3678, until: 3693, speed: 2 }), {
    ...recorder(0, 3678 + tick).sink, picture(...args) { pictures.push(args); },
  });
  const body = pictures.find(([key]) => key === 'field-la3/' + look)!;
  return { foot: body[2], height: body[4], head: body[12]?.dx };
}

it('braces, tucks and bobs into the soil without walking off the dig point', () => {
  const [start, brace, tuck, bob, last] = [0, 5, 10, 11, 14].map(t => dig(t).height);
  expect(brace).toBeLessThan(start!);
  expect(tuck).toBeLessThan(brace!);
  expect(bob).toBeGreaterThan(tuck!);
  expect(last).toBeLessThan(tuck!);
  expect(last).toBeGreaterThan(0);
  expect(dig(14).foot).toBe(0);
  expect(dig(10).head).toBeGreaterThan(0);
  expect(dig(10, -1).head).toBe(-dig(10).head!);
  expect(dig(14, 1, FLAG.reduceMotion).height).toBeGreaterThan(last!);
});
