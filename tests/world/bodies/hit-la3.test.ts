import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { hitLA3 } from '../../../src/world/bodies/hit-la3';
import { paceLA3 } from '../../../src/world/bodies/pace-la3';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('replants Mire hits over the moving cut and tucks only the high mosquito wing', () => {
  const { frames }: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  function cut(name: string, tier = '', stride = false) {
    const look = 'enemy_la3_' + name;
    const actor = item('enemy', { look, form: tier === '-veteran' ? 'veteran' : 'regular' });
    const key = 'field-la3' + tier + '/' + look + (stride ? '_stride' : '');
    const { w, h } = frames[key]!;
    const hit = (p: number, side = 1) => hitLA3(actor, key, w*side, h, 0, p)!;
    const end = hit(1);
    expect(Math.hypot(end.dx, end.dy)).toBe(0);
    expect(bendWeight(hit(.5), -.1*h)).toBe(0);
    return { actor, key, w, h, hit };
  }
  const foot = cut('bog_drowned');
  for (const form of ['event', 'helper']) {
    const recruit = { ...foot.actor, form, fieldRecruit: true };
    const flinch = (row: typeof foot.actor) => hitLA3(row, foot.key, foot.w, foot.h, 0, 0);
    expect(flinch(recruit)).toEqual(foot.hit(0));
    expect(flinch({ ...foot.actor, form })).toBeUndefined();
    expect(flinch({ ...recruit, heldSince: 0 })).toBeUndefined();
    expect(flinch({ ...recruit, splitterAge: 0 })).toBeUndefined();
  }
  expect(foot.hit(0).dx).toBeLessThan(0);
  expect(foot.hit(0, -1).dx).toBeCloseTo(-foot.hit(0).dx);
  expect(foot.hit(.8).dx).toBeGreaterThan(0);
  expect(hitLA3(foot.actor, foot.key + '_tell', foot.w, foot.h, 0, .3)).toBeUndefined();
  const troll = cut('mire_troll', '-tough', true);
  const walk = paceLA3(troll.actor, troll.key, troll.w, troll.h, 0, .11)!;
  expect(troll.hit(0).dy).toBeGreaterThan(troll.hit(.5).dy);
  expect(troll.hit(.5).dx).toBeLessThan(troll.hit(0).dx);
  expect(walk.dy + troll.hit(.5).dy).toBeLessThan(walk.from - walk.to);
  const witch = cut('coven_mire_witch', '-veteran');
  expect(witch.hit(.5).dx).toBeLessThan(witch.hit(0).dx);
  expect(bendWeight(witch.hit(.5), -.17*witch.h)).toBe(0);
  for (const stride of [false, true]) {
    const bug = cut('plague_mosquito', '-tough', stride);
    const tuck = bug.hit(0);
    expect(tuck.dx).toBeGreaterThan(0);
    expect(bendWeight(tuck, 56 - bug.h)).toBe(0);
    expect(bendWeight(tuck, 31 - bug.h)).toBeGreaterThan(.25);
  }
});
