// The targets of the land rules (views.landRuleTargets; asked by the lead on Dec 3, 2026, 2:23 PM MT, on the
// manager's BUILD-34 point 1 (b): "The budget reads the row's own numbers by name from the data").
// No number and no name is typed here: each expected one is read from the plan's own table as the data carries
// it (the plan tables) and from the words the view keeps.
import { describe, expect, it } from 'vitest';
import { landRuleTarget, planTable, settingNumber, views } from '../../src/data/index';
import type { LandRuleTargetName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';
import tablesProvenance from '../../src/data/provenance/plan-tables.json';

const prov = (viewsProvenance as unknown as { landRuleTargets: { file: string; line: number; headingLine: number; levelsLine: number; lowLevelsLine: number; reviewLine: number; how: string; rules: Record<string, { file: string; line: number }> } }).landRuleTargets;
const numbersIn = (raw: string): number[] => (raw.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const view = views.landRuleTargets;

/** The plan's table the view reads, found in the plan tables by its header line. */
function tableOfThePlan(): { header: string[]; rows: string[][]; rowLines: number[] } {
  const files = tablesProvenance as unknown as Record<string, { file: string; tables: Record<string, { headerLine: number; rowLines: number[] }> }>;
  const slug = Object.keys(files).find((k) => files[k]!.file === prov.file);
  expect(slug).toBeDefined();
  const id = Object.keys(files[slug!]!.tables).find((k) => files[slug!]!.tables[k]!.headerLine === prov.line);
  expect(id).toBeDefined();
  const table = (planTable(slug as Parameters<typeof planTable>[0]) as unknown as { tables: { id: string; header: string[]; rows: string[][] }[] }).tables.find((t) => t.id === id);
  expect(table).toBeDefined();
  return { header: table!.header, rows: table!.rows, rowLines: files[slug!]!.tables[id!]!.rowLines };
}

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the targets of the land rules', () => {
  it('gives every row of the plan\'s table its cap by the setting\'s name, its shares in percent as written and its starts a minute, with the row\'s line', () => {
    const table = tableOfThePlan();
    expect(view.order).toEqual(table.rows.map((r) => r[0]));
    view.order.forEach((rule, i) => {
      const t = landRuleTarget(rule), cells = table.rows[i]!;
      expect(t.rule).toBe(rule);
      expect(prov.rules[rule]!.line, rule).toBe(table.rowLines[i]);
      expect(cells[1], rule).toContain('`' + t.cap + '`');
      expect(numbersIn(cells[1]!.split('=')[1]!), rule).toEqual([settingNumber(t.cap)]);
      expect(t.shares.flatMap((s) => [s.min, s.max]), rule).toEqual(numbersIn(cells[2]!));
      expect(t.starts.flatMap((s) => [s.min, s.max]), rule).toEqual(numbersIn(cells[3]!));
      for (const s of [...t.shares, ...t.starts]) {
        expect(s.min, rule).toBeLessThanOrEqual(s.max);
        expect(numbersIn(s.raw), rule).toEqual([s.min, s.max]);
      }
      for (const s of t.shares) expect(cells[2], rule).toContain(`${s.min} to ${s.max}% of ${s.of}`);
    });
  }, READS_MADE_DATA_MS);

  it('gives the levels the table holds for, the cap of the levels under them, and the review\'s three numbers, each with the words read', () => {
    const table = tableOfThePlan();
    expect(numbersIn(table.header[1]!)).toEqual([view.levels.from, view.levels.to]);
    expect(numbersIn(view.levels.raw)).toEqual([view.levels.from, view.levels.to]);
    expect(numbersIn(view.lowLevels.raw)).toEqual([view.lowLevels.from, view.lowLevels.to]);
    expect(view.lowLevels.to + 1).toBe(view.levels.from);
    expect(view.lowLevels.cap).toBeGreaterThanOrEqual(1);
    // no rule's own cap is under the cap of the low levels
    for (const rule of view.order) expect(settingNumber(landRuleTarget(rule).cap), rule).toBeGreaterThanOrEqual(view.lowLevels.cap);
    const r = view.review;
    expect(numbersIn(r.acolyteFirstHookShare.raw)).toEqual([r.acolyteFirstHookShare.min, r.acolyteFirstHookShare.max]);
    expect(numbersIn(r.droughtS.raw)).toEqual([r.droughtS.value]);
    expect(numbersIn(r.sampleLevels.raw)).toEqual(r.sampleLevels.levels);
    for (const l of r.sampleLevels.levels) { expect(l).toBeGreaterThanOrEqual(view.levels.from); expect(l).toBeLessThanOrEqual(view.levels.to); }
    expect(prov.levelsLine).toBeLessThan(prov.line);
    expect(prov.reviewLine).toBeGreaterThan(prov.line);
    expect(prov.how.length).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('throws on a rule the table does not hold', () => {
    expect(() => landRuleTarget('no such rule of the plan' as LandRuleTargetName)).toThrow(/holds no rule/);
  }, READS_MADE_DATA_MS);
});
