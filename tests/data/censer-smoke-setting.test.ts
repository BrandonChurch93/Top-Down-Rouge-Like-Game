// The Censer's smoke outside a danger mark (kit/addenda/049, the Censer's smoke outside a mark is set at 0.45):
// one setting, a share of 1. It is the setting addendum 022 made, and it stood in no data; addendum 049 sets it
// from its own line, read by the addendum's row of pipeline/addenda.where.tsv. The older line keeps its words
// and has no row (the lead's mail of Dec 8, 2026, 11:17 AM MT: "ONE row of pipeline/addenda.where.tsv for 049,
// the setting in the data by name (settings.json, its provenance, the MANIFEST), a test that the data holds the
// name with the value of the addendums line (no 0.45 typed in a test)"; "022 GETS NO ROW").
// No name and no number of an addendum is typed here: the setting's name and value are the line's of the list,
// the older addendum is the one the addendum's own sentence under its heading names, and every other number is
// read from the words of the two addenda. The two settings of the plan it is read against are named as the
// plan names them.
// The code that reads the setting is the scene builder's and the effects painter's (the addendum's rule 5), each
// over this data; nothing of it is asked here.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import manifest from '../../src/data/MANIFEST.json';
import { addendum, held, lines, num, prov, READS_CARRIED_FILES_MS, setAnew, standsAt, WHERE } from './addendum-list';

describe('the Censer\'s smoke outside a mark (addendum 049)', () => {
  const a = addendum('049');
  const DIR = 'kit/addenda';
  /** The lines between the addendum's heading and the next heading. */
  const under = (): string[] => {
    const out: string[] = [];
    for (let i = a.start + 1; a.start >= 0 && i < a.text.length && !/^#{1,6} /.test(a.text[i]!); i++) out.push(a.text[i]!);
    return out;
  };
  // "It is the setting of addendum 022, set here."
  const olderNumber = (): string | undefined => /^It is the setting of addendum (\d+), set here\./.exec(under().find((l) => l.trim() !== '') ?? '')?.[1];
  /** The older addendum's file, by the number the sentence names: the one file of the kit's addenda that opens with it. */
  const olderFile = (): string[] => readdirSync(new URL(`../../${sourcePath(DIR)}`, import.meta.url)).filter((f) => f.startsWith(`${olderNumber()}-`)).map((f) => `${sourcePath(DIR)}/${f}`);
  /** The numbered rule of an addendum that holds the words, as one line. */
  const rule = (text: string[], words: RegExp): string[] => text.filter((t) => /^\d+\. /.test(t) && words.test(t));
  const counts = manifest.counts as unknown as { addendaRead: string[] };
  const sources = manifest.sources as Record<string, { sha256: string } | undefined>;

  it('holds the one line of the addendum\'s list as a setting of the data, by its name, at the line\'s value, file, line, heading and row, and no other setting of that file', () => {
    expect(a.rows, `the one row of ${WHERE} that names addendum 049`).toHaveLength(1);
    expect(a.start, a.heading).toBeGreaterThanOrEqual(0);
    expect(a.text.filter((t) => t.trim() === a.heading), `${a.file}: the heading ${a.heading} stands once`).toHaveLength(1);
    // "the setting", one: the list holds one line, and every line of a list under the heading is it
    expect(olderNumber(), `${a.file}: the sentence under ${a.heading}`).toBeDefined();
    expect(a.listed).toHaveLength(1);
    for (const t of under()) if (t.startsWith('- `')) expect(a.listed.some((l) => a.text[l.line - 1] === t), t).toBe(true);
    for (const l of a.listed) {
      const at = prov[l.name], is = held[l.name];
      expect(is, `${l.name} of ${a.file} line ${l.line} in the data's settings`).toBeDefined();
      expect(standsAt(l, a.file, at, setAnew), l.name).toEqual({ anew: false });
      expect({ source: at!.source, file: at!.file, line: at!.line, heading: at!.heading, where: at!.where }, l.name)
        .toEqual({ source: 'addendum', file: a.file, line: l.line, heading: a.heading, where: { file: WHERE, line: a.rows[0]!.line } });
      expect(is!.raw, l.name).toBe(l.written);
      expect(is!.kind, l.name).toBe('number');
      expect(num(l.name), l.name).toBe(Number(l.written));
      console.log(`the Censer's smoke outside a mark: ${l.name} = ${String(is!.value)} (${at!.file} line ${at!.line}, by ${at!.where!.file} line ${at!.where!.line})`);
    }
    for (const n of Object.keys(prov)) if (prov[n]!.file === a.file) expect(a.listed.map((l) => l.name), n).toContain(n);
    // the addendum is a source of the data set and one of the addenda read
    expect(sources[a.file]?.sha256, a.file).toMatch(/^[0-9a-f]{64}$/);
    expect(counts.addendaRead, a.file).toContain(a.file);
  }, READS_CARRIED_FILES_MS);

  it('holds a share of 1 ("A share of 1."): a number above nought and under 1 with no unit, the number the addendum\'s first rule says', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    expect(under().some((t) => t.includes('A share of 1.')), 'the addendum\'s own word of the kind').toBe(true);
    for (const l of a.listed) {
      expect(held[l.name]!.unitInValue, `${l.name}: ${l.written}`).toBeUndefined();
      expect(num(l.name), l.name).toBeGreaterThan(0);
      expect(num(l.name), l.name).toBeLessThan(1);
      // "1. The value. `name` is 0.45."
      const says = rule(a.text, /^\d+\. The value\. /).map((t) => new RegExp(`\`${l.name}\` is ([0-9.]+[0-9])\\.`).exec(t)?.[1]);
      expect(says, `${a.file}: the rule that says the value of ${l.name}`).toHaveLength(1);
      expect(Number(says[0]), `${a.file}: its rule says ${String(says[0])}, its line ${l.written}`).toBe(num(l.name));
    }
  }, READS_CARRIED_FILES_MS);

  it('is the setting the older addendum made: the older line stands under the same name with the value the newer says it had, has no row, and the data holds the newer line', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    const older = olderNumber();
    expect(older, `${a.file}: the older addendum its sentence names`).toBeDefined();
    expect(Number(/^(\d+)-/.exec(a.file.split('/').pop()!)![1]), `${a.file} is newer than addendum ${older!}`).toBeGreaterThan(Number(older));
    const files = olderFile();
    expect(files, `the one file of ${DIR} that opens with ${older!}-`).toHaveLength(1);
    const old = lines(files[0]!);
    for (const l of a.listed) {
      // the older line: `name` = its own value, in the older addendum's own list
      const theirs = old.map((t, i) => ({ m: /^- `([^`]+)` = (.+)$/.exec(t), line: i + 1 })).filter((x) => x.m?.[1] === l.name);
      expect(theirs, `${files[0]!}: the line of ${l.name}`).toHaveLength(1);
      // "Addendum 022 made it at 0.55": the older line still opens with that number, and it is not the data's
      const made = new RegExp(`Addendum ${older!} made it at ([0-9.]+[0-9])`).exec(a.text.join('\n'))?.[1];
      expect(made, `${a.file}: what addendum ${older!} made it at`).toBeDefined();
      expect(theirs[0]!.m![2]!.split(' ')[0], `${files[0]!} line ${theirs[0]!.line}`).toBe(made);
      expect(num(l.name), `${l.name}: the data takes the newer line`).not.toBe(Number(made));
      // the older line has no row of the where file, is no source of a setting and is not listed as set anew
      expect(lines(WHERE).filter((r) => r.startsWith(`${older!}-`)), `${WHERE}: a row of addendum ${older!}`).toHaveLength(0);
      expect(counts.addendaRead, files[0]).not.toContain(files[0]);
      expect(Object.keys(prov).filter((n) => prov[n]!.file === files[0]), `settings of the data read from ${files[0]!}`).toHaveLength(0);
      expect(setAnew.filter((s) => s.name === l.name), `${l.name} in the manifest's list of lines set anew`).toHaveLength(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('stands where the two addenda put it: above the cap every other ground effect keeps, under the strength the older addendum does not take, and its share inside a mark is the sum the newer says', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    const files = olderFile();
    expect(files).toHaveLength(1);
    const old = lines(files[0]!);
    for (const l of a.listed) {
      // rule 3 of both: "Every other ground effect keeps `weapon_ground_alpha_max`"; the smoke alone may be stronger
      expect(rule(a.text, /`weapon_ground_alpha_max`/).length, `${a.file}: a rule that names weapon_ground_alpha_max`).toBeGreaterThan(0);
      expect(num(l.name), l.name).toBeGreaterThan(settingNumber('weapon_ground_alpha_max'));
      // the older addendum's rule 1: "may be drawn as strong as `name`. A strength of 0.65 is not taken."
      const notTaken = rule(old, new RegExp(`\`${l.name}\``)).map((t) => /A strength of ([0-9.]+[0-9]) is not taken/.exec(t)?.[1]).filter((x) => x !== undefined);
      expect(notTaken, `${files[0]!}: the strength that is not taken`).toHaveLength(1);
      expect(num(l.name), l.name).toBeLessThan(Number(notTaken[0]));
      // rule 2: "its sum is now 0.18 at most (0.45 by 0.40)": the setting by the plan's share inside a mark
      const sum = rule(a.text, /^\d+\. Inside a mark/).map((t) => /its sum is now ([0-9.]+[0-9]) at most \(([0-9.]+[0-9]) by ([0-9.]+[0-9])\)/.exec(t)).filter((m) => m !== null);
      expect(sum, `${a.file}: the sum inside a mark`).toHaveLength(1);
      const [, most, mine, inMark] = sum[0]!;
      expect(Number(mine), `${a.file}: the sum's first number`).toBe(num(l.name));
      expect(Number(inMark), `${a.file}: the sum's second number`).toBe(settingNumber('effect_in_mark_alpha'));
      const digits = most!.split('.')[1]?.length ?? 0;
      expect((num(l.name) * settingNumber('effect_in_mark_alpha')).toFixed(digits), `${l.name} by effect_in_mark_alpha`).toBe(most);
      // inside a mark it is under the cap, so the mark's guard of the plan is kept
      expect(Number(most), l.name).toBeLessThan(settingNumber('weapon_ground_alpha_max'));
    }
  }, READS_CARRIED_FILES_MS);
});
