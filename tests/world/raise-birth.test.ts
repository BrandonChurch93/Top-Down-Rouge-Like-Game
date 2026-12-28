import { expect, it } from 'vitest';
import { bodyId } from '../../src/sim/enemies/index';
import { markTougher, num } from '../../src/sim/enemies/reads';
import { inSummonGrace, summonOf, summonerCard, swarmBody } from '../../src/sim/enemies/summoner';
import { riseFromRaise } from '../../src/world/raise-birth';
import { makeBed } from '../sim/enemies/driver';

it.each([
  [2, 'Coven Hexer', 'regular', false],
  [2, 'Coven Hexer', 'regular', true],
  [4, 'Mirage Priest', 'elite', false],
  [7, 'Ring-Weaver', 'regular', false],
  [7, 'Ring-Weaver', 'elite', false],
] as const)('LA%i %s %s (tougher %s) brings its own swarm to full height at contact grace end', (land, name, form, tough) => {
  const bed = makeBed(4, undefined, `LA${land}.6`);
  const { state, data, ctx } = bed;
  const { x, y } = state.rider.pos;
  const caster = bed.put(bodyId(data, 'LA' + land, name), form, { x: x - 4, y });
  if (tough) markTougher(caster);
  const card = summonerCard(ctx, caster);
  const born = () => state.enemies.find(e => summonOf(e)?.by === caster.id);
  for (let i = 0; i < 200 && !born(); i++) bed.step();
  const child = born()!;
  expect(child.body).toBe(swarmBody(ctx, caster.body));
  expect(riseFromRaise(caster, state.clock.tick)).toBeUndefined();
  const start = child.spawnTick;
  const end = summonOf(child)!.graceUntil;
  const shoulders = riseFromRaise(child, start)!;
  expect(shoulders).toBeGreaterThan(0);
  expect(shoulders).toBeLessThan(.7);
  const planted = riseFromRaise(child, start + ctx.ticks(num(card, 'strike_s')))!;
  expect(planted).toBeGreaterThan(.9);
  expect(planted).toBeLessThan(1);
  expect(riseFromRaise({ ...child, hp: 0 }, start)).toBeUndefined();
  bed.step(2);
  const held = riseFromRaise(child, state.clock.tick)!;
  child.stunUntil = state.clock.tick + 5;
  bed.step(4, () => expect(riseFromRaise(child, state.clock.tick)).toBeCloseTo(held, 9));
  expect(summonOf(child)!.graceUntil).toBe(end + 4);
  bed.step();
  expect(riseFromRaise(child, state.clock.tick)).toBeGreaterThan(held);
  bed.step(summonOf(child)!.graceUntil - state.clock.tick - 1);
  expect(inSummonGrace(state, child)).toBe(true);
  expect(riseFromRaise(child, state.clock.tick)).toBeLessThan(1);
  bed.step();
  expect(inSummonGrace(state, child)).toBe(false);
  expect(riseFromRaise(child, state.clock.tick)).toBe(1);
  expect(riseFromRaise(child, state.clock.tick + .5)).toBeUndefined();
});
