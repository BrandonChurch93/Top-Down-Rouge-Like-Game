/**
 * A LANE SHORTER THAN THE FRONT THAT HURTS IS NO RUN (the lead's ruling of Dec 6, 2026, 9:35 PM MT).
 *
 * THE FINDING (the capture builder's, on the judged wide ride of LA1.1, the Siege-Breaker Ogre; seen by the
 * lead on his sheet): the second Breaker Charge was told with a lane 0.35 L long and 1.6 L wide, cut by a
 * solid of the ring. The mark was a bar lying ACROSS the aim and read as a lane running the other way.
 *
 * THE PLAN: game-plan/ENEMIES-bosses.md l.154 "a mark that would pass the ring wall, a map wall or a solid
 * block is drawn only up to it ... Its travel time is the clipped length divided by the card's pace"; l.155
 * "a travelling body hurts only with its leading edge, a band as wide as the lane and 1 L deep at its front
 * (`boss_leading_edge_L` = 1)"; l.262 "Only its leading edge hurts (the front 1 L of the lane at that
 * moment)"; l.145 the plain attack that fails its check: the rest instead.
 *
 * THE RULING: "a lane shorter than the front that hurts is no run. In runLane the line that today returns
 * null for a lane under one step of the run returns null for a lane under the card front ... The Ogre takes
 * its rest in the place of the Charge and walks round the solid, as built; the same for each run of the
 * Twin Charge (B4). A lane of 1 L or more is told and run as today."
 *
 * HELD HERE, on the boss's fixture: a Charge whose lane a prop cuts under the front is not told: the Ogre
 * rests in the Charge's place, gives no ground, walks round the prop and charges when its lane is clear; the
 * first run of a Twin Charge the same; a second run so cut is cancelled with the skid (index.ts, secondRun,
 * as built for a second lane with no run); a lane of the front's length and more is told with its clipped
 * length, run, and ended on the prop in a Wall Stun (BALANCE-feel.md l.326), as before; and a lane that the
 * ring's wall alone cuts under the front is told as before (the PICK of runLane).
 *
 * Every number of the game is read by name. The shares of the front, the places in the ring and the widths
 * the lengths are held to are the test's own.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The land of the finding. */
const LAND = 1;
/** Lanes under the front, as shares of the front: the test's own. Each is longer than one step of the run (held below), so each was told before the ruling. */
const SHORT = [1 / 4, 1 / 2, 9 / 10];
/** Lanes of the front's length and more, as shares of the front: the test's own. */
const LONG = [101 / 100, 3 / 2, 2];

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The Breaker of the land in its ring, the plain body or the stronger: the first such fight of the land. */
function breaker(strong: boolean): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${LAND}.${lv.level}` as LevelId });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

/** The front that hurts (l.155, l.262), and one step of the run at the Charge's pace. */
function frontL(f: BossFixture): number {
  return f.data.number('boss_leading_edge_L');
}
function stepL(f: BossFixture): number {
  return f.data.number('breaker.charge.pace_L_per_s') / f.data.stepHz;
}

/**
 * The Ogre a quarter of the ring west of its middle, the knight a quarter east of it, still, and a Medium
 * prop on the line between them that the Ogre's body meets after a run of the length given: the lane the
 * Charge at him would be told with. Gives the prop.
 */
function cut(f: BossFixture, lane: number): Solid {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  const r = f.data.number('prop_medium_radius_L');
  const ogre = { x: ring.x - ring.r / 2, y: ring.y };
  const knight = { x: ring.x + ring.r / 2, y: ring.y };
  const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(ogre.x + b.radius + lane + r, ogre.y, r) };
  // The prop stands between the two bodies and touches neither.
  expect(solidGap(prop.shape, knight.x, knight.y, f.data.number('rider_body_radius_L'))).toBeGreaterThan(0);
  b.pos = { ...ogre };
  b.prev = { ...ogre };
  f.state.field.solids = [prop];
  rideTo(f, knight);
  rideTo(f, knight);
  return prop;
}

/** The last tick before the loop's first place begins: the entry's last. */
function beforeFirst(f: BossFixture): void {
  until(f, () => own(f).phase === 'entry' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the entry');
}

/** The last tick of the rest before the Twin Charge is told (the loop's last place on the stronger body). */
function beforeTwin(f: BossFixture): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Twin Charge');
}

/** The marks of the boss that are told or live. */
function marks(f: BossFixture): number {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length;
}

describe('the Breaker Charge (card B1): a lane a prop cuts shorter than the front that hurts is no run', () => {
  it('a lane under boss_leading_edge_L, longer than a step of the run: no Charge is told; the Ogre rests in the Charge\'s place, gives no ground and lays no mark', () => {
    for (const share of SHORT) {
      const f = breaker(false);
      const lane = share * frontL(f);
      expect(lane, `share ${share}`).toBeGreaterThan(stepL(f));
      expect(lane, `share ${share}`).toBeLessThan(frontL(f));
      beforeFirst(f);
      cut(f, lane);
      tick(f);
      expect(own(f).phase, `share ${share}`).toBe('rest');
      expect(own(f).attack, `share ${share}`).toBe('');
      expect('gives' in own(f), `share ${share}: it walks on round the prop`).toBe(false);
      expect(marks(f), `share ${share}`).toBe(0);
    }
  });

  it('a lane of boss_leading_edge_L and more is told with its clipped length, run, and ended on the prop in a Wall Stun, as before', () => {
    for (const share of LONG) {
      const f = breaker(false);
      const lane = share * frontL(f);
      expect(lane).toBeLessThan(f.data.number('breaker.charge.length_L'));
      beforeFirst(f);
      cut(f, lane);
      const stood = { ...bossBody(f).pos };
      tick(f);
      expect(own(f).phase, `share ${share}`).toBe('tell');
      expect(own(f).attack, `share ${share}`).toBe('charge');
      expect(Math.abs(own(f).lane - lane), `share ${share}: the lane told is ${own(f).lane} L`).toBeLessThanOrEqual(NEAR);
      expect(marks(f), `share ${share}`).toBe(1);
      until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the end of the run');
      expect(own(f).phase, `share ${share}`).toBe('wallStun');
      // The body ran the lane's length: its front edge at the prop (l.154).
      expect(Math.abs(away(bossBody(f).pos, stood) - lane), `share ${share}`).toBeLessThanOrEqual(NEAR);
    }
  });

  it('the Ogre that rests so walks round the prop, never in it, and charges when its lane is clear: the next Charge told has a lane of the front\'s length or more, and it is run', () => {
    const f = breaker(false);
    const b = bossBody(f);
    beforeFirst(f);
    const prop = cut(f, frontL(f) / 2);
    const stood = { ...b.pos };
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    let ticks = 0;
    let least = Infinity;
    let far = 0;
    while (!(own(f).phase === 'tell' && own(f).attack === 'charge')) {
      expect(ticks, 'no Charge was told in a level\'s length').toBeLessThan(limit);
      tick(f);
      ticks += 1;
      least = Math.min(least, solidGap(prop.shape, b.pos.x, b.pos.y, b.radius));
      far = Math.max(far, away(b.pos, stood));
    }
    console.log(`CHARGE-SHORT-LANE: the Ogre resting for a lane of half the front charged again after ${ticks} ticks (${(ticks / f.data.stepHz).toFixed(2)} s), its lane ${own(f).lane.toFixed(3)} L, having walked ${far.toFixed(3)} L from where it stood`);
    // It walked, and never into the prop.
    expect(far).toBeGreaterThan(0);
    expect(least).toBeGreaterThan(-NEAR);
    // The Charge it tells then has a lane of the front's length or more.
    expect(own(f).lane).toBeGreaterThanOrEqual(frontL(f));
    // And it is run: the body travels.
    const from = { ...b.pos };
    until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the end of the run');
    expect(away(b.pos, from)).toBeGreaterThanOrEqual(frontL(f) - NEAR);
  });
});

describe('the Breaker Charge at the ring\'s wall: the stun the rider baits is his (ENEMIES-bosses.md l.253, l.263 "stand between the Ogre and the wall to bait the stun")', () => {
  it('a lane that the ring wall alone cuts under the front is told as before and ends in the Wall Stun (the PICK of runLane: the ruling\'s line asks a solid)', () => {
    const f = breaker(false);
    const b = bossBody(f);
    const ring = f.state.boss!.ring!;
    const body = f.data.number('rider_body_radius_L');
    const lane = (9 / 10) * frontL(f);
    beforeFirst(f);
    // The Ogre's front the lane's length from the wall, east; the knight against its body, between it and the wall, in the ring.
    const ogre = { x: ring.x + ring.r - lane - b.hurtRadius, y: ring.y };
    const knight = { x: ogre.x + b.radius + body, y: ring.y };
    expect(away(knight, ring) + body).toBeLessThanOrEqual(ring.r);
    b.pos = { ...ogre };
    b.prev = { ...ogre };
    f.state.field.solids = [];
    rideTo(f, knight);
    rideTo(f, knight);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).toWall).toBe(true);
    expect(Math.abs(own(f).lane - lane), `the lane told is ${own(f).lane} L`).toBeLessThanOrEqual(NEAR);
    expect(own(f).lane).toBeLessThan(frontL(f));
    until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the end of the run');
    expect(own(f).phase).toBe('wallStun');
  });
});

describe('the Twin Charge (card B4): each run the same', () => {
  it('the first run: a lane under the front is not told, the Ogre rests in the Twin Charge\'s place and gives no ground; a lane of the front and more is told', () => {
    for (const share of [...SHORT, ...LONG]) {
      const f = breaker(true);
      const lane = share * frontL(f);
      expect(lane, `share ${share}`).toBeGreaterThan(stepL(f));
      beforeTwin(f);
      cut(f, lane);
      tick(f);
      if (share < 1) {
        expect(own(f).phase, `share ${share}`).toBe('rest');
        expect(own(f).attack, `share ${share}`).toBe('');
        expect('gives' in own(f), `share ${share}`).toBe(false);
        expect(marks(f), `share ${share}`).toBe(0);
      } else {
        expect(own(f).phase, `share ${share}`).toBe('tell');
        expect(own(f).attack, `share ${share}`).toBe('twin');
        expect(Math.abs(own(f).lane - lane), `share ${share}: the lane told is ${own(f).lane} L`).toBeLessThanOrEqual(NEAR);
      }
    }
  });

  it('the second run: a lane under the front is not told and the Twin Charge ends in its skid (l.296); a lane of the front and more is told from where the Ogre stopped', () => {
    for (const share of [...SHORT, ...LONG]) {
      const f = breaker(true);
      const b = bossBody(f);
      const ring = f.state.boss!.ring!;
      const lane = share * frontL(f);
      // The first run: from the ring's west, at a knight on its middle, a lane clear of the wall.
      beforeTwin(f);
      const ogre = { x: ring.x - ring.r + b.radius + frontL(f), y: ring.y };
      b.pos = { ...ogre };
      b.prev = { ...ogre };
      f.state.field.solids = [];
      rideTo(f, { x: ring.x, y: ring.y });
      rideTo(f, { x: ring.x, y: ring.y });
      tick(f);
      expect(own(f).phase, `share ${share}`).toBe('tell');
      expect(own(f).attack, `share ${share}`).toBe('twin');
      expect(own(f).toWall, `share ${share}: the first run stops short of the wall`).toBe(false);
      // Where the first run ends: the lane's length along the aim from where it stands.
      const end = { x: ogre.x + Math.cos(own(f).aim) * own(f).lane, y: ogre.y + Math.sin(own(f).aim) * own(f).lane };
      // The knight rides out of the lane, square to it, while it is told.
      const side = { x: end.x, y: end.y - ring.r / 2 };
      rideTo(f, side);
      rideTo(f, side);
      until(f, () => own(f).phase === 'strike' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the first run');
      // A prop between where the Ogre stops and the knight, the second lane's length from its body.
      const r = f.data.number('prop_medium_radius_L');
      f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(end.x, end.y - (b.radius + lane + r), r) }];
      tick(f);
      expect(away(b.pos, end), `share ${share}: the first run ended where its lane ends`).toBeLessThanOrEqual(NEAR);
      if (share < 1) {
        expect(own(f).phase, `share ${share}`).toBe('recovery');
        expect(own(f).toWall, `share ${share}`).toBe(false);
        expect(marks(f), `share ${share}`).toBe(0);
      } else {
        expect(own(f).phase, `share ${share}`).toBe('tell');
        expect(own(f).run, `share ${share}`).toBe(1);
        expect(Math.abs(own(f).lane - lane), `share ${share}: the lane told is ${own(f).lane} L`).toBeLessThanOrEqual(NEAR);
      }
    }
  });
});
