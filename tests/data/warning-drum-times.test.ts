// The two beats of the warning drum (O3335, the keeper's row of Dec 12, 2026, 3:35 AM MT; asked by the core math's
// builder at 3:31 AM MT for his sender of the drum). The plan writes their times once in the bosses' file, in the
// line of what the rider hears under the heading of the warning ("then two drum beats at ... s and ... s"), and
// once more in the sound list's row of the drum (game-plan/sound/cues.tsv, the row named "Warning drum beat").
// The data holds each time as a value of the plan's prose under a name of its own, read by proseNumber(name), so
// that the rules type no number.
// The two names stand here because another owner's code reads them (told to the core math's builder at 3:34 AM
// MT): a name that changes is a change for him. No number is typed: each is read again from the plan's own line
// by this file's own reading, and the two places of the plan are held against each other.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const WHERE = 'pipeline/views.where.tsv';
const PLAN = 'game-plan/ENEMIES-bosses.md';
const SOUND_LIST = 'game-plan/sound/cues.tsv';
const NAMES = ['boss_warning_drum_first_at_s', 'boss_warning_drum_second_at_s'];
const read = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
const NUMBER = '(\\d+(?:\\.\\d+)?)';
// the plan's words for the two beats, in the bosses' file and in the sound list's row
const IN_PLAN = new RegExp(`two drum beats at ${NUMBER} s and ${NUMBER} s`);
const IN_LIST = new RegExp(`^At ${NUMBER} s and ${NUMBER} s of every boss warning`);
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_THE_PLAN_MS = 60_000;

const planLines = read(PLAN).map((text, i) => ({ text, line: i + 1 })).filter((l) => IN_PLAN.test(l.text));
const planTimes = (): number[] => IN_PLAN.exec(planLines[0]!.text)!.slice(1).map(Number);

describe('the warning drum\'s two beats: their times as values of the plan\'s prose (O3335)', () => {
  it('finds the two times once in the bosses\' file, the first before the second', () => {
    expect(planLines, `${PLAN}: lines that write the two drum beats`).toHaveLength(1);
    const [first, second] = planTimes();
    expect(first!).toBeGreaterThan(0);
    expect(second!).toBeGreaterThan(first!);
  }, READS_THE_PLAN_MS);

  it('holds each time under its own name, read from that line of the plan by one row of the where file', () => {
    const rows = read(WHERE).filter((l) => l !== '').slice(1).map((l) => l.split('\t'))
      .filter((r) => r[0]!.split(',').map((n) => n.trim()).some((n) => NAMES.includes(n)));
    expect(rows, `${WHERE}: rows that name the drum's times`).toHaveLength(1);
    expect(rows[0]![0]!.split(',').map((n) => n.trim())).toEqual(NAMES);
    expect(rows[0]![1]).toBe(PLAN.split('/').pop());
    expect((rows[0]![2]!.match(/<n>/g) ?? []).length).toBe(NAMES.length);
    const times = planTimes();
    NAMES.forEach((name, i) => {
      const held = prose[name], at = prov[name];
      expect(held, `${name}: no value of the prose has this name`).toBeDefined();
      expect(held!.values, name).toBeUndefined();
      expect(held!.value, name).toBe(times[i]);
      expect(held!.unit, name).toBe(name.split('_').pop());
      expect(proseNumber(name as ProseValueName), name).toBe(times[i]);
      expect(at!.file, name).toBe(PLAN);
      expect(at!.line, name).toBe(planLines[0]!.line);
      expect(planLines[0]!.text.includes(at!.words), `${name}: ${at!.words}`).toBe(true);
    });
  }, READS_THE_PLAN_MS);

  it('agrees with the sound list\'s row of the drum, which writes the same two times', () => {
    const cells = read(SOUND_LIST).map((l) => l.split('\t')).filter((c) => /^Warning drum beat\b/.test(c[2] ?? ''));
    expect(cells, `${SOUND_LIST}: rows of the warning drum`).toHaveLength(1);
    const when = cells[0]!.find((c) => IN_LIST.test(c));
    expect(when, 'the cell that says when it sounds').toBeDefined();
    const listed = IN_LIST.exec(when!)!.slice(1).map(Number);
    expect(listed).toEqual(planTimes());
    NAMES.forEach((name, i) => expect(prose[name]?.value, name).toBe(listed[i]));
  }, READS_THE_PLAN_MS);
});
