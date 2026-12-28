import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { lordHitLA3 } from '../../../src/world/bodies/lord-hit-la3';
import type { PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

const look = 'enemy_la3_the_drowned_baron';
const base = 'field-la3/' + look;

it('braces the Baron above the iron through all three painted phases, then releases', () => {
  const { frames }: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  for (const picture of [1, 2, 3]) {
    const actor = item('enemy', { look, picture, form: picture === 2 ? 'lord' : 'boss' });
    const stand = base + (picture === 1 ? '' : '_phase' + picture);
    for (const suffix of ['', '_tell', '_strike', '_open']) {
      const key = stand + suffix;
      const { w, h } = frames[key]!;
      const draw = (p: number, side = 1) => lordHitLA3(actor, key, side*w, h, 0, p)!;
      const hit = draw(0);
      expect(bendWeight(hit, -60)).toBe(0);
      expect(bendWeight(hit, -180)).toBe(1);
      expect(hit.dx).toBeLessThan(0);
      expect(draw(0, -1).dx).toBeCloseTo(-hit.dx);
      expect(draw(1/3).dy).toBeGreaterThan(0);
      expect(draw(2/3).dx).toBeGreaterThan(0);
      expect(Math.hypot(draw(.999).dx, draw(.999).dy)).toBeLessThan(.001);
    }
    const tell = lordHitLA3(actor, stand + '_tell', 1, 1, 0, 0)!;
    const strike = lordHitLA3(actor, stand + '_strike', 1, 1, 0, 0)!;
    expect(tell.to < strike.to).toBe(picture !== 3);
  }
});

it('does not replay a flinch on gates, held frames, copies or stale phase cuts', () => {
  const draw = (extra: Partial<WorldItem>, key = base) =>
    lordHitLA3(item('enemy', { look, form: 'boss', ...extra }), key, 320, 223, 0, .2);
  for (const state of ['entry', 'break', 'dying']) expect(draw({ state })).toBeUndefined();
  for (const flags of [FLAG.untargetable, FLAG.reduceMotion, FLAG.stunned]) expect(draw({ flags })).toBeUndefined();
  expect(draw({ heldSince: 0 })).toBeUndefined();
  expect(draw({ deadAt: 0 })).toBeUndefined();
  expect(draw({ pale: 0 })).toBeUndefined();
  expect(draw({ picture: 3 }, base + '_phase2_strike')).toBeUndefined();
  expect(draw({}, base + '_fall')).toBeUndefined();
});
