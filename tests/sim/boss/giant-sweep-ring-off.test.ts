// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 12 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of src/sim/boss/index.ts, of those both bosses of the first land run, that a change
// stood on through the lists, held here by a scene that turns red with that change (MEASURED, see the
// record). Tests alone; no line of src.
//
// THE SHOWN RING ON THE WARNING'S FIRST TICK, WITH THE KNIGHT AWAY FROM THE FIELD'S MIDDLE (addendum 007,
// rule 6; src/sim/boss/index.ts, `warning`: "It appears where the ring would lock now: there is nothing yet
// to glide from"; `ringShownOff` is what the camera reads: the shown spot less the knight's place). The
// sweep's change ADDED the knight's height where the line takes it off (`spot.y - state.rider.pos.y` to `+`):
// with no prop the offset was twice his y in place of nothing, so the camera's aim and, from the next tick,
// the faint ring itself stood off him by twice his distance from the field's middle line and glided back.
// It stood because every scene of the lists begins its warning with the knight on the field's middle, where
// twice nothing is nothing. The scenes here begin it with him at a place of the test's, off both axes.
//
// No number of the game is typed: the places are shares of the ring's radius, read by name.
import { describe, expect, it, vi } from 'vitest';
import { at, bossFixture, own, rideTo, tick, warn } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture through a warning, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The turns of the scenes, in radians: none on an axis. The test's own. */
const TURNS = [1 / 3, 2, 4 + 1 / 5] as const;

describe('the shown ring where the warning begins away from the field\'s middle (addendum 007, rule 6; sweep 12 of O3041)', () => {
  it.each([0, 1])('fight %i: with no prop the shown spot is the knight\'s place and its offset from him nothing, on the first tick of the warning and on every tick of it while he stands', (fight) => {
    for (const turn of TURNS) {
      const f = bossFixture();
      const r = f.data.number('boss_arena_radius_L');
      const place = at({ x: 0, y: 0 }, turn, r);
      rideTo(f, place);
      expect(f.state.rider.pos.x).not.toBe(0);
      expect(f.state.rider.pos.y).not.toBe(0);
      warn(f, fight);
      expect(own(f).ringShown, `turn ${turn}`).toEqual(f.state.rider.pos);
      expect(own(f).ringShownOff, `turn ${turn}`).toEqual({ x: 0, y: 0 });
      expect(f.state.boss!.ringShown, `turn ${turn}`).toEqual(f.state.rider.pos);
      expect(f.state.boss!.ringShownOff, `turn ${turn}`).toEqual({ x: 0, y: 0 });
      const last = f.ctx.ticks(f.data.number('boss_warning_s'));
      for (let i = 1; i < last; i++) {
        tick(f);
        expect(own(f).ringShown, `turn ${turn}, tick ${i}`).toEqual(f.state.rider.pos);
        expect(f.state.boss!.ringShownOff, `turn ${turn}, tick ${i}`).toEqual({ x: 0, y: 0 });
      }
    }
  });
});
