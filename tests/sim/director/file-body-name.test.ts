// THE DIRECTOR'S FILE ASKS THE DATA FOR ITS BODY BY NAME (owed by me since Dec 10, 2026: "fileBody (file.ts
// l.31 to l.35, the body's NAME read off the card's When): my pick, a named word of the data ... OWED BY ME
// after that rev lands: the swap in file.ts, the null on a level whose waves send no such body kept"). The
// data's builder named the word: views.landRuleWords, `landRuleAttackWord(card, 'fileBody')`, on main 567ee9a4.
// game-plan/ENEMIES-behaviours.md l.605: "Marble Acolyte may use the waves' rostered column budget, first a
// single open file, up to three bodies per file, 0.80 L apart along the grid bearing".
//
// Held by the deed and not by a search of the code, in the form of ./reads-by-name.test.ts: ANOTHER word
// stands in the data's place (the card's own word of another of its bodies) and the hand must give that one;
// and a card whose own words are gone leaves the hand its body.
// One clause, one test:
//  (1) THE BASIS, green before the swap and after: this file stands over another word than the data's, and
//      the data's word is the body the card's When names first (so nothing of the game moves by the swap);
//  (2) the file's body on every level is the body of the word that stands in the data's place, where the
//      level's waves send a body of that name, and none where they send none;
//  (3) a card whose own words are gone leaves the file's body as it was, on every level.
// RED WITHOUT THE SWAP: (2) and (3).
// No name and no number of the game is typed: the words are the data's, the levels the data's.
import { describe, expect, it, vi } from 'vitest';
import { landRuleAttackWord, levels } from '../../../src/data/index';
import type { LevelId, SimData } from '../../../src/sim/contract/index';
import { FILE_CARD, fileBody } from '../../../src/sim/director/file';
import { taughtBodies } from '../../../src/sim/director/plan-of-level';
import { makeBed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT; the same as ./reads-by-name.test.ts: the data is taken from the director's own bed). A limit
 * of the clock only: no rule of the game reads it.
 */
const READS_THE_BED_MS = 240_000;
vi.setConfig({ testTimeout: READS_THE_BED_MS });

/** The word the director's file asks, and the word of the same card that stands in its place here (the view's own names). */
const ASKED = 'fileBody';
const OTHER = 'boltBody';

/**
 * The stand-in is ON only once every module has been laid and the bed made: the word is asked of the data at
 * the laying of another module too (src/sim/enemies/formation.ts l.52 and l.73, the rule's carriers and its
 * giants by the same word, since the carriers are asked of the data), and a word that is not the data's
 * there names a giant the plan does not have. What is held here is the director's file alone, which asks at
 * each call (src/sim/director/file.ts l.26). MEASURED red without the switch at the join of Dec 11, 2026:
 * "the plan names no giant that carries Geometric Formation as the body Choir Cantor", the file not laid.
 */
const standIn = vi.hoisted(() => ({ on: false }));

vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  type Card = Parameters<typeof real.landRuleAttackWord>[0];
  type Key = Parameters<typeof real.landRuleAttackWord>[1];
  // The card's own word of another of its bodies, in the place of the word the file asks.
  return { ...real, landRuleAttackWord: (card: Card, name: Key) => real.landRuleAttackWord(card, standIn.on && name === 'fileBody' ? 'boltBody' : name) };
});

const data: SimData = makeBed().sim.data;
standIn.on = true;
const IDS: LevelId[] = levels.flatMap((land) => land.levels.map((l) => `LA${land.number}.${l.level}` as LevelId));

/** The data with one card's fields emptied of their words and their measures: what a hand that read the card would stumble on. */
function wordless(heading: string): SimData {
  const enemyCards = data.tables.enemyCards.map((card) => (card.heading !== heading ? card : {
    ...card,
    fields: Object.fromEntries(Object.entries(card.fields).map(([name, field]) => [name, { ...field, raw: '', measures: [] }])),
  }));
  return { ...data, tables: { ...data.tables, enemyCards } } as SimData;
}

describe('the director\'s file asks the data for its body by name (views.landRuleWords, fileBody; ENEMIES-behaviours.md l.605)', () => {
  it('(1) the basis: another word than the data\'s stands in its place here, and the data\'s own word is the body the card\'s When names first', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    expect(landRuleAttackWord(FILE_CARD, ASKED)).toBe(real.landRuleAttackWord(FILE_CARD, OTHER));
    expect(landRuleAttackWord(FILE_CARD, ASKED)).not.toBe(real.landRuleAttackWord(FILE_CARD, ASKED));
    const when = data.tables.enemyCards.find((c) => c.heading === FILE_CARD)!.fields['When']!.raw;
    expect(/^(.+?) may use the waves' rostered column budget/.exec(when)?.[1]).toBe(real.landRuleAttackWord(FILE_CARD, ASKED));
  });

  it('(2) on every level the file\'s body is the body of the word that stands in the data\'s place, where the level\'s waves send one of that name, and none where they send none', () => {
    const name = landRuleAttackWord(FILE_CARD, ASKED);
    let withOne = 0;
    let withNone = 0;
    for (const id of IDS) {
      const level = data.level(id);
      const sent = taughtBodies(data, level).find((b) => b.name === name);
      if (sent) withOne += 1;
      else withNone += 1;
      expect(fileBody(data, level), id).toEqual(sent ? { name, id: sent.id } : null);
    }
    expect(withOne, 'levels whose waves send a body of that name').toBeGreaterThan(0);
    expect(withNone, 'levels whose waves send none').toBeGreaterThan(0);
  });

  it('(3) a card whose own words are gone leaves the file\'s body as it was, on every level', () => {
    const bare = wordless(FILE_CARD);
    expect(bare.tables.enemyCards.find((c) => c.heading === FILE_CARD)!.fields['When']!.raw).toBe('');
    for (const id of IDS) expect(fileBody(bare, bare.level(id)), id).toEqual(fileBody(data, data.level(id)));
  });
});
