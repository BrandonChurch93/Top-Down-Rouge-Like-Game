// S0 of work/PHASE-1-MAP.md, 3.8: every row of the tick table of game-plan/BALANCE-feel.md, section 7, gives
// its tick count by the LR86 rule. Every expected number is read from the data (src/data/plan-tables/, with
// the row lines of src/data/provenance/), none is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settings } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { maxStepsPerFrame, stepHz, stepSeconds, ticksAtRate, ticksOf, ticksOfMs } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const DATA = join(import.meta.dirname, '..', '..', '..', 'src', 'data');
const read = (rel: string) => JSON.parse(readFileSync(join(DATA, rel), 'utf8'));

interface Table { header: string[]; id: string; rows: string[][]; section: string[] }
const feel = read('plan-tables/BALANCE-feel.json') as { file: string; tables: Table[] };
const provenance = read('provenance/plan-tables.json') as Record<string, { tables: Record<string, { headerLine: number; rowLines: number[] }> }>;
const settingRows = read('provenance/settings.json') as Record<string, { columns?: Record<string, string>; file: string; line: number; overridden?: { plan_value: string } }>;

/**
 * The PLAN's own number of a setting. The tick table is the plan's (the lead's ruling of Dec 3, 2026,
 * 11:41 PM MT), so a row of it that names a setting is held to what the plan writes of that setting, not to
 * what a row of pipeline/OVERRIDES.tsv has since made of it: where the name has such a row, its record
 * (src/data/provenance/settings.json, `overridden.plan_value`) keeps the plan's number; where it has none
 * the setting's value IS the plan's.
 */
function planNumber(name: SettingName): number | null {
  const setting = settings[name];
  if (!setting || typeof setting.value !== 'number') return null;
  const over = settingRows[name]?.overridden;
  return over ? Number(over.plan_value) : setting.value;
}

const tickTables = feel.tables.filter((t) => t.header.some((h) => h.includes('T_ms')) && t.header.some((h) => h.includes('Exact ticks')));
const table = tickTables[0]!;
const col = (name: string) => table.header.findIndex((h) => h.includes(name));
const MS = col('T_ms');
const TICKS = col('Exact ticks');
const LENGTH = col('Effective duration');
const LABEL = col('Authored timing');

describe('the tick table of BALANCE-feel.md, section 7, by the rule of LR86', () => {
  it('is found once in the data, in the section of the clock, with every row of the plan', () => {
    expect(tickTables.length).toBe(1);
    expect(table.section.some((s) => s.includes('The clock of the simulation'))).toBe(true);
    const lines = provenance['BALANCE-feel']!.tables[table.id]!;
    expect(table.rows.length).toBe(lines.rowLines.length);
    expect(table.rows.length).toBeGreaterThan(0);
    expect([MS, TICKS, LENGTH, LABEL].every((i) => i >= 0)).toBe(true);
  });

  it("the table's rate is the setting sim_step_hz", () => {
    const rate = /`(\d+) Hz`/.exec(table.header[TICKS]!);
    expect(rate).not.toBeNull();
    expect(stepHz()).toBe(Number(rate![1]));
  });

  for (const row of table.rows) {
    const label = row[LABEL]!;
    const ms = Number(row[MS]);
    const ticks = Number(row[TICKS]);
    it(`${label}: ${row[MS]} ms is ${row[TICKS]} ticks`, () => {
      expect(Number.isInteger(ms) && Number.isInteger(ticks)).toBe(true);
      // From whole thousandths.
      expect(ticksOfMs(ms)).toBe(ticks);
      // From the seconds the row's own label writes.
      const written = /`(\d+(?:\.\d+)?) s`/.exec(label);
      expect(written).not.toBeNull();
      expect(ticksOf(Number(written![1]))).toBe(ticks);
      // The row's whole thousandths are the written seconds (1000 thousandths to a second: a unit, no game number).
      expect(Math.round(Number(written![1]) * 1000)).toBe(ms);
      // The length the row gives is the ticks at the step's length.
      expect((ticks * stepSeconds()).toFixed(row[LENGTH]!.split('.')[1]!.length)).toBe(row[LENGTH]);
      // Where the row names settings, the plan's own number of each gives the same count.
      for (const m of label.matchAll(/`([a-z][a-z0-9_.]*)`/g)) {
        const inPlan = planNumber(m[1] as SettingName);
        if (inPlan !== null) expect(ticksOf(inPlan), m[1]).toBe(ticks);
      }
    });
  }

  const named = table.rows.flatMap((row) => [...row[LABEL]!.matchAll(/`([a-z][a-z0-9_.]*)`/g)].map((m) => m[1] as SettingName));

  it('at least one row is checked against a setting of the data', () => {
    expect(named.filter((n) => planNumber(n) !== null).length).toBeGreaterThan(0);
  });

  it("where a named setting has a row of the overrides, the plan's number its record keeps is the seconds the table's row writes", () => {
    // No such row on a tree is no fault: the loop is then empty and every row above was held to the setting itself.
    for (const name of named) {
      const over = settingRows[name]?.overridden;
      if (!over || planNumber(name) === null) continue;
      const row = table.rows.find((r) => r[LABEL]!.includes('`' + name + '`'))!;
      const written = /`(\d+(?:\.\d+)?) s`/.exec(row[LABEL]!);
      expect(Number(over.plan_value), name).toBe(Number(written![1]));
    }
  });

  it('a timer is never shorter than written, and a whole step is never a tick longer', () => {
    const hz = stepHz();
    for (const row of table.rows) {
      const ms = Number(row[MS]);
      const ticks = ticksOfMs(ms);
      expect(ticks * 1000).toBeGreaterThanOrEqual(ms * hz);
      expect((ticks - 1) * 1000).toBeLessThan(ms * hz);
    }
    // A whole count of ticks, written as seconds with the machine's fractions, is that count or one more
    // (the seconds are first brought to whole thousandths), never fewer.
    for (let n = 0; n <= hz * 2; n++) {
      expect(ticksAtRate(n / hz, hz)).toBeGreaterThanOrEqual(n);
      expect(ticksAtRate(n / hz, hz)).toBeLessThanOrEqual(n + 1);
    }
  });

  it('refuses a length that is under zero or no number', () => {
    expect(() => ticksOf(-1)).toThrow();
    expect(() => ticksOf(Number.NaN)).toThrow();
    expect(() => ticksOfMs(0.5)).toThrow();
  });
});

describe('the most ticks a picture may run (ruling O9)', () => {
  it('is sim_max_frame_dt_s times sim_step_hz, and equals the count the note of that row states', () => {
    const row = settingRows['sim_max_frame_dt_s']!;
    const note = Object.values(row.columns ?? {}).join(' ');
    const stated = /caps at (\d+) ticks/.exec(note);
    expect(stated).not.toBeNull();
    expect(maxStepsPerFrame()).toBe(Number(stated![1]));
    expect(maxStepsPerFrame()).toBe(ticksOf(settings.sim_max_frame_dt_s.value as number));
  });
});
