import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { arriveLA8 } from '../../../src/world/bodies/arrive-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it('plants the Highdawn file, transfers shield weight and yields to pursuit without replaying births', () => {
  const look = 'enemy_la8_marble_acolyte';
  const body = item('enemy', { look, form: 'regular' });
  const draw = (progress: number, actor = body, face = 1) => {
    const tier = face < 0 ? actor.form === 'namedElite' ? '-veteran' : '-tough' : '';
    return arriveLA8(actor, 'field-la8' + tier + '/' + actor.look, face, 1, 0, progress);
  };
  const foot = draw(0)!, shoulder = draw(1/3)!, brace = draw(2/3)!;
  for (const pose of [foot, shoulder, brace]) expect(bendWeight(pose, -.1)).toBe(0);
  expect(foot.dx).toBeLessThan(0);
  expect(shoulder.dx).toBeGreaterThan(0);
  expect(shoulder.dy).toBeLessThan(brace.dy);
  expect(draw(1/3, body, -1)!.dx).toBeCloseTo(-shoulder.dx);
  const shield = { ...body, look: 'enemy_la8_judicator_of_the_gate', form: 'namedElite' };
  expect(draw(.25, shield)!.dy).toBeGreaterThan(draw(0, shield)!.dy);
  expect(draw(.25, shield)!.dx).toBeLessThan(0);
  expect(draw(.5, shield)!.dx).toBeGreaterThan(draw(.75, shield)!.dx);
  expect(draw(.5, shield, -1)!.dx).toBeCloseTo(-draw(.5, shield)!.dx);
  expect(draw(.999, shield)!.dy).toBeCloseTo(0);
  expect(draw(1)).toBeUndefined();
  for (const cue of [{ form: 'boss' }, { form: 'child' }, { form: 'event' }, { raiseRise: 0 },
    { look: 'enemy_la8_shattered_idol', splitterAge: 0 }, { look: 'enemy_la8_winged_sentinel' },
    { huntEntry: 0 }, { state: 'tell' }, { flags: FLAG.stunned }, { flags: FLAG.reduceMotion }]) {
    expect(draw(.25, { ...body, ...cue })).toBeUndefined();
  }
});
