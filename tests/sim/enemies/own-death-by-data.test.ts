// THE CARRIERS OF SHATTER SHARDS WHOSE ATTACK IS THEIR OWN DEATH ARE ASKED OF THE DATA (src/sim/enemies/shards.ts,
// OWN_DEATH; ENEMIES-behaviours.md l.572, "Shatter Wisp's actual Lit Fuse centre"; l.287, the Sapper dies of its
// live blast). The line is the lords' builder's, lent to the enemies' builder (his yes of Dec 11, 2026, 2:22 PM
// MT) at the join of two heads: his cure of Dec 10 typed the one name, and the pipeline builder's swap of the
// carriers (tests/sim/enemies/carriers-by-name-la4-la5.test.ts) forbids a typed name in that file. The list is now
// filtered from the rule's carriers by the behaviour's word of the roster. This file holds that the list is the one
// name it was, to the letter. The expected name is read from the data by ANOTHER way than the code's (the sentence
// of the body's own attack in the roster names the Sapper's card), so a changed word in the code is seen here; no
// name of a body is typed.
import { describe, expect, it } from 'vitest';
import { landRuleCarriersOf, rosters } from '../../../src/data/index';
import type { LandRuleCarrierRule } from '../../../src/data/index';
import { OWN_DEATH, SHARD_CARRIERS, SHARD_RULE } from '../../../src/sim/enemies/shards';

/** A reading of the made data is given this long (the rule of the limits: a named number of its own). */
const READ_LIMIT_MS = 60_000;
/** The Sapper's card whose live blast is its body's death (ENEMIES-behaviours.md l.287), and the name the rosters call it by. */
const FUSE = 'Lit Fuse, Sapper';
const FUSE_WORD = FUSE.slice(0, FUSE.indexOf(','));
/** The line of a roster body that says its attack. */
const ATTACK_LINE = 'Attack on this body';

/** The roster's sentence of a body's attack, by the body's name; throws where the rosters hold no such one body. */
function attackOf(name: string): string {
  const of = rosters.flatMap((land) => land.bodies.filter((b) => b.name === name));
  if (of.length !== 1) throw new Error(`the rosters hold ${of.length} bodies named "${name}"`);
  const line = of[0]!.lines[ATTACK_LINE]?.raw;
  if (line === undefined) throw new Error(`the roster body "${name}" has no line "${ATTACK_LINE}"`);
  return line;
}

describe('Shatter Shards: the carriers whose attack is their own death are asked of the data (ENEMIES-behaviours.md l.572, l.287)', () => {
  it('the list is the one carrier whose own attack the roster calls by the fuse, to the letter, and it is the last of the rule\'s three', { timeout: READ_LIMIT_MS }, () => {
    const carriers = landRuleCarriersOf(SHARD_RULE as LandRuleCarrierRule).bodies;
    expect(SHARD_CARRIERS).toEqual(carriers);
    const byTheFuse = carriers.filter((name) => attackOf(name).includes(FUSE_WORD));
    expect(byTheFuse).toHaveLength(1);
    expect(OWN_DEATH).toEqual(byTheFuse);
    // The place the lords' tests read it by (tests/sim/enemies/shards-death.test.ts: the third of the three).
    expect(OWN_DEATH).toEqual(carriers.slice(carriers.length - 1));
  });
});
