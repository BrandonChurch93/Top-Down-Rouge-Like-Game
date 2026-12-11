// EDGES OF THE SKYLORD (src/sim/boss/skylord.ts), found by the sweep the lead asked for (br176 of Dec 10,
// 2026, 3:28 PM MT: "a sweep of small changes over your own src against its fast tests: name each change no
// test catches and write the missing test, tests alone").
//
// The sweep: a seeded sample of the small changes of one sign of skylord.ts, one at a time, against the
// tests of tests/sim/boss that read the Skylord (the slow ones named in the record left out). Two of those
// that stood with every such test green are held here, on the role's fixture (a third, a Freeze in a beat's
// tell, is held for every role in roles-waits.test.ts):
//   1. A DRUM THAT ROLLS AWAY FROM A LONG BLOCK IS NOT STOPPED BY IT (`rollLength`, "the long block's sides:
//      where the drum's middle comes within its rim of the middle line"; LA4-scorched-wastes.md l.128, "at
//      the first solid pillar or wall"): a long block that lies behind the place the drum lands, across its
//      way, stops nothing; the same block ahead of it stops the drum where the two touch (the change: the
//      block behind stopped it as far ahead as it lay behind);
//   2. AFTER ITS OPENING IT IS IN THE AIR AGAIN (ENEMIES-bosses.md l.427, the opening on the ground; l.145,
//      "it rests"): where the loop's first Block Drop has no way out and it rests in its place, it rests in
//      the air, and its body says so (the change: it rested on the ground, where the one test of it played
//      the Block Drop, which takes it up itself).
// No number of the game is typed here: the test's own lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { bossCards } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { cardLane, hazardById, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The places a length is compared to. */
const PLACES = 9;
/** The id of the block the test lays by hand, and how many of its lives it lies: the test's own. */
const LAID = { id: 7, lives: 4 };

type F = RoleFixture<SkylordKit>;
const own = (f: F) => skylordOwn(f.fight);
const far = (a: Vec, b: Vec) => hypot(a.x - b.x, a.y - b.y);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

/** The lands whose Skylord's card names a roll, and the first of them: read from the data (as skylord-roll.test.ts). */
const ROLLING = Object.keys(bossCards)
  .filter((code) => (bossCards[code] ?? []).some((c) => c.role === 'Skylord' && c.settings.some((s) => s.endsWith('.roll_len_L'))))
  .map((code) => Number(code.replace('LA', '')));

describe('edges of the Skylord the sweep found unheld (skylord.ts; br176)', () => {
  describe('1. a long block across the way of a drum that rolls', () => {
    /**
     * The Skylord of the first land whose block rolls; the rider in the ring's middle, the first Block Drop
     * locked on him; a long block laid by hand across the drum's way, its middle `along` the way from the
     * ring's middle (behind it where `along` is less than nought), as long each side as the drum is across.
     * Gives the length of the lane the drum is told to roll, and the lengths the test counts with.
     */
    function rolled(along: (roll: number, reach: number) => number): { lane: number; roll: number; reach: number } {
      const f = roleFixture(skylord, 'Skylord', false, ROLLING[NONE]!);
      f.answer = () => true;
      const mid = middle(f);
      const gap = far(f.body.pos, mid);
      const u = { x: (mid.x - f.body.pos.x) / gap, y: (mid.y - f.body.pos.y) / gap };
      const r = f.kit.drop.blockR;
      const roll = f.kit.drop.roll!.lenL;
      const reach = r + r;
      const d = along(roll, reach);
      own(f).blocks.push({
        id: LAID.id, x: mid.x + u.x * d, y: mid.y + u.y * d, r, hx: -u.y * reach, hy: u.x * reach,
        until: f.state.clock.tick + f.ctx.ticks(f.data.number('skylord.block_life_s')) * LAID.lives,
      });
      rideTo(f, mid);
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'drop' });
      expect(own(f).roll).not.toBeNull();
      const lane = cardLane(hazardById(f, own(f).roll!.hazard));
      return { lane: far({ x: lane.x0, y: lane.y0 }, { x: lane.x1, y: lane.y1 }), roll, reach };
    }

    it('the data names a land whose block rolls', () => {
      expect(ROLLING.length).toBeGreaterThan(NONE);
    });

    it('behind the place the drum lands, half a roll farther than the two touch: it stops nothing, the drum rolls its whole length', () => {
      const { lane, roll } = rolled((len, reach) => -(reach + len / TWICE));
      expect(lane).toBeCloseTo(roll, PLACES);
    });

    it('ahead of it, half a roll farther than the two touch: the drum halts where the two touch, half its length', () => {
      const { lane, roll } = rolled((len, reach) => reach + len / TWICE);
      expect(lane).toBeCloseTo(roll / TWICE, PLACES);
    });
  });

  it('2. after its opening, a first Block Drop with no way out: it rests in the air, and its body says so (l.427, l.145)', () => {
    const f = roleFixture(skylord, 'Skylord', false);
    until(f, () => own(f).phase === 'opening', 'the opening');
    expect(own(f).air).toBe('ground');
    expect(f.body.pose).toBeUndefined();
    // No way out of the new loop's first Block Drop: it rests in its place.
    f.answer = () => false;
    until(f, () => own(f).phase !== 'opening', 'the opening\'s end');
    expect(own(f)).toMatchObject({ phase: 'rest', loop: ONE });
    expect(own(f).air).toBe('air');
    expect(f.body.pose).toBe('air');
  });
});
