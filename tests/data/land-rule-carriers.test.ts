// The bodies and the giants that carry each land's rule, by the rule's name (views.landRuleCarriers,
// `landRuleCarriersOf`): what seven files under src/sim/enemies type by hand today (MEASURED Dec 10, 2026 on
// main 57b00891: the lists named ..._CARRIERS and ..._GIANTS) is asked of the data here. The bodies are the
// cells of the rule's row of the plan's land rule table; the giants are those of the plan's one sentence
// (ENEMIES-bosses.md, LR74). Every expected value is read from the made data and its provenance; none is typed.
import { describe, expect, it } from 'vitest';
import { dataTableHas, dataTableRow, landRuleCarriersHas, landRuleCarriersOf, landRuleFightOf, landRuleGiantOf, rosters, views } from '../../src/data/index';
import type { LandRuleCarrierRule } from '../../src/data/index';
import bossCardsJson from '../../src/data/boss-cards.json';

const bossCards = bossCardsJson as unknown as Record<string, { name: string; giantOf?: string }[]>;
const carriers = views.landRuleCarriers;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the bodies and the giants that carry a land\'s rule', () => {
  it('gives each rule of the table of caps its land, its bodies as the cells of its row, and its giants as those bodies made large', () => {
    expect(carriers.order).toEqual(views.landRuleTargets.order);
    for (const rule of carriers.order) {
      const r = landRuleCarriersOf(rule);
      expect(landRuleCarriersHas(rule)).toBe(true);
      if (!dataTableHas('landLessons', r.land)) throw new Error(`the table landLessons holds no row ${r.land}`);
      const row = dataTableRow('landLessons', r.land), land = rosters.find((l) => l.code === r.land)!;
      expect(row.name, rule).toBe(`${r.land}: ${rule}`);
      // THE EQUALITY: the bodies are the row's cells that name a body of the land, in the row's order.
      const cells = Object.values(row.cells).map((c) => c.raw).filter((raw) => land.bodies.some((b) => b.name === raw));
      expect([...r.bodies].sort(), rule).toEqual([...cells].sort());
      expect(r.bodies.length, rule).toBeGreaterThan(0);
      for (const g of r.giants) {
        expect(r.bodies, `${rule}: ${g.name}`).toContain(g.body);
        expect(g.name.endsWith(` ${g.body}`), `${rule}: ${g.name}`).toBe(true);
        expect(bossCards[r.land]!.filter((c) => c.name === g.name && c.giantOf !== undefined).length, `${rule}: ${g.name}`).toBe(1);
      }
    }
    expect(carriers.order.some((rule) => carriers.rules[rule].giants.length > 0)).toBe(true);
  }, READS_MADE_DATA_MS);

  it('gives the giant that carries a rule as one of its bodies made large, and throws by name for a body no giant is of', () => {
    for (const rule of carriers.order) {
      const r = landRuleCarriersOf(rule);
      for (const g of r.giants) expect(landRuleGiantOf(rule, g.body), `${rule}: ${g.body}`).toBe(g.name);
      // a body of the rule that no giant of the plan's sentence is, and a name that is no body at all
      for (const body of r.bodies.filter((b) => !r.giants.some((g) => g.body === b))) expect(() => landRuleGiantOf(rule, body), `${rule}: ${body}`).toThrow(/names no giant/);
      expect(() => landRuleGiantOf(rule, 'no such body')).toThrow(/names no giant/);
    }
  }, READS_MADE_DATA_MS);

  it('gives the named elites that carry a rule as bodies of its land, and the one fight whose helpers carry it as a boss of its land', () => {
    let elites = 0, fights = 0;
    for (const rule of carriers.order) {
      const r = landRuleCarriersOf(rule), land = rosters.find((l) => l.code === r.land)!;
      for (const elite of r.elites) {
        expect(land.bodies.filter((b) => b.name === elite).length, `${rule}: ${elite}`).toBe(1);
        expect(r.bodies, `${rule}: ${elite}`).not.toContain(elite);
      }
      for (const f of r.fights) {
        expect(bossCards[r.land]!.filter((c) => c.name === f.fight).length, `${rule}: ${f.fight}`).toBe(1);
        expect(r.bodies, `${rule}: ${f.fight}`).toContain(f.body);
      }
      // the one fight of a rule, asked by the rule's name; a rule no fight calls for throws by name
      if (r.fights.length === 1) expect(landRuleFightOf(rule), rule).toEqual(r.fights[0]);
      else expect(() => landRuleFightOf(rule), rule).toThrow(/names .* fights? whose helpers carry/);
      elites += r.elites.length; fights += r.fights.length;
    }
    expect(elites).toBeGreaterThan(0);
    expect(fights).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('throws by name for a rule the table does not hold', () => {
    expect(landRuleCarriersHas('no such rule')).toBe(false);
    expect(() => landRuleCarriersOf('no such rule' as LandRuleCarrierRule)).toThrow(/names no land rule/);
  }, READS_MADE_DATA_MS);
});
