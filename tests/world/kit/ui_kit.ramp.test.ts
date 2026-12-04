// A fill drawn by code as a ramp (the lead's order of Dec 3, 2026, 1:31 PM MT): the screens' reader
// (src/ui/kit-register.ts `codeFaultOf`) types no number of the compose tool, so every such row of the register
// gives `gloss_strength`, and where that is above 0 `gloss_h` and `gloss_at`. Where the record's row names none
// (bar.fill.gold), the numbers are the compose tool's own, read from its text by `--take` and held here against
// that text. No number of a gloss is typed in this file.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COMPOSE, GLOSS, ROOT, SRC, build, glossOfTool, rampFaultsOf } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

type Ramp = Record<string, unknown> & { kind?: string; gloss_strength?: number; gloss_h?: number; gloss_at?: number; gloss_from?: { file: string; blob: string; lines: [number, number]; names: string[] } };

const made = build(ROOT);
const byCode = (made.register as { by_code: Record<string, Ramp> }).by_code;
const ramps = Object.entries(byCode).filter(([, row]) => row.kind === 'ramp');
const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, Ramp>;
const isShare = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
/** The compose tool's text by the blob a row names: the same text, whatever main holds now. */
function toolText(blob: string): string {
  const got = spawnSync('git', ['-C', ROOT, 'cat-file', 'blob', blob], { encoding: 'utf8', maxBuffer: 1 << 28 });
  expect(got.status, `git cat-file blob ${blob}: ${got.stderr}`).toBe(0);
  return got.stdout;
}

describe('a fill drawn by code as a ramp', { timeout: READS_MS }, () => {
  it('gives gloss_strength in every row, and gloss_h and gloss_at where the strength is above 0', () => {
    expect(made.faults).toEqual([]);
    expect(ramps.length).toBeGreaterThan(0);
    expect(rampFaultsOf(byCode)).toEqual([]);
    for (const [name, row] of ramps) {
      expect(isShare(row.gloss_strength), `${name}: gloss_strength`).toBe(true);
      if ((row.gloss_strength as number) > 0) for (const f of GLOSS.slice(1)) expect(isShare(row[f]), `${name}: ${f}`).toBe(true);
    }
    // The row the order names is among them, and still marked as the record's proposal.
    expect(ramps.map(([name]) => name)).toContain('bar.fill.gold');
    expect(typeof byCode['bar.fill.gold']!.proposal).toBe('string');
  });

  it('RED CONTROL: a ramp with no gloss_strength, and a ramp with a gloss and no gloss_h or gloss_at, are faults by name', () => {
    const [name, row] = ramps.find(([, r]) => (r.gloss_strength as number) > 0)!;
    const { gloss_strength: _s, ...bare } = row;
    expect(rampFaultsOf({ ...byCode, [name]: bare })).toEqual([`${name}: a ramp with no gloss_strength (0: no gloss)`]);
    expect(rampFaultsOf({ ...byCode, [name]: { ...row, gloss_strength: 'strong' } })).toEqual([`${name}: a ramp with no gloss_strength (0: no gloss)`]);
    for (const f of GLOSS.slice(1)) {
      const { [f]: _f, ...less } = row;
      expect(rampFaultsOf({ ...byCode, [name]: less })).toEqual([`${name}: a ramp with a gloss and no ${f}`]);
    }
    // A ramp with no gloss needs neither; a row of another kind is not asked.
    const { gloss_h: _h, gloss_at: _a, ...flat } = row;
    expect(rampFaultsOf({ [name]: { ...flat, gloss_strength: 0 }, other: { kind: 'dashed' } })).toEqual([]);
  });

  it('where the record names none, carries the compose tool\'s own numbers, read from the text the row names', () => {
    const filled = Object.entries(kit).filter(([, row]) => row.kind === 'ramp' && row.gloss_from !== undefined);
    expect(filled.map(([name]) => name)).toContain('bar.fill.gold');
    for (const [name, row] of filled) {
      const from = row.gloss_from!;
      expect(from.file, name).toBe(COMPOSE);
      expect(from.names.length, name).toBeGreaterThan(0);
      const here = join(ROOT, COMPOSE);
      const tool = glossOfTool(toolText(from.blob));
      expect(tool.lines, name).toEqual(from.lines);
      for (const f of from.names) {
        expect(GLOSS, name).toContain(f);
        expect(row[f], `${name}: ${f}`).toBe(tool.values[f]);
        expect(byCode[name]![f], `${name}: ${f} in the register`).toBe(tool.values[f]);
      }
      // Where the tool is checked out, the tree's text says the same of what the row carries.
      if (existsSync(here)) { const now = glossOfTool(readFileSync(here, 'utf8')); for (const f of from.names) expect(now.values[f], `${name}: ${f} in the tree`).toBe(row[f]); }
    }
    // A number the record's own row gives is the record's: such a row names no place of the tool for it.
    for (const [name, row] of Object.entries(kit)) if (row.kind === 'ramp' && row.gloss_from === undefined) expect(rampFaultsOf({ [name]: row }), name).toEqual([]);
  });

  it('RED CONTROL: the tool\'s text with two values for one name, or with none, is refused', () => {
    const text = (strength: string, again: string) => ['    def ramp_rows(self, pid, n):', `        a = e.get('gloss_strength', ${strength}) * e.get('gloss_h', 0.5) * e.get('gloss_at', 0.5)`, `        b = e.get('gloss_strength', ${again})`, '        return a', '', '    def ramp(self):', '        return 0'].join('\n');
    expect(glossOfTool(text('0.5', '0.5'))).toEqual({ values: { gloss_strength: 0.5, gloss_h: 0.5, gloss_at: 0.5 }, lines: [1, 4] });
    expect(() => glossOfTool(text('0.5', '0.25'))).toThrow(/gloss_strength no one value/);
    expect(() => glossOfTool(text('0.5', '0.5').replace(/e\.get\('gloss_at', 0\.5\)/, '1'))).toThrow(/gloss_at no one value/);
    expect(() => glossOfTool('def other():\n    return 0')).toThrow(/no ramp_rows/);
  });
});
