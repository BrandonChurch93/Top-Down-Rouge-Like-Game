// LOT 9 of the sweep of the bosses' rules (the lead's bb57): what stops the Ogre's run and what it runs
// through (src/sim/boss/index.ts: solidsFor, runSolids, runMeets, endOnRim, leansOnWall, runLane, secondRun
// and the run's strike). Each clause was written against a change of those that every test of the bosses
// left green (the record J 154).
//
// THE PLAN. ENEMIES-bosses.md l.154: "a mark that would pass the ring wall, a map wall or a solid block is
// drawn only up to it". The contract's S1 (src/sim/contract/types.ts, Barrier): "a body or the knight that
// overlaps it at the raise passes it until he is once clear of it. `passing` holds who still passes".
//
// WHAT IS HELD:
//   1. a barrier that another body passes, and the Ogre does not, stops the Ogre's Charge, also while the
//      Ogre passes a barrier of its own: who passes is read by the id, not by the list's having a name in it;
//   2. a barrier that the Ogre itself passes does not stop its Charge: the lane is told and run as with no
//      barrier there;
//   3. a solid that stands beyond the ring's wall does not make the lane longer than the wall leaves it;
//   4. a wall at the very length of the Charge ends the run in a Wall Stun;
//   5. a prop that only brushes the Ogre's flank does not turn the run: the body keeps its line;
//   6. the second run of a Twin Charge turns the body's face to its new aim.
//
// Every number of the game is read from the data by its name or from the state the boss laid; the sizes of
// the scenes are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { hypot } from '../../../src/core/math';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Barrier, LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, body, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The land of the scenes: the first. */
const LAND = 1;
/** The lane the barrier of the first test leaves, in fronts that hurt: longer than one, so it is told. A size of the test. */
const LANE_FRONTS = 2;
/** How far the prop of the fifth clause lies in the Ogre's flank, in L: less than any slack of the arithmetic the lane is asked with (the test holds that: the lane is told whole). A size of the test. */
const BRUSH_L = 1 / 2 ** 34;
/** The steps a barrier of the tests stands: longer than any scene here. A limit of the test. */
const STANDS = 100_000;

const away = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);

/** The Breaker of the land in its ring, the plain body or the stronger: the first such fight. */
function breaker(strong = false): BossFixture {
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

/** The Ogre a quarter of the ring west of its middle, the knight a quarter east of it, and still. Gives the Ogre's place. */
function faced(f: BossFixture): Vec {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  const ogre = { x: ring.x - ring.r / 2, y: ring.y };
  const knight = { x: ring.x + ring.r / 2, y: ring.y };
  b.pos = { ...ogre };
  b.prev = { ...ogre };
  rideTo(f, knight);
  rideTo(f, knight);
  return ogre;
}

/** The Ogre and the knight on the ring's line to the east, the knight between the Ogre and the wall, and still. */
function east(f: BossFixture, ogre: Vec): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  b.pos = { ...ogre };
  b.prev = { ...ogre };
  const knight = { x: (ogre.x + b.radius + ring.x + ring.r) / 2, y: ring.y };
  rideTo(f, knight);
  rideTo(f, knight);
}

/** What a Charge told on the next tick comes to: its lane, whether it is to end in a wall, where it ends and in what, and every place of the run. */
function charged(f: BossFixture): { lane: number; toWall: boolean; phase: string; end: Vec; ran: Vec[] } {
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('charge');
  const lane = own(f).lane;
  const toWall = own(f).toWall;
  const ran: Vec[] = [];
  until(f, () => {
    if (own(f).phase === 'strike') ran.push({ ...bossBody(f).pos });
    return own(f).phase !== 'tell' && own(f).phase !== 'strike';
  }, 'the end of the run');
  return { lane, toWall, phase: own(f).phase, end: { ...bossBody(f).pos }, ran };
}

/** A round barrier raised by the fixture's field, to be passed by whoever is under it at the raise. */
function raise(f: BossFixture, at: Vec, r: number): Barrier {
  const id = f.ctx.modules.field.raise!(f.state, f.ctx, { shape: solidCircle(at.x, at.y, r), until: f.state.clock.tick + STANDS, owner: 'boss', passUntilClear: true });
  return f.state.field.barriers!.find((b) => b.id === id)!;
}

/** The last tick before the loop's first place begins: the entry's last. */
function beforeFirst(f: BossFixture): void {
  until(f, () => own(f).phase === 'entry' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the entry');
}

describe('the Breaker Charge (card B1) and a barrier that is passed (the contract\'s S1)', () => {
  it('a barrier another body passes, and the Ogre does not, stops the Charge, though the Ogre passes a barrier of its own: its lane is told up to it and the run ends on it', () => {
    const f = breaker();
    const lane = LANE_FRONTS * f.data.number('boss_leading_edge_L');
    expect(lane).toBeLessThan(f.data.number('breaker.charge.length_L'));
    beforeFirst(f);
    const ogre = faced(f);
    const r = f.data.number('prop_medium_radius_L');
    const at = { x: ogre.x + bossBody(f).radius + lane + r, y: ogre.y };
    const other = body(f, at);
    const b = raise(f, at, r);
    expect(b.passing).toEqual([other.id]);
    // The Ogre stands in a barrier of its own passing at the same time: what it passes is that one alone.
    expect(raise(f, ogre, bossBody(f).radius).passing).toEqual([bossBody(f).id]);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    expect(Math.abs(own(f).lane - lane), `the lane told is ${own(f).lane} L`).toBeLessThanOrEqual(NEAR);
    until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the end of the run');
    expect(own(f).phase).toBe('wallStun');
    expect(Math.abs(away(bossBody(f).pos, ogre) - lane)).toBeLessThanOrEqual(NEAR);
  });

  it('a barrier the Ogre itself passes does not stop its Charge: the lane told and the place the run ends are those of the ring with no barrier', () => {
    const run = (barred: boolean): { lane: number; phase: string; end: Vec } => {
      const f = breaker();
      beforeFirst(f);
      const ogre = faced(f);
      if (barred) {
        const b = raise(f, ogre, bossBody(f).radius);
        expect(b.passing).toEqual([bossBody(f).id]);
      }
      tick(f);
      expect(own(f).phase, barred ? 'barred' : 'bare').toBe('tell');
      expect(own(f).attack).toBe('charge');
      const lane = own(f).lane;
      until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the end of the run');
      return { lane, phase: own(f).phase, end: { ...bossBody(f).pos } };
    };
    const bare = run(false);
    const barred = run(true);
    expect(bare.lane).toBeGreaterThan(0);
    expect(barred.lane).toBe(bare.lane);
    expect(barred.phase).toBe(bare.phase);
    expect(barred.end).toEqual(bare.end);
  });
});

describe('the Breaker Charge (card B1): what ends its lane (ENEMIES-bosses.md l.154)', () => {
  /** The Ogre's place where the wall is so far from its front, to the east. */
  const fromWall = (f: BossFixture, far: number): Vec => {
    const ring = f.state.boss!.ring!;
    return { x: ring.x + ring.r - far - f.data.number('enemy_boss_hurt_radius_L'), y: ring.y };
  };

  it('a solid beyond the ring\'s wall, in the lane\'s line and within the Charge\'s length, does not make the lane longer: it is told to the wall, as with no solid there', () => {
    const run = (beyond: boolean): ReturnType<typeof charged> => {
      const f = breaker();
      const ring = f.state.boss!.ring!;
      const b = bossBody(f);
      const far = LANE_FRONTS * f.data.number('boss_leading_edge_L');
      beforeFirst(f);
      east(f, fromWall(f, far));
      if (beyond) {
        // Outside the ring by the Ogre's own radius, so its body would meet it only after its front met the wall.
        const r = f.data.number('prop_medium_radius_L');
        const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(ring.x + ring.r + b.radius + r, ring.y, r) };
        expect(far + b.radius + f.data.number('enemy_boss_hurt_radius_L')).toBeLessThan(f.data.number('breaker.charge.length_L'));
        f.state.field.solids = [prop];
      }
      return charged(f);
    };
    const bare = run(false);
    const beyond = run(true);
    expect(bare.toWall).toBe(true);
    expect(bare.phase).toBe('wallStun');
    expect(beyond.lane).toBe(bare.lane);
    expect(beyond.toWall).toBe(bare.toWall);
    expect(beyond.phase).toBe(bare.phase);
    expect(beyond.end).toEqual(bare.end);
  });

  it('a wall at the very length of the Charge ends the run in a Wall Stun: the lane is the card\'s whole length and the Ogre is stunned', () => {
    const f = breaker();
    const length = f.data.number('breaker.charge.length_L');
    beforeFirst(f);
    east(f, fromWall(f, length));
    const got = charged(f);
    // The lane is the length to the bit: the wall stood at the very length, neither nearer nor farther.
    expect(got.lane).toBe(length);
    expect(got.toWall).toBe(true);
    expect(got.phase).toBe('wallStun');
  });

  it('a prop that the Ogre\'s flank only brushes, by less than the lane is asked with, does not turn the run: the body keeps its line on every tick', () => {
    const run = (brushed: boolean): ReturnType<typeof charged> => {
      const f = breaker();
      const b = bossBody(f);
      beforeFirst(f);
      const ogre = faced(f);
      if (brushed) {
        // Beside the lane's middle, a front of the lane on: the flank passes it, and lies in it by the brush.
        const r = f.data.number('prop_medium_radius_L');
        const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(ogre.x + b.radius + f.data.number('boss_leading_edge_L'), ogre.y + b.radius + r - BRUSH_L, r) };
        f.state.field.solids = [prop];
      }
      const got = charged(f);
      for (const p of got.ran) expect(p.y).toBe(ogre.y);
      return got;
    };
    const bare = run(false);
    const brushed = run(true);
    // The brush is no stop: the lane is the bare ring's.
    expect(brushed.lane).toBe(bare.lane);
    expect(brushed.ran).toEqual(bare.ran);
    expect(brushed.end).toEqual(bare.end);
  });
});

describe('the Twin Charge (card B4, ENEMIES-bosses.md l.292): the second run', () => {
  it('the body\'s face turns to the second aim on the tick the second lane is told: the act shows the way to the rider of that moment', () => {
    const f = breaker(true);
    const ring = f.state.boss!.ring!;
    const b = bossBody(f);
    until(f, () => own(f).phase === 'rest' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Twin Charge');
    const half = f.data.number('breaker.charge.length_L') / 2;
    const from = { x: ring.x - half, y: ring.y };
    b.pos = { ...from };
    b.prev = { ...from };
    rideTo(f, { x: ring.x, y: ring.y });
    tick(f);
    expect(own(f).attack).toBe('twin');
    expect(own(f).run).toBe(0);
    const first = { ...b.act!.dir };
    until(f, () => own(f).phase === 'strike' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the first run');
    // He rides to the Ogre's side: a quarter turn from the first aim, or near it.
    rideTo(f, { x: b.pos.x, y: ring.y + ring.r / 2 });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).run).toBe(1);
    const rider = f.state.rider.pos;
    const far = away(rider, b.pos);
    const want = { x: (rider.x - b.pos.x) / far, y: (rider.y - b.pos.y) / far };
    expect(away(b.act!.dir, want)).toBeLessThanOrEqual(NEAR);
    expect(away(b.act!.dir, first)).toBeGreaterThan(1);
  });
});
