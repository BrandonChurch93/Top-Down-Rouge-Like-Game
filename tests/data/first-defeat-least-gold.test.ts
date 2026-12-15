// Rows O2980 with O3021: the least gold a save's first defeat pays (kit/addenda/060, written on the lead's order
// pb122 of Dec 13, 2026, 1:38 AM MT; the ground is Brandon's yes of Dec 13, 2026, 12:09 AM MST, on the lead's
// recommendation). The plan pays a defeat a share, the quarters and a floor and gives a first defeat no least sum.
// The data holds the figure as one setting, read from the addendum's own line by the addendum's row of
// pipeline/addenda.where.tsv, so the rider and field builder's settling of a ride reads the one name and types no
// figure.
// No name and no number is typed here: the setting's name is the addendum's list's, and the figure it must hold is
// the one the addendum's own ground says in words ("at least <figure> gold").
import { describe, expect, it } from 'vitest';
import { READS_CARRIED_FILES_MS, addendum, held, holdsTheList, num } from './addendum-list';

describe('the least gold of a save\'s first defeat (addendum 060)', () => {
  const a = addendum('060');

  it('holds the line of the addendum\'s list as a setting of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '060');
  }, READS_CARRIED_FILES_MS);

  it('holds a whole count of gold above nought, written with no unit, and a rule of the addendum names it', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    for (const l of a.listed) {
      expect(l.name.endsWith('_gold'), l.name).toBe(true);
      expect(held[l.name]!.kind, l.name).toBe('number');
      expect(held[l.name]!.unitInValue, `${l.name}: ${l.written}`).toBeUndefined();
      expect(/^\d+$/.test(l.written), `${l.name}: ${l.written}`).toBe(true);
      expect(num(l.name), l.name).toBe(Number(l.written));
      expect(num(l.name), l.name).toBeGreaterThan(0);
      expect(a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${l.name}\``)).length, `a rule that names ${l.name}`).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds the figure of the ground: every "at least <figure> gold" of the addendum\'s words says the setting\'s figure', () => {
    expect(a.listed).toHaveLength(1);
    const said = a.text.flatMap((t, i) => [...t.matchAll(/\bat least (\d+) gold\b/g)].map((m) => ({ figure: Number(m[1]), line: i + 1 })));
    // the question put to Brandon and the record of his yes, each in its own words
    expect(said.length, `${a.file}: the ground's words`).toBeGreaterThan(1);
    for (const s of said) expect(num(a.listed[0]!.name), `${a.file} line ${s.line}`).toBe(s.figure);
  }, READS_CARRIED_FILES_MS);
});
