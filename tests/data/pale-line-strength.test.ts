// The standing pale line's strength: one named value of the data, from 0 (no pale line) to 1 (the plan's whole
// line), asked by the lead on Dec 4, 2026, 2:47 PM MT ("THE OUTLINE, RULED": the standing pale line goes from
// every body and from the knight; the dark edge stays as it is). The plan's own value is read from its words
// (game-plan/BALANCE-feel.md, the bullet of the dark or mixed floors: "add one non-glowing neutral ivory
// companion"), and the ruling is laid over it by ONE line of pipeline/OVERRIDES.tsv, so the plan's value stays
// beside the new one and comes back when the line is taken out. The bakers of the bodies, the giants and the
// knight lay the pale band at this strength, read by this name.
// PICK: the name `edge_ivory_strength` is the data agent's, made in the manner of `edge_ivory_rgb` and
// `edge_ivory_L` of the same line of the plan; the plan names no strength in code marks (the row of
// pipeline/settings.prose.tsv says so).
// Every expected value is read from the made data, its provenance, the plan's line or the pipeline's two tables.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

type Changed = { plan_value: string; new_value: string; reason: string; date: string; who_asked: string; overridesLine: number };
type Prov = { file: string; line: number; source: string; words: string; numberInAWord?: boolean; nameIsAPick?: string; overridden?: Changed };
const prov = settingsProvenance as unknown as Record<string, Prov | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown; overridden?: boolean } | undefined>;

const STRENGTH = 'edge_ivory_strength';
// the pale line's colour and width, which the ruling leaves as they are
const STAY = ['edge_ivory_rgb', 'edge_ivory_L'];

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data, a file
// of the plan and two tables of the pipeline from the disk.
const READS_MADE_DATA_MS = 60_000;

const textOf = (file: string): string => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const rowsOf = (file: string): Record<string, string>[] => {
  const [head, ...lines] = textOf(file).split('\n').filter((l) => l !== '');
  const names = head!.split('\t');
  return lines.map((l, i) => ({ ...Object.fromEntries(l.split('\t').map((c, k) => [names[k]!, c])), tsvLine: String(i + 2) }));
};

describe('the standing pale line\'s strength', () => {
  it('is one number of the data, read from the plan\'s own words on the line of the ivory companion', () => {
    const s = held[STRENGTH], p = prov[STRENGTH];
    expect(s, STRENGTH).toBeDefined();
    expect(p, STRENGTH).toBeDefined();
    expect(s!.kind).toBe('number');
    expect(p!.source).toBe('prose');
    expect(p!.numberInAWord).toBe(true);
    expect(p!.nameIsAPick).toMatch(/^PICK: /);
    // the same line of the plan as the pale line's colour and width, and the line still holds the words
    for (const n of STAY) expect([prov[n]!.file, prov[n]!.line], n).toEqual([p!.file, p!.line]);
    expect(textOf(p!.file).split('\n')[p!.line - 1]).toContain(p!.words);
  }, READS_MADE_DATA_MS);

  it('is laid by one line of pipeline/OVERRIDES.tsv that names the lead\'s ruling, the plan\'s word beside it', () => {
    const lines = rowsOf('pipeline/OVERRIDES.tsv').filter((r) => r.setting === STRENGTH);
    expect(lines.length).toBe(1);
    const line = lines[0]!, s = held[STRENGTH]!, p = prov[STRENGTH]!;
    expect([line.plan_file, Number(line.plan_line)]).toEqual([p.file, p.line]);
    // the plan's value of the line is the word the plan writes, and the plan's words hold it
    expect(line.plan_value).toMatch(/^[A-Za-z]+$/);
    expect(p.words.split(/[^A-Za-z]+/)).toContain(line.plan_value);
    expect(s.overridden).toBe(true);
    expect(s.raw).toBe(line.new_value);
    expect(settingNumber(STRENGTH as SettingName)).toBe(Number(line.new_value));
    expect(p.overridden).toEqual({ plan_value: line.plan_value, new_value: line.new_value, reason: line.reason, date: line.date, who_asked: line.who_asked, overridesLine: Number(line.tsvLine) });
    expect(line.reason).toMatch(/ruling/);
    expect(line.who_asked).toMatch(/lead/);
  }, READS_MADE_DATA_MS);

  it('is held between the two ends the ruling names by two lines of pipeline/LAWFUL.tsv, and stands at the lower end', () => {
    const rules = rowsOf('pipeline/LAWFUL.tsv').filter((r) => r.setting === STRENGTH).map((r) => /^(.+) (-?\d+(?:\.\d+)?)$/.exec(r.rule!)!);
    expect(rules.map((m) => m[1]).sort()).toEqual(['at least', 'at most']);
    const least = Number(rules.find((m) => m[1] === 'at least')![2]), most = Number(rules.find((m) => m[1] === 'at most')![2]);
    expect(least).toBeLessThan(most);
    const v = settingNumber(STRENGTH as SettingName);
    expect(v).toBeGreaterThanOrEqual(least);
    expect(v).toBeLessThanOrEqual(most);
    // the ruling: no standing pale line
    expect(v).toBe(least);
  }, READS_MADE_DATA_MS);

  it('leaves the pale line\'s colour and width the plan\'s: no line of the overrides names them', () => {
    const named = new Set(rowsOf('pipeline/OVERRIDES.tsv').map((r) => r.setting));
    for (const n of STAY) {
      expect(held[n], n).toBeDefined();
      expect(held[n]!.overridden, n).toBeUndefined();
      expect(prov[n]!.overridden, n).toBeUndefined();
      expect(named.has(n), n).toBe(false);
      expect(prov[n]!.words, n).toContain(held[n]!.raw.split(' ')[0]);
    }
  }, READS_MADE_DATA_MS);
});
