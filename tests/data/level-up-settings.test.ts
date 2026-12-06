// The thirty settings of the Level Up moment (kit/addenda/037, Level Up is a moment; the lead's order of
// Dec 5, 2026, 10:55 PM MT, a row of round T51) and the one setting of the stick at rest (kit/addenda/038, Level
// Up keeps one margin, the hint's word, the stick at rest; the lead's order of Dec 5, 2026, 11:30 PM MT), each
// read from the addendum's own line by the addendum's row of pipeline/addenda.where.tsv, each under the
// addendum's own name. No name and no number of an addendum is typed here: every one is read from the addendum's
// list, and what is held of them is what the addendum's own words say of them, so that a line mended into a value
// the screen cannot be built on fails here by name.
// The code that reads them is the apps builder's; no code reads them when they are laid.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settingNumbers, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

type At = { file: string; line: number; source: string; heading?: string; where?: { file: string; line: number } };
const prov = settingsProvenance as unknown as Record<string, At | undefined>;
const held = settings as unknown as Record<string, { kind: string; of?: string; raw: string; value: unknown; unit?: string; unitInValue?: string } | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const WHERE = 'pipeline/addenda.where.tsv';
type Line = { name: string; written: string; line: number };
/** The addendum of that number as its row of the where-file names it: its file, its heading, its list's lines. */
const addendum = (number: string): { rows: { cells: string[]; line: number }[]; file: string; heading: string; text: string[]; start: number; listed: Line[] } => {
  const rows = lines(WHERE).map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r) => (r.cells[0] ?? '').startsWith(`${number}-`));
  if (rows.length !== 1) return { rows, file: '', heading: '', text: [], start: -1, listed: [] };
  const file = `kit/addenda/${rows[0]!.cells[0]}`, heading = rows[0]!.cells[1]!;
  const text = lines(file), start = text.findIndex((l) => l.trim() === heading);
  const listed: Line[] = [];
  for (let i = start + 1; start >= 0 && i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
    const m = /^- `([^`]+)` = (.+)$/.exec(text[i]!);
    if (m) listed.push({ name: m[1]!, written: m[2]!, line: i + 1 });
  }
  return { rows, file, heading, text, start, listed };
};
const num = (name: string): number => settingNumber(name as SettingName);
// the count an addendum says of its list in a word ("Thirty, all new", "One, new"): the English word of a count
const COUNT_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
  'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one', 'thirty-two'];
/** Every line of the list is one setting of the data at the line's writing, file, line, heading and row; the count is the addendum's own word. */
const holdsTheList = (a: ReturnType<typeof addendum>, number: string): void => {
  expect(a.rows, `the one row of ${WHERE} that names addendum ${number}`).toHaveLength(1);
  expect(a.start, a.heading).toBeGreaterThanOrEqual(0);
  const said = /^([A-Z][a-z-]+), (?:all )?new/.exec(a.text.slice(a.start + 1).find((l) => l.trim() !== '') ?? '');
  expect(said, `${a.file}: the count under ${a.heading}`).not.toBeNull();
  expect(a.listed).toHaveLength(COUNT_WORDS.indexOf(said![1]!.toLowerCase()) + 1);
  for (let i = a.start + 1; i < a.text.length && !/^#{1,6} /.test(a.text[i]!); i++) {
    if (a.text[i]!.startsWith('- `')) expect(a.listed.some((l) => l.line === i + 1), a.text[i]).toBe(true);
  }
  for (const l of a.listed) {
    const at = prov[l.name], is = held[l.name];
    expect(at, l.name).toBeDefined();
    expect(is, l.name).toBeDefined();
    expect({ source: at!.source, file: at!.file, line: at!.line, heading: at!.heading, where: at!.where }, l.name)
      .toEqual({ source: 'addendum', file: a.file, line: l.line, heading: a.heading, where: { file: WHERE, line: a.rows[0]!.line } });
    expect(is!.raw, l.name).toBe(l.written);
  }
  for (const n of Object.keys(prov)) if (prov[n]!.file === a.file) expect(a.listed.map((l) => l.name), n).toContain(n);
};

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the settings of the Level Up moment (addendum 037)', () => {
  const a = addendum('037');
  /** The one setting of the addendum whose name ends so; a name that stands twice or not at all fails by name. */
  const named = (end: string): string => {
    const found = a.listed.filter((l) => l.name.endsWith(end));
    expect(found.map((l) => l.name), `the addendum's setting that ends with ${end}`).toHaveLength(1);
    return found[0]!.name;
  };

  it('holds every line of the addendum\'s list as one setting of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '037');
  }, READS_CARRIED_FILES_MS);

  it('holds times in seconds, a share of 1, a whole count and one list of sizes ("A time is in seconds ...; a share is a share of 1")', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    const lists: string[] = [], shares: string[] = [], counts: string[] = [];
    for (const l of a.listed) {
      const is = held[l.name]!;
      if (is.kind === 'list') {
        lists.push(l.name);
        expect(is.of, l.name).toBe('number');
        for (const v of settingNumbers(l.name as SettingName)) expect(v, l.name).toBeGreaterThan(0);
      } else if (l.name.endsWith('_s')) {
        expect(is.kind, l.name).toBe('number');
        expect(is.unitInValue, l.name).toBe('s');
        // a time counted from a step may be that step; a length of time is above nought
        if (l.name.endsWith('_from_s')) expect(num(l.name), l.name).toBeGreaterThanOrEqual(0);
        else expect(num(l.name), l.name).toBeGreaterThan(0);
      } else {
        expect(is.kind, l.name).toBe('number');
        expect(is.unitInValue, l.name).toBeUndefined();
        expect(num(l.name), l.name).toBeGreaterThan(0);
        if (num(l.name) <= 1 && !Number.isInteger(num(l.name))) shares.push(l.name); else counts.push(l.name);
      }
    }
    // "the three sizes they pass through": one list, of three
    expect(lists).toHaveLength(1);
    const sizes = /the (\w+) sizes/.exec(a.text.find((t) => t.includes(`\`${lists[0]}\``) && !t.startsWith('- `')) ?? '');
    expect(sizes, 'the sentence that says how many sizes the list holds').not.toBeNull();
    expect(settingNumbers(lists[0] as SettingName)).toHaveLength(COUNT_WORDS.indexOf(sizes![1]!) + 1);
    // one share (the light the field keeps) and one whole count (the most sparks alive at once)
    expect(shares).toHaveLength(1);
    expect(counts).toHaveLength(1);
    expect(Number.isInteger(num(counts[0]!)), counts[0]).toBe(true);
  }, READS_CARRIED_FILES_MS);

  it('holds a choice whose every part ends by its whole length ("the whole length, at whose end the ride goes on"; rule 12)', () => {
    const whole = num(named('_choice_s'));
    const parts = a.listed.map((l) => l.name).filter((n) => /_choice_[a-z_]+_s$/.test(n));
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts.filter((n) => !n.endsWith('_from_s'))) {
      const from = parts.find((n) => n === p.replace(/_s$/, '_from_s'));
      expect((from ? num(from) : 0) + num(p), `${p}${from ? ` after ${from}` : ''} ends by ${named('_choice_s')}`).toBeLessThanOrEqual(whole + 1e-9);
    }
    // every part that begins late has its length beside it
    for (const f of parts.filter((n) => n.endsWith('_from_s'))) expect(parts, f).toContain(f.replace(/_from_s$/, '_s'));
  }, READS_CARRIED_FILES_MS);

  it('names the plan\'s own guard beside the app\'s gate, a setting the data already holds (rule 10)', () => {
    const rule = a.text.find((t) => /^\d+\. /.test(t) && t.includes(`\`${named('_up_input_opens_s')}\``));
    expect(rule, 'the rule of the app\'s gate').toBeDefined();
    const others = [...rule!.matchAll(/`([a-z][a-z0-9_]*_s)`/g)].map((m) => m[1]!).filter((n) => !a.listed.some((l) => l.name === n));
    expect(others.length, 'the plan\'s guard named in the rule').toBeGreaterThan(0);
    for (const o of others) {
      expect(prov[o]?.file.startsWith('game-plan/'), o).toBe(true);
      expect(num(o), o).toBeGreaterThan(0);
    }
    // the gates the rule names are settings of this addendum, each above nought
    const gates = [...rule!.matchAll(/`([a-z][a-z0-9_]*_input_opens_s)`/g)].map((m) => m[1]!);
    expect(gates.length).toBeGreaterThan(1);
    for (const g of gates) expect(a.listed.map((l) => l.name), g).toContain(g);
  }, READS_CARRIED_FILES_MS);
});

describe('the setting of the stick at rest (addendum 038)', () => {
  const a = addendum('038');

  it('holds the one line of the addendum\'s list as one setting of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '038');
  }, READS_CARRIED_FILES_MS);

  it('holds a share of 1 above nought ("A share of 1"), beside the plan\'s own setting of the stick\'s kind that the rule names (rule 10)', () => {
    expect(a.listed).toHaveLength(1);
    const name = a.listed[0]!.name;
    expect(held[name]!.kind).toBe('number');
    expect(held[name]!.unitInValue).toBeUndefined();
    expect(num(name)).toBeGreaterThan(0);
    expect(num(name)).toBeLessThanOrEqual(1);
    const rule = a.text.find((t) => /^\d+\. /.test(t) && t.includes(`\`${name}\``));
    expect(rule, 'the rule that names the setting').toBeDefined();
    // "With `touch_stick_mode` at `fixed`": the setting is the plan's, and the word is one the plan's line lists
    const m = /With `([a-z_]+)` at `([a-z_]+)`/.exec(rule!);
    expect(m, 'the rule\'s "With `setting` at `word`"').not.toBeNull();
    expect(prov[m![1]!]?.file.startsWith('game-plan/'), m![1]).toBe(true);
    expect(held[m![1]!]!.kind, m![1]).toBe('word');
    const at = prov[m![1]!]!;
    expect(lines(at.file)[at.line - 1], `${at.file} line ${at.line} names the word ${m![2]}`).toContain(m![2]!);
  }, READS_CARRIED_FILES_MS);
});
