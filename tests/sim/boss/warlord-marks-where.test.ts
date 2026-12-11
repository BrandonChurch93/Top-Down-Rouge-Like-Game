// WHERE THE ENTRY MARKS OF A CALL TO ARMS STAND, AND HOW ONE WALKS ROUND THE WALL FROM A SOLID (the lead's
// br176 of Dec 10, 2026, 3:28 PM MT: "a sweep of small changes over your own src against its fast tests: name
// each change no test catches and write the missing test, tests alone").
//
// The sweep: every small change of one sign of src/sim/boss/warlord.ts, entryMarks, tried one at a time
// against the fast tests of the role. Twelve of thirty-eight stood with every fast test green. Eight of them
// are held here; the four that are not are named in the record (work/reports/boss_roles_builder.md): a tie
// of two radii and three ties of two lengths, which no fixture of this file can lay exactly.
//
// The plan: game-plan/ENEMIES-bosses.md l.490, the entry marks stand "at four points of the ring, at least 2 L
// from the rider"; game-plan/ENEMIES-behaviours.md l.29, "Skip blocked or unsafe points". The plan names no
// places: the role's two PICKS are held as they are laid (warlord.ts, startCall: "evenly round the ring wall,
// the first half a step round from the line from the ring's middle to the rider"; entryMarks: "tried round
// the wall from its point, a guard's radius of wall at a step, to the one side and the other by turns ... It
// leaves its own share of the wall at no step, and stays a step short of the share's end ... a land with no
// guard of a radius has no solid to answer for: the marks stand on their points").
//
// What is held, in both forms, on the role's fixture with a field of the test's own (one round post):
//   1. the knight off the ring's middle, on a bearing that is no axis and no diagonal of the ring: the marks
//      stand on the wall evenly round it, the first half a share round from his bearing, each the next a
//      share on, in the order they are told (on an axis or a diagonal, or from the middle, a mirrored or a
//      turned laying tells the same points: the changes of l.757 and l.767 stood for that);
//   2. a post of a guard's size on the point of a mark, free wall on both sides of it at the same step: the
//      mark is told on the side the bearing grows to, a whole count of guard's radii of wall from its point,
//      at the first step that is free (l.778);
//   3. a post that leaves free, of the mark's share, only the wall less than a guard's radius short of the
//      share's end: the mark is left out, and no mark is told there; a post that leaves the last step short
//      of the end free: the mark is told on it (l.776);
//   4. a land that has no guard of a radius: the marks stand on their points though a post stands on one,
//      and the field is asked for no place (l.760; with the change the walk has a step of no length and
//      never ends, so the field of this clause counts its askings and throws past a limit of the test).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { warlord, warlordKit, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import type { Ctx, State, Vec } from '../../../src/sim/contract/index';
import { data } from '../integration/bed';
import { at as placeAt, rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 60,000 for a test that reads a pack). No ride of the
 * real loop here: the role's fixture alone. No number of the game.
 */
const FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_MS });

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;
const NONE = 0;
const ONE = 1;
const TWICE = 2;
const TURN = TWICE * Math.PI;
/** A bearing of the test that is no axis and no diagonal of the ring, in radians: no number of the game. */
const BEARING = 0.4;
/** The askings of the field past which clause 4 calls the walk endless: a limit of the test. */
const ASKED_MOST = 10_000;

type F = RoleFixture<WarlordKit>;
const own = (f: F) => warlordOwn(f.fight);
const telling = (f: F): boolean => own(f).phase === 'tell' && own(f).attack === 'call' && own(f).marks.length > NONE;
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));

/** The body radius of the largest guard of a land, by the data's names (as tests/sim/boss/warlord-marks-free.test.ts reads it). */
function largestGuard(land: number): number {
  const roster = data.tables.rosters.find((l) => l.number === land);
  let most = NONE;
  for (const behaviour of warlordKit(data, land).guards) {
    const body = roster?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
    const size = body?.fields['Stats']?.classes?.['health']?.class;
    if (size !== undefined) most = Math.max(most, data.number(`enemy_${size.toLowerCase()}_body_radius_L` as Parameters<typeof data.number>[0]));
  }
  expect(most, `land ${land} has a guard with a body`).toBeGreaterThan(NONE);
  return most;
}

/** A round post of a test's field. */
interface Post { x: number; y: number; r: number }

/** The field's word for one round post (FieldModule.freePlace): a free place comes back as it is, another is moved out of the post. */
function fieldOf(post: Post | null, asked?: () => void) {
  return (_state: State, _ctx: Ctx, pos: Vec, radius: number): Vec => {
    asked?.();
    if (post === null) return pos;
    const away = far(pos, post);
    const room = post.r + radius;
    if (away >= room) return pos;
    return away > NONE ? { x: post.x + ((pos.x - post.x) / away) * room, y: post.y + ((pos.y - post.y) / away) * room } : { x: post.x + room, y: post.y };
  };
}

/**
 * The plain Warlord on the role's fixture, ridden to the first tick of its first call's tell: with a post
 * (none: every place is free), the knight where `ride` puts him before the first tick (not given: the ring's
 * middle, where the fixture has him), and `before`, a last word on the fixture before the first tick.
 */
function called(strong: boolean, post: Post | null, ride?: (f: F) => Vec, before?: (f: F) => void): F {
  const f = roleFixture((frame) => warlord(frame, []), 'Warlord', strong) as F;
  f.answer = () => true;
  f.ctx.modules.field.freePlace = fieldOf(post);
  if (ride) rideTo(f, ride(f));
  before?.(f);
  until(f, () => telling(f), 'the tell of the first Call to Arms');
  return f;
}

/** The bearing of a place from the ring's middle, in radians. */
const bearingOf = (ring: Vec, p: Vec): number => Math.atan2(p.y - ring.y, p.x - ring.x);
/** The turn from one bearing to another, the short way round: over nothing where the second lies on the side the bearing grows to. */
const turned = (from: number, to: number): number => {
  let d = (to - from) % TURN;
  if (d > TURN / TWICE) d -= TURN;
  if (d < -TURN / TWICE) d += TURN;
  return d;
};
/** The length of the straight line between two points of the wall a turn apart. */
const chord = (r: number, turn: number): number => TWICE * r * Math.sin(turn / TWICE);

describe('where the entry marks of the Warlord\'s Call to Arms stand (ENEMIES-bosses.md l.490; ENEMIES-behaviours.md l.29; the role\'s picks of startCall and entryMarks)', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    it(`1. ${form}, the knight off the middle on no axis and no diagonal: the marks stand evenly round the wall, the first half a share round from his bearing, in their order`, () => {
      // Half way from the middle to where the nearest mark could come as near as the card's length: every mark stays told.
      const f = called(strong, null, (x) => {
        const ring = x.fight.ring!;
        expect(ring.r, 'the ring is wider than the card\'s length').toBeGreaterThan(x.kit.call.clearL);
        return placeAt(ring, BEARING, (ring.r - x.kit.call.clearL) / TWICE);
      });
      const ring = f.fight.ring!;
      const told = copyOf(own(f).marks);
      const count = f.kit.call.marks;
      expect(count, 'the card has marks').toBeGreaterThan(ONE);
      expect(told.length, 'the card\'s count of marks').toBe(count);
      const share = TURN / count;
      // The knight's bearing as he stands, read anew: the fixture's rider moves nobody.
      const from = bearingOf(ring, f.state.rider.pos);
      expect(Math.abs(turned(BEARING, from)), 'the knight stands on the bearing of the test').toBeLessThan(HAIR);
      for (let k = NONE; k < count; k += ONE) {
        const want = placeAt(ring, from + (k + ONE / TWICE) * share, ring.r);
        expect(far(told[k]!, want), `mark ${k} stands ${k} shares and a half round from the knight's bearing, on the wall`).toBeLessThan(HAIR);
      }
    });

    it(`2. ${form}, a post of a guard's size on the point of a mark, the wall free on both sides: the mark is told on the side the bearing grows to, a whole count of guard's radii of wall off, at the first free step`, () => {
      const bare = called(strong, null);
      const at = copyOf(own(bare).marks);
      const most = largestGuard(bare.state.meta.level.land);
      for (let k = NONE; k < at.length; k += ONE) {
        const post = { x: at[k]!.x, y: at[k]!.y, r: most };
        const f = called(strong, post);
        const ring = f.fight.ring!;
        const told = copyOf(own(f).marks);
        expect(told.length, `mark ${k}: as many marks told`).toBe(at.length);
        const point = bearingOf(ring, at[k]!);
        const off = turned(point, bearingOf(ring, told[k]!));
        const step = most / ring.r;
        const steps = off / step;
        expect(off, `mark ${k}: told on the side the bearing grows to`).toBeGreaterThan(NONE);
        expect(Math.abs(steps - Math.round(steps)), `mark ${k}: a whole count of guard's radii of wall from its point (${steps})`).toBeLessThan(HAIR);
        const free = (p: Vec): boolean => far(p, post) >= post.r + most;
        const n = Math.round(steps);
        // Both sides are free at that step (the side is the role's choice, not the post's), neither a step nearer.
        expect(free(placeAt(ring, point + n * step, ring.r)) && free(placeAt(ring, point - n * step, ring.r)), `mark ${k}: both sides free at step ${n}`).toBe(true);
        expect(free(placeAt(ring, point + (n - ONE) * step, ring.r)) || free(placeAt(ring, point - (n - ONE) * step, ring.r)), `mark ${k}: neither side free a step nearer`).toBe(false);
      }
    });

    it(`3. ${form}, a post that leaves free only the wall less than a guard's radius short of the share's end: the mark is left out; one that leaves the last step short of the end free: the mark is told on it`, () => {
      const bare = called(strong, null);
      const at = copyOf(own(bare).marks);
      const most = largestGuard(bare.state.meta.level.land);
      const ring = bare.fight.ring!;
      const share = TURN / at.length;
      const step = most / ring.r;
      expect(share / TWICE, 'a share holds more than two steps to a side').toBeGreaterThan((TWICE + ONE) * step);
      for (let k = NONE; k < at.length; k += ONE) {
        const point = bearingOf(ring, at[k]!);
        // Not free: every point nearer its own than half a step short of the end.
        const shut = called(strong, { x: at[k]!.x, y: at[k]!.y, r: chord(ring.r, share / TWICE - step / TWICE) - most });
        const left = copyOf(own(shut).marks);
        const others = at.filter((_, j) => j !== k);
        expect(left.length, `mark ${k}: left out`).toBe(others.length);
        left.forEach((m, j) => expect(far(m, others[j]!), `mark ${k}: the others stand where they stood`).toBeLessThan(HAIR));
        // Free: every point from two steps short of the end on.
        const open = called(strong, { x: at[k]!.x, y: at[k]!.y, r: chord(ring.r, share / TWICE - TWICE * step) - most });
        const told = copyOf(own(open).marks);
        expect(told.length, `mark ${k}: told`).toBe(at.length);
        const off = Math.abs(turned(point, bearingOf(ring, told[k]!)));
        expect(off, `mark ${k}: told past the post`).toBeGreaterThanOrEqual(share / TWICE - TWICE * step - HAIR);
        expect(off, `mark ${k}: a step short of its share's end`).toBeLessThanOrEqual(share / TWICE - step + HAIR);
      }
    });

    it(`4. ${form}, a land with no guard of a radius: the marks stand on their points though a post stands on one, and the field is asked for no place`, () => {
      const bare = called(strong, null);
      const at = copyOf(own(bare).marks);
      const most = largestGuard(bare.state.meta.level.land);
      let asked = NONE;
      const f = called(strong, { x: at[NONE]!.x, y: at[NONE]!.y, r: most }, undefined, (x) => {
        // The same data but for its rosters, of which it has none: no body, so no radius, for any guard.
        const whole = x.ctx.data;
        const none = new Proxy(whole, {
          get: (target, key) => (key === 'tables' ? { ...target.tables, rosters: [] } : Reflect.get(target, key, target)),
        });
        (x.ctx as { data: typeof whole }).data = none;
        x.ctx.modules.field.freePlace = fieldOf({ x: at[NONE]!.x, y: at[NONE]!.y, r: most }, () => {
          asked += ONE;
          if (asked > ASKED_MOST) throw new Error('the walk round the wall does not end');
        });
      });
      const told = copyOf(own(f).marks);
      expect(told.length, 'as many marks told').toBe(at.length);
      told.forEach((m, j) => expect(far(m, at[j]!), `mark ${j} stands on its point`).toBeLessThan(HAIR));
      expect(asked, 'the field is asked for no place').toBe(NONE);
    });
  }
});
