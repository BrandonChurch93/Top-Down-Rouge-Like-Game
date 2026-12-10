// THE GAPS OF THE GOLD-SEAM TITAN'S QUAKE ARE NUMBERS OF THE DATA: HOW MANY, AND HOW WIDE EACH IN DEGREES.
//
// THE PLAN: game-plan/boss-cards/LA8-dawnreach-terrace.md, the Titan's row "Quake Stomp (Four Gaps)", kit card
// B3, the cell Overrides: "`breaker.quake.gaps` = <a count in a word>, <a number> degrees each, on the compass
// points (replaces the one turning gap)". The cell Mark of the same row says the two again ("<the count> gaps
// of <the number> degrees, one on each compass point from its feet (a gap is ... L wide from ... L from its
// feet"). The data held the pair of the overrides as the count's word alone, and the degrees in no view: the
// bosses' builder read them off the cell's raw words by a marked pick (his mail of 6:43 PM MT, Dec 9, 2026, by
// the lead's order of 6:26 PM MT).
//
// WHAT IS ASKED:
//   1. the count and the degrees are two values of the plan's prose, read from the one line of the land's file
//      of boss cards that the record names, the degrees with the plan's unit;
//   2. the line is the Titan's row of the data's boss cards, and the words stand in its cell Overrides, once;
//      the word of the count is the word the data's pair of the overrides holds, and the cell Mark writes the
//      same word and the same degrees;
//   3. a gap of that many degrees is as wide as the Mark says at the distance the Mark says, to the figures the
//      Mark writes, and no narrower than `boss_safe_gap_L`; all the gaps together leave band between them.
// The two names are picks of the data (the plan gives the Titan's gap no name of its own), in the manner of
// the plan's own names of the Titan. No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bossCards, cardOverride, proseNumber, settingNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import cardsProvenance from '../../src/data/provenance/boss-cards.json';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads carried files names its own time limit.
const READS_THE_PLAN_MS = 60_000;

const COUNT = 'titan.quake_gaps';
const DEGREES = 'titan.quake_gap_deg';
const PLAN = 'game-plan/boss-cards/LA8-dawnreach-terrace.md';
const WHERE = 'pipeline/views.where.tsv';
const LAND = 'LA8';
const BODY = 'enemy_la8_gold_seam_titan';
const KIT_CARD = 'B3';
const PAIR = 'breaker.quake.gaps';
/** Degrees in a half turn: the unit's own measure, no number of the game. */
const HALF_TURN_DEG = 180;

const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
const cardProv = cardsProvenance as unknown as Record<string, { file: string; tables: { rowLines: number[] }[] }[]>;
const root = new URL('../../', import.meta.url);
const linesOf = (file: string): string[] => readFileSync(new URL(file, root), 'utf8').split('\n');

/** The row of the data's boss cards that was read from a line of the land's file, with its place. */
function rowAt(file: string, line: number): { [cell: string]: { raw: string } }[] {
  const out: { [cell: string]: { raw: string } }[] = [];
  cardProv[LAND]!.forEach((card, c) => {
    if (card.file !== file) return;
    card.tables.forEach((table, t) => table.rowLines.forEach((rowLine, r) => {
      if (rowLine === line) out.push(bossCards[LAND]![c]!.tables[t]!.rows[r] as unknown as { [cell: string]: { raw: string } });
    }));
  });
  return out;
}
/** "`breaker.quake.gaps` = <word>, <number> <unit> each" as a cell writes it. */
const inOverrides = (raw: string): { word: string; n: number; unit: string }[] =>
  [...raw.matchAll(new RegExp('`' + PAIR.replace(/[.]/g, '\\.') + '` = ([A-Za-z]+), (\\d+(?:\\.\\d+)?) ([a-z]+) each', 'g'))].map((m) => ({ word: m[1]!, n: Number(m[2]), unit: m[3]! }));
/** "<word> gaps of <number> <unit>" and "a gap is <number> L wide from <number> L from its feet" as the Mark writes them. */
const inMark = (raw: string): { word: string; n: number; unit: string; wide: string; from: number }[] =>
  [...raw.matchAll(/([A-Za-z]+) gaps of (\d+(?:\.\d+)?) ([a-z]+),.*\(a gap is (\d+(?:\.\d+)?) L wide from (\d+(?:\.\d+)?) L from its feet/g)].map((m) => ({ word: m[1]!, n: Number(m[2]), unit: m[3]!, wide: m[4]!, from: Number(m[5]) }));

describe('the gaps of the Gold-Seam Titan\'s Quake', () => {
  it('the count and the degrees are two values of the prose, read from one line of the land\'s boss cards', () => {
    for (const name of [COUNT, DEGREES]) {
      const held = prose[name], at = prov[name];
      expect(held, `${name}: no value of the prose has this name`).toBeDefined();
      expect(at, `${name}: no record of where it was read`).toBeDefined();
      expect(at!.file, name).toBe(PLAN);
      expect(at!.how, name).toContain(WHERE);
      expect(linesOf(at!.file)[at!.line - 1]!.includes(at!.words), `${name}: ${at!.file} l.${at!.line} holds the kept words`).toBe(true);
      expect(held!.values, name).toBeUndefined();
      expect(proseNumber(name as ProseValueName), name).toBe(held!.value);
      expect(held!.value, name).toBeGreaterThan(0);
    }
    expect(prov[COUNT]!.line).toBe(prov[DEGREES]!.line);
    expect(prov[COUNT]!.words).toBe(prov[DEGREES]!.words);
    expect(Number.isInteger(prose[COUNT]!.value), 'a count is whole').toBe(true);
    expect(prose[COUNT]!.value).toBeGreaterThan(1);
    const here = inOverrides(linesOf(PLAN)[prov[DEGREES]!.line - 1]!);
    expect(here).toHaveLength(1);
    expect(prose[DEGREES]!.value).toBe(here[0]!.n);
    // the data keeps a unit in the singular; the count has none
    expect(prose[DEGREES]!.unit.length).toBeGreaterThan(0);
    expect([prose[DEGREES]!.unit, `${prose[DEGREES]!.unit}s`]).toContain(here[0]!.unit);
    expect(prose[COUNT]!.unit).toBe('');
    expect(prov[DEGREES]!.words).toContain(`${here[0]!.word}, ${here[0]!.n} ${here[0]!.unit} each`);
  }, READS_THE_PLAN_MS);

  it('the line is the Titan\'s row of the data, and its Overrides and its Mark say the same count and degrees', () => {
    const rows = rowAt(PLAN, prov[DEGREES]?.line ?? -1);
    expect(rows).toHaveLength(1);
    const row = rows[0]!;
    expect(row['Kit card']!.raw).toBe(KIT_CARD);
    const over = inOverrides(row['Overrides']!.raw), mark = inMark(row['Mark']!.raw);
    expect(over).toHaveLength(1);
    expect(mark).toHaveLength(1);
    expect(over[0]!.n).toBe(prose[DEGREES]?.value);
    expect(mark[0]!.n).toBe(prose[DEGREES]?.value);
    expect(mark[0]!.unit).toBe(over[0]!.unit);
    // the count's word: the pair of the overrides holds it, the Mark writes it, and the attack's own name too
    const pair = cardOverride(BODY, KIT_CARD, PAIR);
    expect(pair, 'the pair of the overrides').not.toBeNull();
    expect(pair!.attack).toBe(row['Attack']!.raw);
    const word = String(pair!.value.raw).toLowerCase();
    expect(over[0]!.word.toLowerCase()).toBe(word);
    expect(mark[0]!.word.toLowerCase()).toBe(word);
    expect(row['Attack']!.raw.toLowerCase()).toContain(`(${word} gaps)`);
  }, READS_THE_PLAN_MS);

  it('a gap of that many degrees is as wide as the Mark says where the Mark says, and no narrower than the safe gap', () => {
    const rows = rowAt(PLAN, prov[DEGREES]?.line ?? -1);
    expect(rows).toHaveLength(1);
    const mark = inMark(rows[0]!['Mark']!.raw);
    expect(mark).toHaveLength(1);
    const degrees = proseNumber(DEGREES as ProseValueName), count = proseNumber(COUNT as ProseValueName);
    const half = (degrees / HALF_TURN_DEG) * Math.PI / 2;
    // the straight width of the gap at the Mark's distance from the feet, to the figures the Mark writes
    const wide = 2 * mark[0]!.from * Math.sin(half);
    const figures = (mark[0]!.wide.split('.')[1] ?? '').length;
    expect(wide.toFixed(figures)).toBe(Number(mark[0]!.wide).toFixed(figures));
    expect(Number(mark[0]!.wide)).toBeGreaterThanOrEqual(settingNumber('boss_safe_gap_L'));
    // the gaps together are less than the half of the ring: band stands between them
    expect(count * degrees).toBeLessThan(HALF_TURN_DEG);
  }, READS_THE_PLAN_MS);
});
