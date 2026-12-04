// The near and far ends of the two rushes a giant inherits (the When of the Giant Cut-in and of the Giant Ram),
// asked by the lead on Dec 3, 2026 for addendum 010, rule 3: each end a value of the prose by a name, the two
// near ends changed by a line of pipeline/OVERRIDES.tsv that names the addendum, the plan's value beside it.
// PICK: the four names (giant_cut_in_from_L, giant_cut_in_to_L, giant_ram_from_L, giant_ram_to_L) are the data
// agent's, made of the cards' own names and the words "from" and "to" of the plan's line; the plan names none of
// them in code marks (game-plan/ENEMIES-behaviours.md l.152 and l.227; rows 116 and 117 of pipeline/views.where.tsv).
// Every expected value is read from the made data and its provenance; none is typed.
import { describe, expect, it } from 'vitest';
import { enemyCards, proseNumber, settingNumber, views } from '../../src/data';
import type { ProseValueName } from '../../src/data';
import viewsProvenance from '../../src/data/provenance/views.json';

type Changed = { plan_value: string; new_value: string; reason: string; date: string; who_asked: string; overridesLine: number };
type Prov = { file: string; line: number; how: string; words: string; overridden?: Changed };
const record = (viewsProvenance as unknown as { prose: { values: Record<string, Prov> } }).prose.values;
const numbersOf = (text: string): number[] => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const names = Object.keys(views.prose) as ProseValueName[];
// the cards of the moves a giant inherits whose When is a range: the plan's words of the value stand in the card's field When
const inheritedCard = (name: ProseValueName) => enemyCards.filter((c) => c.fields.When?.raw.includes(record[name]!.words));
// the two ends of one range: two names read from the same words of the plan, the first number and the second
const ranges = (() => {
  const byWords = new Map<string, ProseValueName[]>();
  for (const n of names) {
    const cards = inheritedCard(n);
    if (cards.length !== 1 || !/ giant /.test(cards[0]!.heading)) continue;
    byWords.set(record[n]!.words, [...(byWords.get(record[n]!.words) ?? []), n]);
  }
  return [...byWords.values()].filter((pair) => pair.length === 2).map((pair) => {
    // the provenance says which number of the words a name holds ("number 1 of 2 of the plan's words ...")
    const [from, to] = [...pair].sort((x, y) => numbersOf(record[x]!.how)[0]! - numbersOf(record[y]!.how)[0]!) as [ProseValueName, ProseValueName];
    return { from, to, card: inheritedCard(from)[0]! };
  });
})();

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the ends of a giant\'s inherited rushes (addendum 010)', () => {
  it('names both ends of each rush on the line of its card, the far end as the plan writes it', () => {
    expect(ranges.length).toBeGreaterThan(1);
    for (const r of ranges) {
      const pf = record[r.from]!, pt = record[r.to]!;
      expect(pf.file).toBe(pt.file);
      expect(pf.line).toBe(pt.line);
      expect(r.card.file.endsWith(pf.file) || pf.file.endsWith(r.card.file), r.from).toBe(true);
      const [near, far] = numbersOf(pf.words) as [number, number];
      expect(near).toBeLessThan(far);
      // the far end is not changed: it is the plan's second number
      expect(views.prose[r.to].overridden, r.to).toBeFalsy();
      expect(proseNumber(r.to), r.to).toBe(far);
      expect(views.prose[r.from].unit).toBe(views.prose[r.to].unit);
    }
  }, READS_MADE_DATA_MS);

  it('lays each near end by a named change that keeps the plan\'s value beside it, down to the touch and nearer', () => {
    // where the two bodies touch: the giant's radius and the rider's
    const touch = settingNumber('enemy_giant_body_radius_L') + settingNumber('rider_body_radius_L');
    for (const r of ranges) {
      const o = record[r.from]!.overridden;
      expect(o, r.from).toBeTruthy();
      expect(views.prose[r.from].overridden, r.from).toBe(true);
      // the plan's value stands beside the new one, and is the first number of the card's words
      expect(Number(o!.plan_value), r.from).toBe(numbersOf(record[r.from]!.words)[0]);
      expect(proseNumber(r.from), r.from).toBe(Number(o!.new_value));
      // by the plan's value the rush did not start at the touch; by the new one it does, and nearer
      expect(Number(o!.plan_value), r.from).toBeGreaterThan(touch);
      expect(proseNumber(r.from), r.from).toBeLessThan(touch);
      expect(proseNumber(r.from), r.from).toBeLessThan(proseNumber(r.to));
      expect(o!.reason, r.from).toMatch(/addendum/);
      expect(o!.who_asked.length * o!.date.length, r.from).toBeGreaterThan(0);
    }
  }, READS_MADE_DATA_MS);
});
