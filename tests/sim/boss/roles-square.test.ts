// BREAK THE SQUARE IN THE TABLE (the lead's ruling of Dec 3, 2026, 2:14 PM MT): rolesOn of roles.ts hands the
// Warlord its land 8 signature (warlord-la8.ts, breakTheSquare; boss-cards/LA8-dawnreach-terrace.md l.169 to
// l.175), so a ride of the game plays it. Held here through the real boss module, with no role or signature
// handed in by the test: in the Hierarch's fight the square's own state is laid at the fight's first tick, and
// its astrolabe's clock is set by the card's own name. Without the line in roles.ts the fight holds no such
// state and this is red.
// What the square does is tested by its own file (warlord-la8.test.ts).
//
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { BREAK_THE_SQUARE_KEY, breakTheSquare, squareOwn } from '../../../src/sim/boss/warlord-la8';
import { bossSignature } from '../../../src/data/index';
import { bossFixture, enter } from './helpers';
import { fightOf } from './role-helpers';

/** The land of the signature: read from the file's own key (`warlord.la<land>`), never typed. */
const LAND = Number(/[0-9]+$/.exec(BREAK_THE_SQUARE_KEY)![0]);
const FORMS = [false, true];

describe('the Warlord of land 8 plays Break the Square in the real module (roles.ts, rolesOn)', () => {
  it('the key names the land whose Warlord carries the signature on its card', () => {
    const where = fightOf('Warlord', false, LAND);
    const f = bossFixture({ level: where.level });
    const body = enter(f, where.fight);
    expect(bossSignature(body.body).name).toBe(breakTheSquare().name);
    expect(breakTheSquare().land).toBe(LAND);
  });

  for (const strong of FORMS) {
    it(`${strong ? 'the stronger Hierarch' : 'the Hierarch'}: the square's state is laid at the fight's start, not formed, its rings set to swing hierarch.align_every_s after it`, () => {
      const where = fightOf('Warlord', strong, LAND);
      const f = bossFixture({ level: where.level });
      enter(f, where.fight);
      const fight = f.state.boss!;
      expect(Object.keys(fight.own)).toContain(BREAK_THE_SQUARE_KEY);
      const own = squareOwn(fight);
      expect(own.formed).toBe(false);
      expect(own.broke).toBeLessThan(0);
      // The clock was set on the tick the role began, a tick of the fight at or before this one.
      const every = f.ctx.ticks(f.data.number('hierarch.align_every_s'));
      expect(own.next).toBeGreaterThan(f.state.clock.tick);
      expect(own.next).toBeLessThanOrEqual(f.state.clock.tick + every);
    });
  }

  it('a Warlord of another land holds no square', () => {
    for (const strong of FORMS) {
      const where = fightOf('Warlord', strong);
      expect(where.land).not.toBe(LAND);
      const f = bossFixture({ level: where.level });
      enter(f, where.fight);
      expect(Object.keys(f.state.boss!.own)).not.toContain(BREAK_THE_SQUARE_KEY);
    }
  });
});
