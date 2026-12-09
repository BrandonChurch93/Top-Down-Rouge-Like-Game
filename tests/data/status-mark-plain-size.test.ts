// The plain size of a status mark (kit/addenda/050, a status mark over a plain foe is drawn smaller): one new
// setting, a length in pixels of the screen, read from the addendum's own line by the addendum's row of
// pipeline/addenda.where.tsv (the lead's mail of Dec 8, 2026, 1:04 PM MT: "ONE row of pipeline/addenda.where.tsv
// for 050, the setting in the data by name (settings.json, its provenance, the MANIFEST and what your build writes
// beside them), a test that the data holds the name with the value of the addendums line (no 24 typed in a test)").
// No name and no number of the addendum is typed here: the setting's name and value are the line's of the list,
// the two settings of the plan it is read against are the ones the addendum's own rule of the size names in code
// marks, and every other number is read from the addendum's words.
// The code that reads the setting is the marks' painter's (the addendum's rule 6: "nothing reads the name until the
// painter's line"); nothing of it is asked here.
import { describe, expect, it } from 'vitest';
import { addendum, held, holdsTheList, num, prov, READS_CARRIED_FILES_MS } from './addendum-list';

describe('the plain size of a status mark (addendum 050)', () => {
  const a = addendum('050');
  /** The lines between the addendum's heading and the next heading. */
  const under = (): string[] => {
    const out: string[] = [];
    for (let i = a.start + 1; a.start >= 0 && i < a.text.length && !/^#{1,6} /.test(a.text[i]!); i++) out.push(a.text[i]!);
    return out;
  };
  /** The numbered rules of the addendum that hold the words. */
  const rule = (words: RegExp): string[] => a.text.filter((t) => /^\d+\. /.test(t) && words.test(t));
  /** Every number the addendum's words give by that pattern (its first group), as written. */
  const said = (pattern: RegExp): string[] => {
    const out: string[] = [];
    for (const t of a.text) for (const m of t.matchAll(new RegExp(pattern.source, 'g'))) out.push(m[1]!);
    return out;
  };
  /** The settings the rule of the size names beside the listed one: "`hud_status_chip_pt` in points of the screen". */
  const others = (): string[] => {
    const names = new Set<string>();
    for (const t of rule(/^\d+\. The size over a plain foe\./)) for (const m of t.matchAll(/`([a-z0-9_.]+)`/g)) names.add(m[1]!);
    return [...names].filter((n) => !a.listed.some((l) => l.name === n));
  };

  it('holds the one line of the addendum\'s list as a setting of the data, at the line\'s writing, file, line, heading and row, and no other setting of that file', () => {
    holdsTheList(a, '050');
    for (const l of a.listed) {
      const at = prov[l.name]!;
      console.log(`the plain size of a status mark: ${l.name} = ${String(held[l.name]!.value)} ${String(held[l.name]!.unitInValue)} (${at.file} line ${at.line}, by ${at.where!.file} line ${at.where!.line})`);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds a length in pixels of the screen ("a length in pixels of the screen"): a whole number above nought, the number its line opens with, the unit its line and its name end with', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    expect(under().some((t) => t.includes('a length in pixels of the screen')), 'the addendum\'s own word of the kind').toBe(true);
    for (const l of a.listed) {
      const [number, unit, ...more] = l.written.split(' ');
      expect(more, `${l.name}: ${l.written}`).toHaveLength(0);
      expect(unit, `${l.name}: ${l.written}`).toBeDefined();
      expect(held[l.name]!.kind, l.name).toBe('number');
      expect(held[l.name]!.unitInValue, `${l.name}: ${l.written}`).toBe(unit);
      expect(l.name.endsWith(`_${unit!}`), `${l.name}: the name ends with the unit of its line (${unit!})`).toBe(true);
      expect(num(l.name), l.name).toBe(Number(number));
      expect(Number.isInteger(num(l.name)), `${l.name}: a count of pixels`).toBe(true);
      expect(num(l.name), l.name).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('is the count both rulings of the lead give, the size the rule gives on the computer, and never more than the rule gives on the iPad', () => {
    expect(a.listed).toHaveLength(1);
    const l = a.listed[0]!;
    // "`24 px over a plain foe on the computer is the working size from now, in the place of 16`"
    const first = said(/`([0-9.]+) px over a plain foe on the computer is the working size from now/);
    expect(first, `${a.file}: the working size of the first ruling`).toHaveLength(1);
    expect(Number(first[0]), `${a.file}: the first ruling`).toBe(num(l.name));
    // "(b) the plain size in PIXELS OF THE SCREEN (the sinks pixelL), 24`"
    const second = said(/the plain size in PIXELS OF THE SCREEN \(the sinks pixelL\), ([0-9.]+)`/);
    expect(second, `${a.file}: the plain size of the second ruling`).toHaveLength(1);
    expect(Number(second[0]), `${a.file}: the second ruling`).toBe(num(l.name));
    // "the computer 24 px, the iPad 32 px": the greater of the chip in points and the setting in pixels
    const computer = said(/the computer ([0-9.]+) px, the iPad [0-9.]+ px/), ipad = said(/the computer [0-9.]+ px, the iPad ([0-9.]+) px/);
    expect([computer.length, ipad.length], `${a.file}: what the rule gives in the windows`).toEqual([1, 1]);
    expect(Number(computer[0]), `${a.file}: the computer`).toBe(num(l.name));
    expect(Number(ipad[0]), `${a.file}: the iPad, never fewer than the setting`).toBeGreaterThanOrEqual(num(l.name));
  }, READS_CARRIED_FILES_MS);

  it('stands where the addendum puts it: smaller than the plan\'s own size on the computer, larger than the size it took the place of, beside two settings of the plan in points that the data holds as the addendum quotes them', () => {
    expect(a.listed).toHaveLength(1);
    const l = a.listed[0]!;
    // "never under 14.0 pt: 42.0 px on the phones and 32.0 px on the computer": the plan's own size there
    const own = said(/and ([0-9.]+) px on the computer/);
    expect(own, `${a.file}: the plan's own size on the computer`).toHaveLength(1);
    expect(num(l.name), `${l.name}: drawn smaller`).toBeLessThan(Number(own[0]));
    // "is the working size from now, in the place of 16": at that size the lead found a mark not known apart
    const before = said(/is the working size from now, in the place of ([0-9.]+)`/);
    expect(before, `${a.file}: the size it took the place of`).toHaveLength(1);
    expect(num(l.name), l.name).toBeGreaterThan(Number(before[0]));
    // rule 2 names the setting and two settings of the plan; the plan's are no addendum's, are lengths in points,
    // and the data holds each at the number the addendum's fact quotes ("`status_icon_min_pt`, 14.0 pt")
    expect(rule(/^\d+\. The size over a plain foe\./).filter((t) => t.includes(`\`${l.name}\``)), `${a.file}: the rule of the size names ${l.name}`).toHaveLength(1);
    const beside = others();
    expect(beside.length, `${a.file}: the settings of the plan the rule of the size names`).toBeGreaterThan(0);
    for (const n of beside) {
      expect(held[n], `${n}, named by the rule of the size, in the data's settings`).toBeDefined();
      expect(prov[n]!.source, `${n} is the plan's`).not.toBe('addendum');
      expect(held[n]!.unit, n).toBe('pt');
      const quoted = said(new RegExp(`\`${n}\`, ([0-9.]+) pt`));
      expect(quoted, `${a.file}: the number it quotes for ${n}`).toHaveLength(1);
      expect(Number(quoted[0]), `${a.file} quotes ${String(quoted[0])} pt for ${n}`).toBe(num(n));
      expect(held[n]!.raw, n).toBe(quoted[0]);
    }
  }, READS_CARRIED_FILES_MS);
});
