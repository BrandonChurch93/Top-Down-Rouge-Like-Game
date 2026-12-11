// THE FINGER'S MARK OF THE CHEST'S CHOICE IS SPENT BY AN ACT THAT THROWS (the keeper's row O2926; the scaffold
// builder's first bound of Dec 10, 2026, 10:42 PM MT, on the one line of `handRest`: "the mark is a `let` of
// the closure, no state, in no save, and it is spent in `act`'s `finally` on every way out, a throw included").
//
// THE GAME AS BUILT (src/app/core.ts). Where one choice of the chest stands open, a finger that lands on a card
// leaves a mark (`handRest`), the chest's 'choice' branch reads it (a marked press on a closed choice opens it
// and sends nothing; a card acted bare is taken as it always was), and `act` spends it in its `finally`. The
// other tests of the row hold the mark spent by an act that returns (tests/app/closed-choice-tap.test.ts: "a
// finger marks its own act alone"). This file holds the way out they do not ride: the act throws.
//
// HOW AN ACT IS MADE TO THROW, with no line of `src` changed. A marked press asks whether the screen lays one
// choice open, and that is answered by the carried file (src/app/chest-open.ts `chestOneOpen`). The test stands
// in front of that one answer: it is the real one, but for the single asking the test trips, which throws. A
// press with no mark never asks (the mark is read first), and the second test holds that: so the throw of the
// first test is itself the proof that the finger's mark was set when the act began.
//
// The ride, the cells and the reading of the files are tests/app/closed-choice.ts (a real ride on the real
// rules; the cells that show one open are read from the files, never typed). What the ride was sent is read
// from its own record. No name and no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import type { Core } from '../../src/app/core';
import { chestOf } from '../../src/ui/binders/chest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { answers, cardOf, cells } from './closed-choice';
import type { Control } from './closed-choice';

/** The test's trip: while it is set, the asking of the carried file throws these words. */
const trip = vi.hoisted(() => ({ set: false, words: 'the asking of the carried file, thrown by the test' }));

vi.mock('../../src/app/chest-open', async (real) => {
  const theirs = await real<typeof import('../../src/app/chest-open')>();
  return {
    ...theirs,
    chestOneOpen: (...asked: Parameters<typeof theirs.chestOneOpen>): boolean => {
      if (trip.set) throw new Error(trip.words);
      return theirs.chestOneOpen(...asked);
    },
  };
});

/** One act of a card with the trip set: what it threw, or null where it threw nothing. The trip is taken off on every way out. */
function tripped(core: Core, card: Control): string | null {
  trip.set = true;
  try {
    core.act(card.id);
    return null;
  } catch (thrown) {
    return thrown instanceof Error ? thrown.message : String(thrown);
  } finally {
    trip.set = false;
  }
}

describe('the finger\'s mark of the chest\'s choice and an act that throws (row O2926)', () => {
  it('an act that throws spends the mark: a finger lands on a closed choice, its act throws, and the same card acted bare after it is taken, not opened', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      const card = cardOf(core, place)!;
      const choice = chestOf(core.state()!)!.choices[place]!;
      expect(core.handRest({ id: card.id, name: card.name }), `${cell.at}: the chest holds no finger back`).toBe(false);
      expect(tripped(core, card), `${cell.at}: the marked act asks the carried file, and that asking throws`).toBe(trip.words);
      expect(answers(core), `${cell.at}: the act that threw sent nothing`).toEqual([]);
      core.act(card.id);
      core.step();
      expect(answers(core), `${cell.at}: the bare act after the throw takes the choice ${choice} at place ${place}`).toEqual([choice]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the trip throws for a marked act alone: with no finger landed, the same card acted with the trip set throws nothing and is taken', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      const card = cardOf(core, place)!;
      const choice = chestOf(core.state()!)!.choices[place]!;
      expect(tripped(core, card), `${cell.at}: a bare act asks nothing of the carried file`).toBeNull();
      core.step();
      expect(answers(core), `${cell.at}: the bare act takes the choice ${choice} at place ${place}`).toEqual([choice]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
