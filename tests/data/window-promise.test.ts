// What is promised on a touch window, as code reads it from src/data/ui/rules.json. Every expected value is
// read from the made data's provenance (the plan's own words); none is typed here.
import { describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import provenance from '../../src/data/provenance/ui.json';

type Added = { file: string; line: number; words: string; raw: string };
const added = (provenance as unknown as { rules: { added: { note: string; values: Record<string, Added> } } }).rules.added;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('what is promised on a touch window', () => {
  it('holds each added number under window_rule as the plan\'s words give it, with its file and line', () => {
    const rule = rules.window_rule as unknown as Record<string, unknown>;
    const names = Object.keys(added.values);
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) {
      const p = added.values[n]!;
      const [group, key] = n.split('.');
      expect(group).toBe('window_rule');
      expect(typeof rule[key!], n).toBe('number');
      expect(rule[key!], n).toBe(Number(p.raw));
      expect(p.words, n).toContain(p.raw);
      expect(p.file.length, n).toBeGreaterThan(0);
      expect(p.line, n).toBeGreaterThan(0);
    }
    const note = (rules as unknown as Record<string, unknown>)[added.note];
    expect(typeof note).toBe('string');
    expect(note as string).toContain(added.values[names[0]!]!.words);
  }, READS_MADE_DATA_MS);

  it('keeps the window rule the composed rules gave beside it', () => {
    expect(typeof rules.window_rule.ipad_from).toBe('number');
    expect(typeof rules.window_rule.s_max_touch).toBe('number');
    expect(typeof rules.window_rule.phone_from).toBe('number');
  }, READS_MADE_DATA_MS);
});
