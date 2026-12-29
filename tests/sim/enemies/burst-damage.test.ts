import { expect, it } from 'vitest';
import { hostOf } from '../../../src/sim/enemies/index';
import { made, put } from '../weapons/made_loop';

it('keeps damage, fresh rally links and late parts correct across kills in one weapon tick', () => {
  const run = made('LA1.5', null);
  const { state, ctx } = run.sim;
  const { enemies } = run.modules;
  const body = 'enemy_la1_boar_raider';
  const pos = state.rider.pos;
  const first = put(run, body, pos), second = put(run, body, pos), survivor = put(run, body, pos);
  const strike = (enemyId: number, amount: number) => enemies.damage(state, ctx, {
    enemyId, amount, weapon: 'frostfire_maelstrom', crit: false, kind: 'area',
  });
  expect(strike(first.id, first.hp)).toEqual({ dealt: first.maxHp, killed: true });
  // After the first death the index already exists. A fresh link must be
  // found even before any new enemy is appended.
  hostOf(state, ctx).link(second, [survivor], state.clock.tick + 1, false);
  expect(strike(second.id, second.hp)).toEqual({ dealt: second.maxHp, killed: true });
  expect(survivor.rallyUntil).toBeUndefined();
  expect(ctx.events.filter(e => e.type === 'enemyBeat' && e.beat === 'linksSnap')).toMatchObject([{ id: second.id }]);

  const part = enemies.spawn(state, ctx, { body, pos, form: 'part', parent: survivor.id, hpMult: 1, hp: null, slot: -1 });
  const half = survivor.maxHp / 2;
  expect(strike(survivor.id, half)).toEqual({ dealt: half, killed: false });
  expect(part.gone).toBe(false);
  expect(strike(survivor.id, survivor.maxHp)).toEqual({ dealt: half, killed: true });
  expect(part.gone).toBe(true);
  expect(strike(survivor.id, half)).toEqual({ dealt: 0, killed: false });
  expect(state.stats.kills).toBe(3);
});
