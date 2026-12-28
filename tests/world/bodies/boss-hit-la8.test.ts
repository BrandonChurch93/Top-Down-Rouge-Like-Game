import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bossHitLA8 } from '../../../src/world/bodies/boss-hit-la8';
import { releaseBendLA8 } from '../../../src/world/bodies/release-la8';
import { item, recorder } from '../marks/raster';

it('braces over the retained Highdawn boss cut without lifting the base or the released head', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  for (const name of ['gold_seam_titan', 'arbiter_of_rays', 'smoke_chain_bearer',
    'seraph_of_the_long_watch', 'hierarch_of_the_host', 'treasury_chariot']) {
    const look = 'enemy_la8_'+name;
    const body = item('enemy', { look, form: 'boss' });
    for (const pose of ['', '_tell', '_strike', '_open']) {
      const key = 'field-la8/'+look+pose;
      const { w, h, ay } = frames[key];
      const hit = (p: number) => bossHitLA8(body, key, w, h, 0, p)!;
      const contact = hit(0), load = hit(1/3), brace = hit(2/3), end = hit(1);
      expect(contact.dx).toBeLessThan(0);
      expect(load.dx).toBeLessThan(contact.dx);
      expect(load.dy).toBeGreaterThan(contact.dy);
      expect(brace.dx).toBeGreaterThan(0);
      expect(Math.hypot(end.dx, end.dy)).toBe(0);
      const support = name === 'treasury_chariot' ? 157 : h-30;
      expect(bendWeight(load, support-ay*h)).toBe(0);
      const dread = 'field-la8-dread/'+look+pose, cut = frames[dread];
      const mirrored = bossHitLA8(body, dread, -cut.w, cut.h, Math.PI/2, 1/3)!;
      expect(mirrored.dx).toBeCloseTo(-load.dy);
      expect(mirrored.dy).toBeCloseTo(-load.dx);
      if (name === 'seraph_of_the_long_watch' && pose === '_strike') {
        const diving = { ...body, card: 'S1', state: 'strike', pose: 'air', stateSince: 0, until: 100 };
        const bank = releaseBendLA8(diving, recorder(0, 96).sink, key, 0, 0, w, h, 0)!;
        const extra = bossHitLA8(diving, key, w, h, 0, 1/3)!;
        expect(bendWeight(extra, (396/512-ay)*h)).toBe(0);
        expect(bank.dy + extra.dy).toBeLessThan(bank.from-bank.to);
      }
    }
    expect(bossHitLA8(body, 'field-la8/'+look+'_fall', 1, 1, 0, 0)).toBeUndefined();
  }
  const look = 'enemy_la8_the_dawn_archon';
  expect(bossHitLA8(item('enemy', { look, form: 'boss' }), 'field-la8/'+look, 1, 1, 0, 0)).toBeUndefined();
});
