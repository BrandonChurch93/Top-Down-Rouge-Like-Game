// THE MEASURES EVERY LAND RULE SHARES ARE THE DATA'S OWN (the keeper's row O2450; the data builder's word of
// Dec 9, 2026, 5:29 PM MT). game-plan/ENEMIES-behaviours.md l.523: "Levels 1 to 3 use a cap of one across
// the land, including pending reservations and visible instances ... use `LandRule.SiteRest` 1.50 s from the
// end of the live phase before the same footprint may host another instance"; l.525: "The table gives
// starting settings for levels 4 to 10".
//
// Until the data named them, src/sim/enemies/lands/shared.ts read the three on the card of an elite (the Alpha
// Dire Wolf's, a pick). They are read now by the data's own names: the prose value `LandRule.SiteRest` and
// the view of the table of the land rules (views.landRuleTargets). The numbers are the same, so this file is
// green with the old read and with the new: it holds the source, and that no cap and no rest moved.
// No number of the game is typed: every level, cap and second is the data's by its name.
import { describe, expect, it, vi } from 'vitest';
import { landRuleTarget, levels, proseNumber, views } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import { ruleCap, siteRestSeconds } from '../../../src/sim/enemies/landrule';
import { VIEW_OF_ONE, makeBed } from './driver';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the pack and lays a bed a level; no number of the game. */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const TABLE = views.landRuleTargets;

describe('the measures every land rule shares are read by the data\'s own names (ENEMIES-behaviours.md l.523, l.525; row O2450)', () => {
  it('the rest of a rule\'s site is the prose value LandRule.SiteRest', () => {
    expect(siteRestSeconds()).toBe(proseNumber('LandRule.SiteRest'));
    expect(siteRestSeconds()).toBeGreaterThan(0);
  });

  it('the view of the table: the low levels end where the table\'s levels begin, and their cap is a count', () => {
    expect(TABLE.lowLevels.to + 1).toBe(TABLE.levels.from);
    expect(Number.isInteger(TABLE.lowLevels.cap) && TABLE.lowLevels.cap > 0).toBe(true);
  });

  it('on every level of every land, for every rule of the table: the cap is the low levels\' under the table\'s first level and the rule\'s own setting from it on', () => {
    const wrong: string[] = [];
    for (const land of levels) {
      for (const row of land.levels) {
        const bed = makeBed(undefined, VIEW_OF_ONE, levelId({ land: land.number, level: row.level }));
        for (const rule of TABLE.order) {
          const setting = landRuleTarget(rule).cap;
          const want = row.level < TABLE.levels.from ? TABLE.lowLevels.cap : bed.data.number(setting);
          const got = ruleCap(bed.state, bed.ctx, setting);
          if (got !== want) wrong.push(`land ${land.number} level ${row.level}, ${rule}: ${got}, the data ${want}`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });
});
