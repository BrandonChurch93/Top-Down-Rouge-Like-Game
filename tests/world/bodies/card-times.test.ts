// A card's three times for a painted body's clips, read where the rules read them (src/sim/enemies/reads.ts:
// the view enemyAttacks, then the view behaviourAttacks, DV16), so that a body is timed by the same seconds
// its rules run by. The fault this file was written red on: `cardTicks` read a behaviour's card from the
// data's attack cards alone, which hold no strike time for the Single Bolt (the plan's sentence is "Release
// on S1", the time stands in its second: game-plan/ENEMIES-behaviours.md l.246) and no tell nor strike time
// for the Rally (l.415, l.417), and threw: the Brigand Crossbowman's strike and the Warhorn Herald's wind-up
// and strike could not be played, though the rules time both. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { attackCardsOf, views } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { num } from '../../../src/sim/enemies/reads';
import { bodyOfPlan, cardTicks } from '../../../src/world/bodies/plan';

const TIMES = ['tell_s', 'strike_s', 'recovery_s'] as const;
const BOLT = 'Single Bolt, Skirmisher';
const RALLY = 'Rally, War Banner';

describe('a card\'s times, where the rules read them', () => {
  it('times the Single Bolt and the Rally by the view the rules read (red before: both threw)', () => {
    for (const card of [BOLT, RALLY]) {
      const t = cardTicks(card);
      expect([t.tellS, t.strikeS, t.recoveryS], card).toEqual(TIMES.map((name) => num(card, name)));
      expect([t.tell, t.strike, t.recovery], card).toEqual(TIMES.map((name) => ticksOf(num(card, name))));
      for (const ticks of [t.tell, t.strike, t.recovery]) expect(ticks, card).toBeGreaterThan(0);
    }
  });

  it('they are the cards of the two bodies handed by the knight\'s painter', () => {
    expect(bodyOfPlan('enemy_la1_brigand_crossbowman').cards).toEqual([BOLT]);
    expect(bodyOfPlan('enemy_la1_warhorn_herald').cards).toEqual([RALLY]);
  });

  it('says the rules\' own seconds for every card of a behaviour that the rules can time', () => {
    let timed = 0, untimed = 0;
    for (const { card } of attackCardsOf('behaviours')) {
      let rules: number[] | null;
      try { rules = TIMES.map((name) => num(card, name)); } catch { rules = null; }
      if (rules === null) continue;
      timed++;
      const t = cardTicks(card);
      expect([t.tellS, t.strikeS, t.recoveryS], card).toEqual(rules);
    }
    // and where neither a view nor the attack cards give all three, it still throws: no time is made up
    for (const c of attackCardsOf('behaviours')) {
      const view = (views.enemyAttacks.cards as Record<string, { numbers: Record<string, number | undefined> } | undefined>)[c.card]
        ?? (views.behaviourAttacks.cards as Record<string, { numbers: Record<string, number | undefined> } | undefined>)[c.card];
      const whole = TIMES.every((name) => (view?.numbers[name] ?? c[name]) !== undefined);
      if (whole) continue;
      untimed++;
      expect(() => cardTicks(c.card), c.card).toThrow(/tell, a strike and a recovery/);
    }
    expect(timed).toBeGreaterThan(0);
    expect(untimed).toBeGreaterThan(0);
    expect(() => cardTicks('No Such Card, Nobody')).toThrow(/no attack card/);
  });
});
