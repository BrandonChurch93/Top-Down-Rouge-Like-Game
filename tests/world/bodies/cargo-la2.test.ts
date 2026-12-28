import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { cargoLA2 } from '../../../src/world/bodies/cargo-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../marks/raster';

it('keeps the Relic Stag glint on the mirrored coffer through Back Kick and stills it in quiet modes', () => {
  const stag: WorldItem = {
    kind: 'enemy', look: 'enemy_la2_relic_stag', form: 'regular', id: 7, facing: -1,
    x: 2, y: 3, x2: 0, y2: 0, angle: Math.PI, arc: 0, size: .4, size2: 0, t: 0, value: 0, flags: 0,
  };
  function draw(now: number, patch: Partial<WorldItem> = {}, flashing = 'on', suffix = '_stride') {
    const { sink, parts } = recorder(0, now);
    const key = (suffix === '_strike' ? 'field-la2-tough/' : 'field-la2/') + stag.look + suffix;
    cargoLA2({ ...stag, ...patch }, { ...sink, flashing }, key, 2, 3, -192/144, 1, 0);
    return parts;
  }
  expect(draw(0)[0]!.x).toBeCloseTo(2 + 21/144);
  const kick = draw(0, { card: 'Back Kick, Plunderer', state: 'strike', stateSince: 0, until: 12 }, 'on', '_strike');
  expect(kick[0]!.x).toBeCloseTo(2 + 23/144 + .17);
  expect(kick[0]!.y).toBeCloseTo(3 - 89/144);
  expect(draw(0)).not.toEqual(draw(15));
  for (const flashing of ['reduced', 'off']) expect(draw(15, {}, flashing)).toEqual(draw(0));
  expect(draw(15, { flags: FLAG.reduceMotion })).toEqual(draw(0));
  expect(draw(15, { deadAt: 1 })).toEqual([]);
  expect(draw(15, { look: 'enemy_la2_dire_wolf' })).toEqual([]);
});
