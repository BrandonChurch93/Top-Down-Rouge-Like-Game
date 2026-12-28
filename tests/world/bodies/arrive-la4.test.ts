import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { arriveLA4 } from '../../../src/world/bodies/arrive-la4';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;

it('plants only opted-in Desert event fighters and free helpers like their wave bodies', () => {
  for (const [form, name] of [['event', 'jackal_raider'], ['event', 'sand_skitterer'],
    ['helper', 'sandstone_golem']] as const) {
    const look = 'enemy_la4_' + name;
    const key = 'field-la4/' + look;
    const { w, h } = pack.frames[key]!;
    const wave = item('enemy', { look, form: 'regular' });
    const draw = (body: typeof wave) => arriveLA4(body, key, w, h, 0, 1/3);
    const recruit = { ...wave, form, fieldRecruit: true };
    expect(draw(wave)!.dy).toBeGreaterThan(0);
    expect(draw(recruit)).toEqual(draw(wave));
    expect(draw({ ...wave, form })).toBeUndefined();
    for (const extra of [{ form: 'child' }, { heldSince: 0 }, { pose: 'under' }, { raiseRise: 0 },
      { splitterAge: 0 }, { huntEntry: 0 }, { rallyRise: 0 }, { state: 'tell' }])
      expect(draw({ ...recruit, ...extra })).toBeUndefined();
  }
});

it('plants on the packed feet, loads and opens before handing off to pursuit', () => {
  for (const name of ['sand_skitterer', 'jackal_raider', 'sandstone_golem', 'sun_cult_archer',
    'cinder_scarab', 'dune_scorpion', 'sand_wraith', 'mirage_priest', 'dune_wyrmling',
    'obsidian_scarab_guard', 'sun_priestess']) {
    const look = 'enemy_la4_' + name;
    const named = name === 'obsidian_scarab_guard' || name === 'sun_priestess';
    for (const form of named ? ['namedElite', 'veteran'] : ['regular', 'elite']) {
      const tier = form === 'regular' ? '-tough' : form === 'veteran' ? '-veteran' : '';
      const key = 'field-la4' + tier + '/' + look;
      const { w, h, ay } = pack.frames[key]!;
      const body = item('enemy', { form, look });
      const pose = (p: number, width = w) => arriveLA4(body, key, width, h, 0, p)!;
      const count = form === 'regular' ? 3 : 4;
      expect(ay).toBe(1);
      expect(pose(0).from).toBeLessThanOrEqual(-.15 * h);
      expect(pose(0).to).toBeLessThan(pose(0).from);
      expect(pose(1 / count).dy).toBeGreaterThan(0);
      expect(pose(1 / count).dy).toBeGreaterThan(pose(1 - 1 / count).dy);
      expect(pose(0, -w)).toEqual({ ...pose(0), dx: -pose(0).dx });
      expect(new Set(Array.from({ length: count }, (_, i) => pose(i / count).dx)).size).toBe(count);
      expect(Math.hypot(pose(.999).dx, pose(.999).dy)).toBeLessThan(.01);
      expect(pose(1)).toBeUndefined();
    }
  }
});

it('does not replace a birth, crossing, attack, flier or boss pose', () => {
  const look = 'enemy_la4_sand_skitterer';
  const body = item('enemy', { look, form: 'regular' });
  for (const row of [{ form: 'child' }, { form: 'helper' }, { form: 'boss' }, { splitterAge: 0 },
    { raiseRise: 0 }, { huntEntry: 0 }, { state: 'tell' }, { look: 'enemy_la4_desert_roc_chick' },
    { glamour: { hazard: 1, body: look, x: 0, y: 0, stage: 1, step: true } }] as const) {
    const enemy = { ...body, ...row };
    expect(arriveLA4(enemy, 'field-la4/' + enemy.look, 1, 1, 0, .25)).toBeUndefined();
  }
});
