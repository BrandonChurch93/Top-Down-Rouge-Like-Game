import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bossHitLA6 } from '../../../src/world/bodies/boss-hit-la6';
import type { PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it('catches the struck Citadel shoulder, settles its load and clears on every packed boss pose', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  for (const name of ['basalt_behemoth', 'marshal_of_ruin', 'ashen_tithe_rider', 'ruin_arbalester',
    'twin_forge_wardens_hammer', 'twin_forge_wardens_cannon', 'ember_wyrm']) {
    const look = 'enemy_la6_' + name.replace(/_(hammer|cannon)$/, '');
    const hammer = name.endsWith('_hammer');
    for (const tier of ['field-la6/', 'field-la6-dread/']) for (const cut of ['', '_tell', '_strike', '_open']) {
      const key = tier + 'enemy_la6_' + name + cut;
      const { w, h } = pack.frames[key]!;
      const row = item('enemy', { look, picture: tier.includes('dread') ? 2 : 1,
        ...(hammer ? { form: 'part', hitAt: 8 } : { form: 'boss', flinchAt: 8 }),
        flags: cut === '_open' ? FLAG.open : 0 });
      const pose = (p: number) => bossHitLA6(row, key, w, h, 0, p)!;
      const catchPose = pose(1/3), load = pose(2/3), end = pose(1);
      expect(catchPose.dx).toBeLessThan(load.dx);
      expect(catchPose.dy).toBeLessThan(load.dy);
      expect(load.from).toBeLessThan(0);
      expect(load.to + load.dy).toBeLessThan(load.from);
      expect(bossHitLA6(row, key, -w, h, 0, 1/3)!.dx).toBeCloseTo(-catchPose.dx);
      expect(Math.hypot(end.dx, end.dy)).toBe(0);
      expect(bossHitLA6({ ...row, form: 'giant' }, key, w, h, 0, .5)).toBeUndefined();
      if (name.startsWith('twin_')) expect(bossHitLA6({ ...row, form: hammer ? 'boss' : 'part' },
        key, w, h, 0, .5)).toBeUndefined();
    }
  }
});
