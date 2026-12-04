// What a key of a composed element stands at when the element does not give it (views.composeDefaults; asked by the
// screens and app agent on Dec 3, 2026, 12:37 PM MT, by the lead's ruling of 12:29 PM MT): a word's line height.
// No number is typed here: each expected one is read from the schema's own two lines, kept whole in the view.
import { describe, expect, it } from 'vitest';
import { composeDefault, views } from '../../src/data/index';
import type { ComposeDefaultKey } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';
import manifest from '../../src/data/MANIFEST.json';

const prov = (viewsProvenance as unknown as { composeDefaults: { file: string; line: number; where: string; sha256: Record<string, string>; keys: Record<string, { file: string; line: number; alsoLine: number; how: string }> } }).composeDefaults;
const numbersIn = (text: string): number[] => [...text.matchAll(/(?<![\d.])\d+(?:\.\d+)?(?!\.?\d)/g)].map((m) => Number(m[0]));

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the defaults of the keys of a composed element', () => {
  const keys = views.composeDefaults.order;
  it('gives each key the one number of its row of the schema, the same number as the schema\'s other line', () => {
    expect(keys.length).toBeGreaterThan(0);
    expect(Object.keys(views.composeDefaults.defaults).sort()).toEqual([...keys].sort());
    for (const key of keys) {
      const d = views.composeDefaults.defaults[key];
      expect(numbersIn(d.raw), key).toEqual([composeDefault(key)]);
      expect(numbersIn(d.alsoRaw), key).toContain(composeDefault(key));
      expect(d.value, key).toBe(composeDefault(key));
      expect(composeDefault(key), key).toBeGreaterThan(0);
    }
  }, READS_MADE_DATA_MS);
  it('names the schema\'s file and the two lines of each key, and the file is a source of the data set', () => {
    const sources = manifest.sources as Record<string, { sha256: string }>;
    expect(Object.keys(prov.keys).sort()).toEqual([...keys].sort());
    for (const key of keys) {
      const at = prov.keys[key]!;
      expect(at.line, key).toBeGreaterThan(0);
      expect(at.alsoLine, key).toBeGreaterThan(0);
      expect(at.alsoLine, key).not.toBe(at.line);
      expect(at.how, key).toContain('`' + key + '`');
      expect(sources[at.file]?.sha256, key).toMatch(/^[0-9a-f]{64}$/);
      expect(prov.sha256[at.file], key).toBe(sources[at.file]!.sha256);
    }
    expect(prov.file).toBe(prov.keys[keys[0]!]!.file);
    expect(prov.line).toBe(prov.keys[keys[0]!]!.line);
  }, READS_MADE_DATA_MS);
  it('stops by name for a key the schema gives no default for', () => {
    expect(() => composeDefault('of_no_schema' as ComposeDefaultKey)).toThrow(/no default for the key of_no_schema/);
  }, READS_MADE_DATA_MS);
});
