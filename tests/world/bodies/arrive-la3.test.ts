import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bodyId } from '../../../src/sim/enemies/index';
import { arriveLA3 } from '../../../src/world/bodies/arrive-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { item } from '../marks/raster';

it('plants the first Mire step on visible grace, then releases the cut to pursuit', () => {
  const bed = makeBed(undefined, undefined, 'LA3.1');
  const p = bed.state.rider.pos;
  const entrants = ['Bog Drowned', 'Marsh Leech'].map((name, i) =>
    bed.put(bodyId(bed.data, 'LA3', name), 'regular', { x: p.x + (i ? -2 : 2), y: p.y }));
  const grace = bed.ctx.ticks(bed.data.number('arrival_grace_s'));
  bed.step();
  function draw(i: number, extra: Partial<WorldItem> = {}) {
    const e = entrants[i]!;
    expect(e.onScreenTick).toBeGreaterThanOrEqual(0);
    const progress = (bed.state.clock.tick - e.onScreenTick) / grace;
    const actor = item('enemy', { look: e.body, form: e.form, since: e.onScreenTick, ...extra });
    const key = 'field-la3/' + actor.look + (progress < .5 ? '_stride' : '');
    return arriveLA3(actor, key, i ? 1 : -1, 1, 0, progress);
  }
  expect(draw(0)!.dx).toBeGreaterThan(0);
  for (const form of ['event', 'helper']) {
    const recruit = { form, fieldRecruit: true };
    expect(draw(0, recruit)).toEqual(draw(0));
    expect(draw(0, { form })).toBeUndefined();
    expect(draw(0, { ...recruit, raiseRise: 0 })).toBeUndefined();
    expect(draw(0, { ...recruit, rallyRise: 0 })).toBeUndefined();
  }
  expect(draw(1)!.dx).toBeLessThan(0);
  expect(draw(0, { form: 'elite' })!.dy).toBeLessThan(draw(0)!.dy);
  expect(draw(1, { splitterAge: 0 })).toBeUndefined();
  expect(draw(1, { pose: 'under' })).toBeUndefined();
  expect(draw(0, { flags: FLAG.reduceMotion })).toBeUndefined();
  expect(draw(0, { form: 'boss' })).toBeUndefined();
  expect(draw(0, { look: 'enemy_la3_sunken_peddler' })).toBeUndefined();
  expect(draw(0, { look: 'enemy_la3_plague_mosquito' })).toBeUndefined();
  bed.step(Math.floor(grace / 3));
  expect(draw(0)!.dx).toBeLessThan(0);
  expect(draw(1)!.dx).toBeGreaterThan(0);
  expect(bendWeight(draw(1)!, -.09)).toBe(0);
  const witch = item('enemy', { form: 'namedElite', look: 'enemy_la3_coven_mire_witch' });
  const raft = arriveLA3(witch, 'field-la3-veteran/' + witch.look, 1, 1, 0, .5)!;
  expect(bendWeight(raft, -.18)).toBe(0);
  bed.step(grace - Math.floor(grace / 3));
  expect(draw(0)).toBeUndefined();
  expect(draw(1)).toBeUndefined();
});
