// The true peak the whole mix is held under (O3341, the keeper's row of Dec 12, 2026, 4:00 AM MT; asked by the core
// math's builder at 3:56 AM MT for the limiter on the master). The plan writes it once, in a PROPOSAL line of the
// sound file's part on loudness ("with the true peak not above ... dB"), as a number below nought. The data holds
// it as a value of the plan's prose under a name of its own, read by proseNumber(name), WITH THE SIGN the plan
// writes, so that the rules type no number and read "not above" straight.
// The name stands here because another owner's code reads it (told to the core math's builder at 3:58 and 4:17 AM
// MT). Its end is the unit as the plan writes it, as the three other names of that unit end: the reader of the
// plan's words knows no dB, so the value's own `unit` is empty and the unit is held by the name and the words.
// No number is typed: it is read again from the plan's own line by this file's own reading.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const WHERE = 'pipeline/views.where.tsv';
const PLAN = 'game-plan/SOUND.md';
const NAME = 'sound_true_peak_max_dB';
const UNIT = NAME.split('_').pop()!;
const read = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
// the plan's words for the peak: a number with the sign it is written with, then the unit
const IN_PLAN = new RegExp(`with the true peak not above (-?\\d+(?:\\.\\d+)?) ${UNIT}\\b`);
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_THE_PLAN_MS = 60_000;

const text = read(PLAN);
const planLines = text.map((words, i) => ({ words, line: i + 1 })).filter((l) => IN_PLAN.test(l.words));
const written = (): string => IN_PLAN.exec(planLines[0]!.words)![1]!;

describe('the true peak of the mix as a value of the plan\'s prose (O3341)', () => {
  it('finds the peak once in the sound file, in a line of a list under the heading of the loudness, written below nought', () => {
    expect(planLines, `${PLAN}: lines that write the true peak`).toHaveLength(1);
    expect(planLines[0]!.words.startsWith('- ')).toBe(true);
    let heading = '';
    for (let i = planLines[0]!.line - 1; i >= 0 && heading === ''; i--) if (/^#{1,6} /.test(text[i]!)) heading = text[i]!;
    expect(heading).toMatch(/loudness/i);
    // the plan's own sign: the number is written with a minus before it
    expect(written().startsWith('-')).toBe(true);
    expect(Number(written())).toBeLessThan(Number(written().slice(1)));
  }, READS_THE_PLAN_MS);

  it('holds it under its own name with the plan\'s sign, read from that line by one row of the where file', () => {
    const rows = read(WHERE).filter((l) => l !== '').slice(1).map((l) => l.split('\t'))
      .filter((r) => r[0]!.split(',').map((n) => n.trim()).includes(NAME));
    expect(rows, `${WHERE}: rows that name the peak`).toHaveLength(1);
    expect(rows[0]![0]).toBe(NAME);
    expect(rows[0]![1]).toBe(PLAN.split('/').pop());
    expect((rows[0]![2]!.match(/<[nw]>/g) ?? []).length).toBe(rows[0]![0]!.split(',').length);
    const held = prose[NAME], at = prov[NAME];
    expect(held, `${NAME}: no value of the prose has this name`).toBeDefined();
    expect(held!.values, NAME).toBeUndefined();
    expect(held!.value, `${NAME}: the plan writes ${written()}`).toBe(Number(written()));
    expect(proseNumber(NAME as ProseValueName), NAME).toBe(Number(written()));
    expect(at!.file, NAME).toBe(PLAN);
    expect(at!.line, NAME).toBe(planLines[0]!.line);
    expect(planLines[0]!.words.includes(at!.words), `${NAME}: ${at!.words}`).toBe(true);
  }, READS_THE_PLAN_MS);

  it('holds the unit by the name and by the plan\'s words, as the other names of that unit do', () => {
    const held = prose[NAME], at = prov[NAME];
    expect(held, `${NAME}: no value of the prose has this name`).toBeDefined();
    // the words the value was read from write the number with its sign and then the unit
    expect(at!.words).toContain(`${written()} ${UNIT}`);
    // every other value of the prose whose name ends with that unit holds it the same way: in the name, not in `unit`
    const same = Object.keys(prose).filter((n) => n !== NAME && n.endsWith(`_${UNIT}`));
    expect(same.length).toBeGreaterThan(0);
    for (const n of [...same, NAME]) expect(prose[n]!.unit, n).toBe(prose[same[0]!]!.unit);
  }, READS_THE_PLAN_MS);
});
