import { expect, it } from 'vitest';
import { paceLA4 } from '../../../src/world/bodies/pace-la4';
import { item } from '../marks/raster';

function gait(name: string, cycle: number, width = 1, rot = 0) {
  const elite = name === 'obsidian_scarab_guard' || name === 'sun_priestess';
  const look = 'enemy_la4_' + name;
  const cut = elite ? 'field-la4-veteran/' + look : 'field-la4-tough/' + look + (cycle < .5 ? '_stride' : '');
  return paceLA4(item('enemy', { look, form: elite ? 'veteran' : 'regular' }), cut, width, 1, rot, cycle)!;
}

it('keeps both plants grounded and mirrors the upper body through the stride change', () => {
  for (const name of ['sand_skitterer', 'jackal_raider', 'sandstone_golem', 'dune_scorpion',
    'sun_cult_archer', 'cinder_scarab', 'sand_wraith', 'mirage_priest', 'dune_wyrmling',
    'obsidian_scarab_guard', 'sun_priestess']) {
    expect(gait(name, 1)).toEqual(gait(name, 0));
    const poses = [0, .25, .5, .75].map(t => {
      const p = gait(name, t);
      expect(p.from).toBeLessThanOrEqual(-.15);
      expect(p.to).toBeLessThan(p.from);
      expect(gait(name, t, -1)).toEqual({ ...p, dx: -p.dx });
      expect(gait(name, t, 1, Math.PI / 2).dy).toBeCloseTo(p.dx, 8);
      return p;
    });
    expect(new Set(poses.map(p => p.dx)).size).toBe(4);
  }
});

it('bounds higher than the low scuttle, delays the shield and loads both elites before lifting', () => {
  expect(gait('jackal_raider', .25).dy).toBeLessThan(gait('sand_skitterer', .25).dy);
  expect(gait('sandstone_golem', 0).dx).toBeLessThan(0);
  expect(gait('sandstone_golem', 1 / 6).dx).toBeGreaterThan(0);
  expect(gait('dune_scorpion', 0).from).toBeLessThan(-.3);
  for (const name of ['sandstone_golem', 'obsidian_scarab_guard', 'sun_priestess']) {
    for (const plant of [0, .5]) {
      expect(gait(name, plant + 1 / 6).dy).toBeGreaterThan(gait(name, plant).dy);
      expect(gait(name, plant + 2 / 6).dy).toBeLessThan(0);
    }
  }
});

it('keeps the smoking shell rigid and swings the wraith across its funnel without a second footfall', () => {
  expect(gait('cinder_scarab', .25).to).toBeGreaterThan(-.45);
  expect(gait('sand_wraith', 0).dx).toBeLessThan(0);
  expect(gait('sand_wraith', .5).dx).toBeGreaterThan(0);
  expect(gait('sand_wraith', .75).dy).toBeGreaterThan(0);
  expect(gait('mirage_priest', .25).from).toBeLessThan(-.15);
  expect(gait('sun_cult_archer', .25).to).toBeGreaterThan(-.6);
});

it('only carries the Wyrmling neck above the claws when surfaced and between cards', () => {
  const look = 'enemy_la4_dune_wyrmling', key = 'field-la4/' + look;
  const body = item('enemy', { look });
  expect(gait('dune_wyrmling', .25).from).toBeLessThan(-.3);
  expect(paceLA4({ ...body, pose: 'under' }, key, 1, 1, 0, .25)).toBeUndefined();
  expect(paceLA4({ ...body, card: 'Erupt, Burrower' }, key, 1, 1, 0, .25)).toBeUndefined();
  const roc = 'enemy_la4_desert_roc_chick';
  expect(paceLA4({ ...body, look: roc }, 'field-la4/' + roc, 1, 1, 0, .25)).toBeUndefined();
});

it('leaves air and action cuts alone', () => {
  const look = 'enemy_la4_jackal_raider', key = 'field-la4/' + look;
  const body = item('enemy', { look });
  expect(paceLA4({ ...body, pose: 'air' }, key, 1, 1, 0, .25)).toBeUndefined();
  expect(paceLA4({ ...body, state: 'recover' }, key, 1, 1, 0, .25)).toBeUndefined();
  expect(paceLA4(body, key + '_tell', 1, 1, 0, .25)).toBeUndefined();
});
