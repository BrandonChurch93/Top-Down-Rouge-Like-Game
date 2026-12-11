// THE ENTRY SIDE OF A BOSS IS TOLD FROM THE WARNING'S FIRST TICK (row O3030, the rules' half, beside O3025;
// floor reader 1, Dec 11, 2026, MT).
// The contract: src/sim/contract/types.ts, BossRing.gate (B6 (a), (c)): "the entry side, an angle in radians
// from the ring's centre as a sector's `dir`, from the warning's first tick: a lord's gate stands there and a
// boss's edge marker shows on it. Absent = not told."
// The plan: game-plan/ENEMIES-bosses.md l.60, at 3.0 s "the boss enters from its marker"; l.79, "The boss enters
// at the locked ring's wall on the side its edge marker showed"; game-plan/SCREENS-run.md l.16 and l.943, the
// warning's always-on entry-edge marker "showing where the boss will ride in" (LR83).
// The rules choose the side on the warning's first tick (src/sim/boss/index.ts: the side the rider faces when
// the warning starts) and keep it in the module's own bag, which no screen may read. So a screen can show the
// marker only where the fight's ring tells the side.
// HELD, on the boss's fixture, for the last fight of the fixture's level, the knight facing each way once:
// - on every tick of the warning `ring.gate` is told (a number);
// - the side it tells is the one side through the whole warning, and it is the side of the ring the boss then
//   stands on when the fight starts.
// Not held: the angle to a hair, and a lord's gate (the lords' seam writes its own).
// The whole chain to the screen is held by tests/ui/warning-entry-marker.test.ts (row O3025).
// No word and no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { bossBody, bossFixture, tick, warn } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of
 * the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The two ways a knight faces (src/sim/contract/types.ts, Rider.facing). */
const FACINGS = [1, -1] as const;
/** The most ticks a warning is waited for: the warning's own length twice over. A bound of the test, no number of the game. */
const TWICE = 2;

/** The side of the ring a place stands on, by the greater of its two offsets from the ring's middle. */
function sideOf(ring: { x: number; y: number }, pos: { x: number; y: number }): string {
  const dx = pos.x - ring.x;
  const dy = pos.y - ring.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'right' : 'left';
  return dy >= 0 ? 'bottom' : 'top';
}

/** The side an angle from the ring's centre points to (a sector's `dir`: its cosine along x, its sine along y). */
function sideOfAngle(dir: number): string {
  return sideOf({ x: 0, y: 0 }, { x: Math.cos(dir), y: Math.sin(dir) });
}

/** The last fight's warning played tick by tick, the knight facing one way when it starts. */
function warningOf(facing: 1 | -1) {
  const f = bossFixture();
  f.state.rider.facing = facing;
  warn(f, f.data.level(f.state.meta.start.level).fights.length - 1);
  const limit = TWICE * f.ctx.ticks(f.data.number('boss_warning_s'));
  let ticks = 0;
  let untold = 0;
  const told = new Set<string>();
  for (let i = 0; i < limit && f.state.boss !== null && f.state.boss.stage === 'warning'; i++) {
    ticks += 1;
    const gate = f.state.boss.ring?.gate;
    if (typeof gate === 'number') told.add(sideOfAngle(gate));
    else untold += 1;
    tick(f);
  }
  const fight = f.state.boss;
  const started = fight !== null && fight.stage === 'fight' && fight.ring !== null;
  const entered = started ? sideOf(fight.ring!, bossBody(f).pos) : null;
  return { ticks, untold, told: [...told], entered };
}

describe('the entry side of a boss in the ring, from the warning\'s first tick (contract B6: BossRing.gate; ENEMIES-bosses.md l.60, l.79)', () => {
  for (const facing of FACINGS) {
    it(`the knight facing ${facing}: every tick of the warning tells the entry side, the side the boss then enters by`, () => {
      const ride = warningOf(facing);
      // The warning stood and the boss came in: what the test rides is there.
      expect(ride.ticks, 'ticks of the warning').toBeGreaterThan(0);
      expect(ride.entered, 'the side the boss entered by').not.toBeNull();
      expect(ride.untold, `ticks of the warning's ${ride.ticks} with no ring.gate told`).toBe(0);
      expect(ride.told, 'the sides ring.gate told through the warning').toEqual([ride.entered]);
    });
  }

  it('the two ways the knight faces bring the boss in by two sides (the test rides both)', () => {
    const sides = FACINGS.map((facing) => warningOf(facing).entered);
    expect(new Set(sides).size).toBe(FACINGS.length);
  });
});
