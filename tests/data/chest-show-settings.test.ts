// The two settings of the chest's show (kit/addenda/030; the lead's orders of Dec 5, 2026, 11:05 and 11:20 AM MT),
// each read from the addendum's own line by the addendum's row of pipeline/addenda.where.tsv, each under the
// addendum's own name.
// `chest_reduce_motion_fade_s`, the fade of the calm open-chest frame under Reduce Motion. Its number is the
// plan's, which stands in a sentence of the plan under no name; the addendum names that file and line under its
// heading, and this test reads the number there again: the day the plan's sentence gives another length, this
// fails by name and the addendum's line is mended by its writer (no number is typed here, and none is mended here).
// Rule 10 of the addendum says the rules' guard is longer than the fade and writes both numbers; both are held
// against the data, so the sentence cannot stand over other numbers.
// `chest_flashes_most_per_s`, the most flashes the show may hold in any one second (rule 11): a count a second,
// a whole number above 0 with no unit in its value, as the plan's own counts a second stand in the data.
// No code reads either setting yet: the show that reads them is the screens' app builder's (rule 15 of the
// addendum), and the count of the show's flashes against the second is owed with that hand-in (rule 14).
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

const NAME = 'chest_reduce_motion_fade_s';
const MOST = 'chest_flashes_most_per_s';
// the rules' guard of a decision's buttons, a setting of the plan (rule 10 of the addendum names it)
const GUARD = 'card_input_delay_s';
const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; heading?: string; overridden?: unknown } | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown; unit?: string; unitInValue?: string; overridden?: boolean } | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the settings of the chest\'s show (addendum 030)', () => {
  it('holds the fade as one setting of the data, read from the addendum\'s own line under its heading', () => {
    const s = held[NAME], p = prov[NAME];
    expect(s, NAME).toBeDefined();
    expect(p, NAME).toBeDefined();
    expect(p!.source).toBe('addendum');
    expect(p!.file.startsWith('game-plan/')).toBe(false);
    const text = lines(p!.file);
    const m = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[p!.line - 1]!);
    expect(m, text[p!.line - 1]).not.toBeNull();
    expect(m![1]).toBe(NAME);
    expect(s!.kind).toBe('number');
    expect(settingNumber(NAME as SettingName)).toBe(Number(m![2]));
    expect(s!.unitInValue).toBe(m![3]);
    expect(text.slice(0, p!.line - 1).filter((l) => /^#{1,6} /.test(l)).pop()).toBe(p!.heading);
  }, READS_CARRIED_FILES_MS);

  it('holds the most flashes in a second as one setting of the data, a whole number above 0, read from the addendum\'s own line', () => {
    const s = held[MOST], p = prov[MOST];
    expect(s, MOST).toBeDefined();
    expect(p, MOST).toBeDefined();
    expect(p!.source).toBe('addendum');
    expect(p!.file).toBe(prov[NAME]!.file);
    expect(p!.heading).toBe(prov[NAME]!.heading);
    const text = lines(p!.file);
    const m = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[p!.line - 1]!);
    expect(m, text[p!.line - 1]).not.toBeNull();
    expect(m![1]).toBe(MOST);
    expect(s!.kind).toBe('number');
    expect(settingNumber(MOST as SettingName)).toBe(Number(m![2]));
    // a count a second: the unit stands in the name, none in the value
    expect(m![3]).toBeUndefined();
    expect(s!.unitInValue).toBeUndefined();
    expect(Number.isInteger(settingNumber(MOST as SettingName))).toBe(true);
    expect(settingNumber(MOST as SettingName)).toBeGreaterThan(0);
    // the rule that reads it names it: the addendum's rules hold the name in code marks
    const start = text.findIndex((l) => l.trim() === p!.heading);
    let end = text.length;
    for (let i = start + 1; i < text.length; i++) if (/^#{1,6} /.test(text[i]!)) { end = i; break; }
    expect(text.slice(end).filter((l) => /^\d+\. /.test(l) && l.includes(`\`${MOST}\``)).length, `${p!.file}: the rules that name ${MOST}`).toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  it('holds the addendum\'s settings and no other: every line of the list under its heading is one of the data\'s, and the data\'s of this file are those lines', () => {
    const p = prov[NAME];
    expect(p, NAME).toBeDefined();
    const text = lines(p!.file);
    const start = text.findIndex((l) => l.trim() === p!.heading);
    const listed: string[] = [];
    for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
      const m = /^- `([^`]+)` = /.exec(text[i]!);
      if (m) listed.push(m[1]!);
    }
    const ofFile = Object.keys(prov).filter((n) => prov[n]!.file === p!.file);
    expect([...ofFile].sort()).toEqual([...listed].sort());
    expect(listed).toContain(NAME);
    expect(listed).toContain(MOST);
  }, READS_CARRIED_FILES_MS);

  it('holds the plan\'s own number for the fade: the one length in seconds of the plan\'s line the addendum names under its heading', () => {
    const p = prov[NAME];
    expect(p, NAME).toBeDefined();
    const text = lines(p!.file);
    const start = text.findIndex((l) => l.trim() === p!.heading);
    expect(start, p!.heading).toBeGreaterThanOrEqual(0);
    let end = text.length;
    for (let i = start + 1; i < text.length; i++) if (/^#{1,6} /.test(text[i]!)) { end = i; break; }
    // the addendum's words: (`game-plan/<file>`, line <n>)
    const named = [...text.slice(start + 1, end).join('\n').matchAll(/\(`(game-plan\/[^`]+)`, line (\d+)\)/g)];
    expect(named.length, `${p!.file}: the plan's line named under ${p!.heading!}`).toBe(1);
    const [, planFile, planLine] = named[0]!;
    const sentence = lines(planFile!)[Number(planLine) - 1];
    expect(sentence, `${planFile!} line ${planLine!}`).toBeDefined();
    const lengths = [...sentence!.matchAll(/(?<![\w.`])(\d+(?:\.\d+)?) s(?![\w`])/g)].map((m) => m[1]!);
    expect(lengths.length, `${planFile!} line ${planLine!}: the lengths in seconds of the line: ${sentence!}`).toBe(1);
    expect(held[NAME]!.raw, `${planFile!} line ${planLine!} gives ${lengths[0]!} s`).toBe(`${lengths[0]!} ${held[NAME]!.unitInValue!}`);
    expect(settingNumber(NAME as SettingName)).toBe(Number(lengths[0]));
    // the plan's line stands in the plan and is no setting of its own: the name is the addendum's alone
    expect(sentence!.includes(NAME)).toBe(false);
  }, READS_CARRIED_FILES_MS);

  it('holds the fade as a length above 0 and shorter than the rules\' guard, at the two numbers rule 10 of the addendum writes', () => {
    const p = prov[NAME];
    expect(p, NAME).toBeDefined();
    const g = held[GUARD], gp = prov[GUARD];
    expect(g, GUARD).toBeDefined();
    expect(gp!.file.startsWith('game-plan/')).toBe(true);
    expect(g!.overridden).toBeUndefined();
    const fade = settingNumber(NAME as SettingName), guard = settingNumber(GUARD as SettingName);
    expect(fade).toBeGreaterThan(0);
    expect(fade).toBeLessThan(guard);
    // the addendum's sentence: "The rules' guard is longer than the fade (<guard> s against <fade> s)"
    const said = lines(p!.file).filter((l) => l.includes(`\`${NAME}\``)).map((l) => /\((\d+(?:\.\d+)?) s against (\d+(?:\.\d+)?) s\)/.exec(l)).filter((m) => m !== null);
    expect(said.length, `${p!.file}: the sentence that sets the guard against the fade`).toBe(1);
    expect(Number(said[0]![1])).toBe(guard);
    expect(Number(said[0]![2])).toBe(fade);
  }, READS_CARRIED_FILES_MS);
});
