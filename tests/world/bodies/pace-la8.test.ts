import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { paceLA8 } from '../../../src/world/bodies/pace-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it('carries the Highdawn ground cuts over their own supports only during free pursuit', () => {
  const cuts = [
    ['brazen_eye_wheel', 153, .06, .34], ['choir_cantor', 59, .12, .47],
    ['votive_censer', 170, .08, .32], ['shattered_idol', 86, .18, .39],
    ['gate_prelate', 124, .12, .64], ['standard_of_dawn', 174, .24, .78],
  ] as const;
  for (const [name, width, support, crown] of cuts) {
    const look = 'enemy_la8_' + name;
    const body = item('enemy', { look, form: 'regular', speed: 1 });
    const base = 'field-la8/' + look;
    const step = paceLA8(body, base + '_stride', width / 192, 1, 0, .25)!;
    const other = paceLA8(body, base, width / 192, 1, 0, .75)!;
    expect(bendWeight(step, -support), name).toBe(0);
    expect(bendWeight(step, -crown), name).toBe(1);
    expect(step.dx * other.dx, name).toBeLessThan(0);
    const mirror = paceLA8(body, 'field-la8-tough/' + look + '_stride', -width / 192, 1, 0, .25)!;
    expect(mirror.dx).toBeCloseTo(-step.dx);
    expect(mirror.dy).toBeCloseTo(step.dy);
    expect(paceLA8({ ...body, speed: 0 }, base, 1, 1, 0, .5)).toBeUndefined();
    expect(paceLA8({ ...body, card: 'Raise, Summoner' }, base, 1, 1, 0, .5)).toBeUndefined();
  }
  const look = 'enemy_la8_winged_sentinel';
  expect(paceLA8(item('enemy', { look, speed: 1 }), 'field-la8/' + look, 1, 1, 0, 0)).toBeUndefined();
});

it('keeps Highdawn feet planted across the stride change and loads shields later than the marching file', () => {
  const draw = (name: string, cycle: number, face = 1) => {
    const elite = name === 'judicator_of_the_gate' || name === 'chime_caller';
    const look = 'enemy_la8_' + name;
    const tier = face > 0 ? '' : elite ? '-veteran' : '-tough';
    const key = 'field-la8' + tier + '/' + look + (!elite && cycle < .5 ? '_stride' : '');
    return paceLA8(item('enemy', { look, speed: 1, form: elite ? 'namedElite' : 'regular' }), key, face, 1, .06 * face, cycle)!;
  };
  for (const name of ['marble_acolyte', 'marble_praetor', 'dawn_lancer', 'judicator_of_the_gate', 'chime_caller']) {
    const near = draw(name, 0), far = draw(name, .5);
    expect(bendWeight(near, -.05)).toBe(0);
    expect(bendWeight(far, -.6)).toBe(1);
    expect(near.dx).not.toBe(far.dx);
    expect(draw(name, .5, -1).dx).toBeCloseTo(-far.dx);
    expect(draw(name, 1)).toEqual(near);
    expect(draw(name, .5 - 1e-6).dy).toBeCloseTo(far.dy);
  }
  expect(draw('marble_acolyte', .25).dy).toBeLessThan(0);
  expect(draw('marble_acolyte', .75).dy).toBeGreaterThan(0);
  for (const name of ['marble_praetor', 'judicator_of_the_gate']) {
    expect(draw(name, 1/6).dy).toBeGreaterThan(draw(name, 0).dy);
    expect(draw(name, 1/3).dy).toBeLessThan(0);
  }
  const look = 'enemy_la8_dawn_lancer';
  for (const stop of [{ speed: 0 }, { state: 'tell' }, { pose: 'air' }, { flags: FLAG.reduceMotion }, { flags: FLAG.stunned }]) {
    expect(paceLA8(item('enemy', { look, speed: 1, ...stop }), 'field-la8/' + look, 1, 1, 0, .5)).toBeUndefined();
  }
});
