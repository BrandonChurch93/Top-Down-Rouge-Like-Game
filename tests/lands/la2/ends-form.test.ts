// THE FORM OF A CLAUSE OF THE LEVEL'S END (level.ts, `endHeld`, the body landLevel hands the runner for each
// of the three clauses of a level's end): held here on made cases, with no ride. A clause that fails is made
// by a body that throws; the form is held by whether the test's body throws with it.
// WHY: the lead's el172 of Dec 13, 2026, 2:20 AM MT, (4): "as level.ts stands, a ride marked ends false is
// asked nothing about its end, so the mark would go on hiding the three clauses on the day a later change
// lets this kiter end again". The teeth of the form: a ride so marked that ENDS is asked the clause whole.
// NOT HELD HERE: that landLevel hands this body to the runner for each clause (read in level.ts, `ended`;
// ridden by level-6-kiter.test.ts and level-7-kiter.test.ts). No bed is laid: no view is read.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { READ_MS, readLimit } from '../../sim/integration/limits';
import { WHERE_IT_ENDS, endHeld } from './level';

readLimit();

const NONE = 0;
const ONE = 1;
/** What a failing clause says: the made case's own word. */
const BROKEN = 'the clause of the level\'s end does not hold';

/** A made case: the form's body for a rider who must end his level or may not, on a ride that ran to the cap or ended, of a clause that holds or not. */
function made(ends: boolean, capped: boolean, holds: boolean): { body: () => void; asked: () => number; unasked: () => number } {
  let asked = NONE;
  let unasked = NONE;
  const body = endHeld(ends, () => capped, () => {
    asked += ONE;
    if (!holds) throw new Error(BROKEN);
  }, () => {
    unasked += ONE;
  });
  return { body, asked: () => asked, unasked: () => unasked };
}

describe('the form of a clause of the level\'s end (level.ts, endHeld)', () => {
  it('a rider marked not to end his level whose ride DID end before the cap is asked the clause whole: a clause that does not hold is red, one that holds is asked once', () => {
    const broken = made(false, false, false);
    expect(broken.body).toThrow(BROKEN);
    expect(broken.asked()).toBe(ONE);
    expect(broken.unasked()).toBe(NONE);
    const whole = made(false, false, true);
    expect(whole.body).not.toThrow();
    expect(whole.asked()).toBe(ONE);
    expect(whole.unasked()).toBe(NONE);
  }, READ_MS);

  it('a rider marked not to end his level whose ride ran to the cap is asked nothing by the clause, and the body says so once', () => {
    const broken = made(false, true, false);
    expect(broken.body).not.toThrow();
    expect(broken.asked()).toBe(NONE);
    expect(broken.unasked()).toBe(ONE);
  }, READ_MS);

  it('a rider who ends his level is asked the clause always: at the cap a clause that does not hold is red, and nothing is said unasked', () => {
    for (const capped of [true, false]) {
      const broken = made(true, capped, false);
      expect(broken.body, `capped ${capped}`).toThrow(BROKEN);
      expect(broken.asked(), `capped ${capped}`).toBe(ONE);
      expect(broken.unasked(), `capped ${capped}`).toBe(NONE);
    }
  }, READ_MS);

  it('the title of a clause so marked says its condition first', () => {
    expect(WHERE_IT_ENDS.length).toBeGreaterThan(NONE);
    expect(WHERE_IT_ENDS.endsWith(': ')).toBe(true);
  }, READ_MS);
});
