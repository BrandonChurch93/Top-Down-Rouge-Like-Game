// The bed's run of a push at the ring's wall (the lead's job of Dec 2, 2026, 8:36 PM MT; game-plan/
// BALANCE-build.md l.112, "then clip displacement along the line away from the source against terrain or arena
// edges"; ENEMIES-bosses.md l.84, "Ours is a solid wall"; GAME-PLAN-exact-rules.md l.95, the Rise again's
// push, "limited to legal space"). The rider who keeps as far from the boss as its ring lets him stands at
// the wall; with the revive bought he falls there among the helpers and rises again. The bed reads each push
// of the ride that waits and where its body stands a tick later: none may stand past the wall. Whether a push
// of the ride points at the wall is the ride's luck (with solids on the field no push of this seed's fight
// does; the lead's word of Dec 2, 2026, 10:47 PM MT), so the meeting itself is staged in the ride's own
// fight (wall-stage.ts): bodies stood near the wall and pushed from the ring's middle, on the real modules.
import { expect, it } from 'vitest';
import { AwayRider, BED_SEEDS, realModules, start } from './bed';
import { ringLine } from './ring';
import { LONG, bedSuite } from './suite';
import { stagePushAtWall } from './wall-stage';
import { rideLimit } from './limits';

rideLimit();

/** The staged push asks the modules that make a fight and move its bodies. */
const whole = ['rider', 'field', 'director', 'enemies', 'weapons', 'boss'].every((name) => realModules().includes(name));

bedSuite({
  name: `a rider at the ring's wall with the revive bought, seed ${BED_SEEDS[1]}`,
  seed: BED_SEEDS[1],
  rider: () => new AwayRider(BED_SEEDS[1], 'far'),
  start: { ...start, purchases: { ...start.purchases, revive: true } },
  also: (run) => {
    it.runIf(whole)('in the ride\'s own fight a push meets the ring\'s wall: bodies stood near it and pushed from the ring\'s middle stop on it', () => {
      expect(run().facts.boss.ringsLocked).toBeGreaterThan(0);
      const stage = stagePushAtWall(run().file);
      console.log(`  the staged push at the wall${stage.why === '' ? '' : ` (${stage.why})`}: at tick ${stage.tick}, ${stage.staged} bodies stood, ${stage.behindSolid} directions left out for a solid\n${ringLine(stage.ring)}`);
      expect(stage.why).toBe('');
      expect(stage.staged).toBeGreaterThan(0);
      // Every body the bed stood was pushed, would have ended past the wall, and was read a tick later.
      expect(stage.ring.atWall - stage.ring.solidFirst).toBeGreaterThanOrEqual(stage.staged);
      expect(stage.ring.notJudged).toBe(0);
      expect(stage.ring.firstPast).toBe('');
      expect(stage.ring.pastWall).toBe(0);
      expect(stage.ring.farthestBeyondStep).toBeCloseTo(0);
    }, LONG);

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
