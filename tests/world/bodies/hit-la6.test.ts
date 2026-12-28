import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { hitLA6 } from '../../../src/world/bodies/hit-la6';
import { paceLA6 } from '../../../src/world/bodies/pace-la6';
import type { PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it('adds a bounded recoil to each packed Citadel gait and returns to neutral without moving its support', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const names = ['ash_thrall', 'hellhound', 'obsidian_knight', 'cinder_acolyte', 'magma_imp',
    'iron_juggernaut', 'ember_husk', 'dread_herald', 'banner_of_ruin', 'ash_drake',
    'dread_champion', 'brimstone_warlock'];
  for (const name of names) {
    const look = 'enemy_la6_' + name, named = name === 'dread_champion' || name === 'brimstone_warlock';
    for (const tier of ['', named ? '-veteran' : '-tough']) for (const suffix of named ? [''] : ['', '_stride']) {
      const key = 'field-la6' + tier + '/' + look + suffix;
      const { w, h } = pack.frames[key]!;
      const row = item('enemy', { look, form: named ? 'namedElite' : 'regular', speed: 1 });
      const pose = (p: number) => hitLA6(row, key, w, h, 0, p)!;
      const mid = pose(.5), end = pose(1);
      expect(mid.from).toBeLessThan(0);
      expect(mid.dy).toBeGreaterThan(0);
      expect(mid.dx).toBeCloseTo(-hitLA6(row, key, -w, h, 0, .5)!.dx);
      expect(Math.hypot(end.dx, end.dy)).toBe(0);
      if (name === 'ash_drake') {
        expect(mid.dx).toBeGreaterThan(0);
        expect(mid.to + mid.dy).toBeLessThan(mid.from);
      } else {
        const gait = paceLA6(row, key, w, h, 0, suffix ? .12 : .62)!;
        expect(mid.from).toBe(gait.from);
        expect(mid.to).toBe(gait.to);
        expect(mid.to + mid.dy + gait.dy).toBeLessThan(mid.from);
        expect(mid.dx).toBeLessThan(0);
      }
      if (named || name === 'iron_juggernaut') expect(pose(.59).dy).toBeGreaterThan(pose(.3).dy);
      expect(hitLA6({ ...row, flags: FLAG.stunned }, key, w, h, 0, .5)).toBeUndefined();
      expect(hitLA6(row, key + '_strike', w, h, 0, .5)).toBeUndefined();
    }
  }
});
