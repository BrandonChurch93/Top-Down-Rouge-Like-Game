// THE DIRECTOR'S HANDS ASK THE DATA FOR THEIR NUMBERS BY NAME (the map's rows O2540 and O2542; lent to the
// data's builder by the enemies' builder, his mail of Dec 10, 2026, 3:55 AM MT: "each hand gives the data's
// named number through your reader, no pattern on raw words left for it; the same numbers as today (a test of
// equality before the swap), and a test in the form of O1882's (another number stands in the data's place,
// the hand must give that one)").
//
// The data names two numbers of the Geometric Formation's card that the director's file reads off the card's
// own words (src/sim/director/file.ts): how far apart the bodies of a file stand (`fileGap_L`; game-plan/
// ENEMIES-behaviours.md l.605, "0.80 L apart along the grid bearing"), read as the first length of the
// card's When, and how many a file holds (`fileMost`; l.605, "up to three bodies per file"), read by a pattern
// and a list of count words. And the Crow Sweep's limit a wave block is a setting of the data
// (`crow_sweep_limit_per_block`; l.114, "One sweep per wave block"), behind which the director's hand keeps a
// fall-back that reads the card's sentence (src/sim/director/sweep.ts).
//
// Held by the deed and not by a search of the code, in the form of tests/sim/enemies/
// land-rule-measures-by-name.test.ts: ANOTHER number stands in the data's place and the hand must give that
// one; and a card whose own words are gone leaves each hand its number.
// No number of the game is typed: the other number is the data's own, moved by the place of its name in the
// view's list. The patterns below are this test's own reading of the plan's sentences, to hold that the
// data's number and the card's word are the same today.
import { describe, expect, it, vi } from 'vitest';
import { landRuleAttackNumber, settingNumber, views } from '../../../src/data/index';
import type { SimData } from '../../../src/sim/contract/index';
import { FILE_CARD, fileGapL, fileMost } from '../../../src/sim/director/file';
import { SWEEP_CARD, sweepLimitPerBlock } from '../../../src/sim/director/sweep';
import { makeBed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a
 * pack"). PICK (no line of the plan): the greater of the two, since the data is taken from the director's
 * own bed. A limit of the clock only: no rule of the game reads it.
 */
const READS_THE_BED_MS = 240_000;
vi.setConfig({ testTimeout: READS_THE_BED_MS });

vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  type Card = Parameters<typeof real.landRuleAttackNumber>[0];
  type Key = Parameters<typeof real.landRuleAttackNumber>[1];
  // The data's own number, moved by the place of its name in the view's list: no two keys of a card agree,
  // and none agrees with the data.
  return { ...real, landRuleAttackNumber: (card: Card, name: Key) => real.landRuleAttackNumber(card, name) + real.views.landRuleAttacks.names.indexOf(name) + 1 };
});

/** The two names of the file's card the director reads (the view's own words). */
const GAP = 'fileGap_L';
const MOST = 'fileMost';
/** The setting of the sweep's limit (src/data/settings.json; ENEMIES-behaviours.md l.114). */
const SWEEP_LIMIT = 'crow_sweep_limit_per_block';
/** The count words of the plan's sentences, each at the place of its count: this test's own list. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

const data: SimData = makeBed().sim.data;
const cardOf = (from: SimData, heading: string): SimData['tables']['enemyCards'][number] => {
  const card = from.tables.enemyCards.find((c) => c.heading === heading);
  expect(card, heading).toBeDefined();
  return card!;
};
/** The data with one card's fields emptied of their words and their measures: what a hand that read the card would stumble on. */
function wordless(heading: string): SimData {
  const enemyCards = data.tables.enemyCards.map((card) => (card.heading !== heading ? card : {
    ...card,
    fields: Object.fromEntries(Object.entries(card.fields).map(([name, field]) => [name, { ...field, raw: '', measures: [] }])),
  }));
  return { ...data, tables: { ...data.tables, enemyCards } } as SimData;
}
/** The data with one setting given another value, or none (undefined). */
function withSetting(name: string, value: number | undefined): SimData {
  const settings = { ...(data.tables.settings as Record<string, unknown>) };
  if (value === undefined) delete settings[name];
  else settings[name] = { ...(settings[name] as object), value };
  return { ...data, tables: { ...data.tables, settings } } as unknown as SimData;
}

describe('the director\'s hands ask the data for their numbers by name (the map\'s rows O2540, O2542)', () => {
  it('stands over other numbers than the data\'s, for the two names of the file\'s card', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    expect(views.landRuleAttacks.order).toContain(FILE_CARD);
    for (const name of [GAP, MOST] as const) expect(landRuleAttackNumber(FILE_CARD, name), name).not.toBe(real.landRuleAttackNumber(FILE_CARD, name));
    expect(landRuleAttackNumber(FILE_CARD, GAP)).not.toBe(landRuleAttackNumber(FILE_CARD, MOST));
  });

  it('the data\'s numbers and the cards\' own words are the same today: the gap, the most of a file, the sweep\'s limit', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    const when = cardOf(data, FILE_CARD).fields['When']!;
    // "0.80 L apart along the grid bearing": the first length of the card's When.
    expect(when.measures.filter((m) => m.unit === 'L')[0]?.value).toBe(real.landRuleAttackNumber(FILE_CARD, GAP));
    // "up to three bodies per file": the count, by its word.
    expect(WORDS.indexOf(/up to (\w+) bodies per file/.exec(when.raw)?.[1] ?? '')).toBe(real.landRuleAttackNumber(FILE_CARD, MOST));
    // "One sweep per wave block": the count, by its word; and the bed carries the data's own setting.
    const sweep = cardOf(data, SWEEP_CARD).fields['When']!;
    expect(WORDS.indexOf((/(\w+) sweep per wave block/.exec(sweep.raw)?.[1] ?? '').toLowerCase())).toBe(settingNumber(SWEEP_LIMIT));
    expect((data.tables.settings as Record<string, { value: unknown } | undefined>)[SWEEP_LIMIT]?.value).toBe(settingNumber(SWEEP_LIMIT));
  });

  it('the file: how far apart its bodies stand and how many it holds are the ones that stand in the data\'s place (O2540)', () => {
    expect({ [GAP]: fileGapL(data), [MOST]: fileMost(data) }).toEqual({ [GAP]: landRuleAttackNumber(FILE_CARD, GAP), [MOST]: landRuleAttackNumber(FILE_CARD, MOST) });
  });

  it('the file: a card whose own words are gone leaves the two numbers as they were (O2540)', () => {
    const bare = wordless(FILE_CARD);
    expect(cardOf(bare, FILE_CARD).fields['When']!.raw).toBe('');
    expect({ [GAP]: fileGapL(bare), [MOST]: fileMost(bare) }).toEqual({ [GAP]: fileGapL(data), [MOST]: fileMost(data) });
  });

  it('the sweep: its limit a wave block is the setting, whatever the card\'s sentence says; with no setting the hand stops by its name and reads no card (O2542)', () => {
    expect(sweepLimitPerBlock(data)).toBe(settingNumber(SWEEP_LIMIT));
    // Another number in the setting's place is the one the hand gives.
    const other = settingNumber(SWEEP_LIMIT) + WORDS.indexOf('two');
    expect(sweepLimitPerBlock(withSetting(SWEEP_LIMIT, other))).toBe(other);
    // The card's own words gone: the setting still.
    expect(sweepLimitPerBlock(wordless(SWEEP_CARD))).toBe(settingNumber(SWEEP_LIMIT));
    // No setting: the hand stops and names it; it does not fall back on the card's sentence.
    expect(() => sweepLimitPerBlock(withSetting(SWEEP_LIMIT, undefined))).toThrow(SWEEP_LIMIT);
  });
});
