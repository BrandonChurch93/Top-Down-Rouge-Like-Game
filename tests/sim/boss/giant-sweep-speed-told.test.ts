// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 15, the first of the second pass (the keeper's row
// O3041; the lead's br192 of Dec 11, 2026): one line of src/sim/boss/index.ts that a change stood on through
// the lists, held here by a scene that turns red with that change (MEASURED, see the record). Tests alone;
// no line of src.
//
// A GIANT'S SPEED IS ITS MOVEMENT OF THE TICK BY THE SECOND, IN BOTH PARTS (the end of the giant's step in
// src/sim/boss/index.ts: `boss.vel.x = (boss.pos.x - boss.prev.x) * ctx.data.stepHz;` and the same of y; the
// contract's Enemy.vel, in L a second). The sweep's change took the height of the movement OVER the ticks of
// a second where it takes it times them (`* ctx.data.stepHz` to `/` on the line of y). It stood because the
// scenes of the lists that read a giant's speed stand the rider level with it, along x, where the height of
// its movement is nothing either way (the line of x was caught in sweep 11). Here the rider stands off both
// axes at a few bearings, out of the Hook's range, and the Giant walks up to him: on every tick from the
// entry until its first slot's tell its speed is asked in both parts, and that it moved in height at all.
//
// No number of the game is typed: the bearings and the distance in ranges are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import { at, bossBody, bossFixture, enter, own, rideTo, tick } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture through a walk up, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The bearings from the Giant at which the rider stands, off both axes, and how many of the Hook's ranges away: the test's own. */
const BEARINGS = [1 / 3, 2, 4 + 1 / 5, -1] as const;
const RANGES_AWAY = 3;
/** The most ticks a walk up is followed: the test's own; the walk is asked to have moved before it. */
const MOST_TICKS = 240;

describe('the speed a giant says of itself at the end of its step (the contract\'s Enemy.vel; sweep 15 of O3041)', () => {
  for (const bearing of BEARINGS) {
    it(`walking up to a rider at the bearing ${bearing}, off both axes: on every tick its speed is its movement of the tick by the second, along x and along y`, () => {
      const f = bossFixture();
      enter(f, 0);
      expect(own(f).kind).toBe('giant');
      const far = RANGES_AWAY * kitOf(f.data, f.state.meta.level.land).giant.hook.rangeL;
      // The rider stands where he is set, off both axes of the Giant's place at the entry.
      rideTo(f, at(bossBody(f).pos, bearing, far));
      let walked = 0;
      let high = 0;
      for (let i = 0; i < MOST_TICKS && own(f).phase !== 'tell'; i++) {
        tick(f);
        const boss = bossBody(f);
        const dx = boss.pos.x - boss.prev.x;
        const dy = boss.pos.y - boss.prev.y;
        expect(boss.vel.x, `tick ${i}, along x`).toBe(dx * f.data.stepHz);
        expect(boss.vel.y, `tick ${i}, along y`).toBe(dy * f.data.stepHz);
        if (dx !== 0 || dy !== 0) walked += 1;
        if (dy !== 0) high += 1;
      }
      // The scene stood: the Giant walked, and in height too.
      expect(walked).toBeGreaterThan(0);
      expect(high).toBeGreaterThan(0);
      // A second holds more ticks than one: the movement by the second is not the movement over the second's ticks.
      expect(f.data.stepHz).toBeGreaterThan(1);
    });
  }
});
