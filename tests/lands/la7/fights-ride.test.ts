// Two things of Land 7's fights that only the real loop shows, held on ONE ride of one level (the riders' own
// ride, tests/lands/la7/ride.ts, watched tick by tick and ended when the second of the two fights is over).
// Both AGREE with the plan today; they are the land's own files' tests carried onto the real loop.
//
// (1) The Lantern Courtier's Tracking Burst is bent bolts (game-plan/boss-cards/LA7-gloaming-glade.md l.76,
//     the land table's row of the kit card M2: "Three curved Bolt lines ..., each passing through the rider's
//     position at its lock and bowing `courtier.lure_bulge_L` ... to one side at mid-length";
//     game-plan/ENEMIES-bosses.md l.803 "Lantern Courtier M2 lines drawn as arcs"; game-plan/BALANCE.md
//     l.1249, `marksman.burst.line_shape` = arc). The land's file (src/sim/boss/marksman-la7-lure.ts) lays a
//     bent bolt as several straight pieces of one thing (Hazard.pieceOf, src/sim/contract/pieces.ts); its own
//     tests hold it on a made fight and leave the real loop as a todo ("on the real loop, in her fight of a
//     level, her burst is bent bolts (a ride of the Courtier's fight by the riders ...)"). This is that ride.
//
// (2) The Hob Horse-Thief's hounds carry the land's rule (boss-cards/LA7-gloaming-glade.md l.199, "it lets
//     loose 2 Gloam Hounds ... They use the land rule, Fae Glamour"; the decision record GG7, l.271: "Fae
//     Glamour used, as the behaviours file sets it, only by the Horse-Thief's hounds and the Giant Gloam
//     Hound"; ENEMIES-behaviours.md l.594, "Once per life"). The land's file (src/sim/enemies/glamour.ts,
//     GLAMOUR_FIGHT_HOUNDS) names the fight and the body.
//
// No number of the game is typed here: the level is the land's level that holds both fights and ends the
// later of them soonest by the data; the attack, the fight and the copy's word are the data's and the land's.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { levelId, pieceStrays, thingOf } from '../../../src/sim/contract/index';
import type { LevelId, State } from '../../../src/sim/contract/index';
import { COPY, GLAMOUR_FIGHT_HOUNDS } from '../../../src/sim/enemies/glamour';
import { LA7_LOOP_MS } from './limits';
import { WATCHED, land, rideOf } from './ride';
import type { Facts } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The Courtier's role in the plan's word (ENEMIES-bosses.md l.795), her burst by its kit card's name, the hounds' fight. */
const MARKSMAN = 'Marksman';
const BURST = kitCard('M2').name;
const HOUNDS_FIGHT = GLAMOUR_FIGHT_HOUNDS.fight;

/** The level of the land that holds both fights and whose later one of the two comes soonest on the wave clock. */
const BOTH = land.levels
  .flatMap((row) => {
    const hers = row.fights.find((f) => f.role === MARKSMAN);
    const his = row.fights.find((f) => f.cardName === HOUNDS_FIGHT);
    return hers && his && hers.at_s !== null && his.at_s !== null ? [{ level: row.level, atS: Math.max(hers.at_s, his.at_s) }] : [];
  })
  .reduce<{ level: number; atS: number } | null>((a, b) => (a === null || b.atS < a.atS ? b : a), null);

interface Seen {
  /** The pieces of each bolt of a burst, by the bolt's thing (thingOf): the ids of its pieces. */
  bolts: Map<number, Set<number>>;
  /** What the hazards of any tick broke of the sentence at Hazard.pieceOf (pieceStrays), each line once. */
  strays: Set<string>;
  /** The helpers alive in the hounds' fight, by their numbers, and the copies each formed, by the copies' ids. */
  helpers: Set<number>;
  copies: Map<number, Set<number>>;
  /** True from the tick the hounds' fight stands; the ride ends on the first tick after it that it stands no more. */
  fought: boolean;
}
const seen: Seen = { bolts: new Map(), strays: new Set(), helpers: new Set(), copies: new Map(), fought: false };
const into = (bag: Map<number, Set<number>>, key: number, id: number): void => {
  const ids = bag.get(key) ?? new Set<number>();
  ids.add(id);
  bag.set(key, ids);
};

function watch(state: State): boolean {
  for (const h of state.hazards) if (h.owner === 'boss' && h.attack === BURST) into(seen.bolts, thingOf(h), h.id);
  for (const line of pieceStrays(state.hazards)) seen.strays.add(line);
  const on = state.boss !== null && state.boss.card === HOUNDS_FIGHT;
  if (on) {
    seen.fought = true;
    for (const e of state.enemies) if (e.form === 'helper') seen.helpers.add(e.id);
    for (const h of state.hazards) if (h.own['hand'] === COPY && seen.helpers.has(h.ownerId)) into(seen.copies, h.ownerId, h.id);
  }
  return seen.fought && !on;
}

let facts: Facts;
let level: LevelId;
beforeAll(() => {
  if (BOTH === null) throw new Error('the data names no level of the land with the Marksman\'s fight and the fight of ' + HOUNDS_FIGHT);
  level = levelId({ land: land.number, level: BOTH.level });
  facts = rideOf(level, undefined, watch);
  if (process.env['LA7_SAY'] !== undefined) {
    console.log(`LA7 fights ride: ${level}, ticks ${facts.ticks}, bolts ${seen.bolts.size}, pieces a bolt ${[...seen.bolts.values()].map((ids) => ids.size).join(' ')}, helpers ${seen.helpers.size}, copies a helper ${[...seen.copies.values()].map((ids) => ids.size).join(' ')}`);
  }
});

describe('one ride of a level of Land 7 through the Courtier\'s fight and the Horse-Thief\'s, on the real loop', () => {
  it('the ride threw nothing and ended where it was watched to: the Horse-Thief\'s fight was met and is over', () => {
    expect(facts.thrown).toBeNull();
    expect(facts.end).toBe(WATCHED);
  });

  it('the Courtier\'s bursts are bent bolts: each bolt a thing of several pieces (boss-cards/LA7-gloaming-glade.md l.76)', () => {
    expect(seen.bolts.size).toBeGreaterThan(0);
    // A straight bolt is one piece; a bent one is several (marksman-la7-lure.ts, "one bent bolt as pieces").
    for (const [thing, ids] of seen.bolts) expect(ids.size, `the bolt of hazard ${thing}`).toBeGreaterThan(1);
  });

  it('no hazard of any tick of the ride breaks the contract\'s sentence of a thing in pieces (pieceStrays)', () => {
    expect([...seen.strays]).toEqual([]);
  });

  it('the Horse-Thief\'s hounds carry Fae Glamour: a helper of his fight forms a copy, and none forms a second ("Once per life", ENEMIES-behaviours.md l.594; GG7, boss-cards/LA7-gloaming-glade.md l.271)', () => {
    expect(seen.helpers.size).toBeGreaterThan(0);
    expect(seen.copies.size).toBeGreaterThan(0);
    for (const [helper, ids] of seen.copies) expect(ids.size, `the helper ${helper}`).toBe(1);
  });
});
