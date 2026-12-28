import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { lordHitLA2 } from '../../../src/world/bodies/lord-hit-la2';
import type { PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

const look = 'enemy_la2_the_horned_warden', base = 'field-la2/' + look;

it('keeps the Warden’s hooves planted and rack rigid through all twelve combat cuts', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  for (const picture of [1, 2, 3]) {
    for (const suffix of ['', '_tell', '_strike', '_open']) {
      const key = base + (picture === 1 ? '' : '_phase' + picture) + suffix;
      const { w, h } = frames[key]!;
      const row = item('enemy', { form: picture === 1 ? 'boss' : 'lord', look, picture,
        flags: suffix === '_open' ? FLAG.open : 0 });
      const catchPose = lordHitLA2(row, key, w, h, 0, 1/3)!;
      const load = lordHitLA2(row, key, w, h, 0, 2/3)!;
      expect(bendWeight(load, -30)).toBe(0);
      expect(bendWeight(load, -150)).toBe(1);
      expect(catchPose.dx).toBeLessThan(load.dx);
      expect(load.dy).toBeGreaterThan(catchPose.dy);
      const mirror = lordHitLA2(row, key, -w, h, Math.PI/2, 1/3)!;
      expect(mirror.dy).toBeCloseTo(-catchPose.dx);
      const end = lordHitLA2(row, key, w, h, 0, 1)!;
      expect(Math.hypot(end.dx, end.dy)).toBe(0);
    }
  }
});

it('leaves gate, held, copy and mismatched Warden pictures alone', () => {
  const row = item('enemy', { form: 'lord', look });
  for (const patch of [{ state: 'entry' }, { state: 'break' }, { state: 'dying' }, { deadAt: 0 },
    { heldSince: 0 }, { pale: 0 }, { flags: FLAG.stunned }, { flags: FLAG.untargetable },
    { flags: FLAG.reduceMotion }, { picture: 3 }, { form: 'giant' }]) {
    expect(lordHitLA2({ ...row, ...patch }, base, 320, 234, 0, .3)).toBeUndefined();
  }
  expect(lordHitLA2(row, base + '_fall', 320, 234, 0, .3)).toBeUndefined();
});
