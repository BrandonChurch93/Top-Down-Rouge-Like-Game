import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { vulnerableLA8 } from '../../../src/world/bodies/vulnerable-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideRound, tick } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

it('keeps the halo with its notches from the earned Fixed Angles jam to the last open tick', () => {
  const { level, fight } = fightOf('Marksman', false, 8);
  const f = bossFixture({ level }), actor = enter(f, fight);
  const scene = new SceneModel();
  let count = 0, first = 0, last = 0;
  for (let i = 0; i < f.ctx.ticks(8); i++) {
    rideRound(f, 5, Math.PI/8);
    tick(f);
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(o => o.kind === 'enemy' && o.id === actor.id)!;
    const key = 'field-la8/'+body.look+'_open';
    const bend = vulnerableLA8(body, recorder(0, f.state.clock.tick).sink, key, 0, 0, 1, 1, 0);
    if (!f.state.boss!.open) {
      expect(bend).toBeUndefined();
      if (count) break;
      continue;
    }
    if (!count++) first = bend!.dy;
    expect(bendWeight(bend!, 116/320-1)).toBe(1);
    expect(bendWeight(bend!, 0)).toBe(0);
    last = bend!.dy;
  }
  expect(count).toBe(f.ctx.ticks(f.ctx.data.number('arbiter.jam_open_s')));
  expect(last).toBeLessThan(first);
  expect(f.state.boss!.open).toBe(false);
});

it.each([
  ['gold_seam_titan', 'drumStagger'],
  ['smoke_chain_bearer', 'beat'],
  ['hierarch_of_the_host', 'beat'],
  ['treasury_chariot', 'run'],
])('keeps the %s counter on its own open painting and off planted feet', (name, state) => {
  const look = 'enemy_la8_'+name, rail = state === 'run';
  const body = item('enemy', { form: 'boss', look, flags: FLAG.open, state,
    stateSince: 30, until: rail ? 30 : 150 });
  const key = 'field-la8/'+look+'_open';
  const draw = (now: number, b = body, cut = key, w = 1) =>
    vulnerableLA8(b, recorder(0, now).sink, cut, 0, 0, w, 1, 0);
  const held = draw(90)!;
  expect(bendWeight(held, -.1)).toBe(0);
  expect(draw(90, body, 'field-la8-dread/'+look+'_open', -1)!.dx).toBeCloseTo(-held.dx);
  if (rail) {
    expect(draw(150)!.dx).toBeLessThan(0);
    expect(draw(150, { ...body, flags: 0 })).toBeUndefined();
  } else {
    expect(draw(149)!.dy).not.toBeCloseTo(held.dy);
    expect(draw(150)).toBeUndefined();
  }
  expect(draw(90, body, key+'_strike')).toBeUndefined();
  expect(draw(90, { ...body, deadAt: 90 })).toBeUndefined();
  expect(draw(90, { ...body, censerOut: true })).toBeUndefined();
  for (const flag of [FLAG.reduceMotion, FLAG.stunned, FLAG.leaving]) {
    expect(draw(90, { ...body, flags: FLAG.open | flag })).toBeUndefined();
  }
});
