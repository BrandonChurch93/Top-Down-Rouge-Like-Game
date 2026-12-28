// The seven settings of the field's view (kit/addenda/031, the field's view starts closer and widens; the lead's
// order of Dec 5, 2026, 12:49 PM MT, on Brandon's words of that day), each read from the addendum's own line by
// the addendum's row of pipeline/addenda.where.tsv, each under the addendum's own name. No number of the addendum
// is typed here: every name and number is read from the addendum's list, and what is held of them is what the
// addendum's own rules say of them (rules 1, 3, 4 and 5), so that a line mended into a number the rule cannot
// stand on fails here by name before a ride is recorded on it.
// The rule that reads them is the rider field builder's; no code reads them when they are laid.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

// the addendum's file, by its number in the kit's folder; its heading is read from the data's provenance
const FILE = /^kit\/addenda\/031-[^/]+\.md$/;
const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; heading?: string } | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown; unit?: string; unitInValue?: string } | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
// The settings of the addendum: the names of its list's lines, read from its file. A line a NEWER addendum set anew
// (step 2 of addendum 031: the start value; the lead's order of Dec 5, 2026, 10:01 PM MT) is still a setting of
// this addendum's rule: the data then holds the newer line's number, and its provenance names the newer file.
const fileOf031 = [...new Set(Object.values(prov).map((p) => p!.file))].filter((f) => FILE.test(f));
const headingOf031 = Object.values(prov).find((p) => FILE.test(p!.file))?.heading;
const listOf031 = (): { name: string; number: string; unit?: string; line: number }[] => {
  const text = lines(fileOf031[0]!), start = text.findIndex((l) => l.trim() === headingOf031);
  const out: { name: string; number: string; unit?: string; line: number }[] = [];
  for (let i = start + 1; start >= 0 && i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
    const m = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[i]!);
    if (m) out.push({ name: m[1]!, number: m[2]!, unit: m[3], line: i + 1 });
  }
  return out;
};
const ofFile = fileOf031.length === 1 ? listOf031().map((l) => l.name) : [];
const num = (name: string): number => settingNumber(name as SettingName);
/** The one setting of the addendum whose name ends so; a name that stands twice or not at all fails by name. */
const named = (end: string): string => {
  const found = ofFile.filter((n) => n.endsWith(end));
  expect(found, `the addendum's setting that ends with ${end}`).toHaveLength(1);
  return found[0]!;
};

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the settings of the field\'s view (addendum 031)', () => {
  it('holds every line of the addendum\'s list as one number of the data, at the line\'s number and unit, and no other setting of that file', () => {
    expect(ofFile.length).toBeGreaterThan(0);
    expect(fileOf031, 'the one file of addendum 031 the data reads').toHaveLength(1);
    const file = fileOf031[0]!, heading = headingOf031!;
    const text = lines(file);
    const start = text.findIndex((l) => l.trim() === heading);
    expect(start, heading).toBeGreaterThanOrEqual(0);
    const listed: string[] = [];
    for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
      if (!text[i]!.startsWith('- `')) continue;
      const m = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[i]!);
      expect(m, text[i]).not.toBeNull();
      const [, name, number, unit] = m!;
      listed.push(name!);
      expect(prov[name!], name).toBeDefined();
      expect(prov[name!]!.source, name).toBe('addendum');
      expect(held[name!]!.kind, name).toBe('number');
      expect(held[name!]!.unitInValue, name).toBe(unit);
      if (prov[name!]!.file !== file) {
        // set anew by a newer addendum: the data holds that addendum's line, of the same name, and not this one
        const at = prov[name!]!;
        expect(Number(/(\d+)-[^/]+$/.exec(at.file)![1]), `${name}: ${at.file} is newer than ${file}`).toBeGreaterThan(Number(/(\d+)-[^/]+$/.exec(file)![1]));
        const newer = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(lines(at.file)[at.line - 1]!);
        expect(newer?.[1], `${at.file} line ${at.line}`).toBe(name);
        expect(num(name!), name).toBe(Number(newer![2]));
        expect(newer![3], name).toBe(unit);
      } else {
        expect(prov[name!]!.line, name).toBe(i + 1);
        expect(num(name!), name).toBe(Number(number));
      }
      // a length carries its unit in its value, as the name says; no other line carries one
      expect(unit, name).toBe(name!.endsWith('_s') && !name!.endsWith('_per_s') ? 's' : undefined);
    }
    expect([...ofFile].sort()).toEqual([...listed].sort());
    // no setting of the data names this file but a line of its list
    for (const n of Object.keys(prov)) if (prov[n]!.file === file) expect(listed, n).toContain(n);
    // every one of them is named by a numbered rule of the addendum, in code marks
    const rules = text.filter((l) => /^\d+\. /.test(l));
    for (const name of listed) expect(rules.some((l) => l.includes(`\`${name}\``)), `${file}: a rule that names ${name}`).toBe(true);
  }, READS_CARRIED_FILES_MS);

  it('holds a start that is a share of today\'s view: above 0 and never over the whole (rule 1)', () => {
    const start = num(named('_start'));
    expect(start).toBeGreaterThan(0);
    expect(start).toBeLessThanOrEqual(1);
  }, READS_CARRIED_FILES_MS);

  it('holds a clock\'s floor that can be walked: the hold ends before the share of the level\'s length it must be whole at, in a level and in a lord\'s (rule 3)', () => {
    const hold = num(named('_hold_s')), share = num(named('_full_share'));
    expect(hold).toBeGreaterThanOrEqual(0);
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThanOrEqual(1);
    // the two lengths rule 3 names, the plan's own settings
    const text = lines(fileOf031[0]!);
    const rule = text.find((l) => /^\d+\. /.test(l) && l.includes(`\`${named('_full_share')}\``) && l.includes(`\`${named('_hold_s')}\``));
    expect(rule, 'the rule that names the hold and the share').toBeDefined();
    const lengths = [...rule!.matchAll(/`([a-z_]*level_length_s)`/g)].map((m) => m[1]!);
    expect(lengths.length).toBeGreaterThan(0);
    for (const l of lengths) {
      expect(prov[l]!.file.startsWith('game-plan/'), l).toBe(true);
      expect(share * num(l), `${l}: the clock at which the floor is whole`).toBeGreaterThan(hold);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds a crowd\'s ask that can be walked: two whole counts, the lower under the higher, and a filter\'s time above 0 (rule 4)', () => {
    const lo = num(named('_crowd_lo')), hi = num(named('_crowd_hi')), smooth = num(named('_crowd_smooth_s'));
    expect(Number.isInteger(lo)).toBe(true);
    expect(Number.isInteger(hi)).toBe(true);
    expect(lo).toBeGreaterThanOrEqual(0);
    expect(hi).toBeGreaterThan(lo);
    expect(smooth).toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  it('holds a rate above 0, at the number rule 5 writes beside its name, and the time the rule says a quarter of the view takes', () => {
    const name = named('_rate_per_s'), rate = num(name);
    expect(rate).toBeGreaterThan(0);
    const text = lines(prov[name]!.file);
    // the addendum's sentence: "... `field_zoom_rate_per_s` a second (<rate>: a quarter of the view in <seconds> s)"
    const said = text.filter((l) => /^\d+\. /.test(l) && l.includes(`\`${name}\``)).map((l) => /\((\d+(?:\.\d+)?): a quarter of the view in (\d+(?:\.\d+)?) s\)/.exec(l)).filter((m) => m !== null);
    expect(said.length, 'the sentence of the rule that writes the rate and its time').toBe(1);
    expect(Number(said[0]![1])).toBe(rate);
    // a quarter is one part of four: the rule's own word
    expect(rate * Number(said[0]![2])).toBeCloseTo(1 / 4, 12);
  }, READS_CARRIED_FILES_MS);
});

// The start values a ride may carry (kit/addenda/032; the lead's order of Dec 5, 2026, 1:35 PM MT): one setting,
// a list by commas, read from the addendum's own line by its row of pipeline/addenda.where.tsv. No value of the
// list is typed here: the list is read from the addendum's line, and what is held of it is what the addendum's
// own words say of it (the paragraph under the list, rules 1, 2 and 8).
describe('the start values a ride may carry for the field\'s view (addendum 032)', () => {
  const FILE_OF_CHOICES = /^kit\/addenda\/032-[^/]+\.md$/;

  it('holds the addendum\'s one line as a list of numbers by commas, from the closest to the widest, whose last is the whole view; the start of the data is a row of it', () => {
    const of = Object.keys(prov).filter((n) => FILE_OF_CHOICES.test(prov[n]!.file));
    expect(of, 'the settings of addendum 032').toHaveLength(1);
    const name = of[0]!, at = prov[name]!;
    expect(at.source, name).toBe('addendum');
    const text = lines(at.file);
    const m = /^- `([^`]+)` = (.+)$/.exec(text[at.line - 1]!);
    expect(m, text[at.line - 1]).not.toBeNull();
    expect(m![1], name).toBe(name);
    const written = m![2]!.split(',').map((s) => Number(s.trim()));
    expect(written.length, name).toBeGreaterThan(1);
    const h = held[name]!;
    expect(h.kind, name).toBe('list');
    expect(h.raw, name).toBe(m![2]);
    expect(h.value, name).toEqual(written);
    // shares of today's view: each above 0 and not over the whole; written from the closest to the widest, no value twice
    for (const [i, v] of written.entries()) {
      expect(Number.isFinite(v) && v > 0 && v <= 1, `${name}: ${v}`).toBe(true);
      if (i > 0) expect(v, `${name}: ${v} after ${written[i - 1]}`).toBeGreaterThan(written[i - 1]!);
    }
    // "its last value is 1.00": the whole view, at which the rule of addendum 031 is off
    expect(written[written.length - 1], name).toBe(1);
    // rule 1: a start that carries none takes the setting of the start; rule 2: only a row of the list: so the
    // setting of the start is itself a row, compared as the data holds it
    expect(written, name).toContain(num(named('_zoom_start')));
    // a numbered rule names the list in code marks, and rule 8's hundredths are the list's
    const rules = text.filter((l) => /^\d+\. /.test(l));
    expect(rules.some((l) => l.includes(`\`${name}\``)), `${at.file}: a rule that names ${name}`).toBe(true);
    const shown = rules.map((l) => /hundredths[^:]*: ((?:\d+, )+\d+) \(today\)/.exec(l)).find((x) => x !== null);
    expect(shown, `${at.file}: the rule that shows the values as hundredths`).toBeDefined();
    expect(shown![1]!.split(',').map((s) => Number(s.trim())), name).toEqual(written.map((v) => Math.round(v * 100)));
  }, READS_CARRIED_FILES_MS);
});

// The start value the review copy carries before Brandon has picked (kit/addenda/034; the lead's order of Dec 5,
// 2026, 5:35 PM MT): one setting, one number, read from the addendum's own line by its row of
// pipeline/addenda.where.tsv. Neither its name nor its number nor the list's name is typed here: the name and the
// number are the line's, and the list it must be a row of is the setting the addendum's own paragraph under the
// heading names in code marks ("a share of today's view ... and a row of" that list).
describe('the start value the review copy carries (addendum 034)', () => {
  const FILE_OF_REVIEW = /^kit\/addenda\/034-[^/]+\.md$/;

  it('holds the addendum\'s one line as one number: a share of today\'s view and a row of the list its own paragraph names; a numbered rule names it', () => {
    const of = Object.keys(prov).filter((n) => FILE_OF_REVIEW.test(prov[n]!.file));
    expect(of, 'the settings of addendum 034').toHaveLength(1);
    const name = of[0]!, at = prov[name]!;
    expect(at.source, name).toBe('addendum');
    const text = lines(at.file);
    const m = /^- `([^`]+)` = (\S+)$/.exec(text[at.line - 1]!);
    expect(m, text[at.line - 1]).not.toBeNull();
    expect(m![1], name).toBe(name);
    const h = held[name]!;
    expect(h.kind, name).toBe('number');
    expect(h.raw, name).toBe(m![2]);
    expect(num(name), name).toBe(Number(m![2]));
    // a share of today's view: above 0 and not over the whole
    expect(num(name) > 0 && num(name) <= 1, `${name}: ${num(name)}`).toBe(true);
    // the paragraph between the heading and the line: the settings it names in code marks, other than itself
    const start = text.findIndex((l) => l.trim() === at.heading);
    expect(start, at.heading).toBeGreaterThanOrEqual(0);
    const above = text.slice(start + 1, at.line - 1).join('\n');
    const lists = [...above.matchAll(/`([^`]+)`/g)].map((x) => x[1]!).filter((n) => n !== name && held[n]?.kind === 'list');
    expect(lists, `${at.file}: the list the paragraph under ${at.heading} names`).toHaveLength(1);
    expect(prov[lists[0]!]!.source, lists[0]).toBe('addendum');
    expect(held[lists[0]!]!.value, `${name} a row of ${lists[0]!}`).toContain(num(name));
    // a numbered rule names the setting in code marks
    const rules = text.filter((l) => /^\d+\. /.test(l));
    expect(rules.some((l) => l.includes(`\`${name}\``)), `${at.file}: a rule that names ${name}`).toBe(true);
  }, READS_CARRIED_FILES_MS);
});
