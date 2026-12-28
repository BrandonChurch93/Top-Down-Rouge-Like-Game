import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { echoDiveBend } from '../../../src/world/bodies/echo-dive';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it('an elite Ash Drake banks anew and lands on each ring’s own live tick', () => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA6.5');
  const { state, ctx } = bed;
  const drake = bed.put(bodyId(ctx.data, 'LA6', 'Ash Drake'), 'elite', { x: state.rider.pos.x - 2, y: state.rider.pos.y });
  const model = new SceneModel();
  const step = (n = 1) => bed.step(n, () => model.tick(state, bed.events.splice(0)));
  const pose = (stage: string) => {
    const item = model.list(state, 0).find(o => o.kind === 'enemy' && o.id === drake.id)!;
    expect(item.state).toBe(stage);
    const sink = { ...recorder().sink, now: state.clock.tick };
    const key = 'field-la6/' + item.look + (stage === 'recover' ? '' : '_' + stage);
    const bend = (flags: number) => echoDiveBend({ ...item, flags }, sink, key, item.x, item.y, item.facing, 1, 0);
    expect(bend(item.flags | FLAG.reduceMotion)).toBeUndefined();
    const result = bend(item.flags)!;
    expect(bendWeight(result, 0)).toBe(0);
    if (stage === 'strike') expect(bend(item.flags | FLAG.untargetable)).toEqual(result);
    return result;
  };
  for (let i = 0; i < 360 && !drake.act; i++) step();
  let previousRadius = Infinity, previousLength = Infinity;
  for (const side of [1, -1]) {
    const rings = state.hazards.filter(h => h.ownerId === drake.id && h.mark?.kind === 'dive' && h.phase === 'tell');
    expect(rings).toHaveLength(1);
    const ring = rings[0]!;
    if (ring.shape.kind !== 'circle') throw new Error('expected a dive circle');
    const length = drake.act!.until - state.clock.tick;
    expect(length).toBeLessThan(previousLength);
    expect(ring.shape.r).toBeLessThan(previousRadius);
    previousLength = length;
    previousRadius = ring.shape.r;
    expect(pose('tell').dx).toBeCloseTo(0);
    step(length - 1);
    expect(pose('tell').dx * side).toBeGreaterThan(0);
    step();
    expect(pose('strike').dx * side).toBeGreaterThan(0);
    step(ring.liveAt - state.clock.tick - 1);
    const descending = pose('strike');
    step();
    expect(pose('strike').dy).toBeGreaterThan(descending.dy);
    expect(drake.pos.x).toBeCloseTo(ring.shape.x);
    expect(drake.pos.y).toBeCloseTo(ring.shape.y);
    step(ring.endAt - state.clock.tick);
    pose('recover');
    state.rider.pos.x = drake.pos.x - 2;
    state.rider.pos.y = drake.pos.y;
    step(drake.act!.until - state.clock.tick);
  }
  expect(drake.act).toBeUndefined();
});
