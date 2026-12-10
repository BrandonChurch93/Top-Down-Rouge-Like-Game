// FIVE NAMES THE PLAN WRITES IN CODE MARKS WITH THEIR VALUES ARE VALUES OF THE DATA UNDER THOSE NAMES.
//
// THE PLAN: game-plan/ENEMIES-behaviours.md, the card of the land rule of the Glade ("Offset is the greater of
// `GlamourOffset` ... or twice the carrier's body radius plus `GlamourClearance` ...", "threads in over
// `GlamourAppear` ...", "a separate `GlamourStep` ...", "For `GlamourDissolve` ..."). The game read four of
// them by their place on the card, a marked pick that waits for the data (src/sim/enemies/glamour.ts: "To
// undo: the four places below, when the data names them"); the fifth it reads as the card's Recovery.
//
// WHAT IS ASKED:
//   1. each name is one value of the plan's prose, read from the one line of the behaviours' file that the
//      record names, with the unit the plan writes after it;
//   2. wherever a file of the plan writes the name with a number after it, the number is the data's;
//   3. the five stand on lines of one card of the data, each once in the card's own words, with the same
//      number.
// No number of the game is typed here; the names are the plan's own, in its code marks.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enemyCards, proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import cardsProvenance from '../../src/data/provenance/enemy-cards.json';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads carried files names its own time limit.
const READS_THE_PLAN_MS = 60_000;

const NAMES = ['GlamourOffset', 'GlamourClearance', 'GlamourAppear', 'GlamourStep', 'GlamourDissolve'];
const PLAN = 'game-plan/ENEMIES-behaviours.md';
const WHERE = 'pipeline/views.where.tsv';

const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
const cardProv = (cardsProvenance as unknown as { cards: { line: number; fields: Record<string, number> }[] }).cards;
const root = new URL('../../', import.meta.url);
const linesOf = (file: string): string[] => readFileSync(new URL(file, root), 'utf8').split('\n');
/** Every "`<name>` <number> <unit>" of a line, as written. */
const written = (line: string, name: string): { n: number; unit: string }[] =>
  [...line.matchAll(new RegExp('`' + name.replace(/[.]/g, '\\.') + '` (\\d+(?:\\.\\d+)?) ([A-Za-z/%]+)', 'g'))].map((m) => ({ n: Number(m[1]), unit: m[2]! }));

describe('five names of the plan with their values', () => {
  it('each is one value of the prose, read from its own line of the behaviours\' file with the plan\'s unit', () => {
    for (const name of NAMES) {
      const held = prose[name], at = prov[name];
      expect(held, `${name}: no value of the prose has this name`).toBeDefined();
      expect(at, `${name}: no record of where it was read`).toBeDefined();
      expect(at!.file, name).toBe(PLAN);
      expect(at!.how, name).toContain(WHERE);
      const line = linesOf(at!.file)[at!.line - 1]!;
      expect(line.includes(at!.words), `${name}: ${at!.file} l.${at!.line} holds the kept words`).toBe(true);
      const here = written(line, name);
      expect(here, `${name}: ${at!.file} l.${at!.line}`).toHaveLength(1);
      expect(held!.value, name).toBe(here[0]!.n);
      expect(held!.values, name).toBeUndefined();
      expect(held!.unit, name).toBe(here[0]!.unit);
      expect(proseNumber(name as ProseValueName), name).toBe(here[0]!.n);
      expect(here[0]!.n, name).toBeGreaterThan(0);
    }
  }, READS_THE_PLAN_MS);

  it('wherever the plan writes the name with a number, the number and the unit are the data\'s', () => {
    const dir = new URL('game-plan/', root);
    const files = readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => `game-plan/${f}`);
    expect(files).toContain(PLAN);
    for (const name of NAMES) {
      const all = files.flatMap((f) => linesOf(f).flatMap((line, i) => written(line, name).map((w) => ({ ...w, at: `${f} l.${i + 1}` }))));
      expect(all.length, name).toBeGreaterThan(0);
      for (const w of all) {
        expect(w.n, `${name} at ${w.at}`).toBe(prose[name]?.value);
        expect(w.unit, `${name} at ${w.at}`).toBe(prose[name]?.unit);
      }
    }
  }, READS_THE_PLAN_MS);

  it('the five stand on one card of the data, each once in the card\'s own words with the same number', () => {
    // a line's number is of its own file: the cards of the other files are left out
    const cardAt = (line: number): number[] => cardProv.map((c, i) => (enemyCards[i]!.file === PLAN && Object.values(c.fields).includes(line) ? i : -1)).filter((i) => i >= 0);
    const cards = new Set(NAMES.flatMap((name) => cardAt(prov[name]?.line ?? -1)));
    for (const name of NAMES) expect(cardAt(prov[name]?.line ?? -1), name).toHaveLength(1);
    expect([...cards]).toHaveLength(1);
    const card = enemyCards[[...cards][0]!]!;
    expect(card.file).toBe(PLAN);
    // each name stands in the card's own words of the data, with the same number
    const fields = Object.values(card.fields).map((f) => f.raw);
    for (const name of NAMES) expect(fields.flatMap((raw) => written(raw, name)).map((w) => w.n), name).toEqual([prose[name]?.value]);
  }, READS_THE_PLAN_MS);
});
