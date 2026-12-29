import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { shatterTheHotSlab } from '../../src/sim/boss/skylord-la6';
import { dropLA6 } from '../../src/world/floors/drop-la6';
import { untilPhase } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { recorder } from './marks/raster';

it('paints the near foot of the landed Wyrm slab without filling the rideable corners', () => {
  const f = landFixture(frame => skylord(frame, [shatterTheHotSlab()]), 6, 'Skylord');
  untilPhase(f, 'flight');
  const { x, y, r } = skylordOwn(f.fight).blocks.at(-1)!;
  const cuts: number[][] = [];
  const part: NonNullable<PictureSink['part']> = (name, _x, _y, _w, _h, _rot, _tint, alpha, _ax, _ay, _add, l, t, right, b) => {
    if (name === 'props-la6/pillar' && alpha > 0) cuts.push([l, t, right, b]);
  };
  dropLA6({ ...recorder().sink, part, picture() {} }, x, y, r, 'rest', .5, 1, true);
  const painted = (dx: number, dy: number) => cuts.some(c =>
    x + dx*r >= c[0]! && y + dy*r >= c[1]! && x + dx*r <= c[2]! && y + dy*r <= c[3]!);
  expect(painted(0, .98)).toBe(true);
  expect(painted(.6, .74)).toBe(true);
  expect(painted(.75, .9)).toBe(false);
  expect(painted(0, 1.01)).toBe(false);
});
