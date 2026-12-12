// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 8 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of the boss's walk (src/sim/boss/index.ts, walk) that a change stood on through
// the lists, held here by a scene that turns red with that change (MEASURED, see the record). Tests alone;
// no line of src.
//
// THE RING'S WALL SHUTS THE KEPT SIDE OF A SOLID WHEREVER ON THE WALL IT HOLDS HIM (index.ts, wayRound:
// "Where the ring's wall shuts the kept side the boss turns to the other side, once for that solid";
// ENEMIES-behaviours.md l.25: a ground body "keeps the nearer free side of a solid object until the goal
// opens"). The wall holds a body by drawing it back along the line from the ring's middle. Where that line
// is level with one of the ground's two axes the wall moves one coordinate of his place and not the other.
// The sweep's change counted him held only where BOTH moved (`boss.pos.x !== to.x || boss.pos.y !== to.y`
// to `&&`), and it stood: the scenes of tests/sim/boss/solids.test.ts meet the wall off the axes. On an
// axis he then never turned: he stood at the wall, walking into it, for as long as the rider stayed beyond
// the solid.
// THE SCENE: a long solid lies level, just above the level line through the ring's middle, from inside
// the ring to the wall on one side; the Giant stands on that line under it, the solid's middle on the far
// side of his line from the wall, so the nearer free side is the wall's, and it is shut. The knight stands
// straight beyond the solid. He walks along its edge to the wall on the level line, is held there by one
// coordinate alone (the scene says so itself, to the bit), turns once, walks back round the solid's open
// end and comes to the knight. Laid on each of the two sides of the ring.
// The solid's half length is a whole power of two, so that the way along its edge is level to the last
// bit: a size of the test's own, as its depth and its place are shares of the ring's and the body's. No
// number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { boss } from '../../../src/sim/boss/index';
import { solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, own, rideTo, tick, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: a fixture walked across its ring some times on a loaded machine; no number of the game. */
const WALK_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: WALK_LIMIT_MS });

/** How many times the ring's width the walk may take: to the wall, back round the solid and to the knight. The test's own. */
const WIDTHS = 3;
/** The greatest share of the ring's radius the solid's half length may be: its open end leaves him room to walk round. The test's own. */
const MOST_HALF = 7 / 10;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The Giant in a rest laid in his fight: he walks at the knight through it (as tests/sim/boss/solids.test.ts lays it). */
function resting(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  untilPhase(f, 'tell');
  boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
  return f;
}

describe('the ring\'s wall shuts the kept side of a solid on the level line through the ring\'s middle too (index.ts, walk and wayRound; the sweep of row O3041)', () => {
  for (const side of [1, -1] as const) {
    it(`the wall on the ${side > 0 ? 'greater' : 'lesser'} side of x: held by one coordinate alone, he turns to the solid's other side, once, and comes to the knight`, () => {
      const f = resting();
      const ring = f.state.boss!.ring!;
      const b = bossBody(f);
      const riderR = f.data.number('rider_body_radius_L');
      // The solid: half as deep as his body is wide; its half length the greatest whole power of two the room allows.
      const r = b.radius / 2;
      const half = 2 ** Math.floor(Math.log2(ring.r * MOST_HALF));
      // Its far end lies on the ring's edge itself, past the place the wall holds his middle at; its spine
      // lies level, above the level line by his radius, its own and a little clear ground between.
      const clear = NEAR;
      const solid: Solid = { id: 1, class: 'long', shape: { kind: 'capsule', x: ring.x + side * (ring.r - half), y: ring.y + b.radius + r + clear, hx: half, hy: 0, r } };
      f.state.field.solids = [solid];
      const most = ring.r - b.radius;
      // He stands on the level line, midway between the solid's middle and the place the wall holds him at.
      const from = { x: (solid.shape.x + ring.x + side * most) / 2, y: ring.y };
      // The knight straight beyond the solid, clear of it by more than the Giant's width.
      const riderAt = { x: from.x, y: solid.shape.y + r + riderR + b.radius * 3 };
      // The scene is what it says: both in the ring, the solid's middle on the far side of his line from
      // the wall, its open end with room for him between it and the wall.
      expect(away(riderAt, ring)).toBeLessThan(ring.r - riderR);
      expect((from.x - solid.shape.x) * side).toBeGreaterThan(0);
      expect(ring.r - Math.abs(solid.shape.x - side * half - ring.x)).toBeGreaterThan(b.radius * 2 + r + b.radius);
      b.pos = { ...from };
      b.prev = { ...from };
      rideTo(f, riderAt);
      const ticks = WIDTHS * f.ctx.ticks((2 * ring.r) / (f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s')));
      let turns = 0;
      let heldAt: Vec | null = null;
      for (let i = 0; i < ticks; i++) {
        if (own(f).phase !== 'rest' || own(f).until - f.state.clock.tick <= 1) boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
        const turned = own(f).roundTurned === true;
        tick(f);
        expect(own(f).phase).toBe('rest');
        // Never in the solid, never past the wall.
        expect(Math.min(...solidsOf(f.state).map((s) => solidGap(s.shape, b.pos.x, b.pos.y, b.radius)))).toBeGreaterThan(-NEAR);
        expect(away(b.pos, ring)).toBeLessThanOrEqual(most + NEAR);
        if (!turned && own(f).roundTurned === true) {
          turns += 1;
          if (heldAt === null) heldAt = { ...b.pos };
        }
      }
      // He turned, once; where he turned the wall held him on the level line, to the bit: his place across
      // is the line's own, and along it the wall's.
      expect(turns).toBe(1);
      expect(heldAt).not.toBeNull();
      expect(heldAt!.y).toBe(ring.y);
      expect(heldAt!.x).toBe(ring.x + side * most);
      // And he came to the knight.
      expect(away(b.pos, riderAt)).toBeCloseTo(b.radius + riderR);
    });
  }
});
