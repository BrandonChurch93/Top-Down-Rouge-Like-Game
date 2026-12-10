// The contract's word BossFight.regenHeld (R110) is F3's wait's alone (BUILD-57, the manager's mail of Dec 4,
// 2026, 12:10 PM MT, in Brandon's place: "IN F3'S WAIT THE KNIGHT'S HEALTH DOES NOT MEND BY TIME, from the end
// of F3's strike until the tick he stands inside. Nothing else of his changes"; the lead's mail of 12:24 PM
// MT: "absent = none, so that no ride without a lord moves a hash"). So no other lord writes it in any phase,
// and the Winter Sovereign writes it in no phase when the knight stands inside. What the wait itself writes
// is held in sovereign-cards.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { enter, kit, lordFixture, own, rideTo, tick, toGate, until } from './helpers';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game reads
 * it and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lands of the game, by the data's own table of levels. */
const LANDS = lordFixture().data.tables.levels.map((l) => l.number);
/** Whole loops ridden in a phase before the test's hand ends it: of the test, no number of the game. */
const LOOPS = 2;

describe('BossFight.regenHeld is written by F3\'s wait alone', () => {
  for (const land of LANDS) {
    it(`land ${land}: the lord's fight from the lock through ${LOOPS} loops of each phase to his death, the knight at the ring's middle: the key is on no tick`, () => {
      const f = lordFixture({ land });
      enter(f);
      const seen = (): void => {
        rideTo(f, f.state.boss!.ring!);
        expect(f.state.boss !== null && 'regenHeld' in f.state.boss).toBe(false);
      };
      const phases = kit(f).phases;
      let ridden = 0;
      for (let phase = 1; phase <= phases; phase++) {
        until(f, () => { seen(); return own(f).step !== 'break'; }, 'the break ends');
        expect(own(f).phase).toBe(phase);
        until(f, () => { seen(); ridden += 1; return own(f).loop >= LOOPS; }, `${LOOPS} loops of phase ${phase}`);
        toGate(f);
        seen();
      }
      expect(own(f).step).toBe('dying');
      until(f, () => { if (f.state.boss !== null) seen(); return f.state.boss === null || f.state.boss.stage !== 'fight'; }, 'the fight ends');
      tick(f);
      expect(ridden).toBeGreaterThan(0);
    });
  }
});
