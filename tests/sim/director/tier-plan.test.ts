// The tougher tier by the plan's rows (game-plan/ENEMIES-behaviours.md l.703, l.717 to l.719; the lead's
// order of Dec 7, 2026, 9:35 AM MT, "THE TOUGHER TIER BY THE CLOCK: YES, BUILD IT", with the eleven picks of
// work/reports/enemies_builder.md): which roles of a block arrive tougher, level by level, a clause a test.
// Every number is the data's or the plan's own line, read here; a level is found by the data (the tier's
// first level by `tier2_from_level`, the late mix cap's by the view of l.649), none is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels, roleCaps } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { firstPastPursuit, learnedRoles, minutePlan, minuteRule, newRoles, profilesByMinute, tierPlan, tierStep } from '../../../src/sim/director/index';
import type { TierBlock } from '../../../src/sim/director/index';
import { text } from './driver';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack"). It rides no
 * loop. (The bed's file sets a longer one for every file that imports it; this one is named beside each test.)
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const { data } = makeFixture();
const S_PER_MIN = 60;
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
const TIER = data.number('tier2_from_level');
const CAP = roleCaps().capstoneLevels.from;
const FIRST_LAND = Math.min(...all.map((l) => l.land));

/** The levels by the step of the tier the plan gives them (l.703, l.717, l.718, l.719). */
const under = all.filter((l) => l.level < TIER);
const first = all.filter((l) => l.level === TIER);
const pairs = all.filter((l) => l.level > TIER && l.level < CAP);
const capped = all.filter((l) => l.level === CAP);
const route = all.filter((l) => l.level > CAP);
const idOf = (l: LevelData): string => `${l.landCode}.${l.level}`;

/** A list of one and no more; a list that holds a second; a counter's step (a count, no number of the game). */
const STEP = 1;
const isOne = (list: readonly string[]): boolean => {
  const [one, ...more] = list;
  return one !== undefined && more.length === 0;
};
const hasTwo = (list: readonly string[]): boolean => list.length > 0 && !isOne(list);
/** One tougher role where the block sends a learned role at all, none where it sends none. */
const oneOrNone = (tough: readonly string[], roles: readonly string[]): boolean => (roles.length > 0 ? isOne(tough) : tough.length === 0);

/** The roles a block sends, in written slot order, and those of them the level learned before it. */
const sent = (level: LevelData, minute: number): string[] => minutePlan(data, level, minute).slots.map((s) => s.role);
const known = (level: LevelData, minute: number): string[] => sent(level, minute).filter((r) => learnedRoles(data, level).includes(r));
const minutes = (level: LevelData): number[] => profilesByMinute(data, level).map((_, i) => i);
/** The first block of a level that sends two roles: the first pair (l.718). */
const firstPair = (level: LevelData): number => minutes(level).find((m) => hasTwo(sent(level, m)))!;

/** The plan's own sentence of level 6 (l.717): the level it names and its "minute". */
const sentence = /\*\*Level (\d+)\*\*: [^\n]*From minute (\d+), show the tougher version of one previously learned role at a time/.exec(text('game-plan', 'ENEMIES-behaviours.md'))!;

describe('the tougher tier by the plan\'s rows', () => {
  it('finds a level of every step in every land (the tests below ride on it)', { timeout: LIMIT_MS }, () => {
    for (const group of [under, first, pairs, capped, route]) expect(new Set(group.map((l) => l.land)).size).toBe(new Set(all.map((l) => l.land)).size);
    expect(under.map((l) => tierStep(data, l)).every((s) => s === 'none')).toBe(true);
    expect(first.map((l) => tierStep(data, l)).every((s) => s === 'first')).toBe(true);
    expect(pairs.map((l) => tierStep(data, l)).every((s) => s === 'pair')).toBe(true);
    expect(capped.map((l) => tierStep(data, l)).every((s) => s === 'cap')).toBe(true);
    expect(route.map((l) => tierStep(data, l)).every((s) => s === 'route')).toBe(true);
  });

  it('l.703, "Starting tier is the only regular tier until level 6": no block of a level under the tier\'s holds a tougher role', { timeout: LIMIT_MS }, () => {
    for (const level of under) {
      const plan = tierPlan(data, level);
      expect(plan.length, idOf(level)).toBe(minutes(level).length);
      expect(plan.every((b) => b.tough.length === 0 && b.after.length === 0), idOf(level)).toBe(true);
    }
  });

  it('gives a block a minute of the level, in order, on every level', { timeout: LIMIT_MS }, () => {
    for (const level of all) expect(tierPlan(data, level).map((b) => b.minute), idOf(level)).toEqual(minutes(level));
  });

  it('l.717, "keep its introductory form plain": the roles new on the tier\'s first level are tougher in no block of it', { timeout: LIMIT_MS }, () => {
    for (const level of first) {
      const fresh = newRoles(data, level);
      for (const b of tierPlan(data, level)) expect([...b.tough, ...b.after].filter((r) => fresh.includes(r)), `${idOf(level)} minute ${b.minute}`).toEqual([]);
    }
  });

  it('a role is tougher in a block only where the block sends it and the level learned it before (the picks 4 and 7)', { timeout: LIMIT_MS }, () => {
    for (const level of all) {
      for (const b of tierPlan(data, level)) {
        expect([...b.tough, ...b.after].filter((r) => !known(level, b.minute).includes(r)), `${idOf(level)} minute ${b.minute}`).toEqual([]);
      }
    }
  });

  it('l.717, "From minute 3": the read of the rows gives the plan\'s own minute on the tier\'s first level of the first land (the lead\'s clause of Dec 7, 2026, 9:44 AM MT), and says what it gives on the levels after it', { timeout: LIMIT_MS }, () => {
    expect(Number(sentence[1])).toBe(TIER);
    const level = first.find((l) => l.land === FIRST_LAND)!;
    const at = firstPastPursuit(data, level);
    expect(minutePlan(data, level, at).row!.startS).toBe(Number(sentence[2]) * S_PER_MIN);
    for (const later of all.filter((l) => l.land === FIRST_LAND && l.level > TIER)) {
      const m = firstPastPursuit(data, later);
      // The lead's clause: "prints what it gives on levels 7 to 10".
      console.info(`tier-plan: ${idOf(later)}: the first block past the opening pursuit rows starts at ${m < 0 ? 'none' : minutePlan(data, later, m).row!.startS} s`);
      expect(m, idOf(later)).toBeGreaterThanOrEqual(0);
    }
  });

  it('l.717, "From minute 3": on the tier\'s first level of every land no block before that one holds a tougher role, and that one does', { timeout: LIMIT_MS }, () => {
    for (const level of first) {
      const at = firstPastPursuit(data, level);
      const plan = tierPlan(data, level);
      expect(minutePlan(data, level, at).row!.startS, idOf(level)).toBe(Number(sentence[2]) * S_PER_MIN);
      expect(plan.slice(0, at).every((b) => b.tough.length === 0), idOf(level)).toBe(true);
      expect(plan[at]!.tough.length, idOf(level)).toBeGreaterThan(0);
    }
  });

  it('l.717, "one previously learned role at a time": from there each block of the tier\'s first level that sends a learned role holds one tougher role, before a fight and after it alike', { timeout: LIMIT_MS }, () => {
    for (const level of first) {
      const at = firstPastPursuit(data, level);
      for (const b of tierPlan(data, level).slice(at)) {
        expect(oneOrNone(b.tough, known(level, b.minute)), `${idOf(level)} minute ${b.minute}: ${b.tough.join(', ')}`).toBe(true);
        expect(b.after, `${idOf(level)} minute ${b.minute}`).toEqual(b.tough);
      }
    }
  });

  it('l.718, "Level 7 reuses familiar two-role pairs with one tougher role": the blocks before the first pair are plain, each block from it holds one', { timeout: LIMIT_MS }, () => {
    for (const level of pairs) {
      const at = firstPair(level);
      const plan = tierPlan(data, level);
      expect(plan.slice(0, at).every((b) => b.tough.length === 0), idOf(level)).toBe(true);
      for (const b of plan.slice(at)) {
        expect(oneOrNone(b.tough, known(level, b.minute)), `${idOf(level)} minute ${b.minute}: ${b.tough.join(', ')}`).toBe(true);
        expect(b.after, `${idOf(level)} minute ${b.minute}`).toEqual(b.tough);
      }
      // The first pair is the level's second block: the loose stream of its first second alone stands before it.
      const [opening, second] = minutes(level);
      expect(isOne(sent(level, opening!)), idOf(level)).toBe(true);
      expect(at, idOf(level)).toBe(second);
    }
  });

  it('l.718, "Keep a plain member with a tougher version": on the level of the late mix cap each block from the first pair holds every learned role but one', { timeout: LIMIT_MS }, () => {
    for (const level of capped) {
      const at = firstPair(level);
      const plan = tierPlan(data, level);
      expect(plan.slice(0, at).every((b) => b.tough.length === 0), idOf(level)).toBe(true);
      let some = 0;
      for (const b of plan.slice(at)) {
        const roles = known(level, b.minute);
        expect(oneOrNone(roles.filter((r) => !b.tough.includes(r)), roles), `${idOf(level)} minute ${b.minute}: ${b.tough.join(', ')}`).toBe(true);
        expect(b.after, `${idOf(level)} minute ${b.minute}`).toEqual(b.tough);
        if (hasTwo(b.tough)) some += STEP;
      }
      // The late mix cap is met: a block of the level holds more than a pair, and so more than one tougher role.
      expect(some, idOf(level)).toBeGreaterThan(0);
    }
  });

  it('l.719, "Start with plain pursuit": on the levels after the cap\'s the opening pursuit rows are plain, before a fight and after it', { timeout: LIMIT_MS }, () => {
    const rule = minuteRule();
    for (const level of route) {
      const at = firstPastPursuit(data, level);
      const plan = tierPlan(data, level);
      expect(at, idOf(level)).toBeGreaterThan(0);
      expect(plan.slice(0, at).every((b) => b.tough.length === 0 && b.after.length === 0), idOf(level)).toBe(true);
      // The rows before it send the pursuit pair alone, the two roles the rule's empty required slot tries.
      for (const m of minutes(level).slice(0, at)) expect(sent(level, m).filter((r) => !rule.emptyRequiredSlot.includes(r)), `${idOf(level)} minute ${m}`).toEqual([]);
    }
  });

  it('l.719, "the hardest known combination only after the first middle fight": from there a block holds one tougher role before the fight has ended and every learned role after it', { timeout: LIMIT_MS }, () => {
    for (const level of route) {
      const at = firstPastPursuit(data, level);
      for (const b of tierPlan(data, level).slice(at)) {
        const roles = known(level, b.minute);
        expect(oneOrNone(b.tough, roles), `${idOf(level)} minute ${b.minute}: ${b.tough.join(', ')}`).toBe(true);
        expect([...b.after].sort(), `${idOf(level)} minute ${b.minute}`).toEqual([...roles].sort());
        // The one of before the fight is among those of after it.
        expect(b.tough.filter((r) => !b.after.includes(r)), `${idOf(level)} minute ${b.minute}`).toEqual([]);
      }
    }
  });

  it('the pick 4: the tougher roles of a block are the learned roles that were tougher in the fewest earlier blocks of the level, ties by the written slot order', { timeout: LIMIT_MS }, () => {
    for (const level of all.filter((l) => l.level >= TIER)) {
      const times = new Map<string, number>();
      const count = (r: string): number => times.get(r) ?? 0;
      for (const b of tierPlan(data, level) as TierBlock[]) {
        const roles = known(level, b.minute);
        const order = roles.map((role, i) => ({ role, i })).sort((x, y) => count(x.role) - count(y.role) || x.i - y.i).map((x) => x.role);
        expect(b.tough, `${idOf(level)} minute ${b.minute}`).toEqual(order.slice(0, b.tough.length));
        for (const r of b.tough) times.set(r, count(r) + STEP);
      }
    }
  });

  it('the pick 4 walks the learned roles: on the tier\'s first level no role is tougher in two blocks while another learned role the level sends from there was tougher in none', { timeout: LIMIT_MS }, () => {
    for (const level of first) {
      const seen: string[] = [];
      for (const b of tierPlan(data, level)) {
        const [one] = b.tough;
        if (one === undefined) continue;
        if (seen.includes(one)) expect(known(level, b.minute).filter((r) => !seen.includes(r)), `${idOf(level)} minute ${b.minute}`).toEqual([]);
        seen.push(one);
      }
      expect(hasTwo([...new Set(seen)]), idOf(level)).toBe(true);
    }
  });
});
