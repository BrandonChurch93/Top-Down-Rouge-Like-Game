import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bossHitLA3 } from '../../../src/world/bodies/boss-hit-la3';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('keeps the Mire boss flinch planted across a live cut change and releases the third beat', () => {
  const { frames }: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  for (const tier of ['field-la3/', 'field-la3-dread/']) {
    const draw = (name: string, pose: string, p: number, side = 1, rot = 0) => {
      const look = 'enemy_la3_' + name;
      const key = tier + look + pose;
      const { w, h } = frames[key]!;
      const boss = item('enemy', { look, form: 'boss', card: 'B2', state: 'tell' });
      return bossHitLA3(boss, key, w*side, h, rot, p)!;
    };
    const bell = 'drowned_colossus';
    const contact = draw(bell, '_tell', 0), catchUp = draw(bell, '_strike', 1/3);
    expect(catchUp.dx).toBeLessThan(contact.dx);
    expect(catchUp.dy).toBeGreaterThan(contact.dy);
    expect(draw(bell, '_strike', 2/3).dx).toBeGreaterThan(0);
    const end = draw(bell, '_open', 1);
    expect(Math.hypot(end.dx, end.dy)).toBe(0);
    expect(bendWeight(draw(bell, '_open', 1/3), -80)).toBe(0);
    expect(draw(bell, '_fall', .5)).toBeUndefined();
    const rider = draw('toadback_smuggler', '_strike', 0);
    expect(bendWeight(rider, -110)).toBe(0);
    expect(bendWeight(rider, -220)).toBe(1);
    const mirror = draw('toadback_smuggler', '_strike', 0, -1, Math.PI/2);
    expect(mirror.dx).toBeCloseTo(-rider.dy);
    expect(mirror.dy).toBeCloseTo(-rider.dx);
    expect(draw('bloodfen_mosquito_queen', '', 0).dx).toBeGreaterThan(0);
    expect(draw('bloodfen_mosquito_queen', '_strike', 0).dx).toBeLessThan(0);
  }
});
