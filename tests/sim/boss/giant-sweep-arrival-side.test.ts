// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 13 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of src/sim/boss/index.ts that a change stood on through the lists, held here by a
// scene that turns red with that change (MEASURED, see the record). Tests alone; no line of src.
//
// THE SIDE A BODY ROUNDS A SOLID THAT STANDS DEAD ON ITS WAY (game-plan/ENEMIES-behaviours.md l.25: a ground
// body "walks straight if clear, and otherwise keeps the nearer free side of a solid object until the goal
// opens. If both sides are equally clear, keep the side picked on arrival"; src/sim/boss/index.ts, wayRound,
// its PICK: "The nearer free side of the solid is the side of the straight way its middle does not lie on;
// with its middle on the way itself, the side the boss entered by (own.side ...)", and the line itself:
// "over 0 the side +1"). The sweep's change gave the tie to one side whatever the body entered by (`mid < 0
// ? 1 : ...` to `mid <= 0`). It stood because no scene of the lists stands a solid's middle on the straight
// way to the last bit with a boss that entered by the side -1: kept-turn.test.ts stands the body by an
// angle's sine, a last bit off the way, and every fixture's rider faces right at the warning.
//
// The scenes here put the body, the solid's middle and the knight on one line of the field to the last bit
// (one coordinate the ring's own, by no sine), the way along x and along y, both directions, with a boss
// that entered by each side: the side it leaves the way by is the side it entered by, and the two entries
// leave it by opposite sides. Beside them, as the rule's other half: a solid whose middle lies off the way
// by the boss's body is rounded on the other side, whichever side the boss entered by.
// No number of the game is typed: the prop's radius is read by name, the places are shares of the ring.
import { describe, expect, it, vi } from 'vitest';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture for a walk of some ticks, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The step of the test's walk up to the solid, in L; the ticks walked on once the turn is kept: the test's own. */
const GRID_L = 1 / 64;
const ON = 6;

/** The four ways along the field's axes: each a unit vector to the last bit. */
const WAYS: readonly Vec[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
/** The two sides a boss may enter by (the contract's Rider.facing at the warning: 1 right, -1 left). */
const SIDES = [1, -1] as const;

/**
 * A boss that entered by a side, set on a line through the ring's middle with a Medium solid before it and
 * the knight beyond; the solid's middle off that line by `off` bodies of the boss (0: on it to the last bit).
 * It walks until it keeps a turn round the solid and a few ticks on. Gives how far beside the way it then
 * stands, by the sign the line of wayRound names ("over 0 the side +1").
 */
function beside(fight: number, side: 1 | -1, way: Vec, off: number): { f: BossFixture; beside: number[] } {
  const f = bossFixture();
  f.state.rider.facing = side;
  enter(f, fight);
  expect(own(f).side, 'the side it entered by is the side the rider faced at the warning').toBe(side);
  const b = bossBody(f);
  const ring = f.state.boss!.ring!;
  const half = ring.r / 2;
  // Square to the way, to the side the sign calls over 0.
  const square = { x: 0 - way.y, y: way.x };
  const s: Solid = {
    id: 1, class: 'medium',
    shape: solidCircle(ring.x + square.x * off * b.radius, ring.y + square.y * off * b.radius, f.data.number('prop_medium_radius_L')),
  };
  f.state.field.solids = [s];
  // Up the line to where the body all but meets the solid: the coordinate across the way is the ring's own.
  let back = half;
  while (solidGap(s.shape, ring.x - way.x * (back - GRID_L), ring.y - way.y * (back - GRID_L), b.radius) > 0) back -= GRID_L;
  const start = { x: ring.x - way.x * back, y: ring.y - way.y * back };
  b.pos = { ...start };
  b.prev = { ...start };
  rideTo(f, { x: ring.x + way.x * half, y: ring.y + way.y * half });
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  const out: number[] = [];
  let kept = false;
  for (let i = 0; i < limit && out.length <= ON; i++) {
    tick(f);
    kept = kept || (own(f).round !== 0 && own(f).roundOf === s.id);
    if (kept) out.push(way.x * (b.pos.y - start.y) - way.y * (b.pos.x - start.x));
  }
  expect(kept, 'it keeps a turn round the solid').toBe(true);
  return { f, beside: out };
}

describe('a solid dead on the straight way is rounded on the side the boss entered by (ENEMIES-behaviours.md l.25; sweep 13 of O3041)', () => {
  it.each([0, 1])('fight %i: with the solid\'s middle on the way to the last bit, along x and along y both ways, the body leaves the way by the side it entered by, and the two entries by opposite sides', (fight) => {
    for (const way of WAYS) {
      const left: Record<number, number> = {};
      for (const side of SIDES) {
        const what = `fight ${fight}, way (${way.x}, ${way.y}), entered by ${side}`;
        const r = beside(fight, side, way, 0);
        expect(r.beside.length, what).toBeGreaterThan(ON);
        // From the tick the turn is kept and on every tick after: beside the way, on the side entered by.
        for (const d of r.beside) expect(d * side, what).toBeGreaterThan(0);
        // And farther beside it tick by tick: it goes along the solid's edge, not back.
        for (let i = 1; i < r.beside.length; i++) expect(r.beside[i]! * side, `${what}, tick ${i}`).toBeGreaterThan(r.beside[i - 1]! * side);
        left[side] = r.beside.at(-1)!;
      }
      expect(Math.sign(left[1]!), `fight ${fight}, way (${way.x}, ${way.y})`).toBe(0 - Math.sign(left[-1]!));
    }
  });

  it.each([0, 1])('fight %i: a solid whose middle lies off the way by the boss\'s body is rounded on the other side, whichever side the boss entered by', (fight) => {
    for (const way of WAYS) {
      for (const off of [1, -1]) {
        for (const side of SIDES) {
          const what = `fight ${fight}, way (${way.x}, ${way.y}), the solid's middle to ${off}, entered by ${side}`;
          const r = beside(fight, side, way, off);
          expect(r.beside.length, what).toBeGreaterThan(ON);
          expect(r.beside.at(-1)! * off, what).toBeLessThan(0);
        }
      }
    }
  });
});
