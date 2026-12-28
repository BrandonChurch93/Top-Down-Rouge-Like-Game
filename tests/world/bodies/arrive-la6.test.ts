import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { arriveLA6 } from '../../../src/world/bodies/arrive-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it('plants a called Ash Thrall like the regular, but not a split or raised Thrall', () => {
  const look = 'enemy_la6_ash_thrall';
  const plant = (form: string, extra: Partial<WorldItem> = {}) =>
    arriveLA6(item('enemy', { look, form, ...extra }), 'field-la6/' + look, 1, 1, 0, 1/3);
  const regular = plant('regular');
  expect(regular).toBeDefined();
  for (const form of ['helper', 'event']) {
    expect(plant(form)).toBeUndefined();
    expect(plant(form, { fieldRecruit: true })).toEqual(regular);
  }
  expect(plant('child', { fieldRecruit: true })).toBeUndefined();
  for (const cue of [{ splitterAge: 0 }, { raiseRise: 0 }, { rallyRise: 0 }])
    expect(plant('helper', { fieldRecruit: true, ...cue })).toBeUndefined();
});

it('plants the lead foot before the Citadel load, checks elite weight and yields at pursuit', () => {
  function pose(body: string, progress: number, form = 'regular', w = 1, extra: Partial<WorldItem> = {}) {
    const look = 'enemy_la6_' + body;
    const pack = form === 'veteran' ? 'field-la6-veteran' : w < 0 ? 'field-la6-tough' : 'field-la6';
    return arriveLA6(item('enemy', { look, form, ...extra }), pack + '/' + look, w, 1, 0, progress);
  }
  for (const body of ['ash_thrall', 'hellhound', 'obsidian_knight', 'cinder_acolyte', 'magma_imp',
    'iron_juggernaut', 'ember_husk', 'dread_herald', 'banner_of_ruin']) {
    const plant = pose(body, 1/3)!, follow = pose(body, 2/3)!;
    expect(plant.from).toBeLessThan(0);
    expect(plant.to).toBeLessThan(plant.from);
    expect(plant.dx).toBeLessThan(0);
    expect(plant.dy).toBeGreaterThan(follow.dy);
    expect(follow.dx).toBeGreaterThan(0);
    expect(pose(body, 2/3, 'regular', -1)!.dx).toBeCloseTo(-follow.dx);
    expect(pose(body, 1)).toBeUndefined();
  }
  expect(pose('iron_juggernaut', 1/3)!.dy).toBeGreaterThan(pose('banner_of_ruin', 1/3)!.dy);
  for (const [body, form] of [['hellhound', 'elite'], ['dread_champion', 'veteran'],
    ['brimstone_warlock', 'namedElite']] as const) {
    expect(pose(body, .5, form)!.dx).toBeGreaterThan(0);
    expect(pose(body, .75, form)!.dx).toBeLessThan(0);
    expect(pose(body, .9999, form)!.dx).toBeCloseTo(0, 6);
  }
  expect(pose('ash_drake', .2)).toBeUndefined();
  expect(pose('ember_husk', .2, 'boss')).toBeUndefined();
  for (const extra of [{ splitterAge: 0 }, { raiseRise: .5 }, { rallyRise: 0 }, { pose: 'air' },
    { state: 'strike' }, { flags: FLAG.reduceMotion }, { heldSince: 0 }]) {
    expect(pose('ember_husk', .2, 'regular', 1, extra)).toBeUndefined();
  }
});
