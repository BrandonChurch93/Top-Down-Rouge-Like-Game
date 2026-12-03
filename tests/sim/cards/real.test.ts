// The cards beside the REAL rider and field, under the loop (createSim with buildModules(): the registry of the
// game, in which only the weapons, the enemies, the director and the boss are still stubs). What a body would
// leave is put on the ground by a small enemies module of the test, at ticks of the world, through the field's
// own calls, so that the whole ride is in the replay. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, checkReplay, createSim, firstRideStart } from '../../../src/sim/index';
import type { SimEvent, State } from '../../../src/sim/index';
import { run, scripted } from './helpers';
import type { Script } from './helpers';
import { xpNeed } from '../../../src/sim/cards/xp';

const GEM = settingNumber('xp_fodder');
/** The Experience gain of the test: the one that makes the smallest gem worth exactly the first level. */
const MULT = xpNeed(1) / GEM;
const FIRST = 1;
const far = (state: State) => ({ x: state.rider.pos.x + state.meta.start.view.w, y: state.rider.pos.y });
const of = <T extends SimEvent['type']>(events: SimEvent[], type: T) => events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);

describe('the cards beside the real field and rider', () => {
  it('the field gives raw XP and gainXp alone multiplies it: one smallest gem under an Experience gain of a level\'s need is exactly one level', () => {
    expect(MULT).toBeGreaterThan(1);
    const script: Script = { [FIRST]: (state, ctx) => ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: GEM }) };
    const modules = () => scripted(script, (state) => { state.build.derived.xpMult = MULT; });
    const sim = createSim(firstRideStart(), FIRST, 'computer', modules());
    const level = sim.state.xp.level;
    const events: SimEvent[] = [];
    run(sim, FIRST + 1, events);
    // The field's own event names the raw gem; the cards' event names the credit.
    expect(of(events, 'pickupCollected').filter((e) => e.kind === 'gem').map((e) => e.amount)).toEqual([GEM]);
    expect(of(events, 'xpGained')).toEqual([expect.objectContaining({ amount: GEM * MULT, source: 'gem' })]);
    expect(sim.state.xp.level).toBe(level + 1);
    expect(sim.state.xp.current).toBe(0);
    expect(of(events, 'levelEarned').length).toBe(sim.state.xp.level - level);
    // Step 13 of the same tick opened the hand; the world stands under it.
    expect(sim.state.run.overlay?.kind).toBe('hand');
    const tick = sim.state.clock.tick;
    run(sim, sim.ctx.ticks(settingNumber('card_input_delay_s')), events);
    expect(sim.state.clock.tick).toBe(tick);
    run(sim, FIRST, events, () => [{ type: 'pick', position: 0 }]);
    expect(sim.state.run.overlay).toBeNull();
    expect(of(events, 'handPicked').length).toBe(sim.state.xp.handsShown);
    expect(sim.state.build.weapons.length + sim.state.build.relics.length).toBe(sim.state.stats.cards);
    // The real rider took the close of the reward: its safety window of overlay_safety_s, from the tick the world stood at.
    expect(sim.state.rider.safetyUntil).toBe(tick + sim.ctx.ticks(settingNumber('overlay_safety_s')));
    expect(checkReplay(sim.replay(), modules()).equal).toBe(true);
  });

  it('at Clear the real field sets the phase before it settles the gems: the level advances, no hand is queued or opened, a pending one is discarded (exact-rules F4)', () => {
    const CLEAR = FIRST + sim0Ticks();
    const script: Script = {
      [CLEAR]: (state, ctx) => {
        // An entitlement earned in live play in the very tick of the last kill: it is pending when Clear comes.
        ctx.modules.cards.gainXp(state, ctx, xpNeed(state.xp.level), 'gem');
        // Gems on the ground, off camera too: the settlement credits them (a level each, and more).
        ctx.modules.field.place(state, ctx, { kind: 'gem', pos: far(state), xp: xpNeed(state.xp.level) });
        ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: xpNeed(state.xp.level + 1) });
        // The last boss died (the boss module's part): the clock is held as cleared.
        state.clock.held = 'cleared';
      },
    };
    const modules = () => scripted(script);
    const sim = createSim(firstRideStart(), FIRST, 'computer', modules());
    const events: SimEvent[] = [];
    run(sim, CLEAR - FIRST, events);
    const level = sim.state.xp.level;
    expect(sim.state.xp.handQueue).toEqual([]);
    expect(of(events, 'levelEarned')).toEqual([]);
    const before = events.length;
    run(sim, FIRST + 1, events);
    const atClear = events.slice(before);
    expect(sim.state.run.phase).toBe('settling');
    // One level from the live gain, and the two gems' worth from the settlement.
    const settled = of(atClear, 'pickupCollected').filter((e) => e.kind === 'gem');
    expect(settled.length).toBeGreaterThan(1);
    expect(of(atClear, 'xpGained').length).toBe(settled.length + 1);
    expect(sim.state.xp.level).toBeGreaterThan(level + 1);
    expect(of(atClear, 'levelEarned').length).toBe(sim.state.xp.level - level);
    expect(sim.state.xp.handQueue).toEqual([]);
    expect(sim.state.run.overlay).toBeNull();
    const reached = sim.state.xp.level;
    // To the end: Victory, with no hand ever shown and the level the settlement reached.
    run(sim, sim.ctx.ticks(settingNumber('victory_settle_s')) + sim.ctx.ticks(settingNumber('card_input_delay_s')), events);
    expect(sim.state.run.end?.route).toBe('clear');
    expect(sim.state.run.phase).toBe('victory');
    expect(of(events, 'handOpened')).toEqual([]);
    expect(sim.state.xp.handsShown).toBe(of(events, 'handOpened').length);
    expect(sim.state.xp.level).toBe(reached);
    expect(sim.state.xp.handQueue).toEqual([]);
    expect(sim.state.log.checkpoints.map((c) => c.why)).not.toContain('beforeHand');
    expect(checkReplay(sim.replay(), modules()).equal).toBe(true);
  });

  it('a hand pending at a Clear that settles no gem is dropped too: the field\'s call of the chests at Clear reaches the cards, who own the queue', () => {
    const CLEAR = FIRST + sim0Ticks();
    const script: Script = {
      [CLEAR]: (state, ctx) => {
        // A level earned in live play in the tick of the last kill, and nothing on the ground to settle.
        ctx.modules.cards.gainXp(state, ctx, xpNeed(state.xp.level), 'gem');
        expect(state.xp.handQueue.length).toBe(FIRST);
        state.clock.held = 'cleared';
      },
    };
    const modules = () => scripted(script);
    const sim = createSim(firstRideStart(), FIRST, 'computer', modules());
    const events: SimEvent[] = [];
    run(sim, CLEAR + 1, events);
    expect(sim.state.run.phase).toBe('settling');
    expect(sim.state.field.gems).toEqual([]);
    expect(of(events, 'pickupCollected')).toEqual([]);
    // One level was earned, by the live gain alone; the hand it owed is gone and none was shown.
    expect(of(events, 'levelEarned').length).toBe(FIRST);
    expect(of(events, 'xpGained').length).toBe(FIRST);
    expect(sim.state.xp.handQueue).toEqual([]);
    expect(sim.state.run.overlay).toBeNull();
    run(sim, sim.ctx.ticks(settingNumber('victory_settle_s')) + sim.ctx.ticks(settingNumber('card_input_delay_s')), events);
    expect(sim.state.run.end?.route).toBe('clear');
    expect(of(events, 'handOpened')).toEqual([]);
    expect(sim.state.xp.handQueue).toEqual([]);
    expect(checkReplay(sim.replay(), modules()).equal).toBe(true);
  });

  it('a level earned in live play opens its hand at step 13 of the same tick: the rule of Clear holds only from Clear on', () => {
    const script: Script = { [FIRST]: (state, ctx) => ctx.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: xpNeed(state.xp.level) }) };
    const sim = createSim(firstRideStart(), FIRST, 'computer', scripted(script));
    const events: SimEvent[] = [];
    run(sim, FIRST + 1, events);
    expect(of(events, 'handOpened').length).toBe(sim.state.xp.handsShown);
    expect(sim.state.xp.handsShown).toBeGreaterThan(0);
    expect(sim.state.run.overlay?.kind).toBe('hand');
  });
});

/** A few ticks of live play before the script's Clear: a size of the test (the ticks of the card guard). */
function sim0Ticks(): number {
  return createSim(firstRideStart(), FIRST, 'computer', buildModules()).ctx.ticks(settingNumber('card_input_delay_s'));
}
