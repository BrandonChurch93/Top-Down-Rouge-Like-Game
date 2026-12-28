import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lordHitLA6 } from '../../../src/world/bodies/lord-hit-la6';
import type { PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it('keeps the Monarch flinch above the planted boots on all twelve packed phase poses', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const look = 'enemy_la6_the_ashen_monarch';
  for (const picture of [1, 2, 3]) for (const suffix of ['', '_tell', '_strike', '_open']) {
    const base = 'field-la6/' + look + (picture === 1 ? '' : '_phase' + picture);
    const key = base + suffix, { w, h, ay } = pack.frames[key]!;
    expect([h, ay]).toEqual([166, 1]);
    const row = item('enemy', { look, form: 'boss', picture, flags: suffix === '_open' ? FLAG.open : 0,
      state: suffix === '_open' ? 'recovery' : suffix.slice(1) || 'rest' });
    const pose = (p: number) => lordHitLA6(row, key, w, h, 0, p)!;
    const catchPose = pose(1/3), settle = pose(2/3);
    expect(catchPose.dx).toBeLessThan(settle.dx);
    expect(settle.dy).toBeGreaterThan(catchPose.dy);
    expect(settle.from).toBeLessThanOrEqual(-45);
    expect(settle.to + settle.dy).toBeLessThan(settle.from);
    expect(lordHitLA6({ ...row, form: 'lord' }, key, -w, h, 0, 1/3)!.dx).toBeCloseTo(-catchPose.dx);
    expect(Math.hypot(pose(.9999).dx, pose(.9999).dy)).toBeLessThan(.001);
    expect(pose(1)).toBeUndefined();
    expect(lordHitLA6(row, base + '_fall', w, h, 0, .5)).toBeUndefined();
    for (const other of [{ picture: picture%3 + 1 }, { state: 'break' }, { state: 'entry' }, { state: 'dying' },
      { pale: .5 }, { deadAt: 0 }, { heldSince: 0 }, { flags: FLAG.untargetable }, { flags: FLAG.reduceMotion }]) {
      expect(lordHitLA6({ ...row, ...other }, key, w, h, 0, .5)).toBeUndefined();
    }
  }
});
