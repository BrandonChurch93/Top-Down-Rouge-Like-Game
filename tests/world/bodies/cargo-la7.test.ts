import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { cargoLA7 } from '../../../src/world/bodies/cargo-la7';
import { stepHz } from '../../../src/world/bodies/plan';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../marks/raster';

it('keeps the Hob glint on the heaped coins, even through a mirrored Back Kick', () => {
  const look = 'enemy_la7_gilded_hob';
  function draw(cut: string, now = 0, flags = 0, flashing = 'full', form = 'regular') {
    const { sink, parts } = recorder(1, now);
    const item = { kind: 'enemy', form, look, flags, angle: Math.PI,
      card: 'Back Kick, Plunderer', state: 'strike', stateSince: 0, until: 10 } as WorldItem;
    cargoLA7(item, { ...sink, flashing }, cut + look + (cut.endsWith('tough/') ? '_strike' : ''),
      81, 192, -162, 192, 0);
    return parts;
  }
  const base = 'field-la7/';
  expect(draw(base)[0]).toMatchObject({ x: 114, y: 15 });
  for (const flags of [0, FLAG.carriesGold]) expect(draw(base, 0, flags, 'full', 'event')).toEqual(draw(base));
  const kick = draw('field-la7-tough/');
  expect(kick[0]!.x).toBeCloseTo(162 - 55 + .17 * 192);
  expect(kick[0]!.y).toBeCloseTo(27);
  expect(draw(base, stepHz() / 4)).not.toEqual(draw(base));
  expect(draw(base, 7, FLAG.reduceMotion)).toEqual(draw(base));
  for (const mode of ['off', 'reduced']) expect(draw(base, 7, 0, mode)).toEqual(draw(base));
  expect(draw(base, 0, FLAG.leaving)).toEqual([]);
});
