// The land rules' own cards (DV22, asked by the enemies' owner through the lead, Dec 3, 2026, 9:13 AM MT): the
// measures of the Briar Snags stand on the Briar Snags card itself (views.landRuleAttacks), and what every land
// rule shares stands by name among the values of the prose. Every expected value is read from the made data and
// its provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { eliteAttack, landRuleAttack, landRuleAttackNumber, proseNumber, views } from '../../src/data/index';
import type { LandRuleAttackCard, LandRuleAttackMeasure, ProseValueName } from '../../src/data/index';
import enemyCardsJson from '../../src/data/enemy-cards.json';
import viewsProvenance from '../../src/data/provenance/views.json';

type NameProv = { file: string; line: number; how?: string; words?: string };
const prov = viewsProvenance as unknown as {
  landRuleAttacks: { file: string; where: string; cards: Record<string, { names: Record<string, NameProv> }> };
  prose: { values: Record<string, NameProv> };
};
const enemyCards = (enemyCardsJson as unknown as { cards: { heading: string; file: string; fields: Record<string, { raw: string }> }[] }).cards;
const rules = views.landRuleAttacks;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the land rules\' own cards', () => {
  it('names every number of a card by a key, on a line of the behaviours\' file, and the accessors give the same', () => {
    expect(rules.order.length).toBeGreaterThan(0);
    for (const card of rules.order) {
      const own = enemyCards.filter((c) => c.heading === card && c.file === prov.landRuleAttacks.file);
      expect(own.length, card).toBe(1);
      expect(landRuleAttack(card).heading).toBe(card);
      const keys = Object.keys(landRuleAttack(card).numbers);
      expect(keys.length, card).toBeGreaterThan(0);
      for (const key of keys) {
        const value = landRuleAttackNumber(card, key as LandRuleAttackMeasure);
        expect(rules.names).toContain(key);
        expect(value).toBe(landRuleAttack(card).numbers[key as LandRuleAttackMeasure]);
        expect(prov.landRuleAttacks.cards[card]!.names[key]!.line).toBeGreaterThan(0);
        // the number stands in the words of a field of the card itself
        expect(Object.values(own[0]!.fields).some((f) => (f.raw.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).includes(value)), `${card} ${key}`).toBe(true);
      }
    }
  }, READS_MADE_DATA_MS);

  it('is a view of its own: none of its cards stands in the behaviours\', the giants\' or the elites\' numbers', () => {
    for (const card of rules.order) {
      expect((views.behaviourAttacks.order as string[]).includes(card)).toBe(false);
      expect((views.inheritedAttacks.order as string[]).includes(card)).toBe(false);
      expect((views.eliteAttacks.order as string[]).includes(card)).toBe(false);
    }
  }, READS_MADE_DATA_MS);

  it('throws by name on a key the card does not hold', () => {
    const card = rules.order[0]!;
    expect(() => landRuleAttackNumber(card, 'no_such_key' as LandRuleAttackMeasure)).toThrow(/names no no_such_key/);
    expect(() => landRuleAttackNumber('no such card' as LandRuleAttackCard, rules.names[0]!)).toThrow();
  }, READS_MADE_DATA_MS);

  it('holds the same patch as the named elite\'s card that lays one (a named elite opts in at the carrier card\'s size and times)', () => {
    // The elite's card names the snag's numbers under the prefix "snag"; where the rule's card bears the same key
    // without the prefix, the two are one number.
    const elite = views.eliteAttacks.order.find((h) => Object.keys(eliteAttack(h).numbers).some((k) => k.startsWith('snag')))!;
    expect(elite).toBeDefined();
    const numbers = eliteAttack(elite).numbers as Record<string, number>;
    let same = 0;
    for (const card of rules.order) for (const key of Object.keys(landRuleAttack(card).numbers)) {
      const theirs = numbers[`snag${key[0]!.toUpperCase()}${key.slice(1)}`];
      if (theirs === undefined) continue;
      expect(theirs, key).toBe(landRuleAttackNumber(card, key as LandRuleAttackMeasure));
      same++;
    }
    expect(same).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});

describe('what every land rule shares', () => {
  // PICK (game-plan/ENEMIES-behaviours.md l.523: "Levels 1 to 3 use a cap of one across the land ... The table
  // gives starting settings for levels 4 to 10"; the plan names these five numbers nowhere in code marks): the
  // names land_rule_early_from_level, land_rule_early_to_level, land_rule_early_cap,
  // land_rule_cap_setting_from_level and land_rule_cap_setting_to_level are the data's. `LandRule.SiteRest` is the
  // plan's own name.
  const shared = ['LandRule.SiteRest', 'land_rule_early_from_level', 'land_rule_early_to_level', 'land_rule_early_cap', 'land_rule_cap_setting_from_level', 'land_rule_cap_setting_to_level'] as ProseValueName[];

  it('stands by name on one line of the behaviours\' file, each number in the plan\'s own words', () => {
    const lines = new Set<number>();
    for (const name of shared) {
      const p = prov.prose.values[name]!;
      expect(p.file, name).toBe(prov.landRuleAttacks.file);
      expect(p.line, name).toBeGreaterThan(0);
      expect(typeof proseNumber(name), name).toBe('number');
      lines.add(p.line);
    }
    expect(lines.size).toBe(1);
    // the plan's own name stands in its words, in code marks
    expect(prov.prose.values['LandRule.SiteRest']!.words).toContain('`LandRule.SiteRest` ');
    expect(prov.prose.values['LandRule.SiteRest']!.words).toContain(proseNumber('LandRule.SiteRest' as ProseValueName).toFixed(2));
  }, READS_MADE_DATA_MS);

  it('agrees with the named elite\'s card that says the same in its own words', () => {
    const elite = views.eliteAttacks.order.find((h) => 'snagSiteRest_s' in eliteAttack(h).numbers)!;
    const numbers = eliteAttack(elite).numbers as Record<string, number>;
    expect(numbers['snagSiteRest_s']).toBe(proseNumber('LandRule.SiteRest' as ProseValueName));
    expect(numbers['snagCap']).toBe(proseNumber('land_rule_early_cap' as ProseValueName));
    expect(numbers['snagCapLaterFromLevel']).toBe(proseNumber('land_rule_cap_setting_from_level' as ProseValueName));
    // the levels of the early cap end where the levels of the settings begin
    expect(proseNumber('land_rule_early_to_level' as ProseValueName) + 1).toBe(proseNumber('land_rule_cap_setting_from_level' as ProseValueName));
  }, READS_MADE_DATA_MS);
});
