// What a Runner that got away leaves (kit/addenda/012-sizes-and-lengths.md, rule 10): "The ring breaks into
// `runner.escape_gem_count` gems. They lie on the circle where the ring's wall stood, radius
// `boss_arena_radius_runner_L` about the ring's middle, evenly spaced, the first at the top. Each carries the
// same share of the worth of `runner.escape_payout_levels`. A place where no gem may lie is moved straight
// toward the ring's middle to the first place where one may. Nothing flies at the escape. From then on each
// is a gem as any other."
//
// Through the real boss module and the real Runner. Where a gem may lie is the field's to say: the tests of
// the moved places hand the frame the real field's freePlace (src/sim/field/solids.ts), over the level's own
// solids and over solids the test lays on the circle one tick before the escape.
//
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import { rolesOn } from '../../../src/sim/boss/roles';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { freePlace } from '../../../src/sim/field/solids';
import type { GroundThing, SolidShape, Vec } from '../../../src/sim/contract/index';
import { NEAR, bossFixture, enter, events, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

const FORMS = [false, true];
/** A whole turn, in radians. */
const TURN = Math.PI * 2;
/** How fine the way between a gem's place on the circle and where it lies is walked, in L: no number of the game. */
const GRAIN = 1 / 64;

type Gem = Extract<GroundThing, { kind: 'gem' }>;

interface Escape {
  f: BossFixture;
  ring: { x: number; y: number; r: number };
  /** Where the Runner's body stood as it left. */
  body: Vec;
  /** The tick of the escape, counted from the fixture's first. */
  ticks: number;
  gems: Gem[];
}

/**
 * A Runner's fight played to its escape. `before` is called once, when `stopAt` ticks have gone (one tick
 * before the escape, for a test that lays a solid where a gem will lie without moving the fight).
 */
function escape(strong: boolean, with_: { real?: boolean; stopAt?: number; before?: (f: BossFixture, ring: Escape['ring']) => void } = {}): Escape {
  const where = fightOf('Runner', strong);
  const f = bossFixture({ level: where.level });
  if (with_.real) f.ctx.modules.field.freePlace = (state, ctx, pos, radius) => freePlace(state, ctx, pos, radius);
  const first = f.state.clock.tick;
  const b = enter(f, where.fight);
  const ring = { ...f.state.boss!.ring! };
  let body: Vec = { x: b.pos.x, y: b.pos.y };
  if (with_.stopAt !== undefined) {
    while (f.state.clock.tick - first < with_.stopAt) tick(f);
    expect(f.state.boss, 'the fight is on one tick before the escape').not.toBeNull();
    body = { x: b.pos.x, y: b.pos.y };
    with_.before?.(f, ring);
    tick(f);
  } else {
    until(f, () => {
      if (f.state.boss !== null) body = { x: b.pos.x, y: b.pos.y };
      return f.state.boss === null || runnerOwn(f.state.boss).escaped === true;
    }, 'the Runner stands in its gate');
  }
  expect(f.state.boss, 'the Runner got away').toBeNull();
  expect(f.calls.killed).toEqual([]);
  const gems = f.calls.placed.filter((t): t is Gem => t.kind === 'gem');
  return { f, ring, body, ticks: f.state.clock.tick - first, gems };
}

/** The k-th place on the circle where the ring's wall stood, the first at the top, as the player sees a clock's hand go. */
function onCircle(f: BossFixture, ring: Escape['ring'], k: number): Vec {
  const count = f.data.number('runner.escape_gem_count');
  const r = f.data.number('boss_arena_radius_runner_L');
  const a = (k / count) * TURN;
  return { x: ring.x + Math.sin(a) * r, y: ring.y - Math.cos(a) * r };
}

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** May a gem lie here, by the real field: the place comes back as it is. */
const mayLie = (f: BossFixture, p: Vec): boolean => dist(freePlace(f.state, f.ctx, p, 0), p) === 0;

/** What every escape pays, wherever its gems lie: the count, the even share, the whole worth, and nothing else. */
function paysEvenly(e: Escape): void {
  const { f, gems } = e;
  const count = f.data.number('runner.escape_gem_count');
  const worth = f.data.number('runner.escape_payout_levels') * f.xpNeed;
  expect(gems.length).toBe(count);
  for (const g of gems) expect(g.xp).toBe(worth / count);
  expect(gems.reduce((sum, g) => sum + g.xp, 0)).toBeCloseTo(worth);
  // Nothing flies at the escape: no experience is paid at once, no chest falls, nothing but gems is laid.
  expect(f.calls.xp).toEqual([]);
  expect(f.calls.chests).toEqual([]);
  expect(f.calls.placed.every((t) => t.kind === 'gem')).toBe(true);
  expect(events(f, 'bossKilled')).toEqual([]);
}

describe('the ring of a Runner that got away breaks into gems on its circle (addendum 012, rule 10)', () => {
  for (const strong of FORMS) {
    it(`${strong ? 'the stronger Runner' : 'the Runner'}: runner.escape_gem_count gems on the circle of boss_arena_radius_runner_L about the ring's middle, the first at the top, evenly spaced, each with the same share`, () => {
      const e = escape(strong);
      const { f, ring, gems } = e;
      const count = f.data.number('runner.escape_gem_count');
      const r = f.data.number('boss_arena_radius_runner_L');
      paysEvenly(e);
      // The circle where the ring's wall stood: the Runner's ring is that radius.
      expect(ring.r).toBe(rolesOn(FRAME).Runner!.ringR(f.data));
      expect(ring.r).toBe(r);
      // The first at the top: straight above the middle as the screen shows it (y grows down), to the bit.
      expect(gems[0]!.pos).toEqual({ x: ring.x, y: ring.y - r });
      for (let k = 0; k < count; k++) {
        const g = gems[k]!.pos;
        expect(Math.abs(dist(g, ring) - r)).toBeLessThan(NEAR);
        expect(dist(g, onCircle(f, ring, k))).toBeLessThan(NEAR);
        // Evenly spaced: every gem is as far from the next as the first is from the second, round the whole circle.
        const next = gems[(k + 1) % count]!.pos;
        expect(Math.abs(dist(g, next) - dist(gems[0]!.pos, gems[1]!.pos))).toBeLessThan(NEAR);
      }
      // No two lie in one place, and the opposite of the first lies at the bottom when the count is even.
      for (let k = 0; k < count; k++) for (let j = k + 1; j < count; j++) expect(dist(gems[k]!.pos, gems[j]!.pos)).toBeGreaterThan(NEAR);
      if (count % 2 === 0) expect(dist(gems[count / 2]!.pos, { x: ring.x, y: ring.y + r })).toBeLessThan(NEAR);
      // Each lies where the knight can take it from inside the circle: within his reach of the ground the ring held.
      // The gem lies on the circle to the hair the test measures by, and that hair is inside his reach.
      const reach = f.data.number('pickup_reach_L');
      expect(NEAR).toBeLessThan(reach);
      for (const gem of gems.slice(0, count)) expect(dist(gem.pos, ring) - r).toBeLessThan(reach);
    });
  }
});

describe('a place where no gem may lie is moved straight toward the ring\'s middle to the first place where one may (addendum 012, rule 10)', () => {
  for (const strong of FORMS) {
    it(`${strong ? 'the stronger Runner' : 'the Runner'}: with solids on the circle, every gem lies on its own way to the middle, where the field lets one lie, and no place before it on that way would do`, () => {
      // The fight is played once to learn the tick of the escape, then again with solids laid one tick before it.
      const plain = escape(strong, { real: true });
      const count = plain.f.data.number('runner.escape_gem_count');
      // Two solids, both far from the Runner's gate: one a ball about a gem's own place (the way in is straight
      // out of it), one about the middle of two neighbours' places (the way in leaves it aslant).
      const far = [...Array(count).keys()].sort((a, b) => dist(onCircle(plain.f, plain.ring, b), plain.body) - dist(onCircle(plain.f, plain.ring, a), plain.body));
      const alone = far[0]!;
      const pair = far.find((k) => Math.min(Math.abs(k - alone), count - Math.abs(k - alone)) > count / 4 && Math.min(Math.abs(k + 1 - alone), count - Math.abs(k + 1 - alone)) > count / 4)!;
      const laid: SolidShape[] = [];
      const e = escape(strong, {
        real: true,
        stopAt: plain.ticks - 1,
        before: (f, ring) => {
          const a = onCircle(f, ring, alone);
          const b0 = onCircle(f, ring, pair);
          const b1 = onCircle(f, ring, (pair + 1) % count);
          // Sizes of the test's own solids, read from the places: half the way from a gem to its neighbour, and that whole way.
          const gap = dist(b0, b1);
          laid.push({ kind: 'circle', x: a.x, y: a.y, r: gap / 2 }, { kind: 'circle', x: (b0.x + b1.x) / 2, y: (b0.y + b1.y) / 2, r: gap });
          for (const shape of laid) f.ctx.modules.field.raise!(f.state, f.ctx, { shape, until: f.state.clock.tick + f.ctx.ticks(f.data.number('level_length_s')), owner: 'boss' });
        },
      });
      const { f, ring, gems } = e;
      expect(e.ticks).toBe(plain.ticks);
      expect(e.ring).toEqual(plain.ring);
      paysEvenly(e);
      let moved = 0;
      let widest = 0;
      let walked = 0;
      for (let k = 0; k < count; k++) {
        const from = onCircle(f, ring, k);
        const g = gems[k]!.pos;
        const went = dist(from, g);
        // Where the field lets a gem lie on the circle, it lies there, as with no solid.
        if (mayLie(f, from)) {
          expect(went).toBeLessThan(NEAR);
          continue;
        }
        moved += 1;
        widest = Math.max(widest, went);
        // It may lie where it was put: the field would move it by no more than a rounding.
        expect(dist(freePlace(f.state, f.ctx, g, 0), g)).toBeLessThan(NEAR);
        // Straight toward the middle: on the line from its place on the circle to the middle, between the two.
        const whole = dist(from, ring);
        const along = ((g.x - from.x) * (ring.x - from.x) + (g.y - from.y) * (ring.y - from.y)) / whole;
        const aside = ((g.x - from.x) * (ring.y - from.y) - (g.y - from.y) * (ring.x - from.x)) / whole;
        expect(Math.abs(aside)).toBeLessThan(NEAR);
        expect(along).toBeGreaterThan(0);
        expect(along).toBeLessThanOrEqual(whole);
        // The first such place: no place before it on that way lets a gem lie.
        for (let d = 0; d < along - NEAR; d += GRAIN) {
          const p = { x: from.x + ((ring.x - from.x) / whole) * d, y: from.y + ((ring.y - from.y) / whole) * d };
          walked += 1;
          expect(mayLie(f, p), `gem ${k}: a gem may lie ${d.toFixed(4)} L in from the circle, before the place it was given ${along.toFixed(4)} L in`).toBe(false);
        }
      }
      // The control: the test's solids did cover places of the circle, the gem alone and the pair among them.
      expect(mayLie(f, onCircle(f, ring, alone))).toBe(false);
      expect(mayLie(f, onCircle(f, ring, pair))).toBe(false);
      expect(mayLie(f, onCircle(f, ring, (pair + 1) % count))).toBe(false);
      expect(moved).toBeGreaterThanOrEqual(laid.length + 1);
      expect(moved).toBeLessThan(count);
      console.log(`READING escape gems, ${strong ? 'stronger Runner' : 'Runner'}: ${count} gems, ${moved} moved toward the middle, the farthest by ${widest.toFixed(3)} L; ${walked} places before them walked at ${GRAIN} L, none free`);
    });
  }

  it('a field with no word on where a thing may lie (a stub) leaves every gem on the circle', () => {
    const e = escape(false);
    expect(e.f.ctx.modules.field.freePlace).toBeUndefined();
    for (let k = 0; k < e.gems.length; k++) expect(dist(e.gems[k]!.pos, onCircle(e.f, e.ring, k))).toBeLessThan(NEAR);
  });
});
