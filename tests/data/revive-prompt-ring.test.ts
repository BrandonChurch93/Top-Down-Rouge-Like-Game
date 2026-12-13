// THE RED RING ROUND THE FALLEN RIDER ON THE REVIVE PROMPT IS DATA: how wide it is across and how many points
// it has. Ruled a fault by the lead on Dec 10, 2026, 10:44 AM MT (found by floor reader 6): game-plan/
// SCREENS-run.md l.1129 (LR499), "Round the fallen rider stands a red ring with four points, 3 L across on
// every shape: an outline, the ground inside it left as it is, not a filled disc"; nothing drew it and its
// width was in no data. The screens app's builder draws it by these names; the painting is owed.
// PICK: the names `revive_prompt_ring_across_L` and `revive_prompt_ring_points` are the data agent's, made in
// the manner of `revive_aura_across_L` (the gold aura after the rise, another thing of the same ruling); the
// plan names neither in code marks (the rows of pipeline/settings.prose.tsv say so).
// Every expected value is read from the made data, its provenance and the plan's own line.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

type Prov = { file: string; line: number; source: string; words: string; numberInAWord?: boolean; nameIsAPick?: string };
const prov = settingsProvenance as unknown as Record<string, Prov | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown } | undefined>;

const ACROSS = 'revive_prompt_ring_across_L', POINTS = 'revive_prompt_ring_points';
// the gold aura of the window after the rise: another thing, which stays as it is
const AURA = 'revive_aura_across_L';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and a
// file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;
const lineOf = (file: string, line: number): string => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n')[line - 1]!;
// the number as the plan writes it: in figures, not inside a longer number
const written = (n: number, text: string): boolean => new RegExp(`(?<![\\d.])${String(n).replace('.', '\\.')}0*(?![\\d])`).test(text);

describe('the red ring round the fallen rider on the Revive prompt', () => {
  it('is as wide across as the plan\'s own line of the prompt says, in L, by a name of its own', () => {
    const s = held[ACROSS], p = prov[ACROSS];
    expect(s, ACROSS).toBeDefined();
    expect(p, ACROSS).toBeDefined();
    expect(s!.kind).toBe('number');
    expect(p!.source).toBe('prose');
    expect(p!.nameIsAPick).toMatch(/^PICK: /);
    const text = lineOf(p!.file, p!.line);
    expect(text).toContain(p!.words);
    // the line of the prompt's own moment, which names the ruling of the ring, and not the aura's line
    expect(text).toContain('Revive prompt');
    expect([p!.file, p!.line]).not.toEqual([prov[AURA]!.file, prov[AURA]!.line]);
    expect(written(settingNumber(ACROSS), p!.words)).toBe(true);
    expect(settingNumber(ACROSS)).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('has the count of points the same line writes in a word', () => {
    const s = held[POINTS], p = prov[POINTS];
    expect(s, POINTS).toBeDefined();
    expect(p, POINTS).toBeDefined();
    expect(s!.kind).toBe('number');
    expect(p!.source).toBe('prose');
    expect(p!.numberInAWord).toBe(true);
    expect(p!.nameIsAPick).toMatch(/^PICK: /);
    expect([p!.file, p!.line]).toEqual([prov[ACROSS]!.file, prov[ACROSS]!.line]);
    expect(lineOf(p!.file, p!.line)).toContain(p!.words);
    expect(Number.isInteger(settingNumber(POINTS))).toBe(true);
    expect(settingNumber(POINTS)).toBeGreaterThan(1);
  }, READS_MADE_DATA_MS);
});
