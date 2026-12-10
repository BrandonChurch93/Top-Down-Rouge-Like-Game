// WHAT A STAT TAG OF A RELIC'S CARD IS FILLED WITH (views.relicTagFills).
//
// THE PLAN: game-plan/GAME-PLAN-text.md, "13. Relic cards": the column "Fills" of each tag's row names the
// setting in code marks and says how the blank is filled: "`relic_fletching` step, n = 1 at ranks 1, 3 and 5
// at start values", "`quiver_extra_hit_share` change from the rank before (new / old - 1): pct = 10 at rank 2,
// 9 at rank 4", or the setting alone for a tag with no blank. The cards find the value of a tag today by a
// marked pick of their own (src/ui/card-lines.ts, relicTags: "names the setting of each tag, the data holds no
// column for it"). This is that column, with the part of the setting each tag takes found by the plan's own
// figure and the step of every rank.
//
// WHAT IS ASKED, each reckoned here anew from the plan's line and the settings, by another road than the
// reader's:
//   1. every tag line of a relic's card has an entry and no other key has one; its words stand in the last
//      cell of the plan's own line; the setting it names opens that cell in code marks and is a setting;
//   2. a tag of a step: the steps are the differences of one part of the setting from rank to rank, they equal
//      the plan's figure at the ranks the cell names (every rank where it names none) and nothing at the
//      others, and no other part of the setting does;
//   3. a tag of a change: the steps are new / old - 1 of the setting as whole hundredths, equal to the plan's
//      figures at the ranks it names and nothing at the others;
//   4. the blank is a blank of the tag's own string; a tag with no blank has no steps;
//   5. the reader gives the step of a rank, null for a tag with no blank, and stops by name.
// No number and no word of the game is typed here: all are read from the plan's file and the made data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { relicTagStep, settings, strings, views } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Prov { file: string; line: number; column: string; tags: Record<string, { line: number }> }
const prov = (provenance as unknown as { relicTagFills: Prov }).relicTagFills;
const view = views.relicTagFills;
const tags = view.tags as Record<string, { relic: string; setting: string; how: string; blank: string | null; part: number | null; steps: number[] | null; raw: string }>;
const all = settings as unknown as Record<string, { kind: string; raw: unknown; value: unknown } | undefined>;
const plan = readFileSync(prov.file, 'utf8').split('\n');
const cellsOf = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());
const decimals = (raw: string): number => { const dot = raw.indexOf('.'); return dot < 0 ? 0 : raw.trim().length - dot - 1; };
const HUNDREDTHS = 100;
/** The figures a cell says, each with the ranks it names: "n = 1 at ranks 1, 3 and 5" or "10 at rank 2, 9 at rank 4". */
const saidOf = (raw: string, blank: string): { value: number; ranks: number[] }[] => {
  const tail = raw.slice(raw.indexOf(`${blank} = `) + `${blank} = `.length);
  const out: { value: number; ranks: number[] }[] = [];
  for (const m of tail.matchAll(/(\d+(?:\.\d+)?) at (ranks? \d+(?:, \d+(?! at))*(?: and \d+)?|start values)/g)) {
    out.push({ value: Number(m[1]), ranks: m[2]!.startsWith('rank') ? [...m[2]!.matchAll(/\d+/g)].map((d) => Number(d[0])) : [] });
  }
  return out;
};
const wanted = (said: { value: number; ranks: number[] }[], ranks: number): number[] =>
  Array.from({ length: ranks }, (_, i) => said.find((s) => s.ranks.length === 0 || s.ranks.includes(i + 1))?.value ?? 0);

describe('what a stat tag of a relic is filled with (views.relicTagFills)', () => {
  it('holds an entry for every tag line of a relic and no other, each on the plan\'s own line with its setting in code marks', () => {
    const lines = view.order.flatMap((id) => views.relicCardLines.relics[id].lines as string[]);
    expect(Object.keys(tags).sort()).toEqual([...lines].sort());
    expect(lines.length).toBeGreaterThan(view.order.length);
    expect(view.order).toEqual(views.relicCardLines.order);
    const header = cellsOf(plan[prov.line - 1]!);
    expect(plan[prov.line]!.startsWith('|---'), 'the line under the header').toBe(true);
    expect((plan[prov.line - 2] ?? '').startsWith('|')).toBe(false);
    for (const key of lines) expect(plan.slice(prov.line - 1, prov.tags[key]!.line).every((l) => l.startsWith('|')), key).toBe(true);
    expect(header.at(-1)).toBe(prov.column);
    for (const key of lines) {
      const tag = tags[key]!, cells = cellsOf(plan[prov.tags[key]!.line - 1]!);
      expect(cells[0], key).toBe(`\`${key}\``);
      expect(cells.at(-1), key).toBe(tag.raw);
      expect(tag.raw.startsWith(`\`${tag.setting}\``), key).toBe(true);
      expect(all[tag.setting], key).toBeDefined();
      expect(views.relicCardLines.relics[tag.relic as keyof typeof views.relicCardLines.relics].lines, key).toContain(key);
    }
  }, READS_MADE_DATA_MS);

  it('a tag of a step takes the one part of its setting whose steps are the plan\'s figure at the ranks the cell names', () => {
    const steps = Object.entries(tags).filter(([, t]) => t.how === 'step');
    expect(steps.length).toBeGreaterThan(0);
    let several = 0;
    for (const [key, tag] of steps) {
      const setting = all[tag.setting]!;
      expect(setting.kind, key).toBe('columns');
      const raw = setting.raw as Record<string, string>, columns = Object.keys(raw);
      const parts = columns.map((c) => raw[c]!.split('/').map((p) => p.trim()));
      const count = parts[0]!.length;
      if (count > 1) several++;
      const stepsOf = (at: number): number[] => parts.map((p, i) => {
        const now = p[at]!, old = i === 0 ? '0' : parts[i - 1]![at]!;
        return Number((Number(now) - Number(old)).toFixed(Math.max(decimals(now), decimals(old))));
      });
      const want = wanted(saidOf(tag.raw, tag.blank!), columns.length);
      expect(want.some((v) => v !== 0), key).toBe(true);
      const fit = Array.from({ length: count }, (_, i) => i).filter((i) => JSON.stringify(stepsOf(i)) === JSON.stringify(want));
      expect(fit, key).toEqual([tag.part]);
      expect(tag.steps, key).toEqual(want);
    }
    // the choice of a part is a real one: a setting holds several
    expect(several).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('a tag of a change holds new / old - 1 of its setting in whole hundredths, the plan\'s figures at the ranks it names', () => {
    const changes = Object.entries(tags).filter(([, t]) => t.how === 'change');
    expect(changes.length).toBeGreaterThan(0);
    for (const [key, tag] of changes) {
      const list = all[tag.setting]!.value as number[];
      const want = wanted(saidOf(tag.raw, tag.blank!), list.length);
      expect(want.some((v) => v !== 0), key).toBe(true);
      expect(want[0], key).toBe(0);
      const reckoned = list.map((v, i) => (i === 0 ? 0 : Math.round((v / list[i - 1]! - 1) * HUNDREDTHS)));
      expect(reckoned, key).toEqual(want);
      expect(tag.steps, key).toEqual(want);
      expect(tag.part, key).toBeNull();
    }
  }, READS_MADE_DATA_MS);

  it('the blank is a blank of the tag\'s own string, and a tag with no blank has no steps', () => {
    const texts = strings as unknown as Record<string, string>;
    let plain = 0;
    for (const [key, tag] of Object.entries(tags)) {
      const blanks = [...texts[key]!.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
      if (tag.blank === null) {
        plain++;
        expect(blanks, key).toEqual([]);
        expect(tag.steps, key).toBeNull();
        expect(tag.how, key).toBe('named');
        expect(tag.raw, key).toBe(`\`${tag.setting}\``);
      } else {
        expect(blanks, key).toEqual([tag.blank]);
        expect(tag.steps!.length, key).toBe(view.ranks);
      }
    }
    expect(plain).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('the reader gives the step of a rank, null for a tag with no blank, and stops by name', () => {
    for (const [key, tag] of Object.entries(tags)) {
      for (let rank = 1; rank <= view.ranks; rank++) expect(relicTagStep(key, rank), `${key} ${rank}`).toBe(tag.steps === null ? null : tag.steps[rank - 1]);
      expect(() => relicTagStep(key, 0), key).toThrow(/rank/);
      expect(() => relicTagStep(key, view.ranks + 1), key).toThrow(/rank/);
    }
    expect(() => relicTagStep(Object.keys(tags).join(''), 1)).toThrow(/no tag/);
  }, READS_MADE_DATA_MS);
});
