// The minute pattern by the plan's rows (ENEMIES-behaviours.md l.643 to l.668; BALANCE.md l.216 to l.222): the
// slots of a row resolved by the rule of l.645, a clause a test, then the profile and its shares. Every role
// is a word of the plan's rows or of the rosters; every number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { levels, minuteRows, views } from '../../../src/data/index';
import type { MinuteRole, MinuteRow } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import {
  lessonRoles, minutePlan, minuteRule, profileShares, profilesByMinute, resolveRows, resolvedRows, rowsOfLevel, slotRoles, slotShares, taughtBodies,
} from '../../../src/sim/director/index';
import type { WaveBody } from '../../../src/sim/director/index';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "none stands on vitest's own 5,000"). It rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const { data } = makeFixture();
const S_PER_MIN = 60;
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));
const last = (land: number): LevelData => all.filter((l) => l.land === land).reduce((a, b) => (b.level > a.level ? b : a));
const rule = minuteRule();
const [FLANKER, SWARMER] = rule.emptyRequiredSlot as [string, string];

/** A land whose last level holds two supports or more, and its bodies; where no land does, the first level of all, so that the first case says so at its own line. */
const rich = all.map((l) => last(l.land)).find((l) => taughtBodies(data, l).filter((b) => rule.supports.includes(b.role)).length > 1) ?? all[0]!;
const bodies = taughtBodies(data, rich);
const supports = bodies.filter((b) => rule.supports.includes(b.role)).map((b) => b.role);
/** Two roles of the land that are neither a support nor one of the required slot's two. */
const [A, B] = bodies.filter((b) => !rule.supports.includes(b.role) && !rule.emptyRequiredSlot.includes(b.role)).map((b) => b.role) as [string, string];

type Slot = string[] | { optional: string[] };
const base = minuteRows('run')[0]!;
/** A made row: the slots of the test on a row of the plan (its start and its flags are the plan's own). */
function row(...slots: Slot[]): MinuteRow {
  return {
    ...base,
    slots: slots.map((s) => {
      const optional = !Array.isArray(s);
      const names = Array.isArray(s) ? s : s.optional;
      return { optional, afterLessonBeat: false, alternatives: names.map((role) => ({ role: role as MinuteRole, known: false })) };
    }),
  };
}
const roles = (slots: (WaveBody | null)[]): (string | null)[] => slots.map((b) => (b === null ? null : b.role));
const resolve = (rows: MinuteRow[], fresh: string[] = [], own: readonly WaveBody[] = bodies): (string | null)[][] => resolveRows(rows, own, fresh).map((r) => roles(r.slots));

describe('the rule of a slot (ENEMIES-behaviours.md l.645), a clause a test, on made rows', () => {
  it('the land of these tests holds what they ask', () => {
    expect(supports.length).toBeGreaterThan(1);
    expect(A).toBeDefined();
    expect(B).toBeDefined();
    expect(bodies.map((b) => b.role)).toEqual(expect.arrayContaining([FLANKER, SWARMER]));
  });

  it('"try alternatives left-to-right": with no block before, the first written alternative', () => {
    expect(resolve([row([A, B])])).toEqual([[A]]);
    expect(resolve([row([B, A])])).toEqual([[B]]);
  });

  it('"preferring roles not scheduled in the previous active block": the later alternative, where the first was in the block before', () => {
    expect(resolve([row([A]), row([A, B])])[1]).toEqual([B]);
  });

  it('"if none qualifies, retry in written order": both in the block before, the first written', () => {
    expect(resolve([row([A], [B]), row([B, A])])[1]).toEqual([B]);
    expect(resolve([row([A], [B]), row([A, B])])[1]).toEqual([A]);
  });

  it('"the previous active block" is the last row with a body: a row of no arrivals between two is passed over', () => {
    expect(resolve([row([A]), row(), row([A, B])])[2]).toEqual([B]);
  });

  it('"Exclude roles without a local roster body": an alternative the land has no body of is passed over', () => {
    const own = bodies.filter((b) => b.role !== A);
    expect(resolve([row([A, B])], [], own)).toEqual([[B]]);
  });

  it('"roles not yet taught": a role new on the level is in no slot before its lesson, and in one after', () => {
    const [lessonA] = rule.lessons as [string];
    expect(resolve([row([A, B])], [A])).toEqual([[B]]);
    expect(resolve([row([lessonA, B]), row([SWARMER]), row([A, B])], [A])).toEqual([[A], [SWARMER], [A]]);
  });

  it('"The lesson slot itself may debut that role, never a different untaught one" (l.646): each lesson name shows its own role, once', () => {
    const [lessonA, lessonB] = rule.lessons as [string, string];
    const out = resolveRows([row([lessonA, FLANKER], [SWARMER]), row([lessonB, FLANKER], [SWARMER]), row([lessonA, FLANKER], [SWARMER])], bodies, [A, B]);
    expect(out.map((r) => roles(r.slots))).toEqual([[A, SWARMER], [B, SWARMER], [FLANKER, SWARMER]]);
    expect(out.map((r) => r.lessonRole)).toEqual([A, B, null]);
    // A level with one new role: the second lesson name shows none, and the slot falls to its next alternative.
    const one = resolveRows([row([lessonB, FLANKER], [SWARMER])], bodies, [A]);
    expect(roles(one[0]!.slots)).toEqual([FLANKER, SWARMER]);
    expect(one[0]!.lessonRole).toBeNull();
  });

  it('"No new role" (l.662): a row that says so shows no lesson\'s role, and its slot falls to the next alternative', () => {
    const [lessonA] = rule.lessons as [string];
    const quiet: MinuteRow = { ...row([lessonA, FLANKER], [SWARMER]), noNewRole: true };
    const out = resolveRows([quiet], bodies, [A]);
    expect(roles(out[0]!.slots)).toEqual([FLANKER, SWARMER]);
    expect(out[0]!.lessonRole).toBeNull();
    // The same row without the word shows it.
    expect(resolveRows([{ ...quiet, noNewRole: false }], bodies, [A])[0]!.lessonRole).toBe(A);
    // The plan's own rows hold such a row.
    expect([...minuteRows('run'), ...minuteRows('lord')].some((r) => r.noNewRole)).toBe(true);
  });

  it('"a role already chosen earlier in the row": the second slot passes over the first slot\'s role', () => {
    expect(resolve([row([A], [A, B])])).toEqual([[A, B]]);
  });

  it('"Do not choose the same support ... in consecutive blocks": the support of the block before is in no slot of the row', () => {
    const [s0, s1] = supports as [string, string];
    // With another support to take, it is taken; with none, an optional slot stays empty, also on the retry.
    expect(resolve([row([SWARMER], [s0]), row([SWARMER], [s0, s1])])[1]).toEqual([SWARMER, s1]);
    expect(resolve([row([SWARMER], [s0]), row([SWARMER], { optional: [s0] })])[1]).toEqual([SWARMER, null]);
    // Two blocks on, it may come back.
    expect(resolve([row([SWARMER], [s0]), row([SWARMER], [A]), row([SWARMER], [s0])])[2]).toEqual([SWARMER, s0]);
  });

  it('"An empty required slot tries an eligible unused Pack Flanker and then Swarmer; once both are already chosen or ineligible, leave it empty"', () => {
    const own = bodies.filter((b) => b.role !== A);
    expect(resolve([row([A])], [], own)).toEqual([[FLANKER]]);
    expect(resolve([row([FLANKER], [A])], [], own)).toEqual([[FLANKER, SWARMER]]);
    expect(resolve([row([FLANKER], [SWARMER], [A])], [], own)).toEqual([[FLANKER, SWARMER, null]]);
    // A land with no body of the first try takes the second.
    expect(resolve([row([A])], [], own.filter((b) => b.role !== FLANKER))).toEqual([[SWARMER]]);
  });

  it('"An optional slot with no safe eligible body stays empty": it takes neither of the required slot\'s two', () => {
    const own = bodies.filter((b) => b.role !== A);
    expect(resolve([row([SWARMER], { optional: [A] })], [], own)).toEqual([[SWARMER, null]]);
  });
});

describe('the rows of a level (ENEMIES-behaviours.md l.643, l.651 to l.668)', () => {
  it('every level has the rows of its own column, a row a minute and the closing row', () => {
    for (const level of all) {
      const rows = rowsOfLevel(level);
      expect(rows.map((r) => r.startS), level.id).toEqual(rows.map((_, i) => i * S_PER_MIN));
      expect(rows.length, level.id).toBe(level.lengthS / S_PER_MIN + 1);
      expect(rows[rows.length - 1]!.only, level.id).not.toBeNull();
    }
  });

  it('the lesson roles are the roles new on the level, less the one minute zero teaches: on level 1 the Pack Flanker alone (l.646)', () => {
    for (const level of all.filter((l) => l.level === all[0]!.level)) expect(lessonRoles(data, level), level.id).toEqual([FLANKER]);
    for (const level of all) expect(lessonRoles(data, level).length, level.id).toBeLessThanOrEqual(rule.lessons.length);
  });

  it('"An event-only lesson does not fill a regular slot" (l.646): a role no row names is no lesson role and stands in no slot of any minute, on any level', () => {
    const named = slotRoles();
    const out = all.flatMap((l) => taughtBodies(data, l).filter((b) => !named.has(b.role)).map((b) => ({ level: l, role: b.role })));
    // The rosters do hold such a role with cards of its own.
    expect(out.length).toBeGreaterThan(0);
    for (const { level, role } of out) {
      expect(lessonRoles(data, level), level.id).not.toContain(role);
      profilesByMinute(data, level).forEach((_, minute) => {
        const plan = minutePlan(data, level, minute);
        expect(plan.slots.map((s) => s.role), `${level.id} minute ${minute}`).not.toContain(role);
        expect(plan.lessonRole, `${level.id} minute ${minute}`).not.toBe(role);
      });
    }
  });

  it('M26: a role whose place in the roster stands past the last share of the widest profile is in a slot of a later level than its lesson\'s, in every land (before: in none)', () => {
    const widest = Math.max(...Object.values(profileShares(data)).map((s) => s.length));
    const named = new Set(all.flatMap((l) => rowsOfLevel(l).flatMap((r) => r.slots.flatMap((s) => s.alternatives.map((a) => a.role as string)))));
    const lines: string[] = [];
    for (const end of all.filter((l) => l.level === last(l.land).level)) {
      const past = taughtBodies(data, end).slice(widest).filter((b) => named.has(b.role));
      expect(past.length, end.landCode).toBeGreaterThan(0);
      past.forEach((body, nth) => {
        const first = all.find((l) => l.land === end.land && taughtBodies(data, l).some((b) => b.role === body.role))!;
        const later = all.filter((l) => l.land === end.land && l.level > first.level);
        const seen = later.filter((l) => resolvedRows(data, l).some((r) => minutePlan(data, l, r.row.startS / S_PER_MIN).slots.some((s) => s.role === body.role && s.share > 0)));
        lines.push(`${end.landCode} ${body.role} (from level ${first.level}) ${seen.length} of ${later.length}`);
        // The first of them is the role of the land's first lesson past the widest profile.
        if (nth === 0) expect(seen.length, `${end.landCode} ${body.role}`).toBeGreaterThan(0);
      });
    }
    console.log(`M26: a role past the widest profile's last share, the later levels of its land on which a minute sends it: ${lines.join('; ')}`);
  });

  it('every slot of every level holds a body the level has taught, of a role its row names (or the required slot\'s two), no role twice in a row', () => {
    for (const level of all) {
      const taught = taughtBodies(data, level).map((b) => b.role);
      const fresh = lessonRoles(data, level);
      const shown: string[] = [];
      for (const r of resolvedRows(data, level)) {
        const got = roles(r.slots);
        expect(got.length, level.id).toBe(r.row.slots.length);
        const filled = got.filter((x): x is string => x !== null);
        expect(new Set(filled).size, `${level.id} ${r.row.startS}`).toBe(filled.length);
        got.forEach((role, i) => {
          if (role === null) return;
          const slot = r.row.slots[i]!;
          const named = slot.alternatives.map((a) => (rule.lessons.includes(a.role) ? fresh[rule.lessons.indexOf(a.role)] : a.role));
          expect(taught, `${level.id} ${r.row.startS}`).toContain(role);
          expect([...named, ...(slot.optional ? [] : rule.emptyRequiredSlot)], `${level.id} ${r.row.startS} slot ${i}`).toContain(role);
          // A role new on the level stands in no slot before its lesson's row.
          if (fresh.includes(role) && !shown.includes(role)) expect(r.lessonRole, `${level.id} ${r.row.startS}`).toBe(role);
        });
        if (r.lessonRole !== null) shown.push(r.lessonRole);
      }
    }
  });

  it('no support stands in two blocks that follow each other, on any level', () => {
    let blocks = 0;
    for (const level of all) {
      const active = resolvedRows(data, level).map((r) => roles(r.slots).filter((x): x is string => x !== null)).filter((r) => r.length > 0);
      active.forEach((now, i) => {
        if (i === 0) return;
        const both = now.filter((role) => rule.supports.includes(role) && active[i - 1]!.includes(role));
        if (now.some((role) => rule.supports.includes(role)) && active[i - 1]!.some((role) => rule.supports.includes(role))) blocks += 1;
        expect(both, `${level.id} block ${i}`).toEqual([]);
      });
    }
    // The plan's rows do hold two blocks with a support each, one after the other.
    expect(blocks).toBeGreaterThan(0);
  });

  it('a level prefers what the block before did not hold: on a level with no second lesson, the row after the third minute\'s takes its other alternative', () => {
    const level = all.find((l) => lessonRoles(data, l).length === 0 && resolvedRows(data, l).some((r, i, rows) => i > 0 && r.row.slots.some((s, k) => {
      const got = r.slots[k];
      const before = roles(rows[i - 1]!.slots);
      return got !== null && got !== undefined && s.alternatives.length > 1 && s.alternatives[0]!.role !== got.role && before.includes(s.alternatives[0]!.role);
    })));
    expect(level, 'a level where the preference turns a slot').toBeDefined();
  });
});

describe('the profile and the shares of a minute (BALANCE.md l.216 to l.222; ENEMIES-behaviours.md l.647)', () => {
  const shares = profileShares(data);

  it('the profile is one the minute offers; of two, the one with as many shares as roles are left, where there is one', () => {
    let chosen = 0;
    for (const level of all) {
      profilesByMinute(data, level).forEach((names, minute) => {
        const plan = minutePlan(data, level, minute);
        const left = resolvedRows(data, level).find((r) => r.row.startS === minute * S_PER_MIN)!.slots.filter((b) => b !== null).length;
        expect(names, `${level.id} minute ${minute}`).toContain(plan.profile);
        const match = names.find((n) => shares[n]!.length === left);
        if (match !== undefined) expect(plan.profile, `${level.id} minute ${minute}`).toBe(match);
        if (names.length > 1 && match !== undefined && match !== names[0]) chosen += 1;
      });
    }
    expect(chosen).toBeGreaterThan(0);
  });

  it('the shares lie on the slots in order, an empty slot at nought and the rest scaled back to one; a profile of as many shares as roles are left is theirs in order', () => {
    let zeroed = 0;
    let between = 0;
    for (const level of all) {
      profilesByMinute(data, level).forEach((_, minute) => {
        const plan = minutePlan(data, level, minute);
        const at = resolvedRows(data, level).find((r) => r.row.startS === minute * S_PER_MIN)!;
        const own = shares[plan.profile]!;
        const left = at.slots.filter((b) => b !== null).length;
        const weights = at.slots.map((b, i) => (b === null ? 0 : own[i] ?? 0));
        const filled = own.length === left ? [...own] : weights.filter((_, i) => at.slots[i] !== null);
        const sum = filled.reduce((a, b) => a + b, 0);
        // Every role left has a share: none is sent no body at all.
        for (const f of filled) expect(f, `${level.id} minute ${minute}`).toBeGreaterThan(0);
        if (own.length === left && at.slots.slice(0, at.slots.reduce((n, b, i) => (b === null ? n : i), 0)).some((b) => b === null)) between += 1;
        expect(plan.slots.map((s) => s.role), `${level.id} minute ${minute}`).toEqual(roles(at.slots).filter((x) => x !== null));
        plan.slots.forEach((s, i) => expect(s.share, `${level.id} minute ${minute}`).toBeCloseTo(filled[i]! / sum));
        expect(plan.slots.reduce((a, s) => a + s.share, 0), `${level.id} minute ${minute}`).toBeCloseTo(1);
        if (own.length !== left && at.slots.some((b, i) => b === null && (own[i] ?? 0) > 0)) zeroed += 1;
      });
    }
    console.log(`SHARES: minutes with a share zeroed for an empty slot ${zeroed}; minutes whose profile matches the roles left though an empty slot lies between them ${between}`);
    // The rule is met on the plan's own levels: a minute whose profile holds a share for a slot left empty.
    expect(zeroed).toBeGreaterThan(0);
  });

  it('"A slot the filter leaves empty is set to 0 and the rest scaled back to 100, in the same order" (BALANCE.md l.221): the slot after an empty one keeps its own weight', () => {
    // The widest profile on its own slots, the second left empty: the first, third and fourth keep their weights.
    const wide = Object.values(shares).reduce((a, b) => (b.length > a.length ? b : a));
    const filled = wide.map((_, i) => i !== 1);
    const sum = wide.reduce((a, b, i) => (filled[i] ? a + b : a), 0);
    const got = slotShares(wide, filled);
    expect(got[1]).toBe(0);
    wide.forEach((w, i) => { if (filled[i]) expect(got[i]).toBeCloseTo(w / sum); });
    expect(got.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    // A later slot does not slide into the empty slot's weight: the weights differ, so the two readings do.
    expect(wide[2]).not.toBe(wide[1]);
    // A profile of as many shares as slots are filled is theirs in order, an empty slot between them or not.
    const pair = Object.values(shares).find((x) => x.length === wide.length - 2)!;
    expect(slotShares(pair, [true, false, true, false])).toEqual([pair[0], 0, pair[1], 0]);
    // No slot filled: no share.
    expect(slotShares(wide, wide.map(() => false))).toEqual(wide.map(() => 0));
  });

  it('the lesson beat is the minute whose slot shows a new role; past the last minute and on the closing row no slot stands', () => {
    for (const level of all) {
      const fresh = lessonRoles(data, level);
      const beats = profilesByMinute(data, level).map((_, minute) => minutePlan(data, level, minute)).filter((p) => p.lessonBeat);
      expect(beats.map((p) => p.lessonRole), level.id).toEqual(fresh);
      expect(minutePlan(data, level, level.lengthS / S_PER_MIN).slots, level.id).toEqual([]);
    }
    expect(views.minutePattern.lessons.length).toBeGreaterThan(0);
  });
});
