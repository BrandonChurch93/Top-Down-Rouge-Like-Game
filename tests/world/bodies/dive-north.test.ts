import { expect, it } from 'vitest';
import { behaviourAttackNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { diveBendLA5 } from '../../../src/world/bodies/dive-la5';
import { diveBendLA7 } from '../../../src/world/bodies/dive-la7';
import { item, recorder } from '../marks/raster';

it.each([
  ['enemy_la5_crag_wyvern', 'field-la5/', diveBendLA5],
  ['enemy_la7_gorget_moth', 'field-la7/', diveBendLA7],
] as const)('%s follows the regular Dive clock only for a Skylord recruit', (look, sheet, bend) => {
  const card = 'Dive, Flier';
  const landing = ticksOf(behaviourAttackNumber(card, 'descent_s'));
  for (const [state, age] of [['tell', 1], ['strike', landing - 1], ['strike', landing]] as const) {
    const until = 100 + ticksOf(behaviourAttackNumber(card, state === 'tell' ? 'tell_s' : 'strike_s'));
    const body = item('enemy', { look, card, state, stateSince: 100, until });
    const pose = (form: string, fieldRecruit = false, now = 100 + age) => {
      const flier = { ...body, form, fieldRecruit };
      return bend(flier, recorder(0, now).sink, sheet + look + '_' + state, 0, 0, 192, 108, 0);
    };
    const regular = pose('regular');
    expect(regular).toBeDefined();
    expect(pose('helper', true)).toEqual(regular);
    expect(pose('helper')).toBeUndefined();
    expect(pose('event', true)).toBeUndefined();
    expect(pose('helper', true, until)).toBeUndefined();
  }
});
