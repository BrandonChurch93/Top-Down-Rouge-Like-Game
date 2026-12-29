import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG, isKnight } from '../../../src/scenes/level/kinds';
import { chests } from '../../../src/sim/chests/index';
import { field, LINE, PICKUP } from '../../../src/sim/field/index';
import { fieldFixture, tick } from '../../sim/field/helpers';
import { body } from '../../sim/rider/helpers';

it('shows the Horn pull through a crowd, then substitutes a still cue for the final sweep', () => {
  const f = fieldFixture({}, { chests });
  const { state, ctx } = f;
  const { x, y } = state.rider.pos;
  const at = { x: x + state.view.w / 4, y };
  for (let i = 0; i < 30; i++) {
    body(f, at.x - i % 10 * 0.5, y + (i % 3 - 1) * 0.3, { body: 'enemy_la1_boar_raider', radius: 0.3 });
  }
  field.place(state, ctx, { kind: 'gem', pos: { ...at }, xp: 1 });
  field.place(state, ctx, { kind: 'gem', pos: { x: x + state.view.w, y }, xp: 2 });
  const baseGold = ctx.data.numbers('chest_gold')[0]!;
  state.field.chests.push({ id: 1, source: 'elite', pos: { ...at }, baseGold, touched: false, opened: false });
  field.place(state, ctx, { kind: 'coin', pos: { ...at }, gold: ctx.data.number('coin'), line: LINE.coin });
  field.place(state, ctx, { kind: 'pickup', pos: { x, y }, pickup: PICKUP.horn, amount: 0 });
  const model = new SceneModel();
  tick(f, 2);
  model.tick(state, f.ctx.events);
  const live = model.list(state, 1);
  expect(live.find(i => i.kind === 'ring' && i.look === 'pickup')?.form).toBe('horn');
  const gem = live.findIndex(i => i.kind === 'gem');
  expect(live[gem]!.x).toBeLessThan(at.x);
  expect(state.field.gems[1]!.pos.x).toBe(x + state.view.w);
  expect(live.find(i => i.kind === 'coin')?.x).toBe(at.x);
  expect(live.find(i => i.kind === 'chest')?.x).toBe(at.x);
  expect(live.findIndex(i => i.kind === 'coin')).toBeLessThan(live.findIndex(i => i.kind === 'enemy'));
  expect(live.filter(i => i.kind === 'enemy').length).toBeGreaterThan(20);
  expect(gem).toBeGreaterThan(live.map(i => i.kind).lastIndexOf('enemy'));
  expect(gem).toBeLessThan(live.findIndex(isKnight));

  field.beginClear(state, ctx);
  expect(state.gold.chestGoldAtEnd).toBe(baseGold);
  expect(state.field.chests[0]!.opened).toBe(true);
  const gold = state.gold.collected;
  const positions = () => model.list(state, 1).filter(i => i.kind === 'gem' || i.kind === 'coin')
    .map(i => [i.kind, i.x, i.y]);
  model.setReduceMotion(true);
  const still = positions();
  expect(still).toHaveLength(2);
  expect(model.list(state, 1).find(i => i.kind === 'gem')!.flags & FLAG.reduceMotion).toBeTruthy();
  state.clock.tick++;
  field.settle(state, ctx);
  model.tick(state, []);
  expect(positions()).toEqual(still);
  model.setReduceMotion(false);
  expect(positions()).not.toEqual(still);
  expect(f.xp.map(g => g.amount)).toEqual([1, 2]);
  expect(state.gold.collected).toBe(gold);
});
