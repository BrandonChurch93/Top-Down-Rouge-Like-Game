// THE WAY A GEM OF A RUNNER'S RING IS ASKED ALONG, WITH THE RING AWAY FROM THE WORLD'S OWN MIDDLE
// (kit/addenda/012-sizes-and-lengths.md, rule 10: "A place where no gem may lie is moved straight toward the
// ring's middle to the first place where one may"; the lead's ruling on O1061 and the contract's
// `FieldModule.freePlaceAlong?(state, ctx, pos, radius, wx, wy)`, src/sim/contract/modules.ts, Contract 3B:
// "the first place from `pos` along the way (wx, wy), never back", asked with the unit way from the place to
// the ring's middle).
//
// WHY THIS FILE (row O3041, the sweep of the frame's lines, seed 19): tests/sim/boss/escape-gems.test.ts
// holds the unit way with the knight where the fixture puts him, at the place whose two numbers are both
// nothing, and a ring's middle there is told from no other place by a sum where a difference belongs: the
// length of the way from a gem's place to the middle (src/sim/boss/index.ts, gemPlace) read with one sign
// turned stood through every file of the folder. Here the knight stands aside on both axes before the
// warning, so the ring's middle has no number that is nothing, and the same words are asked of every gem.
import { describe, expect, it, vi } from 'vitest';
import { runnerOwn } from '../../../src/sim/boss/runner';
import type { GroundThing, Vec } from '../../../src/sim/contract/index';
import { NEAR, bossFixture, enter, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** This file's own limit for a test, in milliseconds: each test plays a Runner's fight of the fixture to its escape. */
const ASIDE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: ASIDE_TEST_MS });

const FORMS = [false, true];
/** A whole turn, in radians. */
const TURN = Math.PI * 2;
/**
 * How far aside of the fixture's own place the knight stands before the warning, in rings' radii, along each
 * axis: a stand-in of the test, no number of the game. The two differ, so that no place of the circle and no
 * way to the middle is the same along both.
 */
const ASIDE = { x: 3, y: -2 };

type Gem = Extract<GroundThing, { kind: 'gem' }>;
/** One asking of the field's freePlaceAlong, and what it said. */
interface Asked { pos: Vec; radius: number; wx: number; wy: number; said: Vec }

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * A Runner's fight played to its escape with the knight aside, on a field of the test's own that has no
 * `freePlace` and whose `freePlaceAlong` sends every second gem half of its way to the ring's middle.
 */
function escapeAside(strong: boolean): { f: BossFixture; ring: { x: number; y: number; r: number }; gems: Gem[]; asked: Asked[] } {
  const where = fightOf('Runner', strong);
  const f = bossFixture({ level: where.level });
  const r = f.data.number('boss_arena_radius_runner_L');
  f.state.rider.pos = { x: f.state.rider.pos.x + ASIDE.x * r, y: f.state.rider.pos.y + ASIDE.y * r };
  const asked: Asked[] = [];
  let ring: { x: number; y: number; r: number } | null = null;
  f.ctx.modules.field.freePlaceAlong = (_state, _ctx, pos, radius, wx, wy) => {
    const half = asked.length % 2 === 1 && ring !== null;
    const said = half ? { x: (pos.x + ring!.x) / 2, y: (pos.y + ring!.y) / 2 } : { x: pos.x, y: pos.y };
    asked.push({ pos: { x: pos.x, y: pos.y }, radius, wx, wy, said });
    return said;
  };
  enter(f, where.fight);
  ring = { ...f.state.boss!.ring! };
  until(f, () => f.state.boss === null || runnerOwn(f.state.boss).escaped === true, 'the Runner stands in its gate');
  if (f.state.boss !== null) tick(f);
  expect(f.state.boss, 'the Runner got away').toBeNull();
  expect(f.calls.killed).toEqual([]);
  return { f, ring, gems: f.calls.placed.filter((t): t is Gem => t.kind === 'gem'), asked };
}

describe('a gem\'s way to the middle of a Runner\'s ring that stands away from the world\'s own middle (addendum 012, rule 10; Contract 3B)', () => {
  for (const strong of FORMS) {
    it(`${strong ? 'the stronger Runner' : 'the Runner'}, the knight aside on both axes: each gem is asked once from its place on the circle, as a thing of no radius, along the unit way to the ring's middle, and lies where the call says; one sent half of the way lies half of the way in`, () => {
      const { f, ring, gems, asked } = escapeAside(strong);
      const count = f.data.number('runner.escape_gem_count');
      const r = f.data.number('boss_arena_radius_runner_L');
      // The test's own teeth: the ring's middle has no number that is nothing, and none of a gem's place is.
      expect(Math.abs(ring.x)).toBeGreaterThan(r);
      expect(Math.abs(ring.y)).toBeGreaterThan(r);
      expect(gems.length).toBe(count);
      expect(asked.length).toBe(count);
      let sent = 0;
      for (let k = 0; k < count; k++) {
        const a = asked[k]!;
        const turned = (k / count) * TURN;
        const from = { x: ring.x + Math.sin(turned) * r, y: ring.y - Math.cos(turned) * r };
        expect(Math.abs(from.x), `gem ${k}: the test's own teeth`).toBeGreaterThan(NEAR);
        expect(Math.abs(from.y), `gem ${k}: the test's own teeth`).toBeGreaterThan(NEAR);
        expect(dist(a.pos, from), `gem ${k}: asked from its place on the circle`).toBeLessThan(NEAR);
        expect(a.radius, `gem ${k}: a thing of no radius`).toBe(0);
        // A unit way, straight toward the ring's middle.
        expect(Math.abs(Math.hypot(a.wx, a.wy) - 1), `gem ${k}: a unit way`).toBeLessThan(NEAR);
        const whole = dist(from, ring);
        expect(dist({ x: a.wx, y: a.wy }, { x: (ring.x - from.x) / whole, y: (ring.y - from.y) / whole }), `gem ${k}: toward the middle`).toBeLessThan(NEAR);
        // It lies where the call said, to the bit: half of the way in is short of the middle, and is taken.
        expect(gems[k]!.pos, `gem ${k}`).toEqual(a.said);
        if (dist(a.said, a.pos) > NEAR) {
          sent += 1;
          expect(Math.abs(dist(gems[k]!.pos, ring) - r / 2), `gem ${k}: half of the way in`).toBeLessThan(NEAR);
        }
      }
      // The control: the test's field did send gems in, and not all of them.
      expect(sent).toBeGreaterThan(0);
      expect(sent).toBeLessThan(count);
    });
  }
});
