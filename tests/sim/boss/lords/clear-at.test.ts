// `BossFight.clearAt` of a lord's fight (the contract's key, agent/contract-t39; the lead's order of Dec 4,
// 2026, 1:41 AM MT; the row O1043): the tick the field clears in the lord's warning, written where the fight
// is made, beside `warningUntil`, and never moved after. game-plan/ENEMIES-lords.md l.26: "At 1.0 s into the
// warning, apply the shared field clearing". The moment is read from the plan's line by name; no number of
// the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { events, lordFixture, tick, warn } from './helpers';
import { SHARED_SPACE, take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lands a lord is built for: the frame that makes the fight is one for all of them. */
const LANDS = [1, 2, 3, 4, 5, 6, 7, 8];

describe('BossFight.clearAt of a lord: the tick the field clears, told where the fight is made', () => {
  for (const land of LANDS) {
    it(`land ${land}: told on the warning's first tick as the plan's moment into the warning, inside the warning`, () => {
      const f = lordFixture({ land });
      const from = f.state.clock.tick;
      warn(f);
      const fight = f.state.boss!;
      const into = f.ctx.ticks(take(SHARED_SPACE, 'Arrival', 'At NUM s into the warning')[0]!);
      expect(fight.clearAt).toBe(from + into);
      expect(fight.clearAt).toBeGreaterThan(from);
      expect(fight.clearAt).toBeLessThan(fight.warningUntil);
    });

    it(`land ${land}: never moved after, and the field clears on the first tick the clock stands on it`, () => {
      const f = lordFixture({ land });
      warn(f);
      const told = f.state.boss!.clearAt;
      expect(told).toBeDefined();
      let cleared: number | null = null;
      while (f.state.boss!.stage === 'warning') {
        tick(f);
        expect(f.state.boss!.clearAt, `tick ${f.state.clock.tick}`).toBe(told);
        if (cleared === null && events(f, 'fieldCleared').length > 0) cleared = f.state.clock.tick;
      }
      expect(cleared).toBe(told);
      // The ring is locked and the fight is on: the tick stands as it was told.
      expect([f.state.boss!.stage, f.state.boss!.clearAt]).toEqual(['fight', told]);
    });
  }
});
