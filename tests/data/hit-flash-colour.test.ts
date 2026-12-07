// The colour of a hit's pulse (kit/addenda/047, a hit's pulse is warm white): one setting, a colour as the plan
// writes one, read from the addendum's own line by the addendum's row of pipeline/addenda.where.tsv (the
// addendum's rule 3: "The data's builder lays the row of `pipeline/addenda.where.tsv` for this heading, red
// first"; the lead's mail of Dec 6, 2026, 10:42 PM MT: "FIRST OF ALL THE WIRING ... the painters wire over that
// sha").
// No name and no value of the addendum is typed here: the setting's name and its writing are the list line's,
// and the kind is the one the data gives the plan's own colours (the names that end as this one ends).
// The code that reads the colour is the painters' (the addendum's rule 2, and the test of that rule).
import { describe, expect, it } from 'vitest';
import { settingWord } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import { READS_CARRIED_FILES_MS, addendum, held, holdsTheList } from './addendum-list';

describe('the colour of a hit\'s pulse (addendum 047)', () => {
  const a = addendum('047');

  it('holds the line of the addendum\'s list as a setting of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '047');
  }, READS_CARRIED_FILES_MS);

  it('holds a colour ("A colour as the plan writes one"): of the kind of the plan\'s own colours, six figures after the sign, given to a reader as the line writes it', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    expect(a.text.slice(a.start + 1).some((t) => t.includes('A colour as the plan writes one')), 'the addendum\'s own word of the kind').toBe(true);
    for (const l of a.listed) {
      const is = held[l.name]!;
      // the plan's own colours: every setting the data holds under a name with this name's ending, but this one
      const ending = l.name.slice(l.name.lastIndexOf('_'));
      const others = Object.keys(held).filter((n) => n !== l.name && n.endsWith(ending));
      expect(others.length, `the plan's settings that end in ${ending}`).toBeGreaterThan(0);
      for (const n of others) expect(is.kind, `${l.name} beside ${n}`).toBe(held[n]!.kind);
      expect(l.written, l.name).toMatch(/^#[0-9A-F]{6}$/);
      expect(is.value, l.name).toBe(l.written);
      expect(settingWord(l.name as SettingName), l.name).toBe(l.written);
      expect(is.unit, l.name).toBeUndefined();
      expect(is.unitInValue, l.name).toBeUndefined();
      expect(a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${l.name}\``)).length, `a rule that names ${l.name}`).toBeGreaterThan(0);
      console.log(`the colour of a hit's pulse: ${l.name} = ${String(is.value)} (${a.file} line ${l.line}), of the kind ${is.kind}`);
    }
  }, READS_CARRIED_FILES_MS);
});
