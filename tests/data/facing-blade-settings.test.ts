// The eleven settings of the quiet mark (kit/addenda/036, forward weapons strike the way he rides; the lead's
// order of Dec 5, 2026, 10:44 PM MT, on Brandon's words of that day), each read from the addendum's own line by
// the addendum's row of pipeline/addenda.where.tsv, each under the addendum's own name. No name and no number of
// the addendum is typed here: every one is read from the addendum's list, and what is held of them is what the
// addendum's own words say of them ("Lengths are in L; a strength is a share of 1", and rule 7), so that a line
// mended into a value the mark cannot be drawn from fails here by name before a still is made on it.
// The code that reads them is the marks painter's (src/world/marks/facing.ts); the scene lists the mark's item.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

// the addendum's file, by its number in the kit's folder: read from the row of the where-file that names it
const FILE = /^036-[^/\t]+\.md$/;
const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; heading?: string; where?: { file: string; line: number } } | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown; unit?: string; unitInValue?: string } | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
const WHERE = 'pipeline/addenda.where.tsv';
const rows = lines(WHERE).map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r) => FILE.test(r.cells[0] ?? ''));
const file = rows.length === 1 ? `kit/addenda/${rows[0]!.cells[0]}` : '';
const heading = rows.length === 1 ? rows[0]!.cells[1]! : '';
/** The lines of the addendum's list under the row's heading: name, value as written, unit as written, line. */
const list = (): { name: string; value: string; unit?: string; line: number }[] => {
  const text = lines(file), start = text.findIndex((l) => l.trim() === heading);
  const out: { name: string; value: string; unit?: string; line: number }[] = [];
  for (let i = start + 1; start >= 0 && i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
    const m = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[i]!);
    if (m) out.push({ name: m[1]!, value: m[2]!, unit: m[3], line: i + 1 });
  }
  return out;
};
const listed = file ? list() : [];
const num = (name: string): number => settingNumber(name as SettingName);
/** The one setting of the addendum whose name ends so; a name that stands twice or not at all fails by name. */
const named = (end: string): string => {
  const found = listed.filter((l) => l.name.endsWith(end));
  expect(found.map((l) => l.name), `the addendum's setting that ends with ${end}`).toHaveLength(1);
  return found[0]!.name;
};

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the settings of the quiet mark (addendum 036)', () => {
  it('holds every line of the addendum\'s list as one setting of the data, at the line\'s value and unit, and no other setting of that file', () => {
    expect(rows, `the one row of ${WHERE} that names addendum 036`).toHaveLength(1);
    const text = lines(file);
    const start = text.findIndex((l) => l.trim() === heading);
    expect(start, heading).toBeGreaterThanOrEqual(0);
    // the count the addendum's own first word under the heading gives ("Eleven, all new")
    const words = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    const said = /^([A-Z][a-z]+), all new/.exec(text.slice(start + 1).find((l) => l.trim() !== '') ?? '');
    expect(said, `${file}: the count under ${heading}`).not.toBeNull();
    expect(listed).toHaveLength(words.indexOf(said![1]!.toLowerCase()) + 1);
    // no line under the heading opens with a code mark and is not read
    for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
      if (text[i]!.startsWith('- `')) expect(listed.some((l) => l.line === i + 1), text[i]).toBe(true);
    }
    for (const l of listed) {
      const at = prov[l.name], is = held[l.name];
      expect(at, l.name).toBeDefined();
      expect(is, l.name).toBeDefined();
      expect(at!.source, l.name).toBe('addendum');
      expect(at!.file, l.name).toBe(file);
      expect(at!.line, l.name).toBe(l.line);
      expect(at!.heading, l.name).toBe(heading);
      expect(at!.where, l.name).toEqual({ file: WHERE, line: rows[0]!.line });
      expect(is!.unitInValue, l.name).toBe(l.unit);
      if (is!.kind === 'number') expect(num(l.name), l.name).toBe(Number(l.value));
      else expect(is!.value, l.name).toBe(l.value);
    }
    // no setting of the data names this file but a line of its list
    for (const n of Object.keys(prov)) if (prov[n]!.file === file) expect(listed.map((l) => l.name), n).toContain(n);
  }, READS_CARRIED_FILES_MS);

  it('holds lengths in L above 0, strengths as shares of 1, and one colour ("Lengths are in L; a strength is a share of 1")', () => {
    expect(listed.length).toBeGreaterThan(0);
    const colours: string[] = [];
    for (const l of listed) {
      const is = held[l.name]!;
      if (l.name.endsWith('_L')) {
        expect(is.kind, l.name).toBe('number');
        expect(l.unit, l.name).toBe('L');
        expect(num(l.name), l.name).toBeGreaterThan(0);
      } else if (l.name.endsWith('_strength')) {
        expect(is.kind, l.name).toBe('number');
        expect(l.unit, l.name).toBeUndefined();
        expect(num(l.name), l.name).toBeGreaterThan(0);
        expect(num(l.name), l.name).toBeLessThanOrEqual(1);
      } else {
        expect(l.name.endsWith('_rgb'), `${l.name}: a length, a strength or a colour`).toBe(true);
        expect(is.kind, l.name).toBe('colour');
        expect(String(is.value), l.name).toMatch(/^#[0-9A-Fa-f]{6}$/);
        colours.push(l.name);
      }
    }
    expect(colours, 'the hair\'s colour').toHaveLength(1);
  }, READS_CARRIED_FILES_MS);

  it('holds a mark that can be drawn: a slim blade, a hair thinner than its core, clear of his picture, farther riding up than riding down (rule 7)', () => {
    const length = num(named('_length_L')), width = num(named('_width_L')), hair = num(named('_hair_L'));
    const near = num(named('_near_L')), gap = num(named('_clear_gap_L')), up = num(named('_clear_up_L'));
    const halfH = num(named('_clear_half_h_L'));
    named('_clear_half_w_L');
    // "a slim sliver": longer than it is broad; "one pale hair" about the core: thinner than the core
    expect(length).toBeGreaterThan(width);
    expect(hair).toBeLessThan(width);
    // the blade's foot riding straight up and straight down: the oval's rim and the gap, never nearer than the floor
    const footUp = Math.max(near, up + halfH + gap), footDown = Math.max(near, halfH - up + gap);
    // "riding up it lies farther from his place than riding down"
    expect(footUp).toBeGreaterThan(footDown);
    // the core's colour is a colour the data already holds, named by the addendum in code marks beside the strength
    const text = lines(file);
    const sentence = text.find((l) => l.includes(`\`${named('blade_strength')}\``) && /`[a-z_]+_rgb`/.test(l) && !l.startsWith('- `'));
    expect(sentence, 'the sentence that names the core\'s colour and its strength').toBeDefined();
    const core = [...sentence!.matchAll(/`([a-z_]+_rgb)`/g)].map((m) => m[1]!).filter((n) => !listed.some((l) => l.name === n));
    expect(core, 'the core\'s colour, a setting that is not of this addendum').toHaveLength(1);
    expect(held[core[0]!]?.kind, core[0]).toBe('colour');
    expect(prov[core[0]!]!.file.startsWith('game-plan/'), core[0]).toBe(true);
  }, READS_CARRIED_FILES_MS);
});
