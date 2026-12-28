import { expect, it } from 'vitest';
import { paceLA7 } from '../../../src/world/bodies/pace-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

const moving = item('enemy', { speed: 2 });
const key = (body: string, tier = '') => 'field-la7' + tier + '/enemy_la7_' + body;

it('plants the Glade cuts, bounding higher on paws and trailing the shield after contact', () => {
  const step = (body: string, t: number, w = 1, rot = 0) =>
    paceLA7(moving, key(body + (t < .5 ? '_stride' : ''), '-tough'), w, 1, rot, t)!;
  const hound = 'gloam_hound', knight = 'blackthorn_knight', redcap = 'redcap_cutthroat';
  const bound = step(hound, .25);
  expect(bound.from).toBeLessThan(0);
  expect(bound.to).toBeLessThan(bound.from);
  expect(bound.dy).toBeLessThan(step(redcap, .25).dy);
  expect(step(hound, .25, -1, Math.PI / 2).dy).toBeCloseTo(-bound.dx);
  expect(step(redcap, .25).dy).toBeLessThan(step(redcap, .75).dy);
  expect(step(knight, .08).dy).toBeGreaterThan(step(knight, 0).dy);
  expect(step(knight, 1).dx).toBeCloseTo(step(knight, 0).dx);
});

it('shifts weight on the single elite cuts without moving the hoop like a spear', () => {
  const cast = (body: string, t: number) => paceLA7(moving, key(body, '-veteran'), 1, 1, 0, t)!;
  for (const body of ['huntsman_of_the_glade', 'armillary_countess']) {
    expect(cast(body, 0).dx * cast(body, .5).dx).toBeLessThan(0);
    expect(cast(body, .06).dy).toBeGreaterThan(cast(body, 0).dy);
    expect(cast(body, .25)).toEqual(paceLA7(moving, key(body), 1, 1, 0, .25));
  }
  expect(cast('huntsman_of_the_glade', .06).dy).toBeGreaterThan(cast('armillary_countess', .06).dy);
});

it('leaves other gaits, air, copies, holds and attacks to their own painters', () => {
  for (const body of ['gilded_hob', 'gorget_moth', 'redcap_cutthroat_tell']) {
    expect(paceLA7(moving, key(body), 1, 1, 0, 0)).toBeUndefined();
  }
  for (const override of [{ pose: 'air' }, { pale: .5 }, { state: 'recover' }, { flags: FLAG.reduceMotion }, { flags: FLAG.stunned }]) {
    expect(paceLA7({ ...moving, ...override }, key('gloam_hound'), 1, 1, 0, 0)).toBeUndefined();
  }
});

it('trails cloth below the lantern and hoops, but plants roots, mirror courtier and Piper', () => {
  for (const body of ['will_o_wisp', 'ring_weaver', 'cap_blight_toadstool', 'glamour_changeling', 'gloom_piper']) {
    const left = paceLA7(moving, key(body + '_stride', '-tough'), -1, 1, 0, .25)!;
    const right = paceLA7(moving, key(body), 1, 1, 0, .25)!;
    expect(left.dx).toBeCloseTo(-right.dx);
    expect(left.dy).toBeCloseTo(right.dy);
    expect(right.to > right.from).toBe(body === 'will_o_wisp' || body === 'ring_weaver');
    expect(right).not.toEqual(paceLA7(moving, key(body), 1, 1, 0, .75));
  }
});

it('waits for the Changeling to move without its copy and the Piper to finish its card', () => {
  const body = 'enemy_la7_glamour_changeling';
  const glamour = { hazard: 1, body, x: 1, y: 0, stage: 2 as const, step: false };
  for (const override of [{ glamour }, { splitterAge: 0 }, { speed: 0 }]) {
    expect(paceLA7({ ...moving, ...override }, key('glamour_changeling'), 1, 1, 0, .25)).toBeUndefined();
  }
  expect(paceLA7({ ...moving, card: 'Rally, War Banner' }, key('gloom_piper'), 1, 1, 0, .25)).toBeUndefined();
});
