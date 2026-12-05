// The Runner's wall is a solid of the field (src/sim/boss/runner.ts, `solids`, RunnerSeams.spill): the rings
// of a Caltrop Spill its land's signature made neutral stand as barriers of the contract from the tell's end
// to their time. The one signature that asks it is the Reliquary Hart's Bramble Cutoff
// (game-plan/boss-cards/LA2-blackwood-weald.md l.168: "The linked discs are R1's five rings ... they are solid
// to both riders while live, for `hart.bramble.life_s`"), so these tests ride the Hart in its own land. Every
// expected number is read from the data by its name or from the role's own bag; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
import { placeFree, solidsOf } from '../../../src/sim/contract/index';
import type { Barrier, Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { brambleCutoff, cutoffOwn } from '../../../src/sim/boss/runner-la2';
import { at, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { fieldStep } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride the
 * role's fixture, not the real loop, and read no carried file. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<RunnerKit>;
const QUARTER = TAU / 4;
const LAND = brambleCutoff().land;
const bag = (f: F) => runnerOwn(f.fight);
const barriers = (f: F): Barrier[] => f.state.field.barriers ?? [];
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The field's own step of a barrier's life, which the stub leaves out (tests/sim/boss/helpers.ts, fieldStep). */
const field = (f: F) => fieldStep(f as unknown as BossFixture);

/**
 * The rider rides behind the Hart within R1's range, off its line to the side of the ring's middle by a
 * disc's width and his own body: the inside of its bend, where a link is legal (LA2 l.168).
 */
function ridesInside(f: F): void {
  const ring = f.fight.ring!;
  const head = bag(f).head;
  const behind = at(f.body.pos, head, -f.kit.caltrop.withinL / 2);
  const off = f.kit.caltrop.radiusL * 2 + f.data.number('rider_body_radius_L');
  const sides = [QUARTER, -QUARTER].map((turn) => at(behind, head + turn, off));
  rideTo(f, far(sides[0]!, ring) <= far(sides[1]!, ring) ? sides[0]! : sides[1]!);
}

/** The Hart's flight run to the tick its R1 links: the wall stands in the bag, its tell begun. */
function atLink(strong = false): F {
  const f: F = roleFixture((frame) => runner(frame, [brambleCutoff()]), 'Runner', strong, LAND);
  f.answer = () => true;
  until(f, () => {
    ridesInside(f);
    return bag(f).solids.length > 0;
  }, 'a link');
  return f;
}

/** The same, run on to the tick the wall's tell ends: the wall is live. */
function live(strong = false): F {
  const f = atLink(strong);
  const from = cutoffOwn(f.fight).from;
  until(f, () => f.state.clock.tick >= from, 'the tell\'s end');
  expect(f.state.clock.tick).toBe(from);
  return f;
}

describe('the Runner\'s wall is a solid of the field (LA2 l.168 "they are solid to both riders while live")', () => {
  it('in the tell it is no solid yet: no barrier stands to the tick before the tell ends', () => {
    for (const strong of [false, true]) {
      const f = atLink(strong);
      const from = cutoffOwn(f.fight).from;
      expect(from).toBeGreaterThan(f.state.clock.tick);
      while (f.state.clock.tick < from - 1) {
        expect(barriers(f)).toEqual([]);
        tick(f);
      }
      expect(f.state.clock.tick).toBe(from - 1);
      expect(barriers(f)).toEqual([]);
      for (const disc of bag(f).solids) expect(disc.solid).toBeUndefined();
    }
  });

  it('from the tell\'s end every disc is a barrier of the field: its circle, the boss\'s, to the wall\'s end, passed until clear; and it is raised once', () => {
    for (const strong of [false, true]) {
      const f = live(strong);
      const wall = bag(f).solids;
      expect(wall.length).toBeGreaterThan(0);
      expect(barriers(f)).toHaveLength(wall.length);
      const knight = f.data.number('rider_body_radius_L');
      wall.forEach((disc, k) => {
        const b = barriers(f)[k]!;
        expect(b).toMatchObject({ class: 'barrier', owner: 'boss', ownerId: f.body.id, passUntilClear: true, until: disc.until });
        expect(b.shape).toEqual({ kind: 'circle', x: disc.x, y: disc.y, r: disc.r });
        // The bag names the field's own id of it.
        expect(disc.solid).toBe(b.id);
        // Solid to both riders: every reader of the field's solids finds it (solidsOf), so no body stands there.
        expect(placeFree(solidsOf(f.state), disc.x, disc.y, knight)).toBe(false);
        expect(placeFree(solidsOf(f.state), disc.x, disc.y, f.body.radius)).toBe(false);
      });
      // It lays no danger mark beside it (l.168 "No damage, slow or contact pull").
      expect(standing(f)).toHaveLength(0);
      const ids = barriers(f).map((b) => b.id);
      tick(f);
      tick(f);
      expect(barriers(f).map((b) => b.id)).toEqual(ids);
    }
  });

  it('at the wall\'s end the bag forgets it on the tick the field takes it off (hart.bramble.life_s from the tell\'s end)', () => {
    const f = live();
    const ids = barriers(f).map((b) => b.id);
    expect(ids.length).toBeGreaterThan(0);
    const end = cutoffOwn(f.fight).until;
    expect(end - cutoffOwn(f.fight).from).toBe(f.ctx.ticks(f.data.number('hart.bramble.life_s')));
    const mine = () => bag(f).solids.filter((disc) => disc.solid !== undefined && ids.includes(disc.solid));
    while (f.state.clock.tick < end - 1) {
      tick(f);
      field(f);
    }
    // The tick before its end it stands whole, in the bag and on the field.
    expect(mine()).toHaveLength(ids.length);
    expect(barriers(f).filter((b) => ids.includes(b.id))).toHaveLength(ids.length);
    tick(f);
    expect(mine()).toEqual([]);
    field(f);
    expect(barriers(f).filter((b) => ids.includes(b.id))).toEqual([]);
  });

  it('told to rest with the wall live (a Rise again): every disc is lowered on that tick and the bag forgets it', () => {
    const f = live();
    expect(barriers(f).length).toBeGreaterThan(0);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
    expect(barriers(f)).toEqual([]);
    expect(bag(f).solids).toEqual([]);
  });

  it('told to rest in the wall\'s tell: nothing was raised and nothing is, the bag forgets it', () => {
    const f = atLink();
    const from = cutoffOwn(f.fight).from;
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
    expect(bag(f).solids).toEqual([]);
    while (f.state.clock.tick <= from) tick(f);
    expect(barriers(f)).toEqual([]);
  });

  it('an R1 with no link raises nothing: the plain Runner lays its damage marks and no barrier (l.168 "An R1 without a legal link uses the normal damage marks")', () => {
    const f: F = roleFixture(runner, 'Runner');
    f.answer = () => true;
    until(f, () => {
      const ring = f.fight.ring!;
      rideTo(f, { x: (f.body.pos.x + ring.x) / 2, y: (f.body.pos.y + ring.y) / 2 });
      return bag(f).attack === 'caltrop';
    }, 'R1');
    expect(bag(f).solids).toHaveLength(0);
    expect(standing(f).length).toBeGreaterThan(0);
    const through = f.ctx.ticks(f.kit.caltrop.tellS + f.kit.caltrop.lifeS);
    for (let i = 0; i < through; i++) {
      tick(f);
      expect(barriers(f)).toEqual([]);
    }
  });
});
