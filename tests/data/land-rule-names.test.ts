// The name of a land's rule, by land: the text key that fills the blank of "Land rule: {rule}"
// (views.landRuleNames, reader landRuleNameKey(land)). The plan gives the fill in the row of the blank in its
// table of blanks (game-plan/GAME-PLAN-text.md): a run of keys in code marks, a key a land. The Land view's
// binder showed no featured event on a land-rule level because "no view of the data gives" the rule's name
// (src/ui/binders/land_view.ts, its marked pick (2)); here the name has a view. Every expected value is read
// from the made data, its record and the plan's own line; none is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { landRuleNameKey, levels as lands, placeholders, strings, views } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';
import textProvenance from '../../src/data/provenance/text.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and a
// file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

interface Record_ { file: string; line: number; how: string; words: string; keys: Record<string, { file: string; line: number }> }
const prov = (viewsProvenance as unknown as { landRuleNames: Record_ }).landRuleNames;
const fills = textProvenance as unknown as Record<string, { fills?: string } | undefined>;
const view = views.landRuleNames;
const lineOf = (file: string, line: number): string => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n')[line - 1]!;

describe('the name of a land\'s rule, by land', () => {
  it('stands on the row of its blank in the plan\'s table of blanks, a key a land, each a string of the text', () => {
    const line = lineOf(prov.file, prov.line);
    expect(line.startsWith('| `{' + view.blank + '}` |'), 'the row of the blank').toBe(true);
    expect(line.includes(view.run), 'the run of keys as the cell writes it').toBe(true);
    expect(Object.hasOwn(placeholders, view.blank), 'a blank of the text').toBe(true);
    expect(view.order.length).toBeGreaterThan(1);
    for (const code of view.order) {
      const key = landRuleNameKey(code);
      expect(key, code).toBe(view.byLand[code]!.key);
      expect(strings[key!], code).toBeTruthy();
      expect(lineOf(prov.keys[code]!.file, prov.keys[code]!.line).includes('`' + key + '`'), code).toBe(true);
    }
    console.log(`land rule names: ${view.order.map((c) => `${c} ${strings[landRuleNameKey(c)!]}`).join(', ')} (${prov.file} line ${prov.line})`);
  }, READS_MADE_DATA_MS);

  it('names every land of the plan: a key, or none for a land the row leaves out; another code throws', () => {
    const codes = lands.map((l) => l.code!);
    expect([...view.order, ...view.without].sort()).toEqual([...codes].sort());
    for (const code of view.without) expect(landRuleNameKey(code), code).toBeNull();
    expect(() => landRuleNameKey(codes.join('+'))).toThrow();
  }, READS_MADE_DATA_MS);

  it('fills the blank where the plan\'s strings hold it: the longest value the plan names is one of the names, and the lands a string\'s own row names are the lands of the view', () => {
    const names = view.order.map((c) => strings[landRuleNameKey(c)!]);
    expect(names, 'the plan\'s named longest').toContain(placeholders[view.blank]!.longest);
    const holders = (Object.keys(strings) as (keyof typeof strings)[]).filter((k) => strings[k].includes('{' + view.blank + '}'));
    expect(holders.length).toBeGreaterThan(0);
    for (const k of holders) {
      // "Levels 2 and 3 in LA2 to LA8": the codes the row of the string names are the first and the last of the view
      const said = [...(fills[k]?.fills ?? '').matchAll(/\b[A-Z]+\d+\b/g)].map((m) => m[0]).filter((c) => lands.some((l) => l.code === c));
      expect(said, k).toEqual([view.order[0], view.order.at(-1)]);
    }
  }, READS_MADE_DATA_MS);
});
