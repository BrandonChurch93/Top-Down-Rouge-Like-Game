// `rider_hit_push_L` (game-plan/BALANCE-feel.md l.510: "Forced world displacement on rider hit (zero
// preserves safe routes)", 0.00 L), measured in play. No file of the game reads the setting: its value is
// nothing, and the rules are built to push nobody (the hand reading of pipeline/settings-unread.read.tsv: the
// function a hit on the rider lands in, src/sim/rider/index.ts `land`, writes no place). This test asks it of
// the whole game and not of one function: a knight who gives no steer is ridden through the start of the
// game's first level, and on every tick that takes health from him his place moves by the setting, no more.
//
// THE BED: the game's own first start (`firstRideStart`), kept alive (CONTRACT 3, RunStart.keptAlive: a
// test rider's start, so that the hits go on), the real modules. He steers nowhere; where a hand opens he
// answers it as the test bed's rider does (tests/sim/integration/bed.ts, EveryTickRider), since a hand left
// open stops the world. The ride ends before the level's first fight is due: a boss's body moves a knight
// out of itself by a rule of its own (kit/addenda/008), which is no hit.
// `safety_after_hit_s` (game-plan/BALANCE.md l.72: "After any hit the knight cannot be hurt again for this
// long, from any source"), asked of the same rides: between two steps that tell a hit on him (the event
// `riderHit`, sent for a hit that landed and for no other) the world's clock moves by no less than the
// setting, on either seed; and, over the seeds together, the nearest two hits lie the setting apart and no
// further, so that a safety made longer is seen as one made shorter is. A knight who stands in a crowd is
// hit again on the first tick he can be.
// NOT measured: a knight who steers (his own speed moves him on the same tick, and the two cannot be told
// apart here); a hit inside a boss's ring; the look of the flinch (`rider_hit_recoil_L`, the painter's).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { buildData, firstRideStart } from '../../src/sim/contract/index';
import type { RunStart } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seeds ridden: the test's own, no number of the game. */
const SEEDS = [1, 2] as const;
/** The share of the time to the first fight that is ridden: the test's own, so that the ride ends well before it. */
const SHARE = 2 / 5;
/** A ride proves nothing with fewer hits than this: the test's own. */
const HITS_AT_LEAST = 10;
/** The least ticks between two hits that landed, by seed, as the rides told it: read by the last test. */
const nearest = new Map<number, number>();

describe('a hit moves the knight by rider_hit_push_L', () => {
  const data = buildData();
  const start = { ...firstRideStart(data), keptAlive: true } as RunStart;
  // The first fight of the level he starts in, by the level's own list of the data.
  const fights = data.level(start.level).fights.map((f) => f.atS);

  it('finds the first fight of the level the game starts in', () => {
    expect(fights.length).toBeGreaterThan(0);
    expect(Math.min(...fights)).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  for (const seed of SEEDS) {
    it(`seed ${seed}: on every tick that takes health from a knight who stands, his place moves by the setting`, () => {
      const push = settingNumber('rider_hit_push_L');
      const sim = createSim(start, seed, 'computer', buildModules());
      const state = sim.state;
      const answers = new EveryTickRider(seed);
      const until = ticksOf(Math.min(...fights) * SHARE);
      const told = { hits: 0, firstHitTick: -1, most: 0, movedOffAHit: 0 };
      const safety = ticksOf(settingNumber('safety_after_hit_s'));
      const landed = { count: 0, last: -1, least: Infinity };
      let steps = 0;
      // The cap: a hand's own steps move no clock, so the steps may outrun the ticks, and never threefold.
      while (state.run.end === null && state.clock.wave < until && steps < until * 3) {
        const hp = state.rider.hp;
        const x = state.rider.pos.x;
        const y = state.rider.pos.y;
        const tick = state.clock.tick;
        const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [{ type: 'steer', x: 0, y: 0 }]);
        steps += 1;
        const hitsNow = report.events.filter((e) => e.type === 'riderHit').length;
        if (hitsNow > 0) {
          // One step tells one hit at the most: the first one starts the safety that turns the next away.
          expect(hitsNow, `tick ${state.clock.tick}`).toBe(1);
          if (landed.last >= 0) {
            const apart = state.clock.tick - landed.last;
            expect(apart, `tick ${state.clock.tick}: a hit ${apart} ticks after the one before`).toBeGreaterThanOrEqual(safety);
            landed.least = Math.min(landed.least, apart);
          }
          landed.last = state.clock.tick;
          landed.count += 1;
        }
        if (state.clock.tick === tick) continue;
        const moved = Math.hypot(state.rider.pos.x - x, state.rider.pos.y - y);
        if (state.rider.hp < hp) {
          told.hits += 1;
          if (told.firstHitTick < 0) told.firstHitTick = state.clock.tick;
          told.most = Math.max(told.most, moved);
          expect(moved, `tick ${state.clock.tick}: a hit of ${hp - state.rider.hp}`).toBeCloseTo(push, 9);
        } else if (moved > 0) {
          told.movedOffAHit += 1;
        }
      }
      console.log(`rider_hit_push_L ${push}: seed ${seed}, ${state.clock.tick} ticks; ${told.hits} hits (the first at tick ${told.firstHitTick}), the most a hit's tick moved him ${told.most} L; ticks with no hit that moved him ${told.movedOffAHit}`);
      console.log(`safety_after_hit_s ${settingNumber('safety_after_hit_s')} (${safety} ticks): seed ${seed}, ${landed.count} hits landed, the nearest two ${landed.least} ticks apart`);
      expect(landed.count).toBeGreaterThanOrEqual(HITS_AT_LEAST);
      nearest.set(seed, landed.least);
      expect(told.hits).toBeGreaterThanOrEqual(HITS_AT_LEAST);
      // A knight who gives no steer and is hit by regular bodies alone stands where he stood.
      expect(told.movedOffAHit).toBe(0);
    }, RUNS_THE_LOOP_MS);
  }

  it('the nearest two hits of the rides lie safety_after_hit_s apart, and no further', () => {
    // The rides above are this test's: it stops by name where one of them did not run before it.
    for (const seed of SEEDS) if (!nearest.has(seed)) throw new Error(`seed ${seed} was not ridden before this test: run the file whole`);
    expect(Math.min(...nearest.values())).toBe(ticksOf(settingNumber('safety_after_hit_s')));
  }, RUNS_THE_LOOP_MS);
});
