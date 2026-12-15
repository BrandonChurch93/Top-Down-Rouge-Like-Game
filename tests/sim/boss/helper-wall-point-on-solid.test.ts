// A HELPER ASKED ON THE RING'S WALL WHERE A SOLID OF THE FIELD STANDS: WHERE HE IS BORN (the keeper's row
// O2594, named my seam by the enemies' builder at Land 3's ask, Dec 10, 2026, 2:27 AM MT; the keeper's order
// of Dec 13, 2026, 12:31 AM MT: "a made case that shows where he is born, held as a test").
//
// The plan: game-plan/ENEMIES-bosses.md l.108, "Helpers enter at least 2 L from the rider through the ring
// wall or on an entry mark" (`boss_helper_clearance_L`); game-plan/ENEMIES-behaviours.md l.29, "Skip blocked
// or unsafe points".
//
// How it stands, by two modules:
// - the frame (src/sim/boss/index.ts, helperOn and entryOf; role.ts, Frame.helper) asks the helper at the
//   point its caller names, or, with the rider nearer that point than the clearance, at the nearest point of
//   the wall that far from him. It asks no word of the field of either point ("where a mark stands is its
//   maker's"; the marks of a giant's Warcry Rally and of a Call to Arms are made free by their makers, row
//   O2753);
// - the enemies' spawn (src/sim/enemies/index.ts) bears a ground body at the field's nearest free place of
//   the place asked (contract 2, FieldModule.freePlace).
// So with a solid of the field on the wall's point the helper is born OFF THE WALL, beside the solid: inside
// the ring where the solid's middle lies outside the wall, outside the ring where it lies inside. The lands'
// tests name that place by the owner's yes (tests/lands/la3/level.ts, "A FOURTH PLACE").
//
// THE MADE CASE: the boss's fixture in its ring, the real spawn of the enemies laid over the stub's, a field
// of the test's own with one round post (the form of tests/sim/boss/giant-marks-free.test.ts), and one helper
// asked of the frame at the wall's point farthest from the boss.
//
// HELD:
//   1. (a guard) with no post the helper is asked and born on the wall's point, the clearance or more from
//      the rider;
//   2. with a post whose middle lies outside the wall the frame asks him at the wall's point all the same and
//      he is born at the field's free place of it: inside the ring, off the wall, against the post;
//   3. with a post whose middle lies inside the wall he is born outside the ring, off the wall;
//   4. THE PLAN'S OWN LINE, l.108, in the case of clause 2 with the rider on the line to the wall's point,
//      just the clearance from it: no helper is born nearer the rider than the clearance. (RED as this file
//      was first laid: born 1.70 L from him.) The frame's pick since (entryOf): no point of the wall is left
//      for him there, and he is not called;
//   5. the same with the rider aslant of that line, nearer the wall: the helper comes through the wall at
//      another point, on the wall, the clearance from the rider;
//   6. a body that flies, in the case of clause 4: no solid moves its birth (src/sim/enemies/bodies.ts,
//      FLYING_ROLES), so the frame keeps the wall's point and it is born on it.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import type { Ctx, Enemy, SpawnRequest, State, Vec } from '../../../src/sim/contract/index';
import { enemies } from '../../../src/sim/enemies/index';
import { bossBody, bossFixture, enter, rideTo } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture. No number of the game.
 */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;
const NONE = 0;
const HALF = 1 / 2;

/** The helper asked: the land's regular of this behaviour (a name, no number). */
const CALLED = 'Swarmer';
/** The helper that flies (src/sim/boss/skylord.ts calls its helpers by this behaviour). A name, no number. */
const FLYING = 'Flier';
/** The slant of clause 5, a way of the test's own: this share along the line to the wall's point, that share across it. */
const SLANT = { along: 3 / 5, across: 4 / 5 };

/** A round post of the test's field. */
interface Post { x: number; y: number; r: number }

/** The field's word for one round post, as the contract has it (FieldModule.freePlace): a free place comes back as it is, another is moved out of the post. */
function fieldOf(post: Post | null): (state: State, ctx: Ctx, pos: Vec, radius: number) => Vec {
  return (_state, _ctx, pos, radius) => {
    if (post === null) return pos;
    const away = far(pos, post);
    const room = post.r + radius;
    if (away >= room) return pos;
    return away > NONE ? { x: post.x + ((pos.x - post.x) / away) * room, y: post.y + ((pos.y - post.y) / away) * room } : { x: post.x + room, y: post.y };
  };
}

/** The body radius of the fixture's land's regular of a behaviour, by its health class (as src/sim/enemies/bodies.ts reads a body). */
function radiusOf(f: BossFixture, behaviour: string): number {
  const roster = f.data.tables.rosters.find((l) => l.number === f.state.meta.level.land);
  const body = roster?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
  const size = body?.fields['Stats']?.classes?.['health']?.class;
  expect(size, `the land has a body of the behaviour ${behaviour}`).toBeDefined();
  return f.data.number(`enemy_${size!.toLowerCase()}_body_radius_L` as Parameters<typeof f.data.number>[0]);
}

interface Case {
  f: BossFixture;
  ring: { x: number; y: number; r: number };
  /** The way from the ring's middle to the wall's point. */
  u: Vec;
  /** The wall's point the helper is asked at. */
  point: Vec;
  body: number;
  clearance: number;
  asked: SpawnRequest[];
}

/**
 * The boss in its ring, the rider on the ring's middle, the real spawn of the enemies over the stub's, and
 * the wall's point farthest from the boss.
 */
function made(): Case {
  const f = bossFixture();
  enter(f, NONE);
  const ring = f.state.boss!.ring!;
  const boss = bossBody(f);
  const from = far(boss.pos, ring);
  expect(from, 'the boss stands off the ring\'s middle').toBeGreaterThan(NONE);
  const u = { x: (ring.x - boss.pos.x) / from, y: (ring.y - boss.pos.y) / from };
  const point = { x: ring.x + u.x * ring.r, y: ring.y + u.y * ring.r };
  const clearance = f.data.number('boss_helper_clearance_L');
  expect(ring.r, 'the ring is wider than the clearance').toBeGreaterThan(clearance);
  rideTo(f, { x: ring.x, y: ring.y });
  const asked: SpawnRequest[] = [];
  f.ctx.modules.enemies.spawn = (state: State, ctx: Ctx, request: SpawnRequest): Enemy => {
    asked.push({ ...request, pos: { ...request.pos } });
    return enemies.spawn(state, ctx, request);
  };
  return { f, ring, u, point, body: radiusOf(f, CALLED), clearance, asked };
}

/** One helper asked of the frame at the wall's point, the field answering for one post. Null where the frame calls none. */
function ask(c: Case, post: Post | null, behaviour: string = CALLED): Enemy | null {
  c.f.ctx.modules.field.freePlace = fieldOf(post);
  return FRAME.helper(c.f.state, c.f.ctx, c.f.state.boss!, behaviour, c.point);
}

/** The same, of a helper that is born: the Swarmer, the body the post is sized by. */
function call(c: Case, post: Post | null): Enemy {
  const born = ask(c, post);
  expect(born, 'a helper is born').not.toBeNull();
  expect(born!.form).toBe('helper');
  expect(born!.radius, 'the body the post is sized by').toBe(c.body);
  return born!;
}

/** A post as wide as a body, its middle on the line through the wall's point, half that body off the wall: outward (out true) or inward. */
function postAt(c: Case, out: boolean, body: number = c.body): Post {
  const away = c.ring.r + (out ? body : -body) * HALF;
  return { x: c.ring.x + c.u.x * away, y: c.ring.y + c.u.y * away, r: body };
}

/** The rider on the line from the ring's middle to the wall's point, a hair more than the clearance from the point: the frame keeps the point. */
function riderOnTheLine(c: Case): void {
  const away = c.ring.r - c.clearance - HAIR;
  rideTo(c.f, { x: c.ring.x + c.u.x * away, y: c.ring.y + c.u.y * away });
  expect(far(c.f.state.rider.pos, c.point)).toBeGreaterThanOrEqual(c.clearance);
}

describe('a helper asked on the ring\'s wall where a solid of the field stands (row O2594; ENEMIES-bosses.md l.108; ENEMIES-behaviours.md l.29)', () => {
  it('1. a guard, no solid: he is asked and born on the wall\'s point, the clearance or more from the rider', () => {
    const c = made();
    const born = call(c, null);
    expect(c.asked.length).toBe(1);
    expect(far(c.asked[NONE]!.pos, c.point)).toBeLessThan(HAIR);
    expect(far(born.pos, c.point)).toBeLessThan(HAIR);
    expect(Math.abs(far(born.pos, c.ring) - c.ring.r)).toBeLessThan(HAIR);
    expect(far(born.pos, c.f.state.rider.pos)).toBeGreaterThanOrEqual(c.clearance);
  });

  it('2. a post with its middle outside the wall: the frame asks him at the wall\'s point; he is born at the field\'s free place of it, inside the ring, off the wall, against the post', () => {
    const c = made();
    const post = postAt(c, true);
    const born = call(c, post);
    // The frame asked the wall's point: no word of the field moved its ask.
    expect(c.asked.length).toBe(1);
    expect(far(c.asked[NONE]!.pos, c.point)).toBeLessThan(HAIR);
    // The spawn bore him at the field's free place of it.
    const free = fieldOf(post)(c.f.state, c.f.ctx, c.point, c.body);
    expect(far(born.pos, free)).toBeLessThan(HAIR);
    expect(far(born.pos, post), 'against the post').toBeCloseTo(post.r + c.body);
    // Off the wall, inside the ring: farther in than a body's own half.
    expect(c.ring.r - far(born.pos, c.ring), 'how far inside the wall he is born').toBeGreaterThan(c.body * HALF);
    expect(far(born.pos, c.point)).toBeGreaterThan(c.body * HALF);
  });

  it('3. a post with its middle inside the wall: he is born outside the ring, off the wall', () => {
    const c = made();
    const post = postAt(c, false);
    const born = call(c, post);
    expect(c.asked.length).toBe(1);
    expect(far(c.asked[NONE]!.pos, c.point)).toBeLessThan(HAIR);
    const free = fieldOf(post)(c.f.state, c.f.ctx, c.point, c.body);
    expect(far(born.pos, free)).toBeLessThan(HAIR);
    expect(far(born.pos, c.ring) - c.ring.r, 'how far outside the wall he is born').toBeGreaterThan(c.body * HALF);
  });

  it('4. l.108, the case of clause 2 with the rider on the line to the wall\'s point, just the clearance from it: no helper is born nearer the rider than the clearance; no point of the wall is left for him and he is not called', () => {
    const c = made();
    riderOnTheLine(c);
    const born = ask(c, postAt(c, true));
    // l.108, the line itself: red as this file was first laid (born 1.70 L from him).
    if (born !== null) expect(far(born.pos, c.f.state.rider.pos), 'how far from the rider he is born').toBeGreaterThanOrEqual(c.clearance);
    // The frame's pick (entryOf): the wall's point bears him too near, and no point of the wall stands the
    // clearance from a rider who stands that far inside it.
    expect(born).toBeNull();
    expect(c.asked.length).toBe(NONE);
  });

  it('5. the rider aslant of that line, nearer the wall: the helper comes through the wall at another point, on the wall, the clearance from the rider', () => {
    const c = made();
    const post = postAt(c, true);
    // The rider a hair more than the clearance from the wall's point, aslant: the wall is nearer him elsewhere.
    const reach = c.clearance + HAIR;
    const across = { x: -c.u.y, y: c.u.x };
    rideTo(c.f, {
      x: c.point.x - reach * (c.u.x * SLANT.along + across.x * SLANT.across),
      y: c.point.y - reach * (c.u.y * SLANT.along + across.y * SLANT.across),
    });
    const rider = c.f.state.rider.pos;
    // Not idle: the frame would keep the point (the rider stands the clearance from it), he stands inside
    // the ring, nearer the wall than the clearance, and the field would bear a helper asked at the point
    // nearer him than the clearance.
    expect(far(rider, c.point)).toBeGreaterThanOrEqual(c.clearance);
    expect(far(rider, c.ring)).toBeLessThan(c.ring.r);
    expect(c.ring.r - far(rider, c.ring)).toBeLessThan(c.clearance);
    expect(far(fieldOf(post)(c.f.state, c.f.ctx, c.point, c.body), rider)).toBeLessThan(c.clearance);
    const born = call(c, post);
    expect(far(born.pos, rider), 'how far from the rider he is born').toBeGreaterThanOrEqual(c.clearance);
    expect(Math.abs(far(born.pos, c.ring) - c.ring.r), 'on the wall').toBeLessThan(HAIR);
    expect(far(born.pos, c.point), 'another point than the one the post stands on').toBeGreaterThan(post.r + c.body);
    // He is born where he was asked: the field moved nothing.
    expect(c.asked.length).toBe(1);
    expect(far(c.asked[NONE]!.pos, born.pos)).toBeLessThan(HAIR);
  });

  it('6. a body that flies, in the case of clause 4: the frame keeps the wall\'s point and it is born on it', () => {
    const c = made();
    const body = radiusOf(c.f, FLYING);
    riderOnTheLine(c);
    const born = ask(c, postAt(c, true, body), FLYING);
    expect(born, 'a helper is born').not.toBeNull();
    expect(born!.radius).toBe(body);
    expect(c.asked.length).toBe(1);
    expect(far(c.asked[NONE]!.pos, c.point)).toBeLessThan(HAIR);
    expect(far(born!.pos, c.point)).toBeLessThan(HAIR);
    expect(far(born!.pos, c.f.state.rider.pos)).toBeGreaterThanOrEqual(c.clearance);
  });
});
