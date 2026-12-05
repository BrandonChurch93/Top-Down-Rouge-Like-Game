// The words no line of the plan gives, laid by a ruling as marked picks (pipeline/words.picks.tsv; the first two
// by the lead's ruling of Dec 4, 2026, 2:58 PM MT, R119: the plate of a land that did not load, "The words are a
// working pick until Brandon's word; they go into the words' table"; taken as marked picks by the lead's word of
// 5:51 PM MT). They are strings of text.json beside the plan's and are read as every string is. No key and no
// word is typed here: both are the table's rows.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { strings } from '../../src/data/index';
import textProvenance from '../../src/data/provenance/text.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const TABLE = 'pipeline/words.picks.tsv';
const prov = textProvenance as unknown as Record<string, { file: string; line: number; source?: string; status?: string; pick?: string } | undefined>;
const held = strings as unknown as Record<string, string | undefined>;

describe('the words laid as marked picks', () => {
  const [head, ...rows] = readFileSync(new URL(`../../${TABLE}`, import.meta.url), 'utf8').split('\n').filter((l) => l !== '');
  it('are strings of the data, each with its row as its source and the mark of a pick', () => {
    expect(head!.split('\t').slice(0, 2)).toEqual(['key', 'words']);
    expect(rows.length).toBeGreaterThan(0);
    rows.forEach((row, i) => {
      const [key, words, source] = row.split('\t') as [string, string, string];
      expect(held[key], key).toBe(words);
      expect(prov[key], key).toMatchObject({ file: TABLE, line: i + 2, source: 'pick', pick: source });
      expect(prov[key]!.status!.startsWith('PICK'), key).toBe(true);
      expect(source.startsWith('PICK: '), key).toBe(true);
    });
  }, READS_CARRIED_FILES_MS);

  it('are the only strings that are not the plan\'s own', () => {
    const keys = new Set(rows.map((r) => r.split('\t')[0]));
    for (const [key, p] of Object.entries(prov)) {
      if (keys.has(key)) continue;
      expect(p!.source === 'pick' || p!.file === TABLE, key).toBe(false);
      expect(p!.file.startsWith('game-plan/'), key).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);
});
