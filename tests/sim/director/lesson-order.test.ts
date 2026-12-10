// The order of a level's lessons (game-plan/ENEMIES-behaviours.md l.703, under the table "First meetings in the
// ten levels of each land": "In each two-item cell the comma is order, not simultaneity"; l.646: "`Lesson A`
// means the first new regular role in that level's first-meeting entry (Pack Flanker on level 1, because
// minute zero teaches Swarmer); `Lesson B` means the second"). The keeper's row O2359; the differences of the
// land teams (Land 2 D2, Land 3 D3, Land 4 D1, Land 6 D2, Land 7 D1, Land 8 D1): the director took a level's
// lessons in the ROSTER's order, and on the level of "air plus one" the rosters write the second role of the
// cell before the Flier.
//
// Every role is a word of the plan's table (views.firstMeetings, read by firstMeeting and firstMeetingRoles of
// src/data/index) or of the minute pattern's rows; every level is one the table has a column for. No number
// of the game is typed: nothing here names a level, a land or a role by hand.
import { describe, expect, it, vi } from 'vitest';
import { firstMeeting, firstMeetingRoles, levels, minuteRows } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { lessonRoles, minuteRule, resolvedRows, slotRoles } from '../../../src/sim/director/index';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "none stands on vitest's own 5,000"). It rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const { data } = makeFixture();
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
/** The levels the table has a cell for: a land a row, a level a column. */
const CELLS: LevelData[] = all.filter((l) => firstMeeting(l.landCode, l.level) !== null);

/** The roles the first second of a level's pattern teaches (l.646, "minute zero teaches Swarmer"): no lesson is theirs. */
const atNought = (level: LevelData): string[] =>
  [...minuteRows('run'), ...minuteRows('lord')]
    .filter((r) => r.levels.from <= level.level && level.level <= r.levels.to && r.startS === 0)
    .flatMap((r) => r.slots.flatMap((s) => s.alternatives.map((a) => a.role as string)));

/** The lessons the cell asks of a level, in the cell's order: its roles that have a slot and are not taught at nought. */
const asked = (level: LevelData): string[] =>
  (firstMeetingRoles(level.landCode, level.level) as string[]).filter((role) => slotRoles().has(role) && !atNought(level).includes(role));

/** The levels whose cell asks two lessons: the order is asked of these. */
const PAIRS: LevelData[] = CELLS.filter((l) => asked(l).length > 1);

describe('the order of a level\'s lessons is the order of its first-meeting cell (ENEMIES-behaviours.md l.703, l.646)', () => {
  it('the table has a cell for a level of every land of the game', () => {
    const lands = new Set(all.map((l) => l.landCode));
    expect(lands.size).toBeGreaterThan(0);
    for (const code of lands) expect(CELLS.some((l) => l.landCode === code), code).toBe(true);
  });

  it('every land has a level whose cell asks two lessons: the order is asked of something in each', () => {
    for (const code of new Set(all.map((l) => l.landCode))) expect(PAIRS.some((l) => l.landCode === code), code).toBe(true);
  });

  it('on every level of the table the lessons are the cell\'s roles, in the cell\'s order', () => {
    const wrong: string[] = [];
    for (const level of CELLS) {
      const got = lessonRoles(data, level);
      const want = asked(level);
      if (got.join('|') !== want.join('|')) wrong.push(`${level.id}: the lessons ${got.join(', ')}; the cell ${want.join(', ')}`);
    }
    expect(wrong).toEqual([]);
  });

  it('on a level of two lessons the first row that shows a lesson shows the cell\'s first role, and the second role comes in a later row', () => {
    const wrong: string[] = [];
    for (const level of PAIRS) {
      const [first, second] = asked(level) as [string, string];
      const shown = resolvedRows(data, level).map((r) => r.lessonRole);
      const a = shown.findIndex((role) => role !== null);
      const b = shown.indexOf(second);
      if (a < 0 || shown[a] !== first || b <= a) wrong.push(`${level.id}: the rows' lessons ${shown.filter((r) => r !== null).join(', ')}; the cell ${first}, ${second}`);
    }
    expect(wrong).toEqual([]);
  });

  it('a level holds no more lessons than the pattern has names for', () => {
    for (const level of CELLS) expect(asked(level).length, level.id).toBeLessThanOrEqual(minuteRule().lessons.length);
  });
});
