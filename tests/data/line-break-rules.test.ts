// The two lists of the line rule (views.lineBreakRules; the lead's ruling of Dec 3, 2026, 1:58 PM MT: the 13
// little words and the 1 sentence key of the third screens agent's src/ui/line-break-rules.json move into the
// data by the data's maker). No word and no key is typed here: each is held against the view's own provenance
// and the text file's rows in the data.
import { describe, expect, it } from 'vitest';
import { strings, views } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';
import textProvenance from '../../src/data/provenance/text.json';

interface KeyProv { file: string; line: number; how: string }
const prov = (viewsProvenance as unknown as { lineBreakRules: {
  file: string; line: number; how: string; sha256: Record<string, string>;
  little: { file: string; line: number; asWritten: string[] };
  sentenceKeys: { file: string; markLine: number; mark: string; namedLine: number; named: string[]; withBlank: string[]; keys: Record<string, KeyProv> };
} }).lineBreakRules;
const rows = textProvenance as unknown as Record<string, { file: string; line: number; fills?: string }>;
const rules = views.lineBreakRules;
const plain = (words: string): string => words.replace(/\u2060/g, '').replace(/[ \u00a0]+/g, ' ').trim();

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the two lists of the line rule', () => {
  it('gives the little words of the record\'s own line, each once, lower case, in the order of the letters', () => {
    expect(rules.little.length).toBeGreaterThan(0);
    expect(rules.little).toEqual([...prov.little.asWritten].sort());
    expect(new Set(rules.little).size).toBe(rules.little.length);
    for (const w of rules.little) expect(w).toMatch(/^[a-z]+$/);
    expect(prov.little.line).toBeGreaterThan(0);
    expect(Object.keys(prov.sha256).sort()).toEqual([prov.little.file, prov.sentenceKeys.file].sort());
  }, READS_MADE_DATA_MS);

  it('gives the sentence keys: keys of the text file with words and no blank, each named by the record or marked in its row, or of the same words as one that is', () => {
    expect(rules.sentenceKeys.length).toBeGreaterThan(0);
    expect(rules.sentenceKeys).toEqual(Object.keys(prov.sentenceKeys.keys).sort());
    const marked = new Set<string>();
    for (const key of rules.sentenceKeys) {
      const words = strings[key];
      expect(words.length, key).toBeGreaterThan(0);
      expect(words, key).not.toContain('{');
      if ((rows[key]!.fills ?? '').includes(prov.sentenceKeys.mark) || prov.sentenceKeys.named.includes(key)) marked.add(plain(words));
    }
    expect(marked.size).toBeGreaterThan(0);
    for (const key of rules.sentenceKeys) expect(marked.has(plain(strings[key])), key).toBe(true);
    // no row of the text file that carries the mark is left out, but for a blank to fill
    for (const [key, row] of Object.entries(rows)) {
      if ((row.fills ?? '').includes(prov.sentenceKeys.mark)) expect(rules.sentenceKeys.includes(key as never) || prov.sentenceKeys.withBlank.includes(key), key).toBe(true);
    }
  }, READS_MADE_DATA_MS);
});
