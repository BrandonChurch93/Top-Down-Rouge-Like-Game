// A GUARD ON THE WAY TO ITS POST WALKS ROUND THE BODY IT GUARDS (the keeper's row O2428; the lead's ruling of
// Dec 9, 2026, 5:14 PM MT: "a guard walked through the middle of the Hierarch of the Host at a re-form of the
// guards"; Land 8's difference D7, tests/lands/la8/hierarch-guards.test.ts of its head 59aa287c).
//
// THE PLAN: game-plan/boss-cards/LA8-dawnreach-terrace.md l.170, "They take posts on a square
// `hierarch.square_L` = 3.0 L across, centred on the Hierarch ... the square re-forms in 0.6 s, turning a
// quarter or half turn ... and then walk to their posts at their normal gait"; game-plan/BALANCE-feel.md
// l.248, "Enemy-to-enemy separation: soft repulsion keeps enemy centres at least `enemy_sep_factor = 0.90`
// times `(body_rA + body_rB)` apart".
//
// THE FAULT (MEASURED by the first two tests of the second group, red without the cure): the walk to a post
// went straight and rounded solids alone; the fight's body is no solid, and a post of the side across lies
// through the middle of the square, where the fight's body stands. The soft repulsion is capped under the
// body's gait and did not hold it out.
// THE CURE (src/sim/enemies/post.ts, wayPast; ./index.ts, toPost): the way to the post is bent round the
// fight's body at the distance l.248 names for two centres.
//
// The bed is the module's own (./driver, makeBed) with one guard as the Warlord calls it and a stand-in for
// the fight's body: a body the boss owns, which the enemies' move never steps, named by the fight
// (BossFight.enemyId) as the boss names its own. The test is not about the view: its bed lies at a view of
// one by name. No number of the game is typed: the square, the gait, the radii and the factor are the data's.
import { describe, expect, it, vi } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { onPost } from '../../../src/sim/enemies/post';
import type { Post } from '../../../src/sim/enemies/post';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the pack and steps a bed; no number of the game. */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** Counts of the tests, no number of the game. */
const TWICE = 2;
const THRICE = 3;
/** How many straight walks' worth of ticks a walk round may take before the test gives it up: a bound of the loop. */
const WALKS = 4;
/** The room given to the rounding of the machine's numbers where two lengths are compared, in L. */
const HAIR = 1e-9;
const EAST: Vec = { x: 1, y: 0 };

const dist = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const give = (e: Enemy, post: Post): void => void ((e as Enemy & { post?: Post }).post = post);

/** The LA8 body of a behaviour, by the roster's word. */
function nameOf(bed: Bed, role: string): string {
  const land = bed.data.tables.rosters.find((l) => l.code === 'LA8');
  const row = land?.bodies.find((b) => b.fields['Behaviour']?.raw === role && bodyDef(bed.data, bodyId(bed.data, 'LA8', b.name), 'helper').cards.length > 0);
  if (!row) throw new Error(`The roster holds no LA8 body of the behaviour ${role}`);
  return row.name;
}

interface Square { bed: Bed; guard: Enemy; boss: Enemy | null; c: Vec; half: number; keep: number; stride: number }

/**
 * A square of the Hierarch's with its middle `c` clear of the rider, one guard set down at `from` (given from
 * the middle, in halves of the square) and, with `fight`, the fight's body on the middle: thrice the guard's
 * width, owned by the boss, named by the fight.
 */
function square(from: Vec, fight: boolean): Square {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const side = bed.data.number('hierarch.square_L');
  const half = side / TWICE;
  const rider = bed.state.rider.pos;
  const c = { x: rider.x + side * THRICE, y: rider.y };
  const body = bodyId(bed.data, 'LA8', nameOf(bed, 'Swarmer'));
  const guard = bed.put(body, 'helper', { x: c.x + from.x * half, y: c.y + from.y * half });
  let boss: Enemy | null = null;
  if (fight) {
    boss = bed.put(body, 'helper', { x: c.x, y: c.y });
    boss.owner = 'boss';
    boss.radius = guard.radius * THRICE;
    bed.state.boss = { fight: 0, last: false, card: '', enemyId: boss.id, stage: 'fight', warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} };
  }
  const keep = boss ? bed.data.number('enemy_sep_factor') * (boss.radius + guard.radius) : 0;
  const stride = gaitSpeed(bed.data, bodyDef(bed.data, guard.body, guard.form).gait) / bed.data.stepHz;
  return { bed, guard, boss, c, half, keep, stride };
}

/** The post at a place given from the middle, in halves of the square. */
const postAt = (s: Square, at: Vec): Post => ({ x: s.c.x + at.x * s.half, y: s.c.y + at.y * s.half, face: EAST, clear: true });

interface Walk { arrived: boolean; ticks: number; nearest: number; path: Vec[]; longest: number }

/** The guard's walk to its post, a tick at a time, until it stands on it or the bound of the loop is reached. */
function walk(s: Square, post: Post): Walk {
  give(s.guard, post);
  const bound = Math.ceil(dist(s.guard.pos, post) / s.stride) * WALKS;
  const path: Vec[] = [{ ...s.guard.pos }];
  let nearest = s.boss ? dist(s.guard.pos, s.boss.pos) : Infinity;
  let longest = 0;
  let ticks = 0;
  while (ticks < bound && !onPost(s.guard, post)) {
    const was = { ...s.guard.pos };
    s.bed.step();
    ticks += 1;
    path.push({ ...s.guard.pos });
    longest = Math.max(longest, dist(was, s.guard.pos));
    if (s.boss) nearest = Math.min(nearest, dist(s.guard.pos, s.boss.pos));
  }
  return { arrived: onPost(s.guard, post), ticks, nearest, path, longest };
}

describe('the bed of the tests: a guard, a square and the stand-in of the fight\'s body', () => {
  it('the stand-in is the fight\'s body, wider than the guard, and the enemies\' move does not step it', () => {
    const s = square({ x: -1, y: 0 }, true);
    const at = { ...s.boss!.pos };
    s.bed.step(THRICE);
    expect(s.boss!.pos).toEqual(at);
    expect(s.bed.state.boss!.enemyId).toBe(s.boss!.id);
    expect(s.boss!.radius).toBeGreaterThan(s.guard.radius);
    // The posts of a square lie outside the distance the walk keeps: a post is never shut by the body.
    expect(s.half).toBeGreaterThan(s.keep);
  });

  it('with no fight the walk across the square is straight, a stride a tick (the control)', () => {
    const s = square({ x: -1, y: 0 }, false);
    const w = walk(s, postAt(s, { x: 1, y: 0 }));
    expect(w.arrived).toBe(true);
    // A stride a tick, and the one step that sets it on the point (the rounding of the machine's numbers).
    expect(w.ticks).toBeGreaterThanOrEqual(Math.ceil((s.half * TWICE) / s.stride));
    expect(w.ticks).toBeLessThanOrEqual(Math.ceil((s.half * TWICE) / s.stride) + 1);
    expect(w.path.every((p) => p.y === s.c.y)).toBe(true);
  });
});

describe('a guard on the way to its post and the body it guards (LA8-dawnreach-terrace.md l.170; BALANCE-feel.md l.248; row O2428)', () => {
  it('a half turn, the post straight across the middle: its centre is never inside the fight\'s body, it keeps the distance of two centres, and it comes to its post', () => {
    const s = square({ x: -1, y: 0 }, true);
    const w = walk(s, postAt(s, { x: 1, y: 0 }));
    expect(w.nearest).toBeGreaterThanOrEqual(s.boss!.radius);
    expect(w.nearest).toBeGreaterThanOrEqual(s.keep - HAIR);
    expect(w.arrived).toBe(true);
    // At its own gait: no step of the walk is longer than a stride.
    expect(w.longest).toBeLessThanOrEqual(s.stride + HAIR);
  });

  it('a post across with the middle to one side of the straight way: it goes round on the side the way lies on, never inside, and comes to its post', () => {
    const s = square({ x: -1, y: 1 / THRICE }, true);
    const w = walk(s, postAt(s, { x: 1, y: 1 / THRICE }));
    expect(w.nearest).toBeGreaterThanOrEqual(s.boss!.radius);
    expect(w.nearest).toBeGreaterThanOrEqual(s.keep - HAIR);
    expect(w.arrived).toBe(true);
    // The straight way lies on the side of the middle where y is greater: no step of the walk is on the other side of it.
    expect(w.path.every((p) => p.y >= s.c.y + s.half / THRICE - HAIR)).toBe(true);
  });

  it('the same walks on the mirrored side keep the mirrored way: the side is the nearer one, not one side always', () => {
    const up = square({ x: -1, y: 1 / THRICE }, true);
    const down = square({ x: -1, y: -1 / THRICE }, true);
    const a = walk(up, postAt(up, { x: 1, y: 1 / THRICE }));
    const b = walk(down, postAt(down, { x: 1, y: -1 / THRICE }));
    expect(b.ticks).toBe(a.ticks);
    expect(b.path.map((p) => p.y - down.c.y).every((y, i) => Math.abs(y + (a.path[i]!.y - up.c.y)) <= HAIR)).toBe(true);
  });

  it('a post whose straight way does not come near the fight\'s body: the walk is the walk with no fight, step for step', () => {
    const with_ = square({ x: -1, y: 1 }, true);
    const without = square({ x: -1, y: 1 }, false);
    const a = walk(with_, postAt(with_, { x: 1, y: 1 }));
    const b = walk(without, postAt(without, { x: 1, y: 1 }));
    expect(a.arrived && b.arrived).toBe(true);
    expect(a.path).toEqual(b.path);
  });

  it('a guard that stands inside that distance (a push, its own card) walks out of it at its gait and on to its post: no nearer on any tick, no leap', () => {
    const s = square({ x: 0, y: 0 }, true);
    // Half the body's width from its middle, on the side away from the post: the straight way leads through the middle.
    s.guard.pos = { x: s.c.x - s.boss!.radius / TWICE, y: s.c.y };
    const post = postAt(s, { x: 1, y: 0 });
    give(s.guard, post);
    let far = dist(s.guard.pos, s.boss!.pos);
    let out = -1;
    const bound = Math.ceil((s.half * TWICE) / s.stride) * WALKS;
    for (let i = 0; i < bound && out < 0; i++) {
      const was = { ...s.guard.pos };
      s.bed.step();
      const now = dist(s.guard.pos, s.boss!.pos);
      expect(now).toBeGreaterThan(far - HAIR);
      expect(dist(was, s.guard.pos)).toBeLessThanOrEqual(s.stride + HAIR);
      far = now;
      if (now >= s.keep - HAIR) out = i;
    }
    expect(out).toBeGreaterThanOrEqual(0);
    // Out of it and not round and round in it: in no more ticks than twice the distance itself takes at its gait.
    expect(out).toBeLessThanOrEqual(Math.ceil(s.keep / s.stride) * TWICE);
    const w = walk(s, post);
    expect(w.arrived).toBe(true);
    expect(w.nearest).toBeGreaterThanOrEqual(s.keep - HAIR);
  });
});

describe('the crowd and a guard on the way round the body it guards (BALANCE-feel.md l.248; ENEMIES-behaviours.md l.26; row O2428)', () => {
  interface Crowded { s: Square; heavy: Enemy; at: Vec; w: Walk }

  /**
   * A heavier guard that stands on its post outside the walk round, at the top of it: so far out that the
   * crowd's distance of the two reaches half a stride over the walker's way, and no farther (the posts of a
   * square stand farther out still: a push that only grazes the way, as the crowd of a square can give).
   */
  function crowded(): Crowded {
    const s = square({ x: -1, y: 1 / THRICE }, true);
    const body = bodyId(s.bed.data, 'LA8', nameOf(s.bed, 'Heavy Shieldbearer'));
    const apart = s.bed.data.number('enemy_sep_factor') * (bodyDef(s.bed.data, body, 'helper').radius + s.guard.radius);
    const at = { x: s.c.x, y: s.c.y + s.keep + apart - s.stride / TWICE };
    const heavy = s.bed.put(body, 'helper', at);
    give(heavy, { x: at.x, y: at.y, face: { x: 0, y: 1 }, clear: true });
    const w = walk(s, postAt(s, { x: 1, y: 1 / THRICE }));
    return { s, heavy, at, w };
  }

  it('the bed: the heavier guard is the wider and stands on its post through the walk', () => {
    const { s, heavy, at } = crowded();
    expect(heavy.radius).toBeGreaterThan(s.guard.radius);
    expect(heavy.pos).toEqual(at);
  });

  it('a heavier body of the crowd in its way does not push it into the body it guards: never inside, never nearer than two centres stand, and it comes to its post', () => {
    const { s, w } = crowded();
    expect(w.nearest).toBeGreaterThanOrEqual(s.boss!.radius);
    expect(w.nearest).toBeGreaterThanOrEqual(s.keep - HAIR);
    expect(w.arrived).toBe(true);
  });
});

describe('a push and a guard with a post beside the body it guards (BALANCE-build.md l.112; BALANCE-feel.md l.248; row O2428)', () => {
  /** A guard on its post at the west side's middle, pushed by `push` (given in halves of the square) as a weapon leaves a push to wait; one tick on. */
  function pushed(push: Vec, fight: boolean): { s: Square; from: Vec } {
    const s = square({ x: -1, y: 0 }, fight);
    const from = { ...s.guard.pos };
    give(s.guard, { x: from.x, y: from.y, face: { x: -1, y: 0 }, clear: true });
    sharedStatus(s.guard).push = { x: push.x * s.half, y: push.y * s.half, tick: s.bed.state.clock.tick };
    s.bed.step();
    return { s, from };
  }

  it('with no fight a push across the square is taken whole (the control)', () => {
    const { s, from } = pushed({ x: 1, y: 0 }, false);
    // The push, less the one stride it has walked back to its post on the same tick.
    expect(s.guard.pos.x - from.x).toBeGreaterThanOrEqual(s.half - s.stride - HAIR);
  });

  it('a push straight at the fight\'s body is taken as far as two centres stand apart and no farther: the guard is not pushed into it', () => {
    const { s, from } = pushed({ x: 1, y: 0 }, true);
    const far = dist(s.guard.pos, s.boss!.pos);
    expect(far).toBeGreaterThanOrEqual(s.boss!.radius);
    expect(far).toBeGreaterThanOrEqual(s.keep - HAIR);
    // Along the push's own line, and taken up to the edge: nearer than it stood, by more than a stride.
    expect(s.guard.pos.y).toBe(from.y);
    expect(dist(from, s.boss!.pos) - far).toBeGreaterThan(s.stride);
  });

  it('a push away from the fight\'s body, and one that passes it by, are taken as with no fight', () => {
    for (const push of [{ x: -1, y: 0 }, { x: 0, y: 1 }]) {
      const a = pushed(push, true);
      const b = pushed(push, false);
      expect({ x: a.s.guard.pos.x - a.s.c.x, y: a.s.guard.pos.y - a.s.c.y }).toEqual({ x: b.s.guard.pos.x - b.s.c.x, y: b.s.guard.pos.y - b.s.c.y });
    }
  });
});

