// The kiter's ride of the third level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down; level-1-kiter.test.ts says why a second rider).
// One ride, on the real loop.
//
// THE PLAN AGAINST THIS RIDE: BACKDRAFT BLOOM, the Rotcap Sporemother's signature
// (game-plan/boss-cards/LA2-blackwood-weald.md l.85 to l.91). Happens (l.87): "The last Bo1 ring's 1.4 L
// radius remains a cloud for `sporemother.cloud_life_s` = 3.0 s from impact, Graze at most once per sec under
// hit grace ... do not start it early or refresh the cloud". Never (l.89): "No extra blast, no cloud outside
// the warned rings, no stacked damage on shared impact".
// Held on the marks the watcher saw in her fight, each number read from her kit and the data by its name:
// every throw of the lob is of no more rings than the card's; every cloud lies on the round of the LAST ring
// of a whole throw, is laid live (no tell of its own: its ring was told) on the tick that ring's blast is
// over (never on a tick the blast hurts), is a Graze, is to end the cloud's life after the ring's impact and
// is not seen past that; a throw leaves one cloud at most, and a whole throw whose last ring burst inside
// the fight leaves one.
// NOT HELD HERE (the watcher writes down marks, not hits): "at most once per sec"; "The cloud also kills her
// Briar Thralls on contact"; the second striped rim (l.86); the whole of Can do (l.88: the ball through the
// cloud, the opening): NOT RIDDEN by this rider as far as the watcher sees.
import { describe, expect, it } from 'vitest';
import { NO_TICK, ticksOf } from '../../../src/sim/index';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { BACKDRAFT_BLOOM } from '../../../src/sim/boss/bombardier-la2';
import { data } from '../../sim/integration/bed';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel, rideOf } from './level';
import { land } from './ride';
import { EPS, NONE, ONE, burstSeen, fightOf, isRing, sets } from './signs';

rideLimit();

/** The level's place in the second land's list, counted from nought: the third. No number of the game. */
const THIRD = 2;

landLevel(THIRD, {}, 'kiter');

/** The plan's word for her role (the level's row), and the class of her cloud (l.87). */
const BOMBARDIER = 'Bombardier';
const GRAZE = 'Graze';
const RIDER = 'kiter';

describe('the plan against the kiter\'s ride of the third level: the Rotcap Sporemother\'s Backdraft Bloom', () => {
  it('a cloud on the round of the last ring of every whole lob and of no other, laid live on the tick that ring\'s blast is over, a Graze, to end the cloud\'s life after the ring\'s impact and not seen past it', () => {
    const { level } = rideOf(THIRD, RIDER);
    const hers = fightOf(THIRD, RIDER, BOMBARDIER);
    const lob = bombardierKit(data, land.number).lob;
    const life = ticksOf(data.number('sporemother.cloud_life_s'));
    const rings = hers.marks.filter((h) => h.attack === lob.name);
    const clouds = hers.marks.filter((h) => h.attack === BACKDRAFT_BLOOM);
    expect(rings.length, `she drew her ${lob.name} on this ride`).toBeGreaterThan(NONE);
    expect(clouds.length, `she drew her ${BACKDRAFT_BLOOM} on this ride`).toBeGreaterThan(NONE);
    expect(rings.every(isRing) && clouds.every(isRing), 'every ring and every cloud is a round').toBe(true);
    // A throw: the rings laid no further apart than the card's gap between its bulbs.
    const throws = sets(rings.filter(isRing), ticksOf(lob.gapS));
    const taken = new Set<number>();
    let whole = NONE;
    let stoodOut = NONE;
    for (const thrown of throws) {
      const tick = thrown[NONE]!.tick;
      expect(thrown.length, `the lob laid on tick ${tick}: its rings against the card's count`).toBeLessThanOrEqual(lob.count);
      const last = thrown[thrown.length - ONE]!;
      const left = clouds.filter(isRing).filter((c) => c.tick >= tick && c.tick <= last.endAt);
      expect(left.length, `the lob laid on tick ${tick}: its clouds`).toBeLessThanOrEqual(ONE);
      // The last ring's blast came: seen live, or landed on the rider on its first live tick (signs.ts, burstSeen).
      const burst = thrown.length === lob.count && burstSeen(last) && (hers.ended === NO_TICK || last.endAt < hers.ended);
      if (!burst) {
        expect(left.length, `the lob laid on tick ${tick}, ${thrown.length} rings of ${lob.count}, its last ${burstSeen(last) ? 'burst at the fight\'s end' : 'with no blast seen'}: its clouds`).toBe(NONE);
        continue;
      }
      whole += ONE;
      expect(left.length, `the whole lob laid on tick ${tick}: its cloud`).toBe(ONE);
      const cloud = left[NONE]!;
      taken.add(cloud.id);
      expect(Math.hypot(cloud.shape.x - last.shape.x, cloud.shape.y - last.shape.y), `the cloud laid on tick ${cloud.tick}: how far it lies from the lob's last ring`).toBeLessThanOrEqual(EPS);
      expect(Math.abs(cloud.shape.r - last.shape.r), `the cloud laid on tick ${cloud.tick}: its radius against the ring's`).toBeLessThanOrEqual(EPS);
      expect(Math.abs(last.shape.r - lob.radiusL), `the lob's last ring laid on tick ${last.tick}: its radius against the card's`).toBeLessThanOrEqual(EPS);
      expect(cloud.class, `the cloud laid on tick ${cloud.tick}: its class`).toBe(GRAZE);
      expect(cloud.liveAt, `the cloud laid on tick ${cloud.tick}: live from the tick it is laid`).toBe(cloud.tick);
      expect(cloud.tick, `the cloud laid on tick ${cloud.tick}: the tick its ring's blast is over`).toBe(last.endAt);
      expect(cloud.endAt - last.liveAt, `the cloud laid on tick ${cloud.tick}: its end after the ring's impact, in ticks`).toBe(life);
      expect(cloud.lastTick, `the cloud laid on tick ${cloud.tick}: last seen before its end`).toBeLessThan(cloud.endAt);
      if (cloud.lastTick === cloud.endAt - ONE) stoodOut += ONE;
    }
    expect(clouds.filter((c) => !taken.has(c.id)).map((c) => c.tick), 'the ticks of clouds that are no whole lob\'s').toEqual([]);
    expect(whole, 'whole lobs whose last ring burst inside the fight').toBeGreaterThan(NONE);
    console.log(`  ${level.id}, ${hers.card} (${hers.body}), ${BACKDRAFT_BLOOM}: ${throws.length} lobs, ${whole} whole with the last ring burst in the fight, a cloud each, ${life} ticks from the impact; ${stoodOut} of ${clouds.length} clouds seen to their last tick`);
  }, BED_MS);
});
