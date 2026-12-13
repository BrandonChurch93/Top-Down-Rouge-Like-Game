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
//      just the clearance from it: the helper is born at least the clearance from the rider.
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

/** One helper asked of the frame at the wall's point, the field answering for one post. */
function call(c: Case, post: Post | null): Enemy {
  c.f.ctx.modules.field.freePlace = fieldOf(post);
  const born = FRAME.helper(c.f.state, c.f.ctx, c.f.state.boss!, CALLED, c.point);
  expect(born, 'a helper is born').not.toBeNull();
  expect(born!.form).toBe('helper');
  expect(born!.radius, 'the body the post is sized by').toBe(c.body);
  return born!;
}

/** A post as wide as the helper, its middle on the line through the wall's point, half a body off the wall: outward (out true) or inward. */
function postAt(c: Case, out: boolean): Post {
  const away = c.ring.r + (out ? c.body : -c.body) * HALF;
  return { x: c.ring.x + c.u.x * away, y: c.ring.y + c.u.y * away, r: c.body };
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

  it('4. l.108, the case of clause 2 with the rider on the line to the wall\'s point, just the clearance from it: the helper is born at least the clearance from the rider', () => {
    const c = made();
    const post = postAt(c, true);
    const away = c.ring.r - c.clearance - HAIR;
    rideTo(c.f, { x: c.ring.x + c.u.x * away, y: c.ring.y + c.u.y * away });
    // Not idle: the rider stands the clearance from the wall's point, so the frame keeps the point.
    expect(far(c.f.state.rider.pos, c.point)).toBeGreaterThanOrEqual(c.clearance);
    const born = call(c, post);
    expect(far(born.pos, c.f.state.rider.pos), 'how far from the rider he is born').toBeGreaterThanOrEqual(c.clearance);
  });
});
