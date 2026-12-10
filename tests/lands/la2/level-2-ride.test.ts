// The fighter's ride of the second level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
//
// THE PLAN AGAINST THIS RIDE (the land team's reading; the ride is the one above, ridden once a process):
// - D1, THE GIANT BRIAR THRALL LEAVES THE LAND'S SNAG (game-plan/boss-cards/LA2-blackwood-weald.md l.190:
//   "Briar Snags (LR74): A completed Giant Hook can leave the regular's snag at the giant fan tip. Use the
//   unscaled rule ... including its timing and `LandRule.BriarSnagsCap` ... No snag from Warcry Rally, its
//   helpers or a cancelled Hook"; game-plan/ENEMIES-bosses.md l.612, LR74: "it also carries its land's rule
//   wherever its regular carries it ... These giants carry it: Giant Briar Thrall (Briar Snags)"). The
//   level's own row names the giant; the snag is the land's slowing patch as a regular's Hook leaves it.
//   Held on what the ride shows: of the giant's Hooks that struck while no slowing patch stood or waited
//   (levels 1 to 3: "a cap of one across the land, including pending reservations and visible instances",
//   game-plan/ENEMIES-behaviours.md l.523, so such a Hook is under the cap), one at least left a slowing
//   patch of the giant's own making; and no patch of the giant's making was first seen while its Warcry
//   Rally stood. The rule's other refusals (a site at rest, another rule's footprint, the way out; l.519,
//   l.523) may take a snag from one Hook, so the clause asks one of them all, not one of each.
import { describe, expect, it } from 'vitest';
import { NO_TICK } from '../../../src/sim/index';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel, rideOf } from './level';
import { bodyOfFight } from './ride';

rideLimit();

/** The level's place in the second land's list, counted from nought: the second. No number of the game. */
const SECOND = 1;
const NONE = 0;
/** The words of the ride's hazards: the effect of the land's slowing patch, and the giant's inherited attack as its card names it (l.189). */
const SLOW = 'slow';
const GIANT_HOOK = 'Giant Hook';

landLevel(SECOND);

describe('the plan against the ride of the second level: the giant of the Swarmer carries the land\'s rule (LR74)', () => {
  it('a completed Giant Hook struck under the cap leaves the regular\'s snag, the giant\'s own, and its Warcry Rally leaves none', () => {
    const { level, seen } = rideOf(SECOND);
    const fight = level.fights.find((f) => f.row.giantOf !== undefined);
    expect(fight, 'the level\'s row names a giant').toBeDefined();
    const giant = bodyOfFight(fight!);
    const own = seen.hazards.filter((h) => h.makerBody === giant);
    const hooks = own.filter((h) => h.attack === GIANT_HOOK && h.liveSeen !== NO_TICK);
    const snags = seen.hazards.filter((h) => h.effect === SLOW);
    const free = hooks.filter((h) => !snags.some((s) => s.tick <= h.lastTick && s.lastTick >= h.lastTick));
    const left = snags.filter((s) => s.makerBody === giant);
    // The boss's own marks (the owner's mend by the Land 2 team's yes of Dec 9, 2026, 4:14 PM MT): the rest of a
    // snag's site is a hazard of the giant's making too (owner 'enemies', l.523) and is none of them.
    const rallies = own.filter((h) => h.owner === 'boss' && h.attack !== GIANT_HOOK);
    console.log(`  ${level.id}, ${fight!.card} (${String(giant)}): ${hooks.length} Giant Hooks seen live, ${free.length} of them with no slowing patch standing at their end; ${left.length} slowing patches of the giant's making; ${rallies.length} other marks of the giant`);
    expect(hooks.length, 'the giant struck with its inherited Hook on this ride').toBeGreaterThan(NONE);
    expect(free.length, 'a Hook struck while no snag stood or waited').toBeGreaterThan(NONE);
    expect(left.length, 'the snags the giant\'s completed Hooks left').toBeGreaterThan(NONE);
    for (const s of left) {
      expect(rallies.some((r) => r.tick <= s.tick && r.lastTick >= s.tick), `the snag first seen on tick ${s.tick} came while a mark of the giant's that is no Hook stood`).toBe(false);
    }
  }, BED_MS);
});
