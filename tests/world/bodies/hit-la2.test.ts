import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { hitLA2 } from '../../../src/world/bodies/hit-la2';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';
import type { WorldItem } from '../../../src/contracts/world';

it.each([['event', 'bramble_pod'], ['helper', 'dire_wolf'], ['helper', 'briar_thrall']])(
  'keeps the %s %s on its regular hit hinge without pulling scripted bodies', (form, name) => {
    const look = 'enemy_la2_' + name;
    const hit = (patch: Partial<WorldItem>) => hitLA2(item('enemy', { look, form, ...patch }),
      'field-la2/' + look, 1, 1, 0, .2);
    const regular = hit({ form: 'regular' });
    expect(regular!.dx).toBeLessThan(0);
    expect(hit({ fieldRecruit: true })).toEqual(regular);
    expect(hit({})).toBeUndefined();
    for (const cue of [{ huntEntry: 0 }, { splitterAge: 0 }, { raiseRise: 0 }, { rallyRise: 0 },
      { heldSince: 0 }, { form: 'giant' }]) {
      expect(hit({ fieldRecruit: true, ...cue })).toBeUndefined();
    }
  });

it('replants free Blackwood cuts, lags the shield and tucks only the active side of the wing hinge', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  function hit(name: string, suffix = '', t = 0, form = 'regular', side = 1, rot = 0) {
    const look = 'enemy_la2_' + name;
    const tier = form === 'namedElite' ? '-veteran' : form === 'elite' ? '-tough' : '';
    const key = 'field-la2' + tier + '/' + look + suffix;
    const { w, h } = frames[key]!;
    return hitLA2(item('enemy', { look, form }), key, side*w, h, rot, t);
  }
  for (const name of ['briar_thrall', 'dire_wolf', 'barkskin_treant', 'thorn_archer', 'spore_puff',
    'bramble_pod', 'coven_hexer', 'root_creeper', 'relic_stag']) {
    const pull = hit(name, '_stride')!;
    expect(pull.dx).toBeLessThan(0);
    expect(bendWeight(pull, -15)).toBe(0);
    const mirrored = hit(name, '_stride', 0, 'regular', -1, Math.PI/2)!;
    expect(mirrored.dy).toBeCloseTo(-pull.dx);
    expect(mirrored.dx).toBeCloseTo(-pull.dy);
    const end = hit(name, '_stride', 1)!;
    expect(Math.hypot(end.dx, end.dy)).toBeCloseTo(0);
  }
  expect(hit('barkskin_treant', '', .46)!.dy).toBeGreaterThan(hit('barkskin_treant')!.dy);
  for (const name of ['alpha_dire_wolf', 'elder_briar_witch']) {
    expect(hit(name, '', .4, 'namedElite')!.dx).toBeLessThan(hit(name, '', 0, 'namedElite')!.dx);
  }
  for (const cut of ['', '_stride']) {
    const wing = hit('night_owlkin', cut, 0, 'elite')!;
    expect(wing.dx).toBeGreaterThan(0);
    expect(wing.dy).toBe(0);
    expect(bendWeight(wing, -60)).toBe(0);
    expect(bendWeight(wing, -126)).toBe(cut ? 0 : 1);
    expect(bendWeight(wing, -14)).toBe(cut ? 1 : 0);
    expect(hit('night_owlkin', cut, 1, 'elite')!.dx).toBeCloseTo(0);
  }
  expect(hit('thorn_archer', '_tell')).toBeUndefined();
  expect(hit('briar_thrall', '', 0, 'giant')).toBeUndefined();
});
