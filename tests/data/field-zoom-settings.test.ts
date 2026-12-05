// The seven settings of the field's view (kit/addenda/031, the field's view starts closer and widens; the lead's
// order of Dec 5, 2026, 12:49 PM MT, on Brandon's words of that day), each read from the addendum's own line by
// the addendum's row of pipeline/addenda.where.tsv, each under the addendum's own name. No number of the addendum
// is typed here: every name and number is read from the addendum's list, and what is held of them is what the
// addendum's own rules say of them (rules 1, 3, 4 and 5), so that a line mended into a number the rule cannot
// stand on fails here by name before a ride is recorded on it.
// The rule that reads them is the rider field builder's; no code reads them when they are laid.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

// the addendum's file, by its number in the kit's folder; its heading is read from the data's provenance
const FILE = /^kit\/addenda\/031-[^/]+\.md$/;
const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; heading?: string } | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown; unit?: string; unitInValue?: string } | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const ofFile = Object.keys(prov).filter((n) => FILE.test(prov[n]!.file));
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
    const file = prov[ofFile[0]!]!.file, heading = prov[ofFile[0]!]!.heading!;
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
      expect(prov[name!]!.file, name).toBe(file);
      expect(prov[name!]!.line, name).toBe(i + 1);
      expect(held[name!]!.kind, name).toBe('number');
      expect(num(name!), name).toBe(Number(number));
      expect(held[name!]!.unitInValue, name).toBe(unit);
      // a length carries its unit in its value, as the name says; no other line carries one
      expect(unit, name).toBe(name!.endsWith('_s') && !name!.endsWith('_per_s') ? 's' : undefined);
    }
    expect([...ofFile].sort()).toEqual([...listed].sort());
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
    const text = lines(prov[ofFile[0]!]!.file);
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
