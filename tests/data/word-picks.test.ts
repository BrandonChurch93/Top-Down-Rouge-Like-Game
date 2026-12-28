// The words no line of the plan gives, laid by a ruling as marked picks (pipeline/words.picks.tsv; the first two
// by the lead's ruling of Dec 4, 2026, 2:58 PM MT, R119: the plate of a land that did not load, "The words are a
// working pick until Brandon's word; they go into the words' table"; taken as marked picks by the lead's word of
// 5:51 PM MT). They are strings of text.json beside the plan's and are read as every string is. No key and no
// word is typed here: both are the table's rows.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { strings } from '../../src/data/index';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';
import viewsProvenance from '../../src/data/provenance/views.json';
import { views } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const TABLE = 'pipeline/words.picks.tsv';
const prov = textProvenance as unknown as Record<string, { file: string; line: number; source?: string; status?: string; fills?: string; pick?: string; filledFrom?: string; blanks?: { name: string; longest: string; file: string; line: number }[] } | undefined>;
const held = strings as unknown as Record<string, string | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');

describe('the words laid as marked picks', () => {
  const [head, ...rows] = readFileSync(new URL(`../../${TABLE}`, import.meta.url), 'utf8').split('\n').filter((l) => l !== '');
  it('are strings of the data, each with its row as its source and the mark of a pick', () => {
    expect(head!.split('\t')).toEqual(['key', 'words', 'fills', 'source']);
    expect(rows.length).toBeGreaterThan(0);
    rows.forEach((row, i) => {
      const [key, words, fills, source] = row.split('\t') as [string, string, string, string];
      expect(held[key], key).toBe(words);
      expect(prov[key], key).toMatchObject({ file: TABLE, line: i + 2, source: 'pick', fills, pick: source });
      expect(prov[key]!.status!.startsWith('PICK'), key).toBe(true);
      expect(source.startsWith('PICK: '), key).toBe(true);
    });
  }, READS_CARRIED_FILES_MS);

  it('start each sentence on a line where the row\'s cell fills holds the record\'s mark of the sentence lines', () => {
    const rule = (viewsProvenance as unknown as { lineBreakRules: { sentenceKeys: { mark: string; keys: Record<string, { file: string; line: number } | undefined> } } }).lineBreakRules.sentenceKeys;
    const sentenceKeys = views.lineBreakRules.sentenceKeys as readonly string[];
    rows.forEach((row, i) => {
      const [key, , fills] = row.split('\t') as [string, string, string];
      if (!fills.includes(rule.mark)) return;
      expect(sentenceKeys, key).toContain(key);
      expect(rule.keys[key], key).toMatchObject({ file: TABLE, line: i + 2 });
    });
    // every sentence key that the plan's own rows do not mark is a row of the table
    for (const key of sentenceKeys) if (!prov[key]!.file.startsWith('game-plan/')) expect(rows.some((r) => r.split('\t')[0] === key && r.split('\t')[2]!.includes(rule.mark)), key).toBe(true);
  }, READS_CARRIED_FILES_MS);

  it('hold no blank but the plan\'s own: each blank of a pick\'s words is a row of the text file\'s table of blanks, in its plain form, named in code marks by the row\'s cell fills, with the plan\'s longest value', () => {
    const blanks = (textData as unknown as { placeholders: Record<string, { longest: string } | undefined> }).placeholders;
    rows.forEach((row) => {
      const [key, words, fills] = row.split('\t') as [string, string, string];
      const names = [...words.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]!);
      // no bracket stands outside a plain blank
      expect(/[{}]/.test(words.replace(/\{[a-z_]+\}/g, '')), `${key}: ${words}`).toBe(false);
      expect(prov[key]!.blanks ?? [], key).toHaveLength(names.length);
      names.forEach((n, i) => {
        const at = prov[`{${n}}`];
        expect(blanks[n], `${key}: {${n}} in the data's blanks`).toBeDefined();
        expect(at?.file.startsWith('game-plan/'), `${key}: {${n}} is a row of the plan`).toBe(true);
        expect(prov[key]!.blanks![i], key).toEqual({ name: n, longest: blanks[n]!.longest, file: at!.file, line: at!.line });
        expect(lines(at!.file)[at!.line - 1], `${at!.file} line ${at!.line}`).toContain(`\`{${n}}\``);
        expect(fills, `${key}: the cell fills says what fills {${n}}`).toContain(`\`{${n}}\``);
      });
    });
  }, READS_CARRIED_FILES_MS);

  it('are the only strings that are neither the plan\'s own nor a word an addendum of the kit lays', () => {
    const keys = new Set(rows.map((r) => r.split('\t')[0]));
    for (const [key, p] of Object.entries(prov)) {
      if (keys.has(key)) continue;
      expect(p!.source === 'pick' || p!.file === TABLE, key).toBe(false);
      // a word an addendum lays (pipeline/addenda-words.where.tsv; tests/data/addenda-words.test.ts holds each to
      // its addendum's own row) is no pick: its source says so and its file is the addendum's
      if (p!.source === 'addendum') expect(p!.file.startsWith('kit/addenda/'), key).toBe(true);
      else expect(p!.file.startsWith('game-plan/'), key).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);
});
