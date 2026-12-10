// The three settings of the way a results screen arrives (kit/addenda/043, a results screen rises): how long the
// dim eases in, how long the panel settles, and the plain fade that stands for both under Reduce Motion, each read
// from the addendum's own line by the addendum's row of pipeline/addenda.where.tsv, each under the addendum's own
// name, one set for Defeat and Victory alike (the lead's ruling to the second screens helper of Dec 6, 2026,
// 9:32 AM MT, written as addendum 043 at the data builder's asking; the lead's mails of 10:54 AM and 11:16 AM MT:
// "YOURS: the row of 043 in the where-file and its three settings ..., red first").
// No name and no number of the addendum is typed here: every one is read from the addendum's list, and what is
// held of them is what the addendum's own words say of them, so that a line mended into a value the app cannot be
// built on fails here by name.
// The code that reads them is the apps builder's (the app counts the two shares and types no number).
import { describe, expect, it } from 'vitest';
import { addendum, held, holdsTheList, num, READS_CARRIED_FILES_MS } from './addendum-list';

describe('the settings of a results screen\'s arrival (addendum 043)', () => {
  const a = addendum('043');

  it('holds the lines of the addendum\'s list as settings of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '043');
  }, READS_CARRIED_FILES_MS);

  it('holds lengths of time in seconds above nought ("each a length in seconds"), the unit written in the value and said by the name\'s end', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    expect(a.text.slice(a.start + 1).some((t) => t.includes('each a length in seconds')), 'the addendum\'s own word of the kind').toBe(true);
    for (const l of a.listed) {
      expect(held[l.name]!.kind, l.name).toBe('number');
      expect(held[l.name]!.unitInValue, `${l.name}: ${l.written}`).toBe('s');
      expect(l.name.endsWith('_s'), l.name).toBe(true);
      expect(num(l.name), l.name).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds each setting named in code marks by a numbered rule of the addendum', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    for (const l of a.listed) {
      expect(a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${l.name}\``)).length, `a rule that names ${l.name}`).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);
});
