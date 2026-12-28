import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { eventBody } from '../../../src/sim/director/index';
import { taughtBodies } from '../../../src/sim/director/plan-of-level';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { ramBend } from '../../../src/world/bodies/ram-field';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it('the Dune Scorpion drawn for an ambush braces and drives only as a free recruit', () => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA4.3');
  const { state, ctx } = bed;
  const roster = taughtBodies(ctx.data, ctx.data.level(state.meta.start.level));
  const draw = eventBody('ambush', roster, n => n - 1);
  expect(draw.id).toBe('enemy_la4_dune_scorpion');
  const ram = bed.put(draw.id, 'event', { x: state.rider.pos.x - 4, y: state.rider.pos.y });
  const scene = new SceneModel();
  const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
  for (let i = 0; i < 300 && !ram.act; i++) step();
  expect(ram.act?.card).toBe('Ram, Telegraphed Charger');
  const pose = (stage: string) => {
    const body = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === ram.id)!;
    expect(body.state).toBe(stage);
    expect(body.fieldRecruit).toBe(true);
    const sink = { ...recorder().sink, now: state.clock.tick };
    const bend = (fieldRecruit: boolean) => {
      const item = { ...body, fieldRecruit };
      return ramBend(item, sink, 'field-la4/' + body.look + '_' + stage, body.x, body.y, body.facing, 1, 0);
    };
    expect(bend(false)).toBeUndefined();
    return bend(true)!.dx;
  };
  step(ram.act!.until - state.clock.tick - 1);
  expect(pose('tell')).toBeLessThan(0);
  step();
  expect(pose('strike')).toBeGreaterThan(0);
});

it.each(['regular', 'elite'] as const)('Glacial Ram %s loads and drives on each separately locked lane, turning only after landing', form => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA5.3');
  const { state, ctx } = bed;
  const ram = bed.put(bodyId(ctx.data, 'LA5', 'Glacial Ram'), form, { x: state.rider.pos.x - 4, y: state.rider.pos.y });
  const scene = new SceneModel();
  const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
  const pose = (stage: string) => {
    const body = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === ram.id)!;
    expect(body.state).toBe(stage);
    const key = 'field-la5/' + body.look + (stage === 'recover' ? '' : '_' + stage);
    const sink = { ...recorder().sink, now: state.clock.tick };
    const draw = (flags: number) => ramBend({ ...body, flags }, sink, key, body.x, body.y, body.facing, 1, 0);
    expect(draw(body.flags | FLAG.reduceMotion)).toBeUndefined();
    const bend = draw(body.flags)!;
    expect(bendWeight(bend, 0)).toBe(0);
    return bend.dx;
  };
  for (let i = 0; i < 300 && !ram.act; i++) step();
  expect(ram.act?.state).toBe('tell');
  state.rider.pos.x = ram.pos.x + 2;
  const finish = () => step(ram.act!.until - state.clock.tick);
  for (const side of form === 'elite' ? [1, -1] : [1]) {
    const start = { ...ram.pos };
    step(ram.act!.until - state.clock.tick - 2);
    expect(pose('tell') * side).toBeLessThan(0);
    expect(ram.pos).toEqual(start);
    finish();
    expect(pose('strike') * side).toBeGreaterThan(0);
    finish();
    const stop = { ...ram.pos };
    expect((stop.x - start.x) * side).toBeGreaterThan(0);
    step(Math.floor((ram.act!.until - state.clock.tick) / 2));
    const turn = pose('recover');
    if (form === 'elite' && side === 1) expect(turn).toBeLessThan(0);
    else expect(turn).toBeCloseTo(0);
    expect(ram.pos).toEqual(stop);
    finish();
  }
  expect(ram.act).toBeUndefined();
});
