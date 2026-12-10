// What the game's own land rules read beside the data's view of the rules' own cards (views.landRuleAttacks,
// `landRuleAttackNumber(card, key)`). The enemies' hands read these measures BY PLACE on the card, each under a
// marked PICK that ends "To undo: ... when the data names them" (src/sim/enemies/glamour.ts, `glamourMeasures`;
// src/sim/enemies/formation.ts, `fileRelease`; src/sim/enemies/landrule.ts, `snagRadius`, `snagTimes`). The data
// names them. This test measures that the two agree, so that a hand may ask the data on a measured line.
// No card's name is typed here: a card of the view is found by the rule's name the hand itself exports.
import { describe, expect, it } from 'vitest';
import { landRuleAttack, landRuleAttackNumber, views } from '../../src/data/index';
import type { LandRuleAttackCard, LandRuleAttackMeasure } from '../../src/data/index';
import { FORMATION_RULE, fileRelease } from '../../src/sim/enemies/formation';
import { GLAMOUR_RULE, glamourMeasures } from '../../src/sim/enemies/glamour';
import { SNAG_RULE, snagRadius, snagTimes } from '../../src/sim/enemies/landrule';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;

const cardOfRule = (rule: string): LandRuleAttackCard => {
  const cards = views.landRuleAttacks.order.filter((c) => c.split(',')[0]!.trim() === rule);
  expect(cards, rule).toHaveLength(1);
  return cards[0]!;
};
const n = (card: LandRuleAttackCard, key: LandRuleAttackMeasure): number => landRuleAttackNumber(card, key);

describe('the land rules\' own cards: what the hands read by place beside the data\'s view', () => {
  it('every card of the view is the card of a rule a hand names', () => {
    const rules = [SNAG_RULE, GLAMOUR_RULE, FORMATION_RULE];
    expect(views.landRuleAttacks.order.map((c) => c.split(',')[0]!.trim()).sort()).toEqual([...rules].sort());
  }, READS_MADE_DATA_MS);

  it('the snag: its width and its two times', () => {
    const card = cardOfRule(SNAG_RULE);
    expect(snagRadius() * 2).toBe(n(card, 'diameter_L'));
    expect(snagTimes().tell).toBe(n(card, 'tell_s'));
    expect(snagTimes().live).toBe(n(card, 'live_s'));
  }, READS_MADE_DATA_MS);

  it('the glamour: its five measures', () => {
    const card = cardOfRule(GLAMOUR_RULE), m = glamourMeasures();
    // the card holds these five under these names (it may name more: a count the card writes in a word is none of the measures a hand reads by place)
    expect(landRuleAttack(card).numbers).toMatchObject({ offset_L: m.offset, clearance_L: m.clearance, appear_s: m.appear, step_s: m.step, dissolve_s: m.dissolve });
    expect(Object.keys(landRuleAttack(card).numbers).filter((k) => /_(L|s)$/.test(k)).sort()).toEqual(['appear_s', 'clearance_L', 'dissolve_s', 'offset_L', 'step_s']);
  }, READS_MADE_DATA_MS);

  it('the formation: the length at which a file lets go', () => {
    const card = cardOfRule(FORMATION_RULE);
    expect(landRuleAttack(card).numbers).toMatchObject({ release_L: fileRelease() });
  }, READS_MADE_DATA_MS);
});
