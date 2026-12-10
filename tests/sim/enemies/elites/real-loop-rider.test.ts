// The rider of ./real-loop.ts, held by a test of his own: he rides his circle, he does not stand.
//
// WHY THIS FILE. The elites' tests of the real loop (./sixteen-loop.test.ts, ./children-loop.test.ts) ride a
// knight who steers a circle "as a rider does who neither flees nor waits". On one ride he waited: LA3.2,
// seed 20261203, with the Coven Mire-Witch, the circle's steering pressed him square into a log of the
// level and he stood there from about tick 300 until his own weapons had killed her (a probe of Dec 6, 2026;
// STATED until this file). No rule of the game was broken (a rider who steers into a log stands); the fault
// was the test's rider, who now goes round what holds him (./real-loop.ts, `round`; the lead's yes of
// Dec 6, 2026, 12:29 PM MT). This file was written red against the rider as he was.
//
// WHAT IS HELD, of each of the sixteen elites, plain, on each seed of the integration bed: on the ride that
// brings him, within the time the level's first slot would have taken to fall due, the knight comes once
// round the middle of his circle: the turns of his place about that middle add up to a whole turn.
// What it does NOT hold: how near the circle he stays, how long a turn takes, the veteran's rides (the same
// levels' later ones, ridden by the two files above).
// No number of the game is typed: the circle's width is the longest range of the elite's cards, by name.
import { describe, expect, it } from 'vitest';
import { cardsOfElite, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { BED_SEEDS } from '../../integration/bed';
import { REAL_LOOP_MS, names, probe, rideTo } from './real-loop';

/** A whole turn, in radians. */
const WHOLE_TURN = Math.PI + Math.PI;

describe('the rider of the elites\' real loop comes round his circle on every ride', () => {
  for (const name of names) for (const seed of BED_SEEDS) {
    it(`${name}, seed ${seed}: the knight comes once round his circle within the slot's own time`, { timeout: REAL_LOOP_MS }, () => {
      const cards = cardsOfElite((s) => probe.ctx.ticks(s), probe.data.stepHz, name, false);
      const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
      const { ride, level } = rideTo(name, 1, far, seed);
      const { sim, state } = ride;
      const cap = sim.ctx.ticks(sim.data.level(level).eliteTimesS[0]!);
      const mid = ride.mid;
      const angle = (): number => Math.atan2(state.rider.pos.y - mid.y, state.rider.pos.x - mid.x);
      let last = angle();
      let turned = 0;
      let steps = 0;
      for (; steps < cap && Math.abs(turned) < WHOLE_TURN; steps++) {
        ride.step();
        expect(state.run.end, `${level}: the ride has not ended (tick ${state.clock.tick})`).toBeNull();
        const now = angle();
        let by = now - last;
        if (by > Math.PI) by -= WHOLE_TURN;
        else if (by < -Math.PI) by += WHOLE_TURN;
        turned += by;
        last = now;
      }
      expect(Math.abs(turned), `${level}: the knight came once round the middle of his circle in ${steps} ticks (the slot's time: ${cap} ticks)`).toBeGreaterThanOrEqual(WHOLE_TURN);
    });
  }
});
