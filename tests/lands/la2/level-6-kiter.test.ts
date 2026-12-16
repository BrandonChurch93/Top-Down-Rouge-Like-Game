// The kiter's ride of the sixth level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down; level-1-kiter.test.ts says why a second rider).
// One ride, on the real loop.
//
// THE PLAN AGAINST THIS RIDE: BROKEN HUNT COUNT, the Wolfmother Thane's signature
// (game-plan/boss-cards/LA2-blackwood-weald.md l.139 to l.144). Sees (l.140): "the first wolf shows its full
// Cut-in Charge lane, 0.9 s per `wolfmother.hunt.tell_s`, plus first-loop extension. The successive cue
// starts only after the previous lane is clear of damage". Happens (l.141): "Up to
// `wolfmother.hunt.max_wolves` = 2 already living wolves make their plain Cut-in on the shown bearings; use
// regular Cut-in lane 1.50 L by 0.52 L and 0.26 s travel, Hit ... hold the second wolf through the first
// wolf's whole ordinary recovery". Never (l.143): "no overlap or attack with a clipped warning".
// Held on the marks the watcher saw in her fight, each number read from the data and the Cut-in's card by its
// name: every lane is the boss's mark and a wolf's making (a helper of the Pack Flanker's role), a Hit, the
// contract's box of the Cut-in's length and width (its card's rectangle), told the card's time or that and the first loop's extra (none
// with the extra after one without), live the Cut-in's travel; a count is of no more lanes than the card's
// wolves, and a lane of a count is laid no sooner than the end of the lane before it and that wolf's
// ordinary recovery.
// NOT HELD HERE (the watcher writes down marks, not hits or the wolves' places): "on the shown bearings", and
// the whole of Can do (l.142: the hit on her hand, the blanked count, the opening): NOT RIDDEN by this rider
// as far as the watcher sees. MEASURED Dec 9, 2026 (a probe of this ride that read the role's loop): her
// first lane of this ride was laid in her second loop, so the first loop's extra on a lane is NOT RIDDEN.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/index';
import { enemyCardNumber } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { BROKEN_HUNT_COUNT } from '../../../src/sim/boss/warlord-la2';
import { data } from '../../sim/integration/bed';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel, rideOf } from './level';
import { land } from './ride';
import type { SeenHazard } from './ride';
import { BOSS, EPS, NONE, ONE, TWICE, fightOf, sets, tellsInOrder } from './signs';

rideLimit();

/** The level's place in the second land's list, counted from nought: the sixth. No number of the game. */
const SIXTH = 5;

/**
 * TO ITS END OR TO THE CAP (MEASURED Dec 9, 2026, on main 988badfc: 72000 steps of a cap of 72000, the third
 * fight begun on tick 63427 and not ended; MEASURED Dec 13, 2026, 2:07 AM MT, on the elites' one head d831a0b1
 * over main 48c727d8: 71254 steps of the same cap, the end a Clear): the clauses of the level's end are
 * asked of this ride where it ends before the cap, and nothing is asked of them where it runs to the cap
 * (level.ts, `ends` and `endHeld`).
 */
landLevel(SIXTH, {}, 'kiter', false);

/** The plan's words: her role (the level's row), her wolves' role and the heading of their card (l.141 "their plain Cut-in"), the lane's class. */
const WARLORD = 'Warlord';
const WOLF = 'Pack Flanker';
const CUT_IN = 'Cut-in, Pack Flanker';
const HELPER = 'helper';
const HIT = 'Hit';
const RIDER = 'kiter';
/**
 * The contract's box (src/sim/contract/types.ts, BoxShape): its middle, its half length as a vector along its
 * way, its half width. A lane of the count is told by it, its card's rectangle (ENEMIES-behaviours.md l.135;
 * the manager's BUILD-36, "nothing of a lane hurts beyond its card's rectangle"): a capsule stood here until
 * the cure of the bosses' builder's tests/sim/boss/warlord-la2-lane-box.test.ts, and this pin moved with it.
 */
type Box = { kind: 'box'; x: number; y: number; hx: number; hy: number; w: number };
type BoxLane = SeenHazard & { shape: Box };
const isBoxLane = (h: SeenHazard): h is BoxLane => (h.shape as { kind?: string }).kind === 'box';
/** A box's length, from the middle of one short side to the middle of the other. */
const lengthOf = (b: Box): number => TWICE * Math.hypot(b.hx, b.hy);

describe('the plan against the kiter\'s ride of the sixth level: the Wolfmother Thane\'s Broken Hunt Count', () => {
  it('every lane is a wolf\'s plain Cut-in lane, a Hit, told the card\'s time and live the Cut-in\'s travel; a count is of no more lanes than the card\'s wolves, each after the end and the ordinary recovery of the one before it', () => {
    const { level } = rideOf(SIXTH, RIDER);
    const hers = fightOf(SIXTH, RIDER, WARLORD);
    const n = (name: Parameters<typeof data.number>[0]): number => data.number(name);
    const most = n('wolfmother.hunt.max_wolves');
    const tell = ticksOf(n('wolfmother.hunt.tell_s'));
    const long = ticksOf(n('wolfmother.hunt.tell_s') + kitOf(data, land.number).firstLoopExtraTellS);
    const travel = Math.max(ONE, ticksOf(enemyCardNumber(CUT_IN, 'Strike', 'time_s')));
    const recovery = ticksOf(enemyCardNumber(CUT_IN, 'Recovery', 'time_s'));
    const lanes = hers.inside.filter((h) => h.attack === BROKEN_HUNT_COUNT);
    expect(lanes.length, `she drew her ${BROKEN_HUNT_COUNT} on this ride`).toBeGreaterThan(NONE);
    expect(lanes.every(isBoxLane), 'every lane is told by its card\'s rectangle, the contract\'s box').toBe(true);
    for (const lane of lanes.filter(isBoxLane)) {
      expect(lane.owner, `the lane laid on tick ${lane.tick}: whose mark`).toBe(BOSS);
      expect([lane.makerForm, lane.makerRole], `the lane laid on tick ${lane.tick}: its maker's form and role`).toEqual([HELPER, WOLF]);
      expect(lane.class, `the lane laid on tick ${lane.tick}: its class`).toBe(HIT);
      expect(Math.abs(lengthOf(lane.shape) - enemyCardNumber(CUT_IN, 'Strike', 'long_L')), `the lane laid on tick ${lane.tick}: its length against the Cut-in's`).toBeLessThanOrEqual(EPS);
      expect(Math.abs(TWICE * lane.shape.w - enemyCardNumber(CUT_IN, 'Strike', 'wide_L')), `the lane laid on tick ${lane.tick}: its width against the Cut-in's`).toBeLessThanOrEqual(EPS);
      expect(lane.endAt - lane.liveAt, `the lane laid on tick ${lane.tick}: the ticks it is live`).toBe(travel);
    }
    // A count: the lanes laid no further apart than a lane's own tell with the first loop's extra, its travel and the wolf's recovery.
    const counts = sets(lanes.filter(isBoxLane), long + travel + recovery);
    for (const count of counts) {
      expect(count.length, `the count begun on tick ${count[NONE]!.tick}: its lanes against the card's wolves`).toBeLessThanOrEqual(most);
      count.forEach((lane, i) => {
        if (i > NONE) expect(lane.tick, `the lane laid on tick ${lane.tick}: no sooner than the end and the recovery of the lane before it`).toBeGreaterThanOrEqual(count[i - ONE]!.endAt + recovery);
      });
    }
    const extra = tellsInOrder('the lane', lanes.map((l) => ({ tick: l.tick, told: l.liveAt - l.tick })), tell, long);
    const second = counts.filter((c) => c.length > ONE).length;
    console.log(`  ${level.id}, ${hers.card} (${hers.body}), ${BROKEN_HUNT_COUNT}: ${lanes.length} lanes in ${counts.length} counts, ${second} of them of more than one wolf${second === NONE ? ' (the second wolf of a count: NOT RIDDEN)' : ''}; ${extra} told with the first loop's extra (${long} ticks), the others ${tell}; live ${travel} ticks`);
  }, BED_MS);
});
