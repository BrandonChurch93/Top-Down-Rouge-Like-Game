// THE LAND RULES' HANDS ASK THE DATA FOR THEIR MEASURES BY NAME (the map's row O1882).
// The data names the measures of the land rules' own cards (views.landRuleAttacks; `landRuleAttackNumber(card,
// key)` of src/data): the Fae Glamour's offset, clearance, appearing, step and dissolving, and the length at
// which a file of the Geometric Formation lets go. Two hands read them BY PLACE on the card, each under a
// marked PICK that named its own end: "To undo: the four places below, when the data names them"
// (src/sim/enemies/glamour.ts, `glamourMeasures`); "To undo: this place, when the data names it"
// (src/sim/enemies/formation.ts, `fileRelease`). tests/data/land-rule-attacks-in-play.test.ts measures that
// the two readings give the same numbers today; it cannot tell which door a hand asks.
// Held by the deed and not by a search of the code: ANOTHER number stands in the data's place for every
// measure of the view here, and what a hand gives must be that one. A hand that read its measure by its place
// on the card would give the card's own.
// No number of the game is typed: the other number is the data's own, moved by the measure's place in the
// view's list of names. No card's name is typed: a card is found by the rule's name its hand exports.
//
// THE VIEW NAMES MORE SINCE ROUND C (the data hand's 0cae80560, "a name for each number the code read off a
// card's raw words"): `lessonCap` of the Fae Glamour, `fileMost`, `parallelLancers` and `fileGap_L` of the
// Geometric Formation. The hands of the two rules read the first three off the card's raw words until the
// map's row O2597 (three expected fails here through round C); they ask them of the data by name since, and
// the three are held below as the six of O1882 are. `fileGap_L` is asked by no exported reading of a land
// rule: the Geometric Formation asks it, with `fileMost`, where it lays the files a giant calls
// (src/sim/enemies/formation.ts, `called`), and that is held by the deed in
// tests/sim/enemies/formation.giant-call-by-name.test.ts; its other readers are the director's
// src/sim/director/file.ts (tests/sim/director/reads-by-name.test.ts) and the fight's
// src/sim/boss/bombardier-la8.ts (tests/sim/boss/bombardier-la8-file-names.test.ts), the same row O2597. It is
// named here as held elsewhere, so that the last test below still counts every name.
//
// THE VIEW NAMES TWO MORE SINCE THE MAP'S ROW O3161 (the data hand's 8cab96917, "the Geometric Formation's two
// sideways bounds named in the data"): `boltSide_L` and `ramSide_L`, which the card held as `within_L` twice
// and `formationMeasures` read by their place among the lengths of the card's When, under a marked PICK that
// named its own end ("To undo: the two places below, when the data names them"). The hand asks the two by
// name since, and they are held below with the length at which a file lets go. That the data's two numbers
// are the card's own words is held by the data's test (tests/data/seam-names.test.ts).
import { describe, expect, it, vi } from 'vitest';
import { landRuleAttack, landRuleAttackNumber, views } from '../../../src/data/index';
import type { LandRuleAttackCard, LandRuleAttackMeasure } from '../../../src/data/index';
import { FORMATION_RULE, fileMost, fileRelease, formationMeasures, parallelLancers } from '../../../src/sim/enemies/formation';
import { GLAMOUR_RULE, glamourMeasures, lessonCap } from '../../../src/sim/enemies/glamour';
import { COUNT_WORDS } from '../../../src/sim/enemies/reads';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 60,000 for one that reads a pack"). PICK (no line of the plan): the least the rule
 * names for a test that reads the made data. A limit of the clock only: no rule of the game reads it.
 */
const READS_MADE_DATA_MS = 60_000;

vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  type Card = Parameters<typeof real.landRuleAttackNumber>[0];
  type Key = Parameters<typeof real.landRuleAttackNumber>[1];
  // The data's own number, moved by the place of its name in the view's list: no two keys of a card agree,
  // and none agrees with the data.
  return { ...real, landRuleAttackNumber: (card: Card, name: Key) => real.landRuleAttackNumber(card, name) + real.views.landRuleAttacks.names.indexOf(name) + 1 };
});

const cardOfRule = (rule: string): LandRuleAttackCard => {
  const cards = views.landRuleAttacks.order.filter((c) => c.split(',')[0]!.trim() === rule);
  expect(cards, rule).toHaveLength(1);
  return cards[0]!;
};
/** The keys the view holds for a card, in the view's own order of names. */
const keysOf = (card: LandRuleAttackCard): LandRuleAttackMeasure[] => views.landRuleAttacks.names.filter((k) => landRuleAttack(card).numbers[k] !== undefined);
/** What stands in the data's place for the keys named, in the order named. */
const standingOf = (card: LandRuleAttackCard, keys: readonly LandRuleAttackMeasure[]): Partial<Record<LandRuleAttackMeasure, number>> => Object.fromEntries(keys.map((k) => [k, landRuleAttackNumber(card, k)]));

/** The measures a hand asks of the data by name (O1882; the Formation's two sideways bounds, O3161), by rule: held by the two tests of the measures. */
const ASKED: Record<'glamour' | 'formation', readonly LandRuleAttackMeasure[]> = {
  glamour: ['appear_s', 'clearance_L', 'dissolve_s', 'offset_L', 'step_s'],
  formation: ['boltSide_L', 'ramSide_L', 'release_L'],
};
/** The counts a hand asks of the data by name (O2597), by rule: each held by its own test below. */
const COUNTS: Record<'glamour' | 'formation', readonly LandRuleAttackMeasure[]> = {
  glamour: ['lessonCap'],
  formation: ['fileMost', 'parallelLancers'],
};
/** The names of the rule's card that no test of this file holds: each is held by the deed in a file of its reader (O2597; the head of this file names them). */
const HELD_ELSEWHERE: Record<'glamour' | 'formation', readonly LandRuleAttackMeasure[]> = {
  glamour: [],
  formation: ['fileGap_L'],
};

describe('the land rules\' hands ask the data for their measures by name (the map\'s row O1882)', () => {
  it('stands over other numbers than the data\'s, for every measure of the two cards', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    for (const rule of [GLAMOUR_RULE, FORMATION_RULE]) {
      const card = cardOfRule(rule);
      expect(keysOf(card).length, rule).toBeGreaterThan(0);
      for (const k of keysOf(card)) expect(landRuleAttackNumber(card, k), `${rule} ${k}`).not.toBe(real.landRuleAttackNumber(card, k));
    }
  }, READS_MADE_DATA_MS);

  it('the Fae Glamour: each of its five measures is the one that stands in the data\'s place', () => {
    const card = cardOfRule(GLAMOUR_RULE), m = glamourMeasures();
    expect({ appear_s: m.appear, clearance_L: m.clearance, dissolve_s: m.dissolve, offset_L: m.offset, step_s: m.step }).toEqual(standingOf(card, ASKED.glamour));
  }, READS_MADE_DATA_MS);

  it('the Geometric Formation: the length at which a file lets go and its two sideways bounds (O3161) are those that stand in the data\'s place', () => {
    const card = cardOfRule(FORMATION_RULE), m = formationMeasures();
    expect({ boltSide_L: m.boltSide, ramSide_L: m.ramSide, release_L: fileRelease() }).toEqual(standingOf(card, ASKED.formation));
  }, READS_MADE_DATA_MS);

  it('the Fae Glamour\'s cap in a lesson is the one that stands in the data\'s place (O2597)', () => {
    expect(lessonCap()).toBe(landRuleAttackNumber(cardOfRule(GLAMOUR_RULE), 'lessonCap'));
  }, READS_MADE_DATA_MS);

  it('the most bodies of a file of the Geometric Formation is the one that stands in the data\'s place (O2597)', () => {
    expect(fileMost()).toBe(landRuleAttackNumber(cardOfRule(FORMATION_RULE), 'fileMost'));
  }, READS_MADE_DATA_MS);

  it('the most parallel Lancers of the Geometric Formation is the one that stands in the data\'s place (O2597)', () => {
    expect(parallelLancers()).toBe(landRuleAttackNumber(cardOfRule(FORMATION_RULE), 'parallelLancers'));
  }, READS_MADE_DATA_MS);

  // THE HANDS' TURN TO THE DATA MOVED NO NUMBER (O2597): the three counts the cards write in a word. The data's
  // number, unmoved, is the count of the word the card writes where the hand read it before the turn.
  it('the three counts a card writes in a word: the data\'s own number is the count of the card\'s word', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    for (const [rule, name, words] of [[GLAMOUR_RULE, 'lessonCap', /cap (\w+) in lessons/], [FORMATION_RULE, 'fileMost', /up to (\w+) bodies per file/], [FORMATION_RULE, 'parallelLancers', /at most (\w+) parallel Lancers/]] as const) {
      const card = cardOfRule(rule);
      const when = real.enemyCards.find((c) => c.heading === card)?.fields['When']?.raw ?? '';
      const word = words.exec(when)?.[1];
      expect(word, `${rule} ${name}`).toBeDefined();
      expect(COUNT_WORDS[real.landRuleAttackNumber(card, name)], `${rule} ${name}`).toBe(word);
    }
  }, READS_MADE_DATA_MS);

  it('every name the view holds for the two cards is counted here: held by a test of this file, or by the file of its reader', () => {
    for (const [rule, at] of [[GLAMOUR_RULE, 'glamour'], [FORMATION_RULE, 'formation']] as const) {
      const counted = [...ASKED[at], ...COUNTS[at], ...HELD_ELSEWHERE[at]];
      expect(new Set(counted).size, rule).toBe(counted.length);
      expect([...counted].sort(), rule).toEqual([...keysOf(cardOfRule(rule))].sort());
    }
  }, READS_MADE_DATA_MS);
});
