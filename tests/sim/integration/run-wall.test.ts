// The bed's run of a push at the ring's wall (the lead's job of Dec 2, 2026, 8:36 PM MT; game-plan/
// BALANCE-build.md l.112, "then clip displacement along the line away from the source against terrain or arena
// edges"; ENEMIES-bosses.md l.84, "Ours is a solid wall"; GAME-PLAN-exact-rules.md l.95, the Rise again's
// push, "limited to legal space"). The rider who keeps as far from the boss as its ring lets him stands at
// the wall; with the revive bought he falls there among the helpers and rises again, and the bodies the Rise
// again pushes outward meet the wall. The bed reads each push that waits and where its body stands a tick later.
import { expect, it } from 'vitest';
import { AwayRider, BED_SEEDS, start } from './bed';
import { bedSuite } from './suite';

bedSuite({
  name: `a rider at the ring's wall with the revive bought, seed ${BED_SEEDS[1]}`,
  seed: BED_SEEDS[1],
  rider: () => new AwayRider(BED_SEEDS[1], 'far'),
  start: { ...start, purchases: { ...start.purchases, revive: true } },
  also: (run) => {
    it('in a real fight a push meets the ring\'s wall', () => {
      const ring = run().facts.ring;
      expect(run().facts.boss.ringsLocked).toBeGreaterThan(0);
      expect(ring.atWall).toBeGreaterThan(0);
      expect(ring.atWall - ring.notJudged).toBeGreaterThan(0);
    });

    it('the body stops on the wall: a tick later none stands past it, and each stands where its line meets it, but for its own step', () => {
      const ring = run().facts.ring;
      // Addendum 005: never past the wall.
      expect(ring.firstPast).toBe('');
      expect(ring.pastWall).toBe(0);
      // The point is the bed's own sum (ring.ts), not the module's: where the push's line leaves the circle
      // of the ring's radius less the body's. The body takes its own step of the tick after its push is
      // applied (the lead's word of Dec 2, 2026, 9:11 PM MT: the bound of 0 L was the bed's fault), so the
      // bound is that step and no more.
      expect(ring.farthestBeyondStep).toBeCloseTo(0);
    });
  },
});
