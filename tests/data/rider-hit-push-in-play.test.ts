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
      let steps = 0;
      // The cap: a hand's own steps move no clock, so the steps may outrun the ticks, and never threefold.
      while (state.run.end === null && state.clock.wave < until && steps < until * 3) {
        const hp = state.rider.hp;
        const x = state.rider.pos.x;
        const y = state.rider.pos.y;
        const tick = state.clock.tick;
        sim.step(state.run.overlay !== null ? answers.inputs(state) : [{ type: 'steer', x: 0, y: 0 }]);
        steps += 1;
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
      expect(told.hits).toBeGreaterThanOrEqual(HITS_AT_LEAST);
      // A knight who gives no steer and is hit by regular bodies alone stands where he stood.
      expect(told.movedOffAHit).toBe(0);
    }, RUNS_THE_LOOP_MS);
  }
});
