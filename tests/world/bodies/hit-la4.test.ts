import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { hitLA4 } from '../../../src/world/bodies/hit-la4';
import { paceLA4 } from '../../../src/world/bodies/pace-la4';
import type { PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;

it('flinches a recruited Raider or Roc on its stride without taking over a scripted pose', () => {
  for (const [form, name] of [['event', 'jackal_raider'], ['helper', 'desert_roc_chick']] as const) {
    const look = 'enemy_la4_' + name;
    const key = 'field-la4/' + look + '_stride';
    const { w, h } = pack.frames[key]!;
    const wave = item('enemy', { look, form: 'regular' });
    const draw = (body: typeof wave) => hitLA4(body, key, w, h, 0, 0);
    const recruit = { ...wave, form, fieldRecruit: true };
    expect(draw(wave)!.dx).toBeLessThan(0);
    expect(draw(recruit)).toEqual(draw(wave));
    expect(draw({ ...wave, form })).toBeUndefined();
    for (const extra of [{ fieldRecruit: false }, { form: 'child' }, { flags: FLAG.stunned },
      { heldSince: 0 }, { raiseRise: 0 }, { splitterAge: 0 }, { pose: 'under' }, { card: 'Dive, Flier' }])
      expect(draw({ ...recruit, ...extra })).toBeUndefined();
  }
});

it('keeps feet fixed and rows ordered over both steps, including heavier and named silhouettes', () => {
  for (const name of ['sand_skitterer', 'jackal_raider', 'sandstone_golem', 'sun_cult_archer',
    'cinder_scarab', 'dune_scorpion', 'sand_wraith', 'mirage_priest', 'dune_wyrmling',
    'obsidian_scarab_guard', 'sun_priestess']) {
    const look = 'enemy_la4_' + name;
    const named = name === 'obsidian_scarab_guard' || name === 'sun_priestess';
    for (const form of named ? ['namedElite', 'veteran'] : ['regular', 'elite']) {
      const tier = form === 'regular' ? '-tough' : form === 'veteran' ? '-veteran' : '';
      const body = item('enemy', { look, form });
      for (const cycle of [0, .25, .5, .75]) {
        const key = 'field-la4' + tier + '/' + look + (!named && cycle < .5 ? '_stride' : '');
        const { w, h, ay } = pack.frames[key]!;
        const walk = paceLA4(body, key, w, h, 0, cycle)!;
        const pose = (p: number, width = w) => hitLA4(body, key, width, h, 0, p)!;
        expect(ay).toBe(1);
        expect(pose(0).from).toBe(walk.from);
        expect(pose(0).to).toBe(walk.to);
        expect(pose(.53).dy + walk.dy).toBeLessThan(walk.from - walk.to);
        expect(pose(0, -w).dx).toBe(-pose(0).dx);
        expect(pose(0).dx).toBeLessThan(0);
        if (form !== 'regular') expect(pose(.38).dx).toBeLessThan(pose(0).dx);
        expect(Math.hypot(pose(.999).dx, pose(.999).dy)).toBeLessThan(.01);
        expect(pose(1)).toBeUndefined();
      }
    }
  }
});

it('pulls the shoulder back, delays the slab weight and never flinches a committed action', () => {
  const pose = (name: string, p: number, cut = '') => {
    const look = 'enemy_la4_' + name;
    return hitLA4(item('enemy', { look, form: 'regular' }), 'field-la4/' + look + cut, 1, 1, 0, p);
  };
  expect(pose('jackal_raider', 0)!.dy).toBeLessThan(0);
  expect(pose('jackal_raider', .53)!.dy).toBeGreaterThan(0);
  expect(pose('sandstone_golem', 0)!.dy).toBeGreaterThan(0);
  expect(pose('sandstone_golem', .53)!.dy).toBeGreaterThan(pose('sandstone_golem', 0)!.dy);
  expect(pose('jackal_raider', 0, '_tell')).toBeUndefined();
  expect(pose('giant_dune_scorpion', 0)).toBeUndefined();
});

it('tucks only the high wing inward on each painted Roc cut', () => {
  const look = 'enemy_la4_desert_roc_chick';
  const body = item('enemy', { look, form: 'regular' });
  for (const tier of ['field-la4/', 'field-la4-tough/']) for (const cut of ['', '_stride']) {
    const key = tier + look + cut;
    const { w, h } = pack.frames[key]!;
    const hit = hitLA4(body, key, w, h, 0, 0)!;
    expect(hit.dx * (cut ? -1 : 1)).toBeGreaterThan(0);
    expect(h + hit.from).toBeLessThan(30);
    expect(hit.to + hit.dy).toBeLessThan(hit.from);
    expect(hitLA4(body, key, w, h, 0, 1)).toBeUndefined();
  }
});
