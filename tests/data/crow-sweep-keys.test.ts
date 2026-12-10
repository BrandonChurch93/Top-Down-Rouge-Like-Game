// The three counts of the key poses of the Crow Sweep's flock (game-plan/ENEMIES-behaviours.md, the card's line
// "Frames to draw"), as settings of the data: asked by the bodies' builder for the Carrion Crow-Swarm's painter,
// a row of their own by the lead's ruling of Dec 6, 2026, 3:02 AM MT, laid the way the lords' six were (DV73).
// The plan gives the three counts no name in code marks: each name is the asker's working name, a marked PICK of
// its row of pipeline/settings.prose.tsv, in the manner of the plan's own names of the same card.
// No name and no number of them is typed here: the names are read from the rows that say they are the keys of
// the sweep's flock, the order of the three is the plan's own (the clip table's row of the three parts of an
// attack) and each value is held to the card's own line as the data's view of the cards carries it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enemyCards, settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

type At = { file: string; line: number; source: string; words?: string; nameIsAPick?: string; where?: { file: string; line: number } };
const prov = settingsProvenance as unknown as Record<string, At | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown } | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const num = (name: string): number => settingNumber(name as SettingName);

const WHERE = 'pipeline/settings.prose.tsv';
const ASKED_IN = 'src/world/bodies/plan-lines.json';
/** The rows say what they are in their last column. */
const ROW = /\(the keys of the sweep's flock\)/;
/** The field of a card that gives the counts of its pictures, as the plan labels it. */
const FIELD = 'Frames to draw';
type Row = { name: string; file: string; pattern: string; why: string; line: number; place: number };
const rows = (): Row[] => lines(WHERE).map((l, i) => ({ cells: l.split('\t'), line: i + 1 }))
  .filter((r) => r.cells.length === 4 && ROW.test(r.cells[3]!))
  .map((r) => ({ name: r.cells[0]!, file: `game-plan/${r.cells[1]}`, pattern: r.cells[2]!, why: r.cells[3]!, line: r.line,
    // which of the numbers of the words the row reads: the place of <n> among the row's places
    place: [...r.cells[2]!.matchAll(/<n>|<any>/g)].map((m) => m[0]).indexOf('<n>') }));
/** Every number of the words a row read, in the order the plan writes them. */
const numbersOf = (words: string): number[] => [...words.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
/** The one card of the data whose line of pictures opens with the words the rows read. */
const cardOf = (words: string): (typeof enemyCards)[number][] => enemyCards.filter((c) => (c.fields[FIELD]?.raw ?? '').startsWith(words));
/**
 * The parts of an attack in the plan's own order: the first cell of the row of the plan's clip table that names
 * them ("a / b / c"), each a field of the card itself.
 */
const partsOf = (file: string, card: (typeof enemyCards)[number]): string[] => {
  const found = lines(file).filter((l) => l.startsWith('| ')).map((l) => l.split('|')[1]!.trim().split(' / '))
    .filter((parts) => parts.length > 1 && parts.every((p) => Object.hasOwn(card.fields, p)));
  expect(found, `${file}: the one row of a table whose first cell names the parts of an attack, each a field of the card`).toHaveLength(1);
  return found[0]!;
};

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the counts of the key poses of the Crow Sweep\'s flock, as settings of the data', () => {
  it('are rows of one line of one card: a row a part of the attack, in the plan\'s own order, each name a marked PICK', () => {
    const got = rows();
    expect(got.length, `${WHERE}: the rows of the keys of the sweep's flock`).toBeGreaterThan(0);
    expect(new Set(got.map((r) => r.file)).size, 'one file of the plan').toBe(1);
    // every row reads the same words, each its own place of them, and no place twice
    expect(new Set(got.map((r) => r.pattern.replace(/<n>/, '<any>'))).size, 'the rows read the same words').toBe(1);
    expect(got.map((r) => r.place).sort(), 'a row a place, none twice').toEqual(got.map((_, i) => i));
    const words = prov[got[0]!.name]?.words;
    expect(words, got[0]!.name).toBeDefined();
    const card = cardOf(words!);
    expect(card.map((c) => c.heading), `the one card whose line "${FIELD}" opens with "${words}"`).toHaveLength(1);
    const parts = partsOf(got[0]!.file, card[0]!);
    expect(got).toHaveLength(parts.length);
    expect(numbersOf(words!)).toHaveLength(parts.length);
    // the names are in the manner of the plan's own names of the same card (a setting the card names in code marks)
    const plans = Object.values(card[0]!.fields).flatMap((f) => f.settings ?? []).filter((n) => !got.some((r) => r.name === n));
    for (const r of got) {
      expect(r.why.startsWith('PICK: '), `${WHERE} line ${r.line}: the plan gives the count no name, so the name is a PICK and says so`).toBe(true);
      expect(r.why, `${WHERE} line ${r.line}: the row says which part of the attack it counts, in the plan's word`).toContain(`of the ${parts[r.place]} of`);
      expect(/\d/.test(r.pattern.replace(/<n>|<any>/g, '')), `${WHERE} line ${r.line}: no number of the plan is typed in the row`).toBe(false);
      const stem = r.name.split('_').slice(0, 2).join('_');
      expect(plans.some((n) => n.startsWith(`${stem}_`)), `${r.name}: a name of the plan on the same card opens with ${stem}_ (${plans.join(', ')})`).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);

  it('stand in the data as whole numbers read from the card\'s own line, with the file, the line and the row beside them', () => {
    const got = rows();
    expect(got.length).toBeGreaterThan(0);
    const plan = lines(got[0]!.file);
    for (const r of got) {
      const at = prov[r.name], is = held[r.name];
      expect(at, r.name).toBeDefined();
      expect(is, r.name).toBeDefined();
      expect({ source: at!.source, file: at!.file, where: at!.where }, r.name).toEqual({ source: 'prose', file: r.file, where: { file: WHERE, line: r.line } });
      expect(at!.nameIsAPick, r.name).toBe(r.why);
      expect(at!.line, `${r.name}: the same line as the others`).toBe(prov[got[0]!.name]!.line);
      expect(at!.words, `${r.name}: the same words as the others`).toBe(prov[got[0]!.name]!.words);
      expect(plan[at!.line - 1], `${r.file} l.${at!.line}`).toContain(at!.words!);
      expect(r.why, `${WHERE} line ${r.line}: the row names the plan's line`).toContain(`(${r.file} l.${at!.line})`);
      expect(is!.kind, r.name).toBe('number');
      // the value is the number of the row's own place among the numbers of the words
      expect(num(r.name), r.name).toBe(numbersOf(at!.words!)[r.place]);
      expect(Number.isInteger(num(r.name)) && num(r.name) > 0, `${r.name}: a whole count of pictures`).toBe(true);
    }
    // the first part of an attack is its wind-up: no fewer keys than the fewest a tell may have
    const first = got.find((r) => r.place === 0)!;
    expect(num(first.name), `${first.name}: at least tell_keys_min`).toBeGreaterThanOrEqual(num('tell_keys_min'));
  }, READS_CARRIED_FILES_MS);

  it('are the numbers the asker reads from the same line, wherever its own list names them', () => {
    const asked = (JSON.parse(lines(ASKED_IN).join('\n')) as { values: Record<string, { value: unknown; file: string; line: number } | undefined> }).values;
    const got = rows();
    expect(got.length).toBeGreaterThan(0);
    for (const r of got) {
      const theirs = asked[r.name];
      // the asker's list names them from the round that lands its sweep (trial t50); before that it is silent of them
      if (theirs === undefined) continue;
      expect({ value: theirs.value, file: theirs.file, line: theirs.line }, `${r.name}: ${ASKED_IN}`).toEqual({ value: num(r.name), file: r.file, line: prov[r.name]!.line });
    }
  }, READS_CARRIED_FILES_MS);
});
