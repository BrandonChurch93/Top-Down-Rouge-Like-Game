import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { fallLA4 } from '../../../src/world/bodies/fall-la4';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;

it('folds the retained LA4 cuts without inverting rows or folding the landed painting twice', () => {
  for (const name of ['sand_skitterer', 'jackal_raider', 'sandstone_golem', 'sun_cult_archer',
    'cinder_scarab', 'dune_scorpion', 'sand_wraith', 'mirage_priest', 'dune_wyrmling',
    'desert_roc_chick', 'obsidian_scarab_guard', 'sun_priestess']) {
    const look = 'enemy_la4_' + name;
    const named = name === 'obsidian_scarab_guard' || name === 'sun_priestess';
    for (const tier of ['', named ? '-veteran' : '-tough']) {
      const base = 'field-la4' + tier + '/' + look;
      const form = named ? (tier ? 'veteran' : 'namedElite') : 'regular';
      const body = item('enemy', { look, form, deadAt: 1 });
      expect(pack.frames[base + '_fall']?.ay).toBe(1);
      expect(fallLA4(body, base + '_fall', 1, 1, 0, 1)).toBeUndefined();
      for (const suffix of ['', '_stride', '_tell', '_strike']) {
        const key = base + suffix, frame = pack.frames[key];
        if (!frame) continue;
        const pose = (p: number, w = frame.w) => fallLA4(body, key, w, frame.h, 0, p)!;
        expect(Math.hypot(pose(0).dx, pose(0).dy)).toBe(0);
        expect(pose(.24).dy).toBeLessThan(0);
        const end = pose(1);
        expect(end.from).toBeLessThan(0);
        expect(end.dy).toBeGreaterThan(.15 * frame.h);
        expect(end.to + end.dy).toBeLessThan(end.from);
        expect(pose(1, -frame.w)).toEqual({ ...end, dx: -end.dx });
      }
    }
  }
});

it('delays the shield, curls the stinger and closes a lowered wing less than a raised one', () => {
  const pose = (name: string, progress: number, cut = '', form = 'regular') => {
    const look = 'enemy_la4_' + name;
    return fallLA4(item('enemy', { look, form, deadAt: 0 }), 'field-la4/' + look + cut, 1, 1, 0, progress)!;
  };
  expect(pose('sandstone_golem', .42).dy).toBeLessThan(0);
  expect(pose('jackal_raider', .42).dy).toBeGreaterThan(0);
  expect(pose('dune_scorpion', 1).dx).toBeLessThan(0);
  expect(pose('desert_roc_chick', 1, '_stride').dy).toBeLessThan(pose('desert_roc_chick', 1).dy);
  expect(pose('jackal_raider', .25, '_strike').dx).toBeLessThan(pose('jackal_raider', .25).dx);
  expect(pose('jackal_raider', .42, '', 'elite').dy).toBeLessThan(pose('jackal_raider', .42).dy);
  expect(pose('giant_dune_scorpion', .5, '', 'boss')).toBeUndefined();
  expect(pose('sand_khan_of_the_jackals', .5, '', 'lord')).toBeUndefined();
});
