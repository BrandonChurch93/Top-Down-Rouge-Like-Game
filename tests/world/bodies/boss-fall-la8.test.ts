import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bossFallLA8 } from '../../../src/world/bodies/boss-fall-la8';
import { item } from '../marks/raster';

it('keeps Highdawn boss supports planted through retained poses and releases the painted fall', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  // Sample actual support rows from the top of the packed cuts.
  for (const [name, row] of [
    ['gold_seam_titan', 294], ['arbiter_of_rays', 284], ['smoke_chain_bearer', 297],
    ['seraph_of_the_long_watch', 292], ['hierarch_of_the_host', 289], ['treasury_chariot', 159],
  ] as const) {
    const look = 'enemy_la8_' + name;
    const body = item('enemy', { look, form: 'boss', deadAt: 42 });
    const base = 'field-la8/' + look;
    function draw(suffix: string, progress: number, face = 1, rot = 0) {
      const key = (face === 1 ? base : 'field-la8-dread/' + look) + suffix;
      const { w, h, ay } = frames[key];
      const bend = bossFallLA8(body, key, face*w, h, face*rot, progress)!;
      expect(bendWeight(bend, row-ay*h)).toBe(0);
      return bend;
    }
    for (const pose of ['', '_tell', '_strike', '_open']) {
      const start = draw(pose, 0), end = draw(pose, 1);
      expect(Math.hypot(start.dx, start.dy)).toBe(0);
      expect(end.dy).toBeGreaterThan(draw(pose, .5).dy);
      expect(end.dy).toBeLessThan(end.from-end.to);
      const dread = draw(pose, 1, -1, Math.PI/2);
      expect(dread.dx).toBeCloseTo(end.dy);
      expect(dread.dy).toBeCloseTo(end.dx);
    }
    expect(draw('_open', 1).dy).toBeLessThan(draw('', 1).dy);
    const { w, h } = frames[base + '_fall'];
    expect(bossFallLA8(body, base + '_fall', w, h, 0, 1)).toBeUndefined();
    expect(bossFallLA8({ ...body, form: 'giant' }, base, w, h, 0, .5)).toBeUndefined();
  }
  const look = 'enemy_la8_the_dawn_archon';
  expect(bossFallLA8(item('enemy', { look, form: 'boss' }), 'field-la8/'+look, 1, 1, 0, .5)).toBeUndefined();
});
