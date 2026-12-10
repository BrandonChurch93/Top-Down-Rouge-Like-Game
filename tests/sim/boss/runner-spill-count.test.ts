// THE COUNT OF A RUNNER'S SPILLS PAST THE CAP (src/sim/boss/runner.ts: partsLost, called by `hit` where a
// spill pays nothing), found by the sweep the lead asked for (br176 of Dec 10, 2026, 3:28 PM MT: "a sweep of
// small changes over your own src against its fast tests: name each change no test catches and write the
// missing test, tests alone").
//
// The sweep: every small change of one sign of partsLost's two lines that set the quotient right, one at a
// time, against the fast tests of the Runner. Nine stood with every fast test green: no test read the bag's
// count of spills after the cap was full. Seven are held here; two change nothing (the record,
// work/reports/boss_roles_builder.md): `k > from` read as `k >= from`, the count being past `from` wherever
// the word is called, and `>=` read as `>` in the first of the two lines, a part taken off at the very part
// being put back by the second line.
//
// The plan: ENEMIES-bosses.md l.545, "each time it loses a fifth of its health its chest spills a spray of
// coins behind it ... a coin event past the cap spills nothing". runner.ts, hit: "The first part that pays
// nothing ... ends it, and the parts lost beyond it are counted at once (partsLost), as the turns one by one
// counted them"; partsLost: "The floor of the quotient, set right by the turns' own test where the division
// rounds the other way".
//
// What is held, in both forms, with the fight's gold at its cap so that no spill pays:
//   1. a hit that takes whole parts of its health, to the very part: the bag counts those parts, and nothing
//      is laid on the ground;
//   2. a hit that takes more than all its health: the bag counts its parts and no more;
//   3. A HEALTH THAT IS NO WHOLE NUMBER, where the division alone counts a part too many or a part too few
//      (the test finds such healths by its own search and asks that it found both kinds): the bag counts the
//      parts the turns one by one count.
// No number of the game is typed here: the share is read by its name, the healths are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { HEALTH, roleFixture } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT; at least 60,000 for a test that reads a pack). Each case builds
 * a fixture and calls the role's `hit`; no ride. No number of the game.
 */
const FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_MS });

type F = RoleFixture<RunnerKit>;
const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The test's own healths for clause 3: every tenth to a count of tenths, taken by a factor that is no sum of halves, and the health left in hundredths of the same. */
const TENTHS = 400;
const TENTH = 1 / 10;
const HUNDREDTH = 1 / 100;
const SKEW = 1.1;
/** The cases of each kind clause 3 tries: a count of the test. */
const CASES = 8;

const own = (f: F) => runnerOwn(f.fight);
/** The parts of its health the plan's share makes (as runner.ts reads the share). */
const partsOf = (f: F): number => Math.round(ONE / f.data.number('runner.spill_every_share'));
/** The parts lost as the turns count them one by one (l.545: "each time it loses a fifth of its health"). */
const turnsOf = (lost: number, parts: number, whole: number): number => {
  let k = NONE;
  while (k < parts && lost * parts >= (k + ONE) * whole) k += ONE;
  return k;
};

/** A Runner whose fight has spilled its cap, with a health and a health left of the test's own, after one hit. */
function hitAtCap(strong: boolean, whole: number, left: number): F {
  const f = roleFixture(runner, 'Runner', strong);
  own(f).spilt = f.kit.spill.capGold;
  f.body.maxHp = whole;
  f.body.hp = left;
  f.role.hit!(f.state, f.ctx, f.fight, f.body, NONE);
  expect(f.calls.placed, 'past the cap nothing is laid on the ground').toHaveLength(NONE);
  expect(own(f).spilt, 'the gold spilled stands at the cap').toBe(f.kit.spill.capGold);
  return f;
}

describe('the count of a Runner\'s spills past the cap (runner.ts, partsLost; ENEMIES-bosses.md l.545)', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    it(`1. ${form}, the cap full, a hit that takes whole parts of its health to the very part: the bag counts those parts`, () => {
      const parts = partsOf(roleFixture(runner, 'Runner', strong));
      expect(parts, 'the share makes more parts than two').toBeGreaterThan(TWICE);
      for (let lost = ONE; lost <= parts; lost += ONE) {
        const f = hitAtCap(strong, HEALTH * parts, HEALTH * (parts - lost));
        expect(own(f).spills, `${lost} of ${parts} parts lost`).toBe(lost);
      }
    });

    it(`2. ${form}, the cap full, a hit that takes more than all its health: the bag counts its parts and no more`, () => {
      const parts = partsOf(roleFixture(runner, 'Runner', strong));
      const f = hitAtCap(strong, HEALTH, -HEALTH);
      expect(own(f).spills).toBe(parts);
    });

    it(`3. ${form}, the cap full, a health that is no whole number, where the division alone counts a part too many or too few: the bag counts what the turns count`, () => {
      const parts = partsOf(roleFixture(runner, 'Runner', strong));
      const many: { whole: number; left: number }[] = [];
      const few: { whole: number; left: number }[] = [];
      for (let w = ONE; w <= TENTHS && (many.length < CASES || few.length < CASES); w += ONE) {
        const whole = w * TENTH * SKEW;
        for (let h = NONE; h <= w * (TENTH / HUNDREDTH); h += ONE) {
          const left = h * HUNDREDTH * SKEW;
          const lost = whole - left;
          if (lost < NONE) continue;
          const byDivision = Math.min(parts, Math.floor((lost * parts) / whole));
          const byTurns = turnsOf(lost, parts, whole);
          if (byDivision > byTurns && many.length < CASES) many.push({ whole, left });
          if (byDivision < byTurns && few.length < CASES) few.push({ whole, left });
        }
      }
      expect(many.length, 'healths where the division counts a part too many').toBeGreaterThan(NONE);
      expect(few.length, 'healths where the division counts a part too few').toBeGreaterThan(NONE);
      for (const c of [...many, ...few]) {
        const f = hitAtCap(strong, c.whole, c.left);
        expect(own(f).spills, `a health of ${c.whole}, ${c.left} left`).toBe(turnsOf(c.whole - c.left, parts, c.whole));
      }
    });
  }
});
