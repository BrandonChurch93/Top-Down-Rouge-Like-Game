// THE BODIES AND THE GIANTS THAT CARRY A LAND'S RULE ARE ASKED OF THE DATA, NOT TYPED (the first brief: "No
// number, name or word of the game is typed by hand in code. It is read from the plan by a script"). MEASURED on
// main 57b00891 (Dec 10, 2026): src/sim/enemies/lands/la2.ts, la3.ts and la6.ts type the names of the bodies
// that carry their land's rule and of the giants that carry it. The plan holds every one: the land rule table
// (game-plan/ENEMIES-behaviours.md, the data's table landLessons) and one sentence of game-plan/
// ENEMIES-bosses.md (LR74), which the data gives as views.landRuleCarriers; the one body of the Bile's three
// that reserves in its own hand is the word `ownHandBody` of the Bile's own card (views.landRuleWords).
// Lent by the enemies' builder (his yes of Dec 10, 2026, 8:51 AM MT) for this swap alone.
// Every expected name is read from the made data; none is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { landRuleAttackWord, landRuleCarriersOf, rosters, views } from '../../../src/data/index';
import type { LandRuleCarrierRule, LandRuleWordCard } from '../../../src/data/index';
import * as la2 from '../../../src/sim/enemies/lands/la2';
import * as la3 from '../../../src/sim/enemies/lands/la3';
import * as la6 from '../../../src/sim/enemies/lands/la6';

/** A file read from the disk is given this long (the rule of the limits: a named number of its own). */
const READ_LIMIT_MS = 60_000;
const ROOT = path.resolve(__dirname, '../../..');
const FILES = ['src/sim/enemies/lands/la2.ts', 'src/sim/enemies/lands/la3.ts', 'src/sim/enemies/lands/la6.ts'];

/** The text of a file of code without its comments: a comment may name a body, the code may not. */
function withoutComments(text: string): string {
  let out = '';
  let quote = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!, next = text[i + 1];
    if (quote !== '') {
      out += c;
      if (c === '\\') { out += next ?? ''; i++; } else if (c === quote) quote = '';
    } else if (c === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
    } else if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 1;
      out += ' ';
    } else {
      if (c === '\'' || c === '"' || c === '`') quote = c;
      out += c;
    }
  }
  return out;
}

const rule = (name: string): LandRuleCarrierRule => {
  if (!views.landRuleCarriers.order.includes(name as LandRuleCarrierRule)) throw new Error(`the data holds no carriers of the rule "${name}"`);
  return name as LandRuleCarrierRule;
};

describe('the carriers of the land rules of Lands 2, 3 and 6 are asked of the data', () => {
  it('no file of the three types the name of a body of the rosters or of a giant that carries a rule', { timeout: READ_LIMIT_MS }, () => {
    const names = [
      ...rosters.flatMap((land) => land.bodies.map((b) => b.name)),
      ...views.landRuleCarriers.order.flatMap((r) => landRuleCarriersOf(r).giants.map((g) => g.name)),
    ];
    expect(names.length).toBeGreaterThan(0);
    const typed: string[] = [];
    for (const file of FILES) {
      const code = withoutComments(fs.readFileSync(path.join(ROOT, file), 'utf8'));
      // RED CONTROL: the stripper leaves the code: each file still imports and exports
      expect(code).toContain('import ');
      expect(code).toContain('export ');
      for (const name of new Set(names)) if (code.includes(name)) typed.push(`${file}: ${name}`);
    }
    expect(typed).toEqual([]);
  });

  it('each list is the data\'s, in the order of the plan\'s table, so that no ride moves', { timeout: READ_LIMIT_MS }, () => {
    const snags = landRuleCarriersOf(rule(la2.SNAG_RULE)), bile = landRuleCarriersOf(rule(la3.BILE_RULE)), cinder = landRuleCarriersOf(rule(la6.CINDER_RULE));
    expect(la2.SNAG_CARRIERS).toEqual(snags.bodies);
    expect([la2.SNAG_GIANT]).toEqual(snags.giants.map((g) => g.name));
    expect(la6.CINDER_CARRIERS).toEqual(cinder.bodies);
    expect(la6.CINDER_GIANTS).toEqual(cinder.giants.map((g) => g.name));
    expect([la3.BILE_GIANT]).toEqual(bile.giants.map((g) => g.name));
    // THE BILE'S TWO OF THREE: the body that reserves in its own hand is no carrier of this list; the others are, in order.
    const card = views.landRuleWords.order.find((c) => c.startsWith(`${la3.BILE_RULE}, `));
    if (card === undefined) throw new Error(`the data holds no word of the card of ${la3.BILE_RULE}`);
    const ownHand = landRuleAttackWord(card as LandRuleWordCard, 'ownHandBody');
    expect(bile.bodies).toContain(ownHand);
    expect(la3.BILE_CARRIERS).toEqual(bile.bodies.filter((b) => b !== ownHand));
    expect(la3.BILE_CARRIERS.length).toBe(bile.bodies.length - 1);
  });
});
