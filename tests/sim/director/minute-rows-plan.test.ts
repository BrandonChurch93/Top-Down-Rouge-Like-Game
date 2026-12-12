// The plan's own table of the minute pattern against the data's rows and the rows a level is built of, row by
// row (the keeper's row O827; the lead's ruling pm313 (1), sent on by the keeper Dec 12, 2026, 8:28 AM MT, on
// the two sentences of intent of game-plan/ENEMIES-behaviours.md l.649, "Start each segment with room to cut an
// arc" and "Approach each boss on the densest safe known pairing of the segment, then relax for the rebuild
// minute": "NOTHING IS BUILT. The row closes on the eight files IF one of them holds the built rows against
// the plans table row by row ... If none does, that one test over the table is owed first, tests alone, by the
// enemies builder").
//
// WHY IT WAS OWED. tests/sim/director/minute-rows.test.ts (l.139, l.140, l.188) holds the rows the director
// resolves against the DATA's rows (src/data/views.ts, minuteRows); tests/data/minute-pattern.test.ts holds
// the data's shape and opens no file of the plan (floor reader 7's reading of Dec 12, 2026). So no test held
// the built rows against the table as the plan writes it. This file opens the plan, finds the table under its
// own header (ENEMIES-behaviours.md l.651 to l.668), and reads each cell by the rule of the plan's own clause
// (l.645: "Each plus sign adds a slot in left-to-right order. Within a slot, try alternatives left-to-right").
//
// WHAT IS HELD, a clause a test: the table stands once, under the two columns the data names; its rows are a
// minute apart to the longer run's end; the data's rows are the plan's cells, a row a part of a cell, start,
// levels and words; each row's slots, in order, are the roles the cell writes between its plus signs, with the
// cell's "optional", "known" or "familiar", "after the lesson beat", its boss first, its event and its quiet
// seconds (the cell's own: the data holds no setting of their name); and every level is built of one row for
// each row of the plan that its run has. A clause turns a cell by one word, each word the reader reads in its
// turn, and holds that the reader reads it otherwise: the reader is no yes-sayer. And the branch that
// minute-rows.test.ts passes by at its l.199, a slot left empty (floor reader 7's note of Dec 12, 2026): it is
// empty only by the rule's own words.
//
// WHAT THE READER DOES NOT JUDGE: a cell's words of pace that give no slot and no rule ("settle into reach and
// follow experience drops", "this is first peak", "second peak"). They are held word for word as the row's
// `raw`, and no more: the data gives them no field and nothing is built of them (the lead's ruling above).
//
// NO NUMBER OF THE GAME IS TYPED: a start, a length, a level and the quiet seconds are read from the plan's
// text and held against the data and the settings by name. The words typed here are words of the plan's table
// ("Same.", "Not in this run.", "optional", "known") and the names of the first numbers as English writes
// them (a cell says "slot two"). It reads the fixture's data, lays no bed and rides no loop: the same at every view.
import { describe, expect, it, vi } from 'vitest';
import { levels, minuteRows, settingNumber, settings, views } from '../../../src/data/index';
import type { MinuteColumn, MinuteRow } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { lessonRoles, minuteRule, resolvedRows, rowsOfLevel, taughtBodies } from '../../../src/sim/director/index';
import { text } from './driver';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack ...; none
 * stands on vitest's own 5,000"). It reads one file of the plan and rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const S_PER_MIN = 60;
const pattern = views.minutePattern;
const { data } = makeFixture();
const all: LevelData[] = levels.flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))));

/** The words by which the plan's table says a cell repeats the first column's, and that a run has no such row. */
const SAME = 'Same.';
const NOT_IN_RUN = 'Not in this run.';
/** The word of the table's first heading. */
const STARTS = 'Starts';
/** The names of the first numbers by their place, as a cell writes the number of a slot ("slot two"). */
const NUMBER_WORDS = ['nought', 'one', 'two', 'three', 'four'];

// ---- the plan's table, as written ----

const lines = text('game-plan', 'ENEMIES-behaviours.md').split('\n');
const cellsOf = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());
const heading = [STARTS, ...pattern.columns.map((c) => c.name)];
const heads = lines.map((line, at) => ({ line, at })).filter(({ line }) => line.startsWith('|') && JSON.stringify(cellsOf(line)) === JSON.stringify(heading));

interface PlanRow { line: number; startS: number; clockS: number; cells: string[] }
/** The rows of the table under its header: the lines of cells after the rule of dashes, to the first line that is none. */
const planRows: PlanRow[] = [];
if (heads.length > 0) {
  const from = heads[0]!.at + 2;
  for (let at = from; at < lines.length && lines[at]!.startsWith('|'); at += 1) {
    const cells = cellsOf(lines[at]!);
    const m = /^(\d+) s \((\d+):(\d+)\)$/.exec(cells[0] ?? '');
    planRows.push({ line: at + 1, startS: m ? Number(m[1]) : Number.NaN, clockS: m ? Number(m[2]) * S_PER_MIN + Number(m[3]) : Number.NaN, cells: cells.slice(1) });
  }
}

/** The cell of a row in a column, as written; and what it stands for ("Same." is the first column's cell). */
const written = (row: PlanRow, column: number): string => row.cells[column] ?? '';
const meant = (row: PlanRow, column: number): string => (written(row, column) === SAME ? written(row, 0) : written(row, column));

interface Part { levels: { from: number; to: number } | null; words: string }
/** The parts of a cell: one for all the column's levels, or one for each "In levels a and b" or "In levels a to b" it opens. */
function partsOf(cell: string): Part[] {
  const opens = [...cell.matchAll(/In levels (\d+) (?:and|to) (\d+) /g)];
  if (opens.length === 0) return [{ levels: null, words: cell }];
  return opens.map((m, i) => ({
    levels: { from: Number(m[1]), to: Number(m[2]) },
    words: cell.slice(m.index + m[0].length, i + 1 < opens.length ? opens[i + 1]!.index : cell.length).trim(),
  }));
}

interface Expected { line: number; startS: number; levels: { from: number; to: number }; raw: string; words: string }
/** What the plan writes for a column: a row for each part of each cell the run has, in written order. */
function expectedOf(column: number): Expected[] {
  const of = pattern.columns[column]!;
  return planRows.filter((row) => written(row, column) !== NOT_IN_RUN).flatMap((row) =>
    partsOf(meant(row, column)).map((part) => ({ line: row.line, startS: row.startS, levels: part.levels ?? of.levels, raw: written(row, column), words: part.words })));
}

/** The run of the data a column is: by the setting of its length, as src/data/views.ts (minuteRows) names the two. */
const runOf = (of: MinuteColumn): 'run' | 'lord' => (of.lengthSetting === 'lord_level_length_s' ? 'lord' : 'run');

// ---- a cell's words, read by the plan's own rule (l.645) ----

/** The names a cell writes a role or a lesson by: the data's names, and a word of a two-word name that is no other's ("Heavy", "Flanker"). */
const NAMES = new Map<string, string>([...pattern.lessons, ...pattern.roles].map((name) => [name, name]));
const halves = pattern.roles.flatMap((role) => (role.includes(' ') ? role.split(' ').map((word) => ({ word, role })) : []));
for (const { word, role } of halves) if (!NAMES.has(word) && halves.filter((h) => h.word === word).length === 1) NAMES.set(word, role);
const NAME = new RegExp(`\\b(${[...NAMES.keys()].sort((a, b) => b.length - a.length).join('|')})\\b`, 'g');
const named = (words: string): { at: number; role: string }[] => [...words.matchAll(NAME)].map((m) => ({ at: m.index, role: NAMES.get(m[1]!)! }));

interface Read {
  slots: { roles: string[]; known: boolean[]; optional: boolean; afterLessonBeat: boolean }[];
  only: string | null;
  bossFirst: boolean; ifScheduled: boolean; eliteInWave: boolean; noOptionalThird: boolean; noNewRole: boolean; oneSupport: boolean; safeGap: boolean;
  quietLast: string | null; quietLastS: number | null;
  event: { kind: string; slot: number | string; body: string | null; safeExit: boolean } | null;
}

/** What the words of a part of a cell say: its first sentence is its slots, a plus sign between two; the rest are its rules. */
function read(words: string): Read {
  const stop = words.indexOf('. ');
  const first = stop < 0 ? words.replace(/\.$/, '') : words.slice(0, stop);
  const none = named(first).length === 0;
  const texts = none ? [] : first.split(' + ');
  /** A slot's own words before the first role it names. */
  const befores = texts.map((slot) => {
    const roles = named(slot);
    return roles.length > 0 ? slot.slice(0, roles[0]!.at) : slot;
  });
  const slots = texts.map((slot, i) => {
    const roles = named(slot);
    const known = /\b(known|familiar)\b/.test(befores[i]!);
    return { roles: roles.map((r) => r.role), known: roles.map(() => known), optional: /^optional\b/.test(slot), afterLessonBeat: slot.includes('after the lesson beat') };
  });
  const lead = befores[0] ?? '';
  const bossFirst = /\bboss\b/.test(lead);
  const quiet = /last `([a-z_]+)` (\d+) s\b/.exec(words);
  let event: Read['event'] = null;
  if (/\bgold event\b/.test(words)) {
    const body = named(words.slice(words.indexOf('substitutes')))[0];
    const slot = /for the (.+) slot\b/.exec(words);
    const name = (slot ? slot[1]! : '').split(/[ -]/).map((w, i) => (i === 0 ? w.toLowerCase() : w.slice(0, 1).toUpperCase() + w.slice(1))).join('');
    event = { kind: 'gold', slot: name, body: body ? body.role : null, safeExit: /\bsafe exit\b/.test(words) };
  } else if (/\bscripted event\b/.test(words)) {
    const slot = /\bslot (\w+)\b/.exec(words);
    event = { kind: 'scripted', slot: NUMBER_WORDS.indexOf(slot ? slot[1]! : ''), body: null, safeExit: /\bsafe exit\b/.test(words) };
  }
  return {
    slots,
    only: none ? first : null,
    bossFirst,
    ifScheduled: bossFirst && /\bif scheduled\b/.test(lead),
    eliteInWave: /\bscheduled elite\b/.test(words),
    noOptionalThird: words.includes('no optional third slot'),
    noNewRole: /\bNo new role\b/.test(words),
    oneSupport: /\bone support\b/.test(words) || befores.some((b) => /\bone\b/.test(b)),
    safeGap: /\bsafe gap\b/.test(words),
    quietLast: quiet ? quiet[1]! : null,
    quietLastS: quiet ? Number(quiet[2]) : null,
    event,
  };
}

/** What a row of the data says, in the same words. */
function said(row: MinuteRow): Read {
  return {
    slots: row.slots.map((s) => ({ roles: s.alternatives.map((a) => a.role as string), known: s.alternatives.map((a) => a.known), optional: s.optional, afterLessonBeat: s.afterLessonBeat })),
    only: row.only,
    bossFirst: row.bossFirst, ifScheduled: row.ifScheduled, eliteInWave: row.eliteInWave, noOptionalThird: row.noOptionalThird, noNewRole: row.noNewRole, oneSupport: row.oneSupport, safeGap: row.safeGap,
    quietLast: row.quietLast, quietLastS: row.quietLastS,
    event: row.event === null ? null : { kind: row.event.kind, slot: row.event.slot, body: row.event.body, safeExit: row.event.safeExit },
  };
}

describe('the plan\'s table of the minute pattern, as written (ENEMIES-behaviours.md l.651 to l.668), against the data\'s rows and the rows a level is built of', () => {
  it('the table stands in the plan once, under the two columns the data names; each column\'s name says its length, the setting\'s, and its levels', () => {
    expect(heads.map((h) => h.at)).toHaveLength(1);
    expect(cellsOf(lines[heads[0]!.at + 1]!).every((c) => /^-+$/.test(c)), 'the rule of dashes under the header').toBe(true);
    expect(planRows.length).toBeGreaterThan(0);
    for (const of of pattern.columns) {
      const m = /^(\d+) s run \(levels? (\d+)(?: to (\d+))?\)$/.exec(of.name);
      expect(m, of.name).not.toBeNull();
      expect(Number(m![1]), of.name).toBe(settingNumber(of.lengthSetting));
      expect(of.lengthS, of.name).toBe(settingNumber(of.lengthSetting));
      expect({ from: Number(m![2]), to: Number(m![3] ?? m![2]) }, of.name).toEqual(of.levels);
    }
    // The two columns' levels are every level of the data, each once.
    const held = (level: number): number => pattern.columns.filter((c) => c.levels.from <= level && level <= c.levels.to).length;
    for (const level of all) expect(held(level.level), level.id).toBe(1);
  });

  it('the rows of the table are a minute apart, from nought to the end of the longer run; each row\'s clock says its start', () => {
    const longest = Math.max(...pattern.columns.map((c) => c.lengthS));
    expect(planRows.map((r) => r.startS)).toEqual(planRows.map((_, i) => i * S_PER_MIN));
    expect(planRows.map((r) => r.clockS)).toEqual(planRows.map((r) => r.startS));
    expect(planRows[planRows.length - 1]!.startS).toBe(longest);
    for (const row of planRows) expect(row.cells.length, `l.${row.line}`).toBe(pattern.columns.length);
  });

  it.each(pattern.columns.map((of, column) => ({ name: of.name, of, column })))('$name: the data\'s rows are the plan\'s cells, a row a part of a cell in written order: its start, its levels and its words, and none besides', ({ of, column }) => {
    const want = expectedOf(column);
    const got = minuteRows(runOf(of));
    expect(want.length).toBeGreaterThan(0);
    expect(got.map((r) => ({ startS: r.startS, levels: r.levels, raw: r.raw }))).toEqual(want.map((w) => ({ startS: w.startS, levels: w.levels, raw: w.raw })));
    // The run ends on the row of its own length, and the parts of a cell hold every level of the column once.
    expect(want[want.length - 1]!.startS).toBe(of.lengthS);
    for (const row of planRows.filter((r) => written(r, column) !== NOT_IN_RUN)) {
      const parts = want.filter((w) => w.line === row.line);
      for (let level = of.levels.from; level <= of.levels.to; level += 1) {
        expect(parts.filter((p) => p.levels.from <= level && level <= p.levels.to).length, `l.${row.line}, level ${level}`).toBe(1);
      }
    }
  });

  it.each(pattern.columns.map((of, column) => ({ name: of.name, of, column })))('$name: each row\'s slots are the roles its cell writes between its plus signs, in written order, with the cell\'s own words of them and of the row', ({ of, column }) => {
    const want = expectedOf(column);
    const got = minuteRows(runOf(of));
    expect(got.length).toBe(want.length);
    let slots = 0;
    want.forEach((w, i) => {
      expect(said(got[i]!), `l.${w.line}, ${w.startS} s: "${w.words}"`).toEqual(read(w.words));
      slots += got[i]!.slots.length;
    });
    // The column does hold rows with slots, and a row of none (its closing row).
    expect(slots).toBeGreaterThan(0);
    expect(got.filter((r) => r.only !== null).length).toBeGreaterThan(0);
  });

  it('the quiet seconds a cell writes beside a name in code marks are the cell\'s own: the data holds no setting of that name, so the cell is their one source', () => {
    // The plan writes the name in code marks with its seconds beside it (l.667) and gives it no row among the
    // settings. The day a setting of that name is laid this clause is red, and the two are then held equal.
    const quiet = pattern.columns.flatMap((of) => minuteRows(runOf(of))).filter((r) => r.quietLast !== null);
    expect(quiet.length).toBeGreaterThan(0);
    for (const row of quiet) {
      expect(Object.keys(settings), row.raw).not.toContain(row.quietLast);
      // They are seconds of the row's own minute: more than none, fewer than the minute to the next row.
      expect(row.quietLastS, row.raw).toBeGreaterThan(0);
      expect(row.quietLastS, row.raw).toBeLessThan(S_PER_MIN);
    }
  });

  it('every level is built of one row for each row of the plan its run has, the cell\'s own words, and of no other', () => {
    for (const level of all) {
      const column = pattern.columns.findIndex((c) => c.levels.from <= level.level && level.level <= c.levels.to);
      expect(column, level.id).toBeGreaterThanOrEqual(0);
      const want = expectedOf(column).filter((w) => w.levels.from <= level.level && level.level <= w.levels.to);
      const built = rowsOfLevel(level);
      expect(built.map((r) => ({ startS: r.startS, raw: r.raw })), level.id).toEqual(want.map((w) => ({ startS: w.startS, raw: w.raw })));
      // One row a start: the plan's rows with a cell in this run, each once.
      expect(built.map((r) => r.startS), level.id).toEqual(planRows.filter((r) => written(r, column) !== NOT_IN_RUN).map((r) => r.startS));
      built.forEach((row, i) => expect(said(row), `${level.id}, ${row.startS} s`).toEqual(read(want[i]!.words)));
    }
  });

  it('the reader is no yes-sayer: a cell turned by one word is read otherwise than its row', () => {
    const rows = pattern.columns.flatMap((of, column) => expectedOf(column).map((w, i) => ({ w, row: minuteRows(runOf(of))[i]! })));
    const turnedBy = (turn: (words: string) => string): number => rows.filter(({ w, row }) => {
      const words = turn(w.words);
      return words !== w.words && JSON.stringify(read(words)) !== JSON.stringify(said(row));
    }).length;
    const turnable = (turn: (words: string) => string): number => rows.filter(({ w }) => turn(w.words) !== w.words).length;
    const [one, other] = pattern.roles;
    /** The words of a part before the first role it names, turned; the rest as written. */
    const lead = (words: string, turn: (lead: string) => string): string => {
      const at = named(words)[0]?.at ?? 0;
      return turn(words.slice(0, at)) + words.slice(at);
    };
    const turns: Record<string, (words: string) => string> = {
      'a role written as another': (words) => (words.includes(one!) ? words.replace(one!, other!) : words),
      'a plus sign taken out': (words) => words.replace(' + ', ' '),
      'a slot more': (words) => (named(words).length > 0 && words.includes(' + ') ? words.replace(' + ', ` + ${pattern.roles[pattern.roles.length - 1]!} + `) : words),
      'the word optional taken out': (words) => words.replace('optional ', ''),
      'the word known taken out': (words) => words.replace('known ', ''),
      'the word familiar taken out': (words) => words.replace('familiar ', ''),
      'the words of the lesson beat taken out': (words) => words.replace(' after the lesson beat', ''),
      'the boss before the first role taken out': (words) => lead(words, (l) => l.replace(/\bboss\b/, 'body')),
      'the words if scheduled taken out': (words) => lead(words, (l) => l.replace(' if scheduled', '')),
      'the scheduled elite taken out': (words) => words.replace('scheduled elite', 'elite'),
      'the words of no optional third slot taken out': (words) => words.replace(', with no optional third slot', ''),
      'the words of no new role taken out': (words) => words.replace(' No new role or closure.', ''),
      'the word one of a support taken out': (words) => words.replace(/\bone /, ''),
      'the words of the safe gap taken out': (words) => words.replace(', subject to the safe gap', ''),
      'the words of the safe exit taken out': (words) => words.replace(' if it has a safe exit', ''),
      'the number of an event\'s slot written as the next': (words) => NUMBER_WORDS.slice(0, -1).reduce((w, word, i) => (w === words ? w.replace(`slot ${word}`, `slot ${NUMBER_WORDS[i + 1]!}`) : w), words),
      'the quiet seconds written twice over': (words) => words.replace(/` (\d+) s\b/, (_, digits: string) => `\` ${digits}${digits} s`),
    };
    for (const [name, turn] of Object.entries(turns)) {
      expect(turnable(turn), `${name}: the cells it turns`).toBeGreaterThan(0);
      expect(turnedBy(turn), name).toBe(turnable(turn));
    }
  });
});

describe('a slot left empty (ENEMIES-behaviours.md l.645), the branch tests/sim/director/minute-rows.test.ts passes by at its l.199', () => {
  it('"once both are already chosen or ineligible, leave it empty": on every level a slot stands empty only when no role it names can be chosen, and a required one only when neither of the two it then tries can', () => {
    // A role can be chosen by the rule's words: it has a body the level has taught ("Exclude roles without a
    // local roster body, roles not yet taught"), it is not "a role already chosen earlier in the row", and it is
    // no support of the block before ("Do not choose the same support ... in consecutive blocks"). A role new
    // on the level is taught from its lesson's row, and a lesson's name is its role's first showing (l.646),
    // which a row of no new role does not give. The block before is read as src/sim/director/plan-of-level.ts
    // reads it (its two PICKs at l.166 to l.170): the last row before with a body in a slot.
    const rule = minuteRule();
    const count = { slots: 0, required: 0, optional: 0 };
    for (const level of all) {
      const taught = taughtBodies(data, level).map((b) => b.role);
      const fresh = lessonRoles(data, level);
      const shown: string[] = [];
      let before: string[] = [];
      for (const r of resolvedRows(data, level)) {
        const got = r.slots.map((b) => (b === null ? null : b.role));
        got.forEach((role, i) => {
          count.slots += 1;
          if (role !== null) return;
          const slot = r.row.slots[i]!;
          const earlier = got.slice(0, i);
          const free = (name: string): boolean => taught.includes(name) && !earlier.includes(name) && !(rule.supports.includes(name) && before.includes(name));
          const open = (name: string): boolean => free(name) && !(fresh.includes(name) && !shown.includes(name));
          const debut = (lesson: string): boolean => {
            const name = fresh[rule.lessons.indexOf(lesson)];
            return name !== undefined && !r.row.noNewRole && !shown.includes(name) && free(name);
          };
          const at = `${level.id}, ${r.row.startS} s, slot ${i}`;
          expect(slot.alternatives.map((a) => a.role as string).filter((name) => (rule.lessons.includes(name) ? debut(name) : open(name))), at).toEqual([]);
          if (!slot.optional) expect(rule.emptyRequiredSlot.filter(open), at).toEqual([]);
          count[slot.optional ? 'optional' : 'required'] += 1;
        });
        if (r.lessonRole !== null) shown.push(r.lessonRole);
        const filled = got.filter((x): x is string => x !== null);
        if (filled.length > 0) before = filled;
      }
    }
    expect(count.slots).toBeGreaterThan(0);
    console.log(`O827, the slots of every level's rows as resolved: ${count.slots}; left empty: required ${count.required}, optional ${count.optional}`);
  });
});
