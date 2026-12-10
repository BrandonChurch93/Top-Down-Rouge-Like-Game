// The look of the touch stick: its ring and its knob (game-plan/BALANCE-feel.md, the two lines that open
// "Look of the stick", LR245, a PROPOSAL of the plan): the numbers of those two lines as values of the plan's
// prose, read by proseNumber(name). Asked by the apps builder (mail of Dec 5, 2026, 7:52 PM MT) for his row of
// T50, the stick drawn by code. The plan gives these numbers no names; the names are the where file's
// (pipeline/views.where.tsv). No name and no number is typed here: the values are found by the plan's own line
// (the line a value was read from opens with the plan's words for the look of the stick), and each number is
// read again from the plan's line by this file's own reading.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const FEEL = 'game-plan/BALANCE-feel.md';
const OPENS = /^- Look of the stick, ([a-z]+) \(/; // the plan's own opening of the two lines, with the part's word
const lines = readFileSync(new URL(`../../${FEEL}`, import.meta.url), 'utf8').split('\n');
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string }> } }).prose.values;
// the lines of the look, by the part each names (ring, knob), and the values read from each
const lookLines = lines.map((text, i) => ({ text, line: i + 1, part: OPENS.exec(text)?.[1] })).filter((l) => l.part !== undefined);
const namesAt = (line: number): string[] => Object.keys(prov).filter((n) => prov[n]!.file === FEEL && prov[n]!.line === line);
const numbersOf = (text: string): number[] => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const byNumber = (a: number, b: number): number => a - b;
// the sizes of the stick, as the look's own line names them in code marks, in the order it gives the diameters
const sizes = lookLines.flatMap((l) => [...l.text.matchAll(/`([a-z]+)`/g)].map((m) => m[1]!));
// the units a name's last word says: the data's own way (`_pt`, `_pct`)
const UNIT_OF_LAST: Record<string, string> = { pt: 'pt', pct: '%' };
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_THE_PLAN_MS = 60_000;

describe('the look of the touch stick: the numbers of its ring and its knob as values of the prose', () => {
  it('finds the plan\'s lines of the look, one a part, and values read from each', () => {
    expect(lookLines.length, `${FEEL}: lines that open "Look of the stick"`).toBeGreaterThan(1);
    expect(new Set(lookLines.map((l) => l.part)).size).toBe(lookLines.length);
    for (const l of lookLines) expect(namesAt(l.line).length, `${FEEL} l.${l.line} (${l.part}): values read from it`).toBeGreaterThan(0);
  }, READS_THE_PLAN_MS);

  it('holds every number the plan\'s words of each line write, each as one value named for its part and its unit', () => {
    expect(lookLines.length).toBeGreaterThan(1);
    for (const l of lookLines) {
      const names = namesAt(l.line);
      expect(names.length, l.part).toBeGreaterThan(0);
      const words = new Set(names.map((n) => prov[n]!.words));
      expect(words.size, `${l.part}: one sentence of the line holds its numbers`).toBe(1);
      const sentence = [...words][0]!;
      expect(l.text.includes(sentence), `${FEEL} l.${l.line}`).toBe(true);
      // every number of the sentence is held, once, and nothing else
      expect(names.map((n) => prose[n]!.value!).sort(byNumber), l.part).toEqual(numbersOf(sentence).sort(byNumber));
      for (const name of names) {
        const held = prose[name]!;
        expect(held.values, name).toBeUndefined();
        expect(proseNumber(name as ProseValueName), name).toBe(held.value);
        expect(held.value!, name).toBeGreaterThan(0);
        expect(prov[name]!.how, name).toContain('pipeline/views.where.tsv');
        // the name says the part of its line, and its last word says the unit the plan writes
        expect(name.split('_'), name).toContain(l.part);
        expect(UNIT_OF_LAST[name.split('_').pop()!], `${name}: the plan writes "${held.unit}"`).toBe(held.unit);
      }
    }
  }, READS_THE_PLAN_MS);

  it('holds a diameter of the ring and of the knob for each size the plan names, the knob\'s the share of the ring\'s that its line says', () => {
    expect(sizes.length).toBeGreaterThan(1);
    expect(lookLines.length).toBeGreaterThan(1);
    // for each line, the value named for each size
    const bySize = lookLines.map((l) => sizes.map((size) => {
      const named = namesAt(l.line).filter((n) => n.split('_').includes(size));
      expect(named, `${l.part}: one value for the size ${size}`).toHaveLength(1);
      return prose[named[0]!]!.value!;
    }));
    for (const row of bySize) {
      // a larger size is a larger diameter
      expect([...row].sort(byNumber), 'the diameters rise with the size').toEqual(row);
      expect(new Set(row).size).toBe(row.length);
    }
    // the line whose diameters are the smaller is the part drawn inside the other; one percent of that line gives,
    // of the other's diameter and rounded to a whole point, its own diameter at every size
    const [inner, outer] = bySize[0]![0]! < bySize[1]![0]! ? [0, 1] : [1, 0];
    const shares = namesAt(lookLines[inner]!.line).filter((n) => prose[n]!.unit === '%')
      .filter((n) => sizes.every((_, i) => Math.round(bySize[outer]![i]! * prose[n]!.value! / 100) === bySize[inner]![i]));
    expect(shares, `${lookLines[inner]!.part}: the one share of the ${lookLines[outer]!.part}'s diameter`).toHaveLength(1);
  }, READS_THE_PLAN_MS);
});
