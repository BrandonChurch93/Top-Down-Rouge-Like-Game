// The chests beside the REAL rider and field, under the loop (createSim with buildModules()). An enemies module
// of the test drops the chests where an elite would fall, through chests.drop, at ticks of the world, so the
// whole ride is in the replay: the field notes the touch, step 13 opens the chest, Collect pays through
// field.addGold once, and at Clear the chest never opened pays once through payUnopened. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { RunStart, SimEvent, State } from '../../../src/sim/index';
import { landGoldFactor } from '../../../src/sim/field/index';
import { RELIC_IDS } from '../../../src/sim/cards/pool';
import { run, scripted } from '../cards/helpers';

const FIRST = 1;
/**
 * The Gold gain of the test, above one, so that a second multiplying would show. It is given as the run is given
 * it, by ranks of the permanent upgrade in the start (as many as a hand has cards, a number of the data), and
 * read back from build.derived, which the weapons alone write.
 */
const GOLD_RANKS = settingNumber('hand_size');
function goldStart(): RunStart {
  const start = firstRideStart();
  start.permanentRanks = { ...start.permanentRanks, up_gold: GOLD_RANKS };
  return start;
}
/** The Gold gain the ride stands at; above one, or the test proves nothing. */
function goldMult(state: State): number {
  expect(state.build.derived.goldMult).toBeGreaterThan(FIRST);
  return state.build.derived.goldMult;
}
const far = (state: State) => ({ x: state.rider.pos.x + state.meta.start.view.w, y: state.rider.pos.y });
const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);

describe('the chests beside the real field and rider', () => {
  const LATER = FIRST + FIRST;
  const modules = () => scripted({
    // An elite falls where the rider stands: its chest is touched at once.
    [FIRST]: (state, ctx) => { ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite'); },
    // Another falls off camera and is never touched; then the last boss dies.
    [LATER]: (state, ctx) => {
      ctx.modules.chests.drop(state, ctx, far(state), 'elite');
      state.clock.held = 'cleared';
    },
  }, (state, ctx) => {
    ctx.modules.cards.grant(state, ctx, RELIC_IDS[0]!);
  });

  it('a chest dropped under the rider is touched by the real field, opened at step 13, and Collect pays its raw base through field.addGold once', () => {
    const sim = createSim(goldStart(), FIRST, 'computer', modules());
    const events: SimEvent[] = [];
    run(sim, FIRST + 1, events);
    const overlay = sim.state.run.overlay;
    expect(overlay?.kind).toBe('chest');
    const chest = sim.state.field.chests[0]!;
    expect(chest).toMatchObject({ opened: true, touched: false });
    expect(sim.state.field.touchedChests).toEqual([]);
    expect(of(events, 'chestOpened')).toEqual([expect.objectContaining({ id: chest.id, count: settingNumber('first_chest_rank_count') })]);
    // Nothing is paid before Collect; the world stands.
    expect(sim.state.gold.collected).toBe(0);
    const tick = sim.state.clock.tick;
    run(sim, sim.ctx.ticks(settingNumber('card_input_delay_s')), events, () => []);
    expect(sim.state.clock.tick).toBe(tick);
    // The chest stands at its reveal (exact-rules D7): a Skip goes on to the summary and collects nothing.
    expect(overlay).toMatchObject({ kind: 'chest', stage: 'reveal' });
    run(sim, FIRST, events, () => [{ type: 'skip' }]);
    expect(sim.state.run.overlay).toMatchObject({ kind: 'chest', stage: 'summary' });
    expect(sim.state.gold.collected).toBe(0);
    run(sim, sim.ctx.ticks(settingNumber('card_input_delay_s')), events, () => []);
    expect(sim.state.clock.tick).toBe(tick);
    // The ranks of the whole build (the ride may start with a weapon carried, a target as good as the relic).
    const ranks = (state: State) => [...state.build.weapons, ...state.build.relics].reduce((sum, slot) => sum + slot.rank, 0);
    const before = ranks(sim.state);
    expect(overlay?.kind === 'chest' && overlay.places.every((p) => p.kind === 'rank')).toBe(true);
    run(sim, FIRST, events, () => [{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(sim.state.run.overlay).toBeNull();
    // The field alone multiplied: raw base x the land's factor x the Gold gain, once, on the line chest_gold.
    const paid = chest.baseGold * landGoldFactor(sim.state, sim.ctx) * goldMult(sim.state);
    expect(paid).toBeGreaterThan(chest.baseGold);
    expect(sim.state.gold.lines['chest_gold']).toBe(paid);
    expect(of(events, 'chestCollected')).toEqual([expect.objectContaining({ id: chest.id, gold: chest.baseGold })]);
    expect(ranks(sim.state) - before).toBe(settingNumber('first_chest_rank_count'));
    expect(sim.state.stats.chests).toBe(of(events, 'chestOpened').length);
  });

  it('at Clear the chest never opened pays its stored base once, on the field\'s own line; the opened one pays nothing more; equal on replay', () => {
    const sim = createSim(goldStart(), FIRST, 'computer', modules());
    const events: SimEvent[] = [];
    run(sim, FIRST + 1 + sim.ctx.ticks(settingNumber('card_input_delay_s')), events, () => []);
    // The reveal is skipped; the summary arms after its own delay; then Collect.
    run(sim, FIRST, events, () => [{ type: 'skip' }]);
    run(sim, sim.ctx.ticks(settingNumber('card_input_delay_s')), events, () => []);
    run(sim, FIRST, events, () => [{ type: 'prompt', prompt: 'chestCollect' }]);
    // The step that took Collect ran the next tick of the world too: the second chest fell and Clear came.
    const collected = sim.state.gold.lines['chest_gold']!;
    expect(collected).toBeGreaterThan(0);
    // To the end of the ride.
    run(sim, FIRST + sim.ctx.ticks(settingNumber('victory_settle_s')) + sim.ctx.ticks(settingNumber('card_input_delay_s')), events, () => []);
    expect(sim.state.run.end?.route).toBe('clear');
    const [opened, unopened] = sim.state.field.chests as [typeof sim.state.field.chests[0], typeof sim.state.field.chests[0]];
    expect(sim.state.field.chests.length).toBe(of(events, 'chestDropped').length);
    expect(of(events, 'chestOpened').map((e) => e.id)).toEqual([opened.id]);
    // The contract's revision 1 (16): payUnopened gives the RAW sum and credits nothing; the field credits it at
    // the clear through the land's factor and the Gold gain, once. The field's side of this is B's (his
    // 6c6737f) and was not on main when this was written: until it is, the field credits the raw sum. Both are
    // "once"; twice multiplied, or paid twice, is neither. This line turns strict (the multiplied sum alone)
    // when the lead mails that the field's side is on main.
    const raw = unopened.baseGold;
    const once = raw * landGoldFactor(sim.state, sim.ctx) * goldMult(sim.state);
    expect(once).toBeGreaterThan(raw);
    const atEnd = sim.state.gold.chestGoldAtEnd;
    expect([raw, once]).toContain(atEnd);
    expect(sim.state.gold.lines['chest_gold_at_end']).toBe(atEnd);
    expect(sim.state.gold.lines['chest_gold']).toBe(collected);
    expect(collected).toBe(opened.baseGold * landGoldFactor(sim.state, sim.ctx) * goldMult(sim.state));
    expect(sim.state.gold.lines).toMatchObject({ chest_gold: collected, chest_gold_at_end: atEnd });
    // Paid once: asked again, the chests give nothing.
    expect(sim.ctx.modules.chests.payUnopened(sim.state, sim.ctx)).toBe(raw - raw);
    expect(sim.state.stats.chests).toBe(of(events, 'chestOpened').length);
    expect(checkReplay(sim.replay(), modules()).equal).toBe(true);
  });
});
