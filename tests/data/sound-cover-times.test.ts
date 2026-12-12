// Row O3354 (the keeper's, Dec 12, 2026, 6:15 AM MT). Two times of the sound file's rule on what covers the whole screen (game-plan/SOUND.md, the numbered point that
// begins "Under a full-screen ad the game makes no sound"): how long the rise sound after an ad waits for the gate
// at most, and how long the menu's music and air take to fade out and to come back when the phone takes the sound
// away under the store's purchase sheet. Asked by the core math's builder (his cm225 of Dec 12, 2026, 5:02 AM MT
// and his mail of 5:21 AM MT: the field `gateWaitS` of src/sound/budget.ts waits for the first), on the lead's
// rule that no number is typed in src. The data holds each as a value of the plan's prose under a name of its own,
// read by proseNumber(name).
// The two names stand here because another owner's code reads them (told to him at 6:13 AM MT). No number is
// typed: each is read again from the plan's own line by this file's own reading.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const WHERE = 'pipeline/views.where.tsv';
const PLAN = 'game-plan/SOUND.md';
const NUMBER = '(\\d+(?:\\.\\d+)?)';
// each name with the plan's words for it; the number is the one mark
const TIMES: { name: string; words: RegExp }[] = [
  { name: 'sound_ad_rise_gate_wait_max_s', words: new RegExp(`waits for the gate, ${NUMBER} (s) at most`) },
  { name: 'sound_purchase_sheet_fade_s', words: new RegExp(`fade out in about ${NUMBER} (seconds) and come back the same way`) },
];
const read = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_THE_PLAN_MS = 60_000;

const text = read(PLAN).map((words, i) => ({ words, line: i + 1 }));
const linesOf = (t: { words: RegExp }): { words: string; line: number }[] => text.filter((l) => t.words.test(l.words));
const written = (t: { words: RegExp }): { value: number; unit: string } => {
  const m = t.words.exec(linesOf(t)[0]!.words)!;
  return { value: Number(m[1]), unit: m[2]! };
};

describe('the sound under what covers the whole screen: two times as values of the plan\'s prose', () => {
  it('finds each time once in the sound file, both in the one point of the ad and the purchase sheet, each above nought', () => {
    for (const t of TIMES) {
      expect(linesOf(t), `${PLAN}: lines that write ${t.name}`).toHaveLength(1);
      expect(written(t).value, t.name).toBeGreaterThan(0);
    }
    expect(new Set(TIMES.map((t) => linesOf(t)[0]!.line)).size, 'the lines of the two').toBe(1);
    expect(linesOf(TIMES[0]!)[0]!.words).toMatch(/full-screen ad/);
  }, READS_THE_PLAN_MS);

  it('holds each time under its own name, read from that line of the plan by one row of the where file', () => {
    const rows = read(WHERE).filter((l) => l !== '').slice(1).map((l) => l.split('\t'));
    for (const t of TIMES) {
      const mine = rows.filter((r) => r[0]!.split(',').map((n) => n.trim()).includes(t.name));
      expect(mine, `${WHERE}: rows that name ${t.name}`).toHaveLength(1);
      expect(mine[0]![0], t.name).toBe(t.name);
      expect(mine[0]![1], t.name).toBe(PLAN.split('/').pop());
      expect((mine[0]![2]!.match(/<[nw]>/g) ?? []).length, t.name).toBe(mine[0]![0]!.split(',').length);
      const held = prose[t.name], at = prov[t.name];
      expect(held, `${t.name}: no value of the prose has this name`).toBeDefined();
      expect(held!.values, t.name).toBeUndefined();
      expect(held!.value, t.name).toBe(written(t).value);
      expect(proseNumber(t.name as ProseValueName), t.name).toBe(written(t).value);
      expect(at!.file, t.name).toBe(PLAN);
      expect(at!.line, t.name).toBe(linesOf(t)[0]!.line);
      expect(linesOf(t)[0]!.words.includes(at!.words), `${t.name}: ${at!.words}`).toBe(true);
    }
  }, READS_THE_PLAN_MS);

  it('names each by the unit the plan writes it in: the name\'s end, held by the data where the reader knows the word', () => {
    for (const t of TIMES) {
      const held = prose[t.name];
      expect(held, `${t.name}: no value of the prose has this name`).toBeDefined();
      const end = t.name.split('_').pop()!;
      // the plan's own word for the unit begins with the name's end ("s", or "seconds" written out)
      expect(written(t).unit.startsWith(end), `${t.name}: the plan writes ${written(t).unit}`).toBe(true);
      // the reader holds the unit where the plan writes it short; a unit written out as a word is held by the name alone
      if (written(t).unit === end) expect(held!.unit, t.name).toBe(end);
      else expect(['', end], `${t.name}: ${held!.unit}`).toContain(held!.unit);
    }
  }, READS_THE_PLAN_MS);
});
