// THE PRESS THAT WAITS FOR ITS LIFT (src/app/lift-choice.ts; kit/addenda/037-level-up-is-a-moment.md l.112, rule
// 10: "A choice needs a press and a release on the same card"; the lead's ruling of Dec 7, 2026, 3:33 AM MT: "A
// key chooses at its lift, on the card that had the focus at its press ... The same for a controller button").
// Held here, on made-up names: the card is given at the lift and not before, once; the card of the press, not
// of the lift; nothing for a lift with no press, for another hand, or after a clearing. That the page keeps a
// press only on a hand that takes one, and chooses at the lift, needs the page: tests/app/hand-finger-check.mjs
// with --choose=key and --choose=pad. No number of the game, no word of it.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { LiftChoice } from '../../src/app/lift-choice';

const [KEY, OTHER_KEY, BUTTON] = ['made_up_key', 'made_up_other_key', 'made_up_button'];
const [CARD, OTHER_CARD] = ['made_up_card', 'made_up_other_card'];
const [HAND, NEXT_HAND] = ['made_up_hand', 'made_up_next_hand'];

describe('a press on a card waits for its lift', () => {
  it('the card is given at the lift of the key that pressed it, once', () => {
    const lifts = new LiftChoice();
    expect(lifts.holds(KEY)).toBe(false);
    lifts.press(KEY, CARD, HAND);
    expect(lifts.holds(KEY)).toBe(true);
    expect(lifts.lift(KEY, HAND)).toBe(CARD);
    expect(lifts.holds(KEY)).toBe(false);
    expect(lifts.lift(KEY, HAND), 'a second lift').toBeNull();
  });

  it('a lift with no press chooses nothing, and the lift of another key leaves the press waiting', () => {
    const lifts = new LiftChoice();
    expect(lifts.lift(KEY, HAND)).toBeNull();
    lifts.press(KEY, CARD, HAND);
    expect(lifts.lift(OTHER_KEY, HAND)).toBeNull();
    expect(lifts.holds(KEY)).toBe(true);
    expect(lifts.lift(KEY, HAND)).toBe(CARD);
  });

  it('each key and each button keeps its own card: the card that was pressed', () => {
    const lifts = new LiftChoice();
    lifts.press(KEY, CARD, HAND);
    lifts.press(BUTTON, OTHER_CARD, HAND);
    expect(lifts.lift(BUTTON, HAND)).toBe(OTHER_CARD);
    expect(lifts.lift(KEY, HAND)).toBe(CARD);
  });

  it('a key lifted under another hand chooses nothing, and waits no more', () => {
    const lifts = new LiftChoice();
    lifts.press(KEY, CARD, HAND);
    expect(lifts.lift(KEY, NEXT_HAND)).toBeNull();
    expect(lifts.holds(KEY)).toBe(false);
    expect(lifts.lift(KEY, HAND)).toBeNull();
  });

  it('a source dropped waits no more, and the others wait on', () => {
    const lifts = new LiftChoice();
    lifts.press(KEY, CARD, HAND);
    lifts.press(BUTTON, OTHER_CARD, HAND);
    lifts.drop(BUTTON);
    expect(lifts.holds(BUTTON)).toBe(false);
    expect(lifts.lift(BUTTON, HAND)).toBeNull();
    expect(lifts.lift(KEY, HAND)).toBe(CARD);
  });

  it('a second press of a key that has not lifted takes the place of the first', () => {
    const lifts = new LiftChoice();
    lifts.press(KEY, CARD, HAND);
    lifts.press(KEY, OTHER_CARD, HAND);
    expect(lifts.lift(KEY, HAND)).toBe(OTHER_CARD);
    expect(lifts.lift(KEY, HAND)).toBeNull();
  });

  it('after a clearing no press waits: no lift chooses', () => {
    const lifts = new LiftChoice();
    lifts.press(KEY, CARD, HAND);
    lifts.press(BUTTON, OTHER_CARD, HAND);
    lifts.clear();
    expect(lifts.holds(KEY)).toBe(false);
    expect(lifts.lift(KEY, HAND)).toBeNull();
    expect(lifts.lift(BUTTON, HAND)).toBeNull();
  });
});
