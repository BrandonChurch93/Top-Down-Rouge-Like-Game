// IN A CHAIN OF LEVEL-UPS THE HAND'S COUNTER (`run.card.queue`, "{from} of {to}") SAYS THE HAND'S NUMBER IN
// THE CHAIN AND THE CHAIN'S LENGTH: "1 of 3", THEN "2 of 3", THEN "3 of 3".
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.138, `run.card.queue`, `{from} of {to}`, "PROPOSAL (Systems D17,
// `1 of 3`)", "Hand number in a chain and chain length."; game-plan/GAME-PLAN-systems.md l.248, "Several
// level-ups in a row chain as `1 of 3` (D17)."; game-plan/SCREENS-run.md l.422, "Optional chained level-up
// counter (`1 of 3`) when multiple level-ups queue".
//
// ON MAIN (c8fa7029), MEASURED in the windows `wide` and `phoneUpright` on a real ride with three hands owed:
// the first hand reads "1 of 3", the second "1 of 2", and the third shows no counter at all. READ:
// src/ui/binders/level_up.ts l.917 and l.918, the builder's own written pick, "the hand on show is the first
// of those still owed": `from` is 1 always and `to` is 1 and the hands still owed. So the first figure never
// moves and the second is no length of the chain; a player three levels up is told "1 of 2" on the second.
//
// THE BED: a ride of the first level on a quiet field through the core (tests/app/helpers.ts); the hands owed
// are laid in the rules' own queue by hand, each with its level and the cost the rules ask of it
// (src/sim/cards/xp.ts `xpNeed`), as tests/ui/level-title-middle.test.ts l.93 of main lays one; the rules open
// the oldest and, a card taken by its own control, the next. NOT HELD HERE: a chain that grows while it is
// shown (a Skip's experience that earns a level more); where the counter stands; a chain of experience gathered.
// No number of the game is typed but the length of the plan's own sample, three.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { xpNeed } from '../../src/sim/cards/xp';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, makeCore, quietField } from './helpers';

const FIRST_LEVEL = 'LA1.1';
const KEY = 'run.card.queue';
const CARD = 'card:0';
/** The length of the plan's own sample, `1 of 3`. */
const CHAIN = 3;
/** The most steps a hand is waited on, or a press of a card (the hand's own guard of input ends well before). */
const PATIENCE = 600;

/** A ride of the first level with `owed` hands owed, stepped until the first is on show. */
function chain(window: string, owed: number): Core {
  const core = makeCore(window, undefined, quietField);
  core.rideAt(FIRST_LEVEL, true);
  core.step();
  const state = core.state()!;
  for (let i = 0; i < owed; i += 1) {
    const cost = xpNeed(state.xp.level);
    state.xp.level += 1;
    state.xp.handQueue.push({ level: state.xp.level, cost });
  }
  awaitHand(core);
  return core;
}
/** Steps until a hand is on show. */
function awaitHand(core: Core): void {
  for (let i = 0; i < PATIENCE && core.state()?.run.overlay?.kind !== 'hand'; i += 1) core.step();
  expect(core.state()?.run.overlay?.kind, 'a hand is on show').toBe('hand');
}
/** The number of the hand on show, as the rules count the hands of the ride. */
const handNo = (core: Core): number => { const o = core.state()!.run.overlay; return o !== null && o.kind === 'hand' ? o.handNo : -1; };
/** Takes the first card of the hand on show by its own control, and waits on what follows. */
function take(core: Core): void {
  const was = handNo(core);
  for (let i = 0; i < PATIENCE && handNo(core) === was; i += 1) { core.act(CARD); core.step(); }
  expect(handNo(core), 'the card is taken and the hand closes').not.toBe(was);
}
/** Every counter the screen draws: each text that is the key's own words with two figures of the chain. */
function counters(core: Core): string[] {
  const forms = new Set<string>();
  for (let from = 0; from <= CHAIN + 1; from += 1) for (let to = 0; to <= CHAIN + 1; to += 1) forms.add(words(KEY, { from, to }));
  return composed(core).items.flatMap((item) => (item.kind === 'text' && forms.has(item.text) ? [item.text] : []));
}
const says = (from: number, to: number): string => words(KEY, { from, to });

describe('the level-up hand: `run.card.queue` is the "Hand number in a chain and chain length" (GAME-PLAN-text.md l.138)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the bed: a hand alone shows no counter`, () => {
      expect(counters(chain(window, 1))).toEqual([]);
    });

    it(`${window}: the bed: the first hand of ${CHAIN} reads ${says(1, CHAIN)}, and a card taken opens the next hand, ${CHAIN} in all`, () => {
      const core = chain(window, CHAIN);
      expect(counters(core)).toEqual([says(1, CHAIN)]);
      const first = handNo(core);
      for (let hand = 2; hand <= CHAIN; hand += 1) {
        take(core);
        awaitHand(core);
        expect(handNo(core)).toBe(first + hand - 1);
      }
      take(core);
      expect(core.state()?.run.overlay ?? null, 'no hand is left').toBeNull();
    });

    for (let hand = 2; hand <= CHAIN; hand += 1) {
      it(`${window}: hand ${hand} of ${CHAIN} reads ${says(hand, CHAIN)}`, () => {
        const core = chain(window, CHAIN);
        for (let taken = 1; taken < hand; taken += 1) { take(core); awaitHand(core); }
        expect(counters(core)).toEqual([says(hand, CHAIN)]);
      });
    }
  }
});
