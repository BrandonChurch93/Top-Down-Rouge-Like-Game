import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bossHitLA7 } from '../../../src/world/bodies/boss-hit-la7';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('recoils, dips and braces above the retained Glade boss cut without shifting its foot', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  for (const name of ['briar_boggart', 'lantern_courtier', 'spore_duchess', 'deaths_head_moth',
    'hollow_herald', 'hob_horse_thief']) {
    const look = 'enemy_la7_' + name;
    const boss = item('enemy', { look, form: 'boss', flinchAt: 0 });
    for (const prefix of ['field-la7/', 'field-la7-dread/']) {
      const base = prefix + look;
      for (const cut of ['', '_tell', '_strike', '_open']) {
        const key = base + cut, frame = pack.frames[key]!;
        expect(frame.ay).toBe(1);
        const draw = (p: number, face = 1, rot = 0) => bossHitLA7(boss, key, face * frame.wL, frame.hL, rot, p)!;
        const recoil = draw(0), dip = draw(1 / 3), brace = draw(2 / 3), end = draw(1);
        expect(recoil.dx * brace.dx).toBeLessThan(0);
        expect(dip.dy).toBeGreaterThan(brace.dy);
        expect(dip.from).toBeLessThan(0);
        expect(dip.to + dip.dy).toBeLessThan(dip.from);
        expect(draw(0, -1, Math.PI / 2).dy).toBeCloseTo(-recoil.dx);
        expect(Math.hypot(end.dx, end.dy)).toBe(0);
        if (cut === '_open') expect(dip.dy).toBeLessThan(bossHitLA7(boss, base, frame.wL, frame.hL, 0, 1 / 3)!.dy);
      }
      expect(bossHitLA7(boss, base + '_fall', 1, 1, 0, .2)).toBeUndefined();
    }
  }
  const look = 'enemy_la7_the_gloaming_queen';
  expect(bossHitLA7(item('enemy', { look, form: 'boss' }), 'field-la7/' + look, 1, 1, 0, .2)).toBeUndefined();
});
