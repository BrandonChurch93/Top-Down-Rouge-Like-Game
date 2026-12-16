// ROW O2619 (the keeper's rev 239; the scaffold builder's mail of Dec 10, 2026, 3:14 AM MT: "a refused Save and
// leave leaves the Leave screen standing with nothing said; no composed moment holds a banner there").
// game-plan/GAME-PLAN-exact-rules.md l.103, G6: "If that write fails, stay frozen on the Leave screen with the
// failure banner and a route back to Pause; do not claim the run is saved or discard it."
//
// WHAT IS HELD HERE, on the four windows, through the page's own core and as drawn, with a store that refuses
// from before the Pause (tests/app/leave-refused.ts): the halves of G6 that stand today. After SAVE AND LEAVE is
// pressed on such a store the Leave screen stands, the ride is frozen where it was (no step of its clock, no
// end), nothing is banked, Main is not opened, and CANCEL is live and leads back to Pause.
// THE BANNER is asked beside this file, by tests/app/leave-refused-banner-owed.test.ts (the same row, G6).
// HELD HERE TOO: SAVE AND LEAVE is live and its press is taken (G6, above; game-plan/LEAD-RULINGS.md l.488,
// LR365: "`Save and leave` is not dimmed. On a failed write the run stays frozen on the Leave prompt"). A press
// that is not taken would leave every line under it true of a screen nobody pressed: the press asks it first.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { composed, stepTo } from './helpers';
import { CANCEL, LEAVE_SCREEN, PAUSED, SAVE_AND_LEAVE, leaveRefused, settled } from './leave-refused';

describe('a refused Save and leave leaves the ride frozen on the Leave screen, with the way back to Pause (row O2619, G6)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the Leave screen stands, the ride is neither stepped, ended nor banked, and CANCEL leads back to Pause`, async () => {
      const { core, saves } = await leaveRefused(window);
      expect(saves.status(), 'the store refused the paused checkpoint').toBe('cannotSave');
      expect(core.screen().id).toBe(LEAVE_SCREEN);
      const tick = core.state()!.clock.tick;
      const gold = saves.account().gold;
      const rides = saves.rides();
      expect(core.act(SAVE_AND_LEAVE), 'the press is taken').not.toBe('none');
      // As many looks as there are windows: the page steps on, and the save answers what it was given.
      for (const _ of WINDOWS) { core.step(); await settled(saves); }
      expect(core.screen().id, 'the Leave screen stands').toBe(LEAVE_SCREEN);
      expect(core.state(), 'the ride is not discarded').not.toBeNull();
      expect(core.state()!.run.end, 'the ride is not ended').toBeNull();
      expect(core.state()!.clock.tick, 'the ride is frozen').toBe(tick);
      expect(saves.account().gold, 'nothing is banked').toBe(gold);
      expect(saves.rides()).toBe(rides);
      expect(saves.status()).toBe('cannotSave');
      // The route back to Pause.
      expect(composed(core).controls.find((c) => c.id === CANCEL)?.enabled, 'CANCEL is live').toBe(true);
      core.act(CANCEL);
      stepTo(core, PAUSED);
      expect(core.state()!.run.end).toBeNull();
      expect(core.state()!.clock.tick).toBe(tick);
    }, RIDES_REAL_LOOP_MS);
  }
});
