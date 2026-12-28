import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { paceLA3 } from '../../../src/world/bodies/pace-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

function draw(body: string, cycle: number, face = 1, extra: Partial<WorldItem> = {}) {
  const look = 'enemy_la3_' + body;
  const elite = body === 'bile_belly_troll' || body === 'coven_mire_witch';
  const key = (elite ? 'field-la3-veteran/' : 'field-la3-tough/') + look + (!elite && cycle < .5 ? '_stride' : '');
  return paceLA3(item('enemy', { look, form: elite ? 'namedElite' : 'regular', speed: 1, ...extra }), key, face, 1, 0, cycle);
}

it('keeps the second Mire group planted through its moving cuts and leaves buried claws alone', () => {
  for (const body of ['venom_toad', 'bloat_corpse', 'leech_broodmother', 'swamp_hag', 'mud_lurker']) {
    const near = draw(body, .25)!, far = draw(body, .75)!;
    expect(bendWeight(near, -.1)).toBe(0);
    expect(near.dx * far.dx).toBeLessThan(0);
    expect(draw(body, .75, -1)!.dx).toBeCloseTo(-far.dx);
    expect(draw(body, .25, 1, { card: 'attack' })).toBeUndefined();
  }
  expect(draw('venom_toad', .25)!.dy).toBeLessThan(0);
  expect(draw('bloat_corpse', .75)!.dx).toBeGreaterThan(draw('bloat_corpse', .5)!.dx);
  expect(bendWeight(draw('leech_broodmother', .14)!, -.3)).toBe(0);
  expect(draw('swamp_hag', .25)!.dy).toBeGreaterThan(draw('swamp_hag', .5)!.dy);
  expect(draw('mud_lurker', .25, 1, { pose: 'under' })).toBeUndefined();
  expect(draw('plague_mosquito', .25)).toBeUndefined();
});

it('loads the Mire bodies above their planted toes, tail or raft, with staggered heavy steps', () => {
  for (const body of ['bog_drowned', 'marsh_leech', 'mire_troll', 'bile_belly_troll', 'coven_mire_witch']) {
    const passing = draw(body, .25)!;
    expect(bendWeight(passing, -.1)).toBe(0);
    expect(draw(body, .25, -1)!.dx).toBeCloseTo(-passing.dx);
    expect(draw(body, 1)!.dy).toBeCloseTo(draw(body, 0)!.dy);
  }
  expect(draw('bog_drowned', .75)!.dy).toBeGreaterThan(draw('bog_drowned', .25)!.dy);
  expect(draw('marsh_leech', .5)!.dx - draw('marsh_leech', 0)!.dx).toBeGreaterThan(.18);
  for (const body of ['mire_troll', 'bile_belly_troll']) {
    expect(draw(body, .1)!.dy).toBeGreaterThan(draw(body, 0)!.dy);
    expect(draw(body, .25)!.dy).toBeLessThan(0);
  }
  expect(draw('coven_mire_witch', .5)!.dx).toBeLessThan(draw('coven_mire_witch', 0)!.dx);
  expect(draw('sunken_peddler', .25)).toBeUndefined();
  for (const skip of [{ splitterAge: 0 }, { raiseRise: .6 }, { pose: 'air' }, { state: 'tell' }, { flags: FLAG.reduceMotion }])
    expect(draw('marsh_leech', .25, 1, skip)).toBeUndefined();
});
