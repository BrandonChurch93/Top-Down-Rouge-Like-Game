// Row O3535: the clear width of the gate of a Runner's ring (kit/addenda/058, written on the lead's order pb120 of
// Dec 12, 2026, 11:41 PM MT). The plan gives a ring's gate no width; the floors' painter picked one and named it
// in his look (src/world/floors/look.ts, "PICK, ONE NAME"). The data holds it as one setting, read from the
// addendum's own line by the addendum's row of pipeline/addenda.where.tsv, so the look and the rules' lock read the
// one name and type no figure.
// No name and no number is typed here: the setting's name is the addendum's list's, and the figure it must hold is
// the one the look's own file writes beside that name for as long as it writes one there.
import { describe, expect, it } from 'vitest';
import { READS_CARRIED_FILES_MS, addendum, held, holdsTheList, lines, num } from './addendum-list';

const LOOK = 'src/world/floors/look.ts';

describe('the clear width of the gate of a Runner\'s ring (addendum 058)', () => {
  const a = addendum('058');

  it('holds the line of the addendum\'s list as a setting of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '058');
  }, READS_CARRIED_FILES_MS);

  it('holds a length in L above nought, and a rule of the addendum names it', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    for (const l of a.listed) {
      expect(l.name.endsWith('_L'), l.name).toBe(true);
      expect(held[l.name]!.kind, l.name).toBe('number');
      expect(held[l.name]!.unitInValue, `${l.name}: ${l.written}`).toBe('L');
      expect(num(l.name), l.name).toBe(Number(l.written.replace(/ L$/, '')));
      expect(num(l.name), l.name).toBeGreaterThan(0);
      expect(a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${l.name}\``)).length, `a rule that names ${l.name}`).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds the figure the look writes beside the name, wherever the look\'s file writes one', () => {
    // "`widthL`: PICK, ONE NAME: `<name>` = <figure> L": the painter's words. Once his look reads the setting by
    // name and writes no figure, nothing is left to compare and the data's line stands alone.
    expect(a.listed.length).toBeGreaterThan(0);
    const look = lines(LOOK);
    for (const l of a.listed) {
      const written = look.map((t) => new RegExp(`\`${l.name}\` = ([0-9.]+) L`).exec(t)).filter((m) => m !== null);
      for (const m of written) expect(num(l.name), `${LOOK}: ${m![0]}`).toBe(Number(m![1]));
    }
  }, READS_CARRIED_FILES_MS);
});
