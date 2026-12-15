// THE BOGGART'S STRIP ENDS AT THE RING'S WALL: what stands outside the ring denies no strip (the keeper's
// row O1137, the bosses' half; the keeper's pick 1574 of Dec 12, 2026, 6:25 PM MT).
//
// THE CARD. game-plan/boss-cards/LA7-gloaming-glade.md l.53: the strip is "shown only when the stone stands
// where the full 2.1 L width is clear to the ring wall". The strip ends at the ring's wall; nothing is said
// of the ground beyond it.
//
// THE FAULT, found by reading (src/sim/boss/breaker-la7.ts, the strip's sweep): a circle as wide as the
// strip is swept along its middle line to the ring's wall, so its round end reaches half the strip's width
// PAST the wall. The band outside a ring is narrower than that half width (`boss_arena_band_L`), and a
// map's wall is a solid of the state's list (src/sim/contract/types.ts, Solid: "A map's wall is a solid
// too, of class 'wall'"). So a ring locked beside a wall of its map (the Courtyard's levels of Land 7 hold a
// Breaker) lost a strip the card allows, and so did a ring with a prop just outside its wall.
//
// THE SCENES, each on the fixture: the Boggart on the ring's middle, its stone east of it, the knight in
// the strip, and one solid on the strip's middle line. No number of the game is typed: each is read by its
// name.
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { standingStone, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, hazard, own, planNumber, radians, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const SIGN = standingStone();

/** The ground a ring's lock leaves between its wall and a wall of the map: the band outside the ring. */
const BAND = proseNumber('boss_arena_band_L');

/** The Briar Boggart in its ring: the first plain such fight of its land. */
function boggart(): BossFixture {
  for (const lv of levels.find((l) => l.number === SIGN.land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${SIGN.land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${SIGN.land} has no plain Breaker`);
}

const lee = (f: BossFixture) => standingStoneOwn(f.state.boss!).lee;
const halfL = (f: BossFixture): number => f.data.number('boggart.lee_width_L') / 2;

/** The tick the rest before an attack ends, the Boggart and the rider where the test puts them. */
function lock(f: BossFixture, after: string, attack: string, boggartAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === after && own(f).until - f.state.clock.tick <= 1, `the last tick of the rest before the ${attack}`);
  const b = bossBody(f);
  b.pos = { ...boggartAt };
  b.prev = { ...boggartAt };
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe(attack);
}

/** The Smash on the ring's middle plants the stone east of it; gives the stone on the floor. */
function planted(f: BossFixture): { x: number; y: number; r: number } {
  const ring = f.state.boss!.ring!;
  const reach = f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
  lock(f, 'charge', 'smash', { x: ring.x, y: ring.y }, { x: ring.x + reach, y: ring.y });
  if (hazard(f).shape.kind !== 'circle') throw new Error('the Smash has no ring');
  untilPhase(f, 'strike', 'smash');
  const stones = f.state.field.barriers ?? [];
  expect(stones).toHaveLength(1);
  const st = stones[0]!.shape;
  if (st.kind !== 'circle') throw new Error('the stone is not round');
  return { x: st.x, y: st.y, r: st.r };
}

/**
 * The Quake locked with the Boggart on the ring's middle and the knight behind the stone, in the middle of
 * the strip, with the solids the scene lays (each made from the ring and the stone). True where the strip
 * is shown.
 */
function shown(solids: (f: BossFixture, ring: { x: number; y: number; r: number }) => Solid[]): boolean {
  const f = boggart();
  const ring = f.state.boss!.ring!;
  const st = planted(f);
  // The strip runs east from the stone's far side to the ring's wall: the stone lies east of the middle.
  expect(st.y).toBeCloseTo(ring.y, 6);
  expect(st.x).toBeGreaterThan(ring.x);
  f.state.field.solids = solids(f, ring);
  lock(f, 'smash', 'quake', { x: ring.x, y: ring.y }, { x: st.x + st.r + halfL(f), y: st.y });
  return lee(f) !== null;
}

/** A solid's own id in a scene: the test's, clear of the stone's. */
const ID = 1_000_000;

describe('the Boggart\'s strip ends at the ring\'s wall (LA7-gloaming-glade.md l.53, "the full 2.1 L width is clear to the ring wall"): what stands outside the ring denies none', () => {
  it('the ground of the scenes: half the strip\'s width is more than the band outside a ring, and with no solid the strip is shown', () => {
    const f = boggart();
    expect(halfL(f)).toBeGreaterThan(BAND);
    expect(shown(() => [])).toBe(true);
  });

  it('a wall of the map as near the ring as a ring\'s lock leaves it (the band outside the ring), across the strip\'s way: the strip is shown', () => {
    // The wall's flat inner face lies on the line the band's outer edge touches; its depth is the test's own.
    const wall = (_f: BossFixture, ring: { x: number; y: number; r: number }): Solid[] =>
      [{ id: ID, class: 'wall', shape: solidCapsule(ring.x + ring.r + BAND + BAND / 2, ring.y, ring.r + ring.r, BAND, radians(360 / 4)) }];
    expect(shown(wall)).toBe(true);
  });

  it('a prop on the strip\'s middle line a hair outside the ring\'s wall: the strip is shown; the same prop a hair inside it: no strip', () => {
    for (const [into, strip] of [[-NEAR, true], [NEAR, false]] as const) {
      const prop = (f: BossFixture, ring: { x: number; y: number; r: number }): Solid[] => {
        const r = f.data.number('rider_body_radius_L');
        return [{ id: ID, class: 'small', shape: solidCircle(ring.x + ring.r + r - into, ring.y, r) }];
      };
      expect(shown(prop), strip ? 'outside the wall' : 'inside the wall').toBe(strip);
    }
  });
});
