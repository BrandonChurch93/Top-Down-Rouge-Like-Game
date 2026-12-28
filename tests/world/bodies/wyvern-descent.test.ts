import { expect, it } from 'vitest';
import { behaviourAttackNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { diveBendLA5 } from '../../../src/world/bodies/dive-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

it('keeps the Crag Wyvern on its shifted Dive clock through untargetable descent and touchdown', () => {
  const card = 'Dive, Flier', look = 'enemy_la5_crag_wyvern';
  const descent = ticksOf(behaviourAttackNumber(card, 'descent_s'));
  const span = ticksOf(behaviourAttackNumber(card, 'strike_s'));
  const start = 100, hold = 4;
  const body = item('enemy', { look, card, state: 'strike', stateSince: start, until: start + span + hold });
  const pose = (age: number, form: string, fieldRecruit: boolean, flags: number) => {
    const wyvern = { ...body, form, fieldRecruit, flags };
    return diveBendLA5(wyvern, recorder(0, start + hold + age).sink, 'field-la5/' + look + '_strike', 0, 0, 192, 108, 0);
  };
  for (const age of [0, descent - 1, descent]) {
    const regular = pose(age, 'regular', false, 0);
    if (age < descent) expect(regular?.dy).toBeLessThan(0);
    else expect(regular?.dy).toBeGreaterThan(0);
    expect(pose(age, 'regular', false, FLAG.untargetable)).toEqual(regular);
    expect(pose(age, 'helper', true, FLAG.untargetable)).toEqual(regular);
  }
  expect(pose(0, 'helper', false, FLAG.untargetable)).toBeUndefined();
  expect(pose(0, 'elite', true, FLAG.untargetable)).toBeUndefined();
  expect(pose(span, 'regular', false, FLAG.untargetable)).toBeUndefined();
});
