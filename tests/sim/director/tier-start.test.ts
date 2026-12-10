// THE TOUGHER TIER'S START IS THE DATA'S SECOND (the keeper's row O2421). game-plan/ENEMIES-behaviours.md
// l.717: "From minute 3 show the tougher version of one previously learned role at a time".
//
// Until the data named that second, src/sim/director/tier.ts found the block by the rows of the minute
// pattern (the first row that writes a role other than a lesson's name or one of the pursuit pair): the pick
// 1 of the tier's table. It reads the data's own reader now (src/data, tougherTierFromS). This file holds
// that the two reads give ONE block on every level of every land, so it is green with the old read and with
// the new: no arrival of any level moved with the source.
// No number of the game is typed: the second is the data's, the rows are the minute pattern's.
import { describe, expect, it, vi } from 'vitest';
import { levels, tougherTierFromS } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { firstPastPursuit, minutePlan, minuteRule, profilesByMinute, tierPlan, tierStep } from '../../../src/sim/director/index';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the pack; no number of the game. */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const { data } = makeFixture();
const ALL: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));

/** The read of the rows the pick 1 was: the first block whose row writes a role other than a lesson's name or one of the pursuit pair. */
function byTheRows(level: LevelData): number {
  const rule = minuteRule();
  const opening = (role: string): boolean => rule.lessons.includes(role) || rule.emptyRequiredSlot.includes(role);
  return profilesByMinute(data, level).findIndex((_, minute) => {
    const row = minutePlan(data, level, minute).row;
    return row !== null && row.slots.some((slot) => slot.alternatives.some((alt) => !opening(alt.role)));
  });
}

describe('the tougher tier starts at the second the data names (ENEMIES-behaviours.md l.717; row O2421)', () => {
  it('on every level of every land the block is the first whose row starts at or after the data\'s second, and its row starts on that very second', () => {
    expect(tougherTierFromS()).toBeGreaterThan(0);
    for (const level of ALL) {
      const at = firstPastPursuit(data, level);
      expect(at, level.id).toBeGreaterThanOrEqual(0);
      expect(minutePlan(data, level, at).row!.startS, level.id).toBe(tougherTierFromS());
      for (let minute = 0; minute < at; minute += 1) {
        const row = minutePlan(data, level, minute).row;
        if (row !== null) expect(row.startS, `${level.id} minute ${minute}`).toBeLessThan(tougherTierFromS());
      }
    }
  });

  it('the read of the rows that it replaces gives the same block on every level of every land: nothing moved with the source', () => {
    const wrong = ALL.filter((level) => byTheRows(level) !== firstPastPursuit(data, level)).map((level) => `${level.id}: the rows ${byTheRows(level)}, the data ${firstPastPursuit(data, level)}`);
    expect(wrong).toEqual([]);
  });

  it('on the levels that read it (the tier\'s first level and the levels after the cap\'s) no block before it holds a tougher role', () => {
    const readers = ALL.filter((level) => ['first', 'route'].includes(tierStep(data, level)));
    expect(readers.length).toBeGreaterThan(0);
    for (const level of readers) {
      const at = firstPastPursuit(data, level);
      expect(tierPlan(data, level).slice(0, at).every((b) => b.tough.length === 0 && b.after.length === 0), level.id).toBe(true);
    }
  });
});
