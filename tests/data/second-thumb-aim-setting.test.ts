// The setting of the second thumb's aim on a touch screen (kit/addenda/064, written by the lead on Brandon's yes of
// Dec 16, 2026, 9:56 AM MT; the lead's orders pr472 and pr476 of that day). The plan has the option of its line 93
// for the mouse and the right stick and says "Not used" for touch; the addendum gives it a third teller and lays
// ONE setting for it, a flag. The data holds it as one setting, read from the addendum's own line by the addendum's
// row of pipeline/addenda.where.tsv, as it holds the setting of addendum 058. The code that reads the setting is the
// apps' builder's (the touch control and the row of the Settings screen).
// No name, no value and no number is typed here: the setting's name and its writing are the addendum's list's, its
// choices and its default are read from the row the addendum writes in the form of the plan's settings table, and
// that form is read from the line of the plan's file the addendum names. The words typed here are no values and
// are others' own: the three names of columns are the words of the header of the plan's settings table (the line
// the addendum names); "is ... by default" is the wording of the addendum's own rule of the setting, and "in the
// form of the table of" is the wording of the addendum's own sentence under its heading, by which each is found.
// The kind `word` is the data's own name for a value written as one bare word (pipeline/lib/value.mjs).
// WHAT HOLDS WHAT: case 1 and the kind and the value of case 2 hold the DATA against the addendum's line. The other
// four clauses of case 2 (one row of the table for the name, its default, its choices, the rule's sentence) and the
// whole of case 3 hold the addendum against itself and against the plan's line: guards of the FORM, not of the data;
// once the row is laid they can fall only where the addendum or that line of the plan moves.
import { describe, expect, it } from 'vitest';
import { READS_CARRIED_FILES_MS, addendum, held, holdsTheList, lines } from './addendum-list';

/** The columns of the plan's settings table this file reads a row by, as the table's own header writes them. */
const NAME = 'Setting name', DEFAULT = 'Default', CHOICES = 'Range or choices';
const cellsOf = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());
const bare = (cell: string): string => cell.replace(/^`(.*)`$/, '$1');

describe('the second thumb\'s aim on a touch screen is a setting of the data (addendum 064)', () => {
  const a = addendum('064');
  /** The lines under the addendum's heading, to the next heading. */
  const under = a.start < 0 ? [] : a.text.slice(a.start + 1, a.text.findIndex((l, i) => i > a.start && /^#{1,6} /.test(l)));
  /** The one table under the heading: its header, and each row as a record by the header's words. */
  const table = under.filter((l) => l.startsWith('|'));
  const header = table.length === 0 ? [] : cellsOf(table[0]!);
  const rows = table.slice(2).map((l) => Object.fromEntries(cellsOf(l).map((c, i) => [header[i] ?? '', c])));

  it('holds the line of the addendum\'s list as a setting of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '064');
  }, READS_CARRIED_FILES_MS);

  it('holds a flag: one bare word, the default of the addendum\'s own row of the settings table and one of that row\'s choices, and a rule of the addendum says that default of it', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    expect(rows, `${a.file}: the rows of the table under ${a.heading}`).toHaveLength(a.listed.length);
    for (const l of a.listed) {
      const row = rows.filter((r) => bare(r[NAME] ?? '') === l.name);
      expect(row, `${a.file}: the one row of the table that names ${l.name}`).toHaveLength(1);
      expect(row[0]![DEFAULT], `${l.name}: the row's default is the list's writing`).toBe(l.written);
      const choices = (row[0]![CHOICES] ?? '').split(', ').map(bare);
      expect(held[l.name], `${l.name}: a setting of the data`).toBeDefined();
      expect(held[l.name]!.kind, l.name).toBe('word');
      expect(held[l.name]!.value, l.name).toBe(l.written);
      expect(choices, `${l.name}: ${l.written} is a choice of its row`).toContain(held[l.name]!.value);
      expect(new Set(choices).size, `${l.name}: a flag has another choice beside its default`).toBeGreaterThan(1);
      const rule = a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${l.name}\` is ${l.written} by default`));
      expect(rule, `${a.file}: the rule that says ${l.name} is ${l.written} by default`).toHaveLength(1);
    }
  }, READS_CARRIED_FILES_MS);

  it('writes its row in the form of the plan\'s settings table: the header of its table is the line of the plan\'s file the addendum names', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    const named = under.map((l) => /in the form of the table of `(game-plan\/[A-Za-z-]+\.md)` \(line (\d+)\)/.exec(l)).filter((m) => m !== null);
    expect(named, `${a.file}: the plan's file and line the form is of`).toHaveLength(1);
    expect(table[0], `${named[0]![1]} line ${named[0]![2]}`).toBe(lines(named[0]![1]!)[Number(named[0]![2]) - 1]);
    for (const column of [NAME, DEFAULT, CHOICES]) expect(header, column).toContain(column);
  }, READS_CARRIED_FILES_MS);
});
