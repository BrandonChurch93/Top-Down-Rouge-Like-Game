// `StartGap`, the plan's own name for the time between the starts of different enemies in one behaviour (D's ask
// of Dec 3, 2026, 5:39 AM MT). Every expected value is read from the made data or its provenance; none is typed.
import { describe, expect, it } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('StartGap', () => {
  it('is the plan\'s own name and number, in seconds, on its line of the behaviours, beside WarningBudget', () => {
    const p = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string }> } }).prose.values;
    const gap = p['StartGap']!;
    expect(gap.file).toBe(p['WarningBudget']!.file.replace(/[^/]+$/, 'ENEMIES-behaviours.md'));
    expect(gap.line).toBeGreaterThan(0);
    expect(gap.words.startsWith('`StartGap` is ')).toBe(true);
    expect(gap.words).toContain(`${proseNumber('StartGap')} s`);
    expect(proseNumber('StartGap')).toBeGreaterThan(0);
    expect((views.prose as unknown as Record<string, { unit: string }>)['StartGap']!.unit).toBe('s');
  }, READS_MADE_DATA_MS);
});

// The size of a status mark over an enemy in lanes (the effects' painter's ask, by the lead, 5:43 AM MT): the
// plan's row gives it beside the floor `status_icon_min_pt`, which is a setting. PICK of the name: status_icon_L,
// in the manner of that setting and of danger_border_L, the row above it.
describe('status_icon_L', () => {
  it('is the lanes of the row that also gives the floor status_icon_min_pt, on the line after the danger border\'s', () => {
    const p = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string }> } }).prose.values;
    const icon = p['status_icon_L']!, border = p['danger_border_L']!;
    expect(icon.file).toBe(border.file);
    expect(icon.line).toBe(border.line + 1);
    expect(icon.words).toContain(`${proseNumber('status_icon_L').toFixed(2)} L`);
    expect((views.prose as unknown as Record<string, { unit: string }>)['status_icon_L']!.unit).toBe('L');
  }, READS_MADE_DATA_MS);
});

// `CaptainBraceKnockback`, the plan's own name for the push cap on the regulars the Ironclad Captain links (the
// elites' ask of Dec 3, 2026, by the manager's BUILD-26 point 4): on the Strike of his card, the line that also
// names CaptainRallyTargets' neighbours.
describe('CaptainBraceKnockback', () => {
  it('is the plan\'s own name and number on its line of the elites', () => {
    const p = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string }> } }).prose.values;
    const cap = p['CaptainBraceKnockback']!;
    expect(cap.file).toBe(p['CaptainRallyTargets']!.file);
    expect(cap.words.startsWith('`CaptainBraceKnockback` (')).toBe(true);
    expect(cap.words).toContain(`${proseNumber('CaptainBraceKnockback').toFixed(2)}x push cap`);
    expect(proseNumber('CaptainBraceKnockback')).toBeGreaterThan(0);
    expect(proseNumber('CaptainBraceKnockback')).toBeLessThanOrEqual(1);
  }, READS_MADE_DATA_MS);
});
