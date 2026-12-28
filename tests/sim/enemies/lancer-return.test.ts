import { expect, it } from 'vitest';
import { legOf } from '../../../src/sim/enemies/charger';
import { keysOf } from '../../../src/sim/enemies/hand';
import { rider } from '../../../src/sim/rider/index';
import { makeBed } from './driver';

it.each(['axis', 'plain', 'crossing'])('rechecks the Dawn Lancer return from its landed feet: %s', route => {
  const bed = makeBed(undefined, undefined, 'LA8.4');
  bed.modules.rider = rider;
  const { state, ctx } = bed;
  const body = 'enemy_la8_dawn_lancer';
  const lancer = bed.put(body, 'elite', { x: 3.25, y: .15 });
  for (let i = 0; i < 250 && keysOf(lancer).st !== 'recover'; i++) bed.step();
  expect(lancer.act).toMatchObject({ state: 'recover', dir: { x: -1, y: 0 } });
  const feet = { ...lancer.pos };
  const turn = keysOf(lancer).until;
  const dx = route === 'plain' ? 1.5 : .1;
  state.rider.pos = { x: feet.x + dx, y: feet.y + 1.8 };
  state.rider.prev = { ...state.rider.pos };
  const other = route === 'crossing' ? bed.put(body, 'regular',
    { x: state.rider.pos.x - 3.25, y: state.rider.pos.y }) : null;
  bed.step(turn - state.clock.tick);
  if (other) {
    expect(other.act).toMatchObject({ state: 'tell', dir: { x: 1, y: 0 } });
    expect(state.hazards.filter(h => h.phase !== 'spent').map(h => h.ownerId)).toEqual([other.id]);
    expect(lancer.act).toBeUndefined();
    return;
  }
  const back = legOf(state, ctx, lancer, 1);
  expect(lancer.act).toMatchObject({ state: 'tell', since: turn, until: turn + ctx.ticks(back.tell) });
  const dir = lancer.act!.dir;
  if (route === 'axis') expect(dir).toEqual({ x: 0, y: 1 });
  else expect(dir.x / dir.y).toBeCloseTo(dx / 1.8);
  const lane = state.hazards.find(h => h.ownerId === lancer.id && h.phase === 'tell')!;
  expect(lane.mark?.shape).toEqual(lane.shape);
  if (lane.shape.kind !== 'box') throw Error('Missing return lane');
  expect(lane.shape.x - lane.shape.hx).toBeCloseTo(feet.x);
  expect(lane.shape.y - lane.shape.hy).toBeCloseTo(feet.y);
});
