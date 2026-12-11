// FAULT 46 (row O3146 of work/OWED.md, found by floor reader 7): the row Card input delay of the Settings shows
// and keeps the player's value and nothing reads it. On main 567ee9a4 the hand's guard was the data's number
// (src/sim/cards/index.ts l.38, `ctx.data.number('card_input_delay_s')`), whatever the player chose; these tests
// were red there, and the guard reads the player's number through the contract's `optionNumber` since.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.58 (the row: default 0.35, choices "0.00, 0.20, 0.35, 0.50",
// "Guard delay after a hand opens, rerolls or refills before a card commit is accepted"); l.18 ("Every setting
// takes effect immediately without restarting a run"); game-plan/GAME-PLAN-exact-rules.md l.29, B5 ("Each new
// hand, reroll and refill resets the `card_input_delay_s` guard and needs release plus a new press").
//
// HELD HERE, at each value of the plan's row (./player-delay.ts, planValues), in the fixture where the cards are
// real: a new hand, a Reroll and a Banish's refill each open their guard by the player's value, counted on the
// gate's clock from the gate's tick of that opening; no answer commits one tick before it and the first at it
// does. A run that gave no value rides on the data's number. A value changed inside a run holds from the next
// guard that opens: the guard that stands keeps the tick it was given (the same reading as Quick Chests, which
// is read once at the chest's opening: src/sim/chests/index.ts, `open`).
//
// The lead's order of Dec 11, 2026, 10:27 AM MT (cch193): "YOUR FAILING TESTS FIRST". No number of the game is
// typed: the values are the plan's row, the default the data's, the ticks the context's own `ticks`.
import { describe, expect, it, vi } from 'vitest';
import { setOptions } from '../../../src/sim/contract/index';
import type { SimEvent } from '../../../src/sim/index';
import { CARRIED_FILE_MS, answer, handOf, openQueued, rig } from './helpers';
import type { Rig } from './helpers';
import { BY_DATA, chosen, planValues } from './player-delay';

/** Every test of this file reads the plan's carried table: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const VALUES = planValues();
/** A rig whose player chose the value before the Ride. */
const rigOf = (seconds: number): Rig => rig({ start: { options: chosen(seconds) } });
const used = (r: Rig, tool: string): SimEvent[] => r.ctx.takeEvents().filter((e) => e.type === 'toolUsed' && e.tool === tool);
/** The gate's clock goes on a while past the guard, as it does while a player reads the hand: a count of the test. */
function read(r: Rig): void {
  answer(r, { type: 'cancel' });
  r.state.run.gateTick += VALUES.length;
}

describe('the plan\'s row of the Card input delay (GAME-PLAN-settings.md l.58)', () => {
  it('holds more than one value, each a number of seconds not under zero, the data\'s default among them and one that is not the default', () => {
    expect(VALUES.length).toBeGreaterThan(1);
    expect(new Set(VALUES).size).toBe(VALUES.length);
    for (const v of VALUES) expect(v).toBeGreaterThanOrEqual(0);
    expect(VALUES).toContain(BY_DATA);
    // The values differ in the gate's ticks too, or a test below proves nothing.
    const r = rig();
    expect(new Set(VALUES.map((v) => r.ctx.ticks(v))).size).toBe(VALUES.length);
  });
});

describe('the hand\'s guard by the player\'s value (exact-rules B5; GAME-PLAN-settings.md l.58)', () => {
  for (const value of VALUES) {
    it(`${value} s: a new hand opens its guard by the player's value; no pick commits one tick before it and the first at it does; the next hand opens its own`, () => {
      const r = rigOf(value);
      const delay = r.ctx.ticks(value);
      const open = openQueued(r);
      expect(open.inputFrom).toBe(r.state.run.gateTick + delay);
      if (delay > 0) {
        r.state.run.gateTick = open.inputFrom - 1;
        r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'pick', position: 0, tick: r.state.clock.tick });
        expect(r.state.run.overlay).toBe(open);
      }
      r.state.run.gateTick = open.inputFrom;
      r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'pick', position: 0, tick: r.state.clock.tick });
      expect(r.state.run.overlay).toBeNull();
      r.state.run.gateTick += VALUES.length;
      const second = openQueued(r);
      expect(second.inputFrom).toBe(r.state.run.gateTick + delay);
    });

    it(`${value} s: a Reroll starts the guard anew by the player's value, from the gate's tick of the Reroll`, () => {
      const r = rigOf(value);
      const delay = r.ctx.ticks(value);
      const open = openQueued(r);
      read(r);
      const charges = r.state.charges.reroll;
      r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'reroll', tick: r.state.clock.tick });
      expect(used(r, 'reroll').length).toBeGreaterThan(0);
      expect(r.state.charges.reroll).toBeLessThan(charges);
      expect(handOf(r.state)).toBe(open);
      expect(open.inputFrom).toBe(r.state.run.gateTick + delay);
    });

    it(`${value} s: a Banish's refill starts the guard anew by the player's value, from the gate's tick of the confirm`, () => {
      const r = rigOf(value);
      const delay = r.ctx.ticks(value);
      const open = openQueued(r);
      const at = open.cards.findIndex((card) => card.item !== null);
      expect(at).toBeGreaterThanOrEqual(0);
      read(r);
      r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'banish', position: at, tick: r.state.clock.tick });
      expect(open.banishAsk).toBe(at);
      r.state.run.gateTick += VALUES.length;
      r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'confirm', tick: r.state.clock.tick });
      expect(used(r, 'banish').length).toBeGreaterThan(0);
      expect(handOf(r.state)).toBe(open);
      expect(open.inputFrom).toBe(r.state.run.gateTick + delay);
    });
  }

  it('a run whose player gave no value rides on the data\'s number', () => {
    const r = rig();
    const open = openQueued(r);
    expect(open.inputFrom).toBe(r.state.run.gateTick + r.ctx.ticks(BY_DATA));
  });

  it('a value changed inside a run holds from the next guard that opens: the guard that stands keeps its tick, the Reroll after it and the hand after that open by the new value', () => {
    for (const from of VALUES) {
      for (const to of VALUES.filter((v) => v !== from)) {
        const r = rigOf(from);
        const open = openQueued(r);
        const stood = open.inputFrom;
        expect(stood).toBe(r.state.run.gateTick + r.ctx.ticks(from));
        setOptions(r.state, chosen(to));
        expect(open.inputFrom).toBe(stood);
        read(r);
        r.ctx.modules.cards.overlayInput(r.state, r.ctx, { type: 'reroll', tick: r.state.clock.tick });
        expect(used(r, 'reroll').length).toBeGreaterThan(0);
        expect(open.inputFrom).toBe(r.state.run.gateTick + r.ctx.ticks(to));
        answer(r, { type: 'pick', position: 0 });
        expect(r.state.run.overlay).toBeNull();
        const next = openQueued(r);
        expect(next.inputFrom).toBe(r.state.run.gateTick + r.ctx.ticks(to));
      }
    }
  });
});
