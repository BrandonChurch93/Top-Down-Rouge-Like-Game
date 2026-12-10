// THE BODIES AND THE GIANTS THAT CARRY THE RULES OF LANDS 4 AND 5 ARE ASKED OF THE DATA, NOT TYPED (the first
// brief: "No number, name or word of the game is typed by hand in code. It is read from the plan by a script").
// MEASURED on main 57b00891 (Dec 10, 2026): src/sim/enemies/ridges.ts and shards.ts type the names of the bodies
// that carry Sand Ridges and Shatter Shards and of the giants that carry them. The plan holds every one: the land
// rule table (game-plan/ENEMIES-behaviours.md, the data's table landLessons) and one sentence of game-plan/
// ENEMIES-bosses.md (LR74), which the data gives as views.landRuleCarriers.
// Lent by the lords' builder (his yes of Dec 10, 2026, 9:22 AM MT) for this swap alone; his word to hold: ridges.ts
// reads its shover and its giant shover by their place in the two lists, so the order of both stands name for name.
// Every expected name is read from the made data; none is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { landRuleCarriersOf, rosters, views } from '../../../src/data/index';
import type { LandRuleCarrierRule } from '../../../src/data/index';
import { RIDGE_CARRIERS, RIDGE_GIANTS, RIDGE_RULE } from '../../../src/sim/enemies/ridges';
import { SHARD_CARRIERS, SHARD_GIANTS, SHARD_RULE } from '../../../src/sim/enemies/shards';

/** A file read from the disk is given this long (the rule of the limits: a named number of its own). */
const READ_LIMIT_MS = 60_000;
const ROOT = path.resolve(__dirname, '../../..');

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

/** Every name of a body of the rosters and of a giant that carries a rule, as the data holds them. */
const NAMES = [...new Set([
  ...rosters.flatMap((land) => land.bodies.map((b) => b.name)),
  ...views.landRuleCarriers.order.flatMap((r) => landRuleCarriersOf(r).giants.map((g) => g.name)),
])];

const rule = (name: string): LandRuleCarrierRule => {
  if (!views.landRuleCarriers.order.includes(name as LandRuleCarrierRule)) throw new Error(`the data holds no carriers of the rule "${name}"`);
  return name as LandRuleCarrierRule;
};
const FILES = ['src/sim/enemies/ridges.ts', 'src/sim/enemies/shards.ts'];

describe('the carriers of the land rules of Lands 4 and 5 are asked of the data', () => {
  it('neither file types the name of a body of the rosters or of a giant that carries a rule', { timeout: READ_LIMIT_MS }, () => {
    expect(NAMES.length).toBeGreaterThan(0);
    const typed: string[] = [];
    for (const file of FILES) {
      const code = withoutComments(fs.readFileSync(path.join(ROOT, file), 'utf8'));
      // RED CONTROL: the stripper leaves the code: each file still imports and exports
      expect(code).toContain('import ');
      expect(code).toContain('export ');
      for (const name of NAMES) if (code.includes(name)) typed.push(`${file}: ${name}`);
    }
    expect(typed).toEqual([]);
  });

  it('each list is the data\'s, in the order of the plan, so that no ride moves and a body read by its place stays the same body', { timeout: READ_LIMIT_MS }, () => {
    const ridges = landRuleCarriersOf(rule(RIDGE_RULE)), shards = landRuleCarriersOf(rule(SHARD_RULE));
    expect(RIDGE_CARRIERS).toEqual(ridges.bodies);
    expect(RIDGE_GIANTS).toEqual(ridges.giants.map((g) => g.name));
    expect(SHARD_CARRIERS).toEqual(shards.bodies);
    expect(SHARD_GIANTS).toEqual(shards.giants.map((g) => g.name));
    // THE SHOVER BY ITS PLACE (ridges.ts: SHOVER is the second carrier, GIANT_SHOVER the second giant): the giants
    // stand in the order of their regulars, so the giant at a place is the carrier at that place made large.
    expect(ridges.giants.map((g) => g.body)).toEqual(ridges.bodies.slice(0, ridges.giants.length));
    expect(ridges.giants.length).toBeGreaterThan(1);
  });
});
