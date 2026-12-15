// The player's number among his options (fault 46, row O3146; the lead's ct102 of Dec 11, 2026, 10:27 AM MT).
// game-plan/GAME-PLAN-settings.md l.58, the row "Card input delay": the player picks the guard of a hand, it
// is kept with the account, and the rules read it. Before this door they read the data's start value alone.
// Held here, of the contract alone:
//   a start that gives no number holds none, and the one reader gives the data's start value;
//   a start that gives one holds it, in the state and in the start it keeps, and the reader gives it;
//   nothing given is not zero given: a zero stands as the player's own;
//   a change sets the number and leaves the switches, and a change of a switch leaves the number;
//   a number that is not finite or is below zero is no number given (MY PICK, the record's): at the start
//     the data's start value stands, at a change what stood before;
//   the hash, rule 7: a number given is hashed, the data's own value too; none given is hashed as before.
// NOT HELD HERE: that the cards' and the chests' guards read the reader (theirs, the cards and chests
// builder's tests); that the app sends it (the app builder's); the Revive prompt's guard, the greater of the
// data's number and his (rows O3164 and O3540); a number the plan's row does not name but that is finite and
// not below zero: it is taken as given (the rules hold no list of the row's values).
import { describe, expect, it } from 'vitest';
import {
  OPTION_NAMES, OPTION_NUMBERS, hashState, makeFixture, optionNumber, optionOn, setOptions,
} from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const TWO = 2;
/** The one number of the player today. */
const DELAY = 'cardInputDelayS';
/** The data's name of its start value. */
const SETTING = 'card_input_delay_s';

describe('the player\'s number among his options: the guard of a hand', () => {
  const plain = makeFixture();
  const start = plain.ctx.data.number(SETTING);
  /** A number of the player that is not the data's: half of it. */
  const other = start / TWO;

  it('the names: one number, and the switches as they were', () => {
    expect([...OPTION_NUMBERS]).toEqual([DELAY]);
    expect([...OPTION_NAMES]).toEqual(['reduceMotion', 'quickChests']);
    expect(start).toBeGreaterThan(NONE);
    expect(other).not.toBe(start);
  });

  it('a start that gives no number holds none, and the reader gives the data\'s start value', () => {
    expect(plain.state.options).toEqual({});
    expect(optionNumber(plain.state, plain.ctx.data, DELAY)).toBe(start);
  });

  it('a start that gives one holds it, in the state and in the start it keeps, and the reader gives it; the switches read as with none', () => {
    const { state, ctx } = makeFixture({ start: { options: { [DELAY]: other } } });
    expect(state.options).toEqual({ [DELAY]: other });
    expect(state.meta.start.options).toEqual({ [DELAY]: other });
    expect(optionNumber(state, ctx.data, DELAY)).toBe(other);
    for (const name of OPTION_NAMES) expect(optionOn(state, ctx.data, name)).toBe(optionOn(plain.state, plain.ctx.data, name));
  });

  it('nothing given is not zero given: a zero stands as the player\'s own', () => {
    const { state, ctx } = makeFixture({ start: { options: { [DELAY]: NONE } } });
    expect(state.options).toEqual({ [DELAY]: NONE });
    expect(optionNumber(state, ctx.data, DELAY)).toBe(NONE);
  });

  it('a change sets the number and leaves the switches; a change of a switch leaves the number; a change that holds no key changes nothing', () => {
    const { state, ctx } = makeFixture({ start: { options: { [OPTION_NAMES[0]]: true } } });
    setOptions(state, { [DELAY]: other });
    expect(state.options).toEqual({ [OPTION_NAMES[0]]: true, [DELAY]: other });
    expect(optionNumber(state, ctx.data, DELAY)).toBe(other);
    setOptions(state, { [OPTION_NAMES[0]]: false });
    expect(optionOn(state, ctx.data, OPTION_NAMES[0])).toBe(false);
    expect(optionNumber(state, ctx.data, DELAY)).toBe(other);
    setOptions(state, { [DELAY]: NONE });
    expect(optionNumber(state, ctx.data, DELAY)).toBe(NONE);
    const held = structuredClone(state.options);
    setOptions(state, {});
    expect(state.options).toEqual(held);
  });

  it.each([
    ['no number at all', Number.NaN],
    ['endless', Number.POSITIVE_INFINITY],
    ['endless below', Number.NEGATIVE_INFINITY],
    ['below zero', -other],
  ])('a number that is %s is no number given: at the start the data\'s start value stands, at a change what stood before', (_what, bad) => {
    const atStart = makeFixture({ start: { options: { [DELAY]: bad } } });
    expect(atStart.state.options).toEqual({});
    expect(optionNumber(atStart.state, atStart.ctx.data, DELAY)).toBe(start);
    const { state, ctx } = makeFixture({ start: { options: { [DELAY]: other } } });
    setOptions(state, { [DELAY]: bad });
    expect(state.options).toEqual({ [DELAY]: other });
    expect(optionNumber(state, ctx.data, DELAY)).toBe(other);
  });

  it('a zero with a minus sign is kept as plain zero, so that the state goes to a save and back as it was', () => {
    const { state } = makeFixture({ start: { options: { [DELAY]: -NONE } } });
    expect(Object.is(state.options[DELAY], NONE)).toBe(true);
    setOptions(state, { [DELAY]: other });
    setOptions(state, { [DELAY]: -NONE });
    expect(Object.is(state.options[DELAY], NONE)).toBe(true);
  });

  it('the hash, rule 7: a number given is hashed, the data\'s own value too; none given is hashed as before', () => {
    const none = hashState(plain.state);
    const hashes = [none];
    for (const value of [start, other, NONE]) {
      const given = structuredClone(plain.state);
      setOptions(given, { [DELAY]: value });
      hashes.push(hashState(given));
    }
    expect(new Set(hashes).size).toBe(hashes.length);
    const bad = structuredClone(plain.state);
    setOptions(bad, { [DELAY]: Number.NaN });
    expect(hashState(bad)).toBe(none);
  });
});
