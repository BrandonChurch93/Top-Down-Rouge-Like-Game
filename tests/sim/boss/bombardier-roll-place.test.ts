// The rolling keg of a Fuse Roll, as the scene may read it (the lead's ruling of Dec 5, 2026, 8:49 AM MT, on
// the scene builder's ask): "the lane's heading written once at the lock and the front's point written each
// live tick into the roll's bag in src/sim/boss/bombardier.ts, the point being the keg's FRONT edge
// (ENEMIES-bosses.md l.155, only its leading part hurts), the painter setting his picture's middle back by
// his own drawn radius; no rule moved, no number typed".
// The bag is fight.own.bombardier.roll; the two facts are `heading` (an angle) and the point `fx`, `fy`.
// What is held here: the point is the front rim of the hazard that hurts, tick by tick; the heading is the
// lane's own (and not the body's facing, where a signature throws from another place); a lane the ring wall
// cuts short ends its point on the wall; a keg that waits and is cleared never left the lane's start; a keg
// that rolls when the Bombardier is staggered rolls on to the lane's end ("marks already striking finish",
// l.160); a keg a Rise again spends stays where it was.
// A prop stops no keg (bombardier.ts, WAITS: "the lane ends at the first wall, the ring's or the map's ...
// and at no prop"), so no test of a prop stands here.
// Every expected number is read from the data or from the bag's own lane; the places and the seconds of a
// test's scene are stand-ins of the test, no number of the game.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test stands on vitest's own 5,000). Its ground: each test rides a
// fixture, well under a second alone, and a whole run on two cores has made a file many times slower.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit, BombardierSeams } from '../../../src/sim/boss/bombardier';
import { at, fightOf, hazardById, inside, NEAR, rideTo, roleFixture, tick, ticks, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;

/** The test's own seconds: a stand-in, no number of the game. */
const OPEN_S = 1;

/** The Bombardier standing where a test puts it (no ride, no stun of the kit), with the seams a test hands it. */
const fixture = (seams?: BombardierSeams): F => {
  const f = roleFixture((frame) => bombardier(frame, seams ? [{ land: fightOf('Bombardier', false).land, role: 'Bombardier', name: 'a test', key: 'test', seams }] : []), 'Bombardier', false);
  Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
  return f;
};
const own = (f: F) => bombardierOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const near = (got: Vec, want: Vec) => {
  expect(got.x).toBeCloseTo(want.x, 9);
  expect(got.y).toBeCloseTo(want.y, 9);
};
/** The keg's place as the bag says it: the front's point and the heading. */
const keg = (f: F): { point: Vec; heading: number } => {
  const roll = own(f).roll as unknown as { fx: number; fy: number; heading: number };
  return { point: { x: roll.fx, y: roll.fy }, heading: roll.heading };
};
/** The lane's own heading, from its two ends as the bag holds them. */
const laneHeading = (f: F): number => bearing({ x: own(f).roll.x0, y: own(f).roll.y0 }, { x: own(f).roll.x1, y: own(f).roll.y1 });
/** Two angles are one way. */
const sameWay = (got: number, want: number) => {
  expect(Math.cos(got)).toBeCloseTo(Math.cos(want), 9);
  expect(Math.sin(got)).toBeCloseTo(Math.sin(want), 9);
};

/** Play on, the rider in the ring's middle, to the last tick before the Fuse Roll of the first loop would begin. */
function beforeRoll(f: F): void {
  until(f, () => {
    const o = own(f);
    if (o.loop === 0 && o.phase === 'rest' && o.step === 0 && f.state.clock.tick + 1 >= o.until) return true;
    rideTo(f, middle(f));
    return false;
  }, 'the rest before the Fuse Roll');
}

/** Set the scene: the Bombardier stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}

/** A Fuse Roll locked in the open: the Bombardier half way to the wall, the rider across the middle; its lane is the card's whole length. */
function lockedInTheOpen(f: F): void {
  beforeRoll(f);
  const body = at(middle(f), 2 / 3, f.fight.ring!.r / 2);
  stage(f, body, at(middle(f), 2 / 3 + Math.PI - 1 / 4, 1));
  tick(f);
  expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll' });
  expect(own(f).roll.id).toBeGreaterThanOrEqual(0);
}

describe('the rolling keg\'s place in the bag (ENEMIES-bosses.md l.155, l.383 to l.392; card Bo2)', () => {
  it('at the lock the heading is the lane\'s and the point is the lane\'s start; through the tell neither moves', () => {
    const f = fixture();
    lockedInTheOpen(f);
    const roll = own(f).roll;
    expect(roll.length).toBeCloseTo(kitCardNumber('Bo2', 'Tell', 'long_L'), 9);
    sameWay(keg(f).heading, laneHeading(f));
    near(keg(f).point, { x: roll.x0, y: roll.y0 });
    const heading = keg(f).heading;
    const lane = hazardById(f, roll.id);
    const wait = lane.liveAt - f.state.clock.tick;
    expect(wait).toBeGreaterThan(1);
    for (let k = 0; k < wait - 1; k++) {
      tick(f);
      expect(lane.phase).toBe('tell');
      expect(keg(f).heading).toBe(heading);
      near(keg(f).point, { x: roll.x0, y: roll.y0 });
    }
  });

  it('on each live tick the point is the front rim of the band that hurts, on the lane, and it comes to the lane\'s end; the heading never turns', () => {
    const f = fixture();
    lockedInTheOpen(f);
    const roll = own(f).roll;
    const start = { x: roll.x0, y: roll.y0 };
    const end = { x: roll.x1, y: roll.y1 };
    const heading = keg(f).heading;
    const lane = hazardById(f, roll.id);
    const travel = lane.endAt - lane.liveAt;
    expect(travel).toBeGreaterThan(1);
    ticks(f, lane.liveAt - f.state.clock.tick - 1);
    for (let k = 0; k < travel; k++) {
      tick(f);
      expect(lane.phase).toBe('live');
      const front = (roll.length * (k + 1)) / travel;
      const { point } = keg(f);
      // Where the rules have it: so far along the lane from its start.
      near(point, at(start, heading, front));
      // The front rim of what hurts on this tick: just behind the point hurts, just before it nothing does.
      expect(inside(lane.shape, at(point, heading, -NEAR))).toBe(true);
      expect(inside(lane.shape, at(point, heading, NEAR))).toBe(false);
      expect(keg(f).heading).toBe(heading);
    }
    near(keg(f).point, end);
    // The keg is spent at the lane's end: the point stays there, where it burst.
    tick(f);
    expect(lane.phase).toBe('spent');
    expect(own(f).roll.id).toBe(-1);
    near(keg(f).point, end);
    expect(keg(f).heading).toBe(heading);
  });

  it('a lane the ring wall cuts short: the point ends on the wall and never passes it', () => {
    const f = fixture();
    const ring = f.fight.ring!;
    beforeRoll(f);
    const way = 4 / 3;
    stage(f, at(middle(f), way, 1), at(middle(f), way, 3));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll' });
    const roll = own(f).roll;
    expect(roll.length).toBeLessThan(kitCardNumber('Bo2', 'Tell', 'long_L'));
    sameWay(keg(f).heading, way);
    const lane = hazardById(f, roll.id);
    const travel = lane.endAt - lane.liveAt;
    ticks(f, lane.liveAt - f.state.clock.tick - 1);
    for (let k = 0; k < travel; k++) {
      tick(f);
      expect(far(keg(f).point, middle(f))).toBeLessThanOrEqual(ring.r + NEAR);
      near(keg(f).point, at({ x: roll.x0, y: roll.y0 }, way, (roll.length * (k + 1)) / travel));
    }
    expect(far(keg(f).point, middle(f))).toBeCloseTo(ring.r, 9);
  });

  it('thrown from a signature\'s place: the heading is the lane\'s from that place at the rider, not the way the body faces', () => {
    const seams: BombardierSeams = {};
    const f = fixture(seams);
    const body = at(middle(f), 2 / 3, f.fight.ring!.r / 2);
    const rider = at(middle(f), 2 / 3 + Math.PI - 1 / 4, 1);
    const place = at(body, bearing(body, rider) + Math.PI / 2, 2);
    seams.from = () => ({ ...place });
    beforeRoll(f);
    stage(f, body, rider);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'roll' });
    sameWay(keg(f).heading, bearing(place, rider));
    sameWay(own(f).aim, bearing(body, rider));
    expect(Math.cos(keg(f).heading - own(f).aim)).toBeLessThan(1 - NEAR);
    near(keg(f).point, place);
    const lane = hazardById(f, own(f).roll.id);
    ticks(f, lane.liveAt - f.state.clock.tick);
    expect(lane.phase).toBe('live');
    near(keg(f).point, at(place, bearing(place, rider), own(f).roll.length / (lane.endAt - lane.liveAt)));
  });

  it('a keg that waits when the Bombardier is staggered is cleared where it stood: the point is the lane\'s start', () => {
    let armed = false;
    const seams: BombardierSeams = {};
    const f = fixture(seams);
    seams.staggers = () => {
      if (!armed) return null;
      armed = false;
      return { openS: OPEN_S };
    };
    lockedInTheOpen(f);
    const roll = own(f).roll;
    const start = { x: roll.x0, y: roll.y0 };
    const heading = keg(f).heading;
    const lane = hazardById(f, roll.id);
    armed = true;
    tick(f);
    expect(lane.phase).toBe('spent');
    expect(own(f).roll.id).toBe(-1);
    near(keg(f).point, start);
    expect(keg(f).heading).toBe(heading);
  });

  it('a keg that rolls when the Bombardier is staggered rolls on (l.160 "marks already striking finish"): its point goes on to the lane\'s end', () => {
    let armed = false;
    const seams: BombardierSeams = {};
    const f = fixture(seams);
    seams.staggers = () => {
      if (!armed) return null;
      armed = false;
      return { openS: OPEN_S };
    };
    lockedInTheOpen(f);
    const roll = own(f).roll;
    const start = { x: roll.x0, y: roll.y0 };
    const heading = keg(f).heading;
    const lane = hazardById(f, roll.id);
    const travel = lane.endAt - lane.liveAt;
    expect(travel).toBeGreaterThan(2);
    ticks(f, lane.liveAt - f.state.clock.tick);
    expect(lane.phase).toBe('live');
    armed = true;
    for (let k = 1; k < travel; k++) {
      tick(f);
      expect(lane.phase).toBe('live');
      near(keg(f).point, at(start, heading, (roll.length * (k + 1)) / travel));
    }
    expect(armed).toBe(false);
    near(keg(f).point, { x: roll.x1, y: roll.y1 });
  });

  it('a keg a Rise again spends stays where it was on its last live tick (LR34)', () => {
    const f = fixture();
    lockedInTheOpen(f);
    const roll = own(f).roll;
    const lane = hazardById(f, roll.id);
    expect(lane.endAt - lane.liveAt).toBeGreaterThan(2);
    ticks(f, lane.liveAt - f.state.clock.tick + 1);
    expect(lane.phase).toBe('live');
    const was = { ...keg(f).point };
    expect(far(was, { x: roll.x0, y: roll.y0 })).toBeGreaterThan(NEAR);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
    expect(lane.phase).toBe('spent');
    expect(own(f).roll.id).toBe(-1);
    tick(f);
    tick(f);
    near(keg(f).point, was);
  });
});
