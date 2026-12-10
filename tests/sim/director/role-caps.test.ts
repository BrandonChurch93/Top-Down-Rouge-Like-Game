// The roles a block may hold (game-plan/ENEMIES-behaviours.md l.649: "Keep at most two regular roles in an
// isolated lesson, and under ordinary role mix three roles in an ordinary block, four only in late capstone
// blocks on levels 8 to 10. An event-only flock or fleeing loot target takes one role place while active."),
// held over the data's view of that line (roleCaps()) and the table of the minutes, on every minute of every
// level of the 80. Every number is read from the data; none is typed.
import { describe, expect, it } from 'vitest';
import { levels, roleCaps } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { LESSON_COMPANION, LIVE_NONE, goldRunner, goldTimesS, liveShares, minutePlan, rowsOfLevel } from '../../../src/sim/director/index';
import type { LiveNow, MinutePlan } from '../../../src/sim/director/index';
import { sweepBody } from '../../../src/sim/director/sweep';
import { RIDE_LIMIT_MS } from './driver';

const { data } = makeFixture();
const S_PER_MIN = 60;
const caps = roleCaps();
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
const minutes: { level: LevelData; minute: number; plan: MinutePlan }[] = all.flatMap((level) =>
  rowsOfLevel(level).map((row) => ({ level, minute: row.startS / S_PER_MIN, plan: minutePlan(data, level, row.startS / S_PER_MIN) })));
const live = (over: Partial<LiveNow>): LiveNow => ({ ...LIVE_NONE, ...over });
/** The roles that send on a tick of the minute: the slots whose share is over nought. */
const roles = (plan: MinutePlan, now: LiveNow): Set<string> => new Set(plan.slots.filter((_, i) => liveShares(plan, now)[i]! > 0).map((s) => s.role));
/** The most roles a block of the level may hold (l.649): four on the capstone levels, three on every other. */
const capOf = (level: LevelData): number => (caps.capstoneLevels.from <= level.level && level.level <= caps.capstoneLevels.to ? caps.capstoneBlockRoles : caps.ordinaryBlockRoles);
const where = (m: { level: LevelData; minute: number }): string => `${m.level.landCode} level ${m.level.level}, minute ${m.minute}`;

describe('the roles of a block (ENEMIES-behaviours.md l.649), over the data\'s roleCaps and the table of the minutes', () => {
  it('the view holds the line\'s four counts in their order: a lesson\'s under an ordinary block\'s under a capstone block\'s, and a place for an event', () => {
    expect(caps.lessonRegularRoles).toBeLessThan(caps.ordinaryBlockRoles);
    expect(caps.ordinaryBlockRoles).toBeLessThan(caps.capstoneBlockRoles);
    expect(caps.eventRolePlaces).toBeGreaterThan(0);
    expect(caps.capstoneLevels.from).toBeLessThanOrEqual(caps.capstoneLevels.to);
    expect(minutes.length).toBeGreaterThan(all.length);
  }, RIDE_LIMIT_MS);

  it('"three roles in an ordinary block, four only in late capstone blocks on levels 8 to 10": no minute of any level holds more roles than its block may', () => {
    const over: string[] = [];
    let atCapstone = 0;
    for (const m of minutes) {
      const n = roles(m.plan, LIVE_NONE).size;
      if (n > capOf(m.level)) over.push(`${where(m)}: ${n} roles`);
      if (n === caps.capstoneBlockRoles) atCapstone += 1;
    }
    expect(over).toEqual([]);
    // The rule is seen at work: a block of the capstone levels holds the four.
    expect(atCapstone).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  it('"four only in late capstone blocks": on a capstone level the first block of four comes after a block of fewer', () => {
    const early: string[] = [];
    for (const level of all) {
      const mine = minutes.filter((m) => m.level === level).sort((a, b) => a.minute - b.minute);
      const first = mine.findIndex((m) => roles(m.plan, LIVE_NONE).size === caps.capstoneBlockRoles);
      if (first === 0) early.push(where(mine[0]!));
    }
    expect(early).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('"at most two regular roles in an isolated lesson": while a lesson\'s beat runs no minute sends more', () => {
    const over: string[] = [];
    let lessons = 0;
    for (const m of minutes) {
      if (!m.plan.lessonBeat) continue;
      lessons += 1;
      const n = roles(m.plan, live({ lessonBeat: true })).size;
      if (n > caps.lessonRegularRoles) over.push(`${where(m)}: ${n} roles (${[...roles(m.plan, live({ lessonBeat: true }))].join(', ')})`);
    }
    expect(lessons).toBeGreaterThan(0);
    expect(over).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('an event-only lesson\'s beat holds its companion alone beside the event: the two of an isolated lesson', () => {
    for (const m of minutes) {
      const got = roles(m.plan, live({ lessonBeat: true, eventLesson: true }));
      for (const role of got) expect(role, where(m)).toBe(LESSON_COMPANION);
      expect(got.size + caps.eventRolePlaces, where(m)).toBeLessThanOrEqual(caps.lessonRegularRoles);
    }
  }, RIDE_LIMIT_MS);

  it('"An event-only flock or fleeing loot target takes one role place while active": with a gold runner on the field, in the minutes of his times, the roles and his place are within the block\'s count', () => {
    const over: string[] = [];
    let asked = 0;
    for (const level of all) {
      if (goldRunner(data, level) === null) continue;
      for (const at of goldTimesS(level)) {
        const m = minutes.find((x) => x.level === level && x.minute === Math.floor(at / S_PER_MIN));
        if (!m) continue;
        asked += 1;
        const n = roles(m.plan, live({ gold: true })).size + caps.eventRolePlaces;
        if (n > capOf(level)) over.push(`${where(m)}: ${n} places`);
      }
    }
    expect(asked).toBeGreaterThan(0);
    expect(over).toEqual([]);
  }, RIDE_LIMIT_MS);

  // RULED by the lead on Dec 4, 2026, 8:57 PM MT (the mapper's row O1100, question 2): "While it is active in
  // a minute whose slots already fill the blocks count it REPLACES a slot". Before the ruling, MEASURED Dec 4,
  // 2026, 4:57 AM MT: 10 minutes held one place more than the block may (LA1 levels 5, 6 and 7 in minutes 4,
  // 6 and 8, LA1 level 10 in minute 14). Which slot it takes: ./flock-place.test.ts.
  it('"An event-only flock ... takes one role place while active": with a Crow Sweep in play, in every minute of a level that has one, the roles and its place are within the block\'s count', () => {
    const over: string[] = [];
    let asked = 0;
    let gave = 0;
    for (const m of minutes) {
      if (sweepBody(data, m.level) === null) continue;
      asked += 1;
      const with_ = roles(m.plan, live({ scripted: true, flock: true })).size;
      if (with_ + caps.eventRolePlaces > capOf(m.level)) over.push(`${where(m)}: ${with_ + caps.eventRolePlaces} places`);
      if (with_ < roles(m.plan, LIVE_NONE).size) gave += 1;
    }
    expect(asked).toBeGreaterThan(0);
    expect(over).toEqual([]);
    // The rule is seen at work: a minute of such a level gives the flock a slot.
    expect(gave).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);
});
