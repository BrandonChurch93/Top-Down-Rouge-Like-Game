import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it('keeps the two Dawn Lancers on their own lane clocks through a hold and skid', () => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA8.4');
  const { state, ctx } = bed;
  const scene = new SceneModel();
  const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
  const lancer = () => bed.put('enemy_la8_dawn_lancer', 'regular', { x: -2.8, y: state.rider.pos.y });
  const first = lancer();
  for (let i = 0; i < 100 && !first.act; i++) step();
  expect(first.act?.state).toBe('tell');
  const firstAt = first.act!.since;
  state.rider.pos.y = 3;
  const second = lancer();
  for (let i = 0; i < 80 && !second.act; i++) step();
  expect(second.act?.state).toBe('tell');
  expect(second.act!.since - firstAt).toBeGreaterThanOrEqual(ctx.ticks(.25));
  state.rider.pos.y = 1.5;
  step(4);
  const lanes = state.hazards.filter(h => h.phase === 'tell' && (h.ownerId === first.id || h.ownerId === second.id));
  expect(lanes).toHaveLength(2);
  const [a, b] = lanes.map(h => h.mark!.shape);
  if (a?.kind !== 'box' || b?.kind !== 'box') throw Error('Missing parallel Ram marks');
  expect(Math.abs(a.y - b.y) - a.w - b.w).toBeGreaterThanOrEqual(2.1);
  const firstRelease = first.act!.until;
  const hold = (n: number) => {
    second.stunUntil = state.clock.tick + n + 1;
    step(n + 1);
  };
  hold(18);
  expect(first.act!.until).toBe(firstRelease);
  const body = () => scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === second.id)!;
  expect(body().until! - body().stateSince!).toBe(ctx.ticks(.90));
  for (const e of [first, second]) {
    expect(e.act?.dir).toEqual({ x: 1, y: 0 });
    expect(e.pos.y).toBe(e === first ? 0 : 3);
  }
  step(second.act!.until - state.clock.tick);
  expect(second.act?.state).toBe('strike');
  expect(first.act?.state).toBe('recover');
  hold(6);
  expect(body().until! - body().stateSince!).toBe(ctx.ticks(.55));
  step(second.act!.until - state.clock.tick);
  expect(second.act?.state).toBe('recover');
  hold(16);
  expect(body().until! - body().stateSince!).toBe(ctx.ticks(.72));
});
