import { expect, it } from 'vitest';
import { buildModules, resumeSim } from '../../src/sim/index';
import { legalPicks } from '../../src/sim/cards/hand';
import { composed, makeCore } from './helpers';

it('targets only the last rank, then lets the rider collect Gold after Banish', () => {
  const core = makeCore();
  core.act('menu.title.ride');
  const state = core.state()!;
  const { modules, ctx } = resumeSim(state, buildModules());
  const starter = state.build.weapons[0]!.item;
  for (;;) {
    const next = legalPicks(state).find(item => item !== starter);
    if (!next) break;
    modules.cards.grant(state, ctx, next);
  }
  while (state.build.weapons[0]!.rank < ctx.data.number('rank_cap') - 1) modules.cards.grant(state, ctx, starter);
  modules.cards.gainXp(state, ctx, modules.cards.xpForNextLevel(state, ctx), 'gem');
  core.step();
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected Level Up');
  while (state.run.gateTick < hand.inputFrom) core.step();
  const targets = () => composed(core).controls.filter(c => c.id.startsWith('card:') && c.enabled).map(c => c.id);
  const charges = { ...state.charges };
  expect(hand.cards.map(c => c.kind)).toEqual(['weapon', 'heal', 'gold']);
  for (const mode of ['hold', 'banish']) {
    core.act('run.card.tool_' + mode);
    expect(targets()).toEqual(['card:0']);
    expect(core.act('card:1')).toBe('none');
    expect(core.act('card:2')).toBe('none');
    expect(core.ui().handMode).toBe(mode);
    expect(state.charges).toEqual(charges);
    if (mode === 'hold') core.act('run.card.tool_hold');
  }
  core.act('card:0');
  core.step();
  core.act('run.card.banish_confirm');
  core.step();
  while (state.run.gateTick < hand.inputFrom) core.step();
  expect(hand.cards.map(c => c.kind)).toEqual(['heal', 'gold']);
  expect(targets()).toEqual(['card:0', 'card:1']);
  expect(composed(core).controls.filter(c => c.id.startsWith('run.card.tool_') && c.enabled)).toEqual([]);
  const before = state.gold.collected;
  core.act('card:1');
  core.step();
  expect(state.gold.collected - before).toBe(ctx.data.number('full_build_gold') * state.build.derived.goldMult);
  expect(state.charges).toEqual({ ...charges, banish: charges.banish - 1 });
  expect(state.run.overlay).toBeNull();
  const tick = state.clock.tick;
  core.step();
  expect(state.clock.tick).toBeGreaterThan(tick);
});
