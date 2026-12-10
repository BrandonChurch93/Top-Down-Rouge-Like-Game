// J KEPT TURN: the turn a boss keeps round a solid is local (the lead's ruling of Dec 7, 2026, 5:23 AM MT:
// "the kept turn is dropped where the kept solid lies beyond the feelers length, the number read by name; red
// first at the place of LA8.3"). The plan: game-plan/ENEMIES-behaviours.md l.25 "walks straight if clear, and
// otherwise keeps the nearer free side of a solid object until the goal opens"; BALANCE-feel.md l.331
// "lightweight local avoidance (tangent slide plus two forward feeler rays at 1.2 L ahead, steering toward the
// clearer side)"; boss-cards/LA8-dawnreach-terrace.md l.58 "The Titan walks at you along that line".
// THE FINDING (my trace of J 84, tick by tick, the knight still at the worst place of LA8.3's lattice): the
// Titan kept its turn round the drum that lay by the knight, gave ground to the ring's middle, and in the two
// rests after it walked along the drum's edge from five L away, square to the way at him and into a pillar,
// where it stood. The goal (its stop by the knight) lay in the drum, so the turn was kept while the drum lay.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, tick, tickWithHits, warn } from './helpers';
import { fieldFixture, fields, sight } from './still-knight-measure';
import { kitOf } from '../../../src/sim/boss/kit';
import { breakerSign } from '../../../src/sim/boss/breaker';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { BossFixture } from './helpers';
import type { Solid, Vec } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The second test plays a fight on a
 * level's real field for four loops. No number of the game.
 */
const KEPT_TURN_TEST_MS = 240_000;
vi.setConfig({ testTimeout: KEPT_TURN_TEST_MS });

/** The step of the test's walk along a line; no number of the game. */
const GRID_L = 1 / 64;

/** The loops of the fight played at the place of LA8.3: as many as the trace played. The test's own. */
const LOOPS = 4;

/** The land of the Titan and its drum. */
const LAND = 8;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

/**
 * A fight whose boss keeps a turn round a Medium solid that stands between it and the knight, the solid's
 * middle off the straight way by `off` bodies of the boss; then the boss is put back along the way it came,
 * as one that gave ground, to the first place of the test's grid at which the clear ground between its rim
 * and the solid's passes `gap` (`beyond`), or to the last place before it.
 */
function keptThenBack(fight: number, off: number, gap: (feelers: number) => number, beyond: boolean): { f: BossFixture; s: Solid; feelers: number } {
  const f = bossFixture();
  enter(f, fight);
  const b = bossBody(f);
  const ring = ringOf(f);
  const feelers = kitOf(f.data, f.state.meta.level.land).feelerAheadL;
  const s: Solid = { id: 1, class: 'medium', shape: solidCircle(ring.x, ring.y + off * b.radius, f.data.number('prop_medium_radius_L')) };
  f.state.field.solids = [s];
  // The boss walked straight at the knight until its body meets the solid; the knight beyond the solid.
  const from = at(ring, Math.PI, ring.r / 2);
  let x = from.x;
  while (solidGap(s.shape, x + GRID_L, from.y, b.radius) > 0) x += GRID_L;
  b.pos = { x, y: from.y };
  b.prev = { ...b.pos };
  rideTo(f, at(ring, 0, ring.r / 2));
  // It walks until it keeps a turn round the solid.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  let kept = false;
  for (let i = 0; i < limit && !kept; i++) {
    tick(f);
    kept = own(f).round !== 0 && own(f).roundOf === s.id;
  }
  expect(kept, `fight ${fight}, off ${off}: it keeps a turn`).toBe(true);
  let back = x;
  while (solidGap(s.shape, back, from.y, b.radius) <= gap(feelers)) back -= GRID_L;
  if (!beyond) back += GRID_L;
  b.pos = { x: back, y: from.y };
  b.prev = { ...b.pos };
  return { f, s, feelers };
}

/** The ticks of each leg of the walk of the test of the ids; the test's own, no number of the game. */
const LEG_TICKS = 600;

/**
 * THE SIGN OF A SOLID'S ID (the contract builder's finding of Dec 7, 2026, 1:46 PM MT: a barrier's id of the
 * real field is under zero, src/sim/field/barriers.ts, nextId, the first of a level -1; the bag's `roundOf`
 * says -1 for none). A walk of three legs past a Medium solid of the id handed: at the knight beyond the
 * solid, back at him on the side it came from, and at him beyond it again; on the second leg the kept turn is
 * turned once to the other side, as the ring's wall turns it. What it did on each tick, and what it kept.
 */
function walkPast(fight: number, off: number, id: number): { trace: string[]; kept: number; dropped: number; metAgain: number } {
  const f = bossFixture();
  enter(f, fight);
  const b = bossBody(f);
  const ring = ringOf(f);
  const s: Solid = { id, class: 'medium', shape: solidCircle(ring.x, ring.y + off * b.radius, f.data.number('prop_medium_radius_L')) };
  f.state.field.solids = [s];
  const from = at(ring, Math.PI, ring.r / 2);
  let x = from.x;
  while (solidGap(s.shape, x + GRID_L, from.y, b.radius) > 0) x += GRID_L;
  b.pos = { x, y: from.y };
  b.prev = { ...b.pos };
  const trace: string[] = [];
  let kept = 0;
  let dropped = 0;
  let metAgain = 0;
  let was = false;
  let once = false;
  for (const [leg, angle] of [0, Math.PI, 0].entries()) {
    rideTo(f, at(ring, angle, ring.r / 2));
    let turned = false;
    for (let i = 0; i < LEG_TICKS; i++) {
      tick(f);
      const o = own(f);
      const keeps = o.round !== 0 && o.roundOf === id;
      if (keeps) kept += 1;
      if (keeps && !was && once) metAgain += 1;
      if (!keeps && was) dropped += 1;
      if (keeps) once = true;
      was = keeps;
      if (leg === 1 && keeps && !turned) {
        o.round = -o.round;
        o.roundTurned = true;
        turned = true;
      }
      trace.push(`${b.pos.x} ${b.pos.y} ${o.round} ${o.roundTurned} ${keeps} ${o.phase}`);
    }
  }
  return { trace, kept, dropped, metAgain };
}

/** The next tick on which the boss walks (a rest, or a giant's approach): where it stood before it. */
function walkingTick(f: BossFixture, what: string): Vec {
  const b = bossBody(f);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    const before = { ...b.pos };
    tick(f);
    const phase = own(f).phase;
    const stride = away(before, b.pos);
    if ((phase === 'rest' || phase === 'approach') && stride > 0) return before;
    // A tick on which it does not walk leaves it where it was put.
    expect(stride, `${what}, ${phase}`).toBe(0);
  }
  throw new Error(`${what}: it never walked`);
}

describe('J KEPT TURN: the sign of the solid\'s id is nothing to the walk', () => {
  it('a boss walks past a solid whose id is -1, the id of the real field\'s first barrier and the bag\'s word for none, tick for tick as past one whose id is over zero: the turn kept, dropped, kept again and turned once', () => {
    let cases = 0;
    for (const fight of [0, 1]) {
      for (const off of [-1, 0, 1]) {
        const what = `fight ${fight}, off ${off}`;
        const over = walkPast(fight, off, 1);
        const under = walkPast(fight, off, -1);
        const deep = walkPast(fight, off, -2);
        // The walk is one that keeps a turn, drops it and meets the solid again: else the test says nothing.
        expect(over.kept, what).toBeGreaterThan(0);
        expect(over.dropped, what).toBeGreaterThan(0);
        expect(over.metAgain, what).toBeGreaterThan(0);
        expect(under.trace, what).toEqual(over.trace);
        expect(deep.trace, what).toEqual(over.trace);
        cases += 1;
      }
    }
    expect(cases).toBeGreaterThan(0);
  });
});

describe('J KEPT TURN: the turn kept round a solid is dropped where the solid lies beyond the feelers', () => {
  it('a boss that keeps a turn round a solid and is then farther from it than the feelers reach, by a step of the grid, walks straight at the knight, the solid still between them', () => {
    let cases = 0;
    for (const fight of [0, 1]) {
      // The solid's middle on the straight way and off it by the boss's body, to either side.
      for (const off of [-1, 0, 1]) {
        const what = `fight ${fight}, off ${off}`;
        const { f, s, feelers } = keptThenBack(fight, off, (l) => l, true);
        const b = bossBody(f);
        expect(solidGap(s.shape, b.pos.x, b.pos.y, b.radius), what).toBeGreaterThan(feelers);
        expect(solidGap(s.shape, b.pos.x, b.pos.y, b.radius), what).toBeLessThanOrEqual(feelers + GRID_L);
        const before = walkingTick(f, what);
        cases += 1;
        const stride = away(before, b.pos);
        const k = f.state.rider.pos;
        const ux = (k.x - before.x) / away(k, before);
        const uy = (k.y - before.y) / away(k, before);
        // Straight at him: all of the step along the way at him, none of it beside.
        expect(((b.pos.x - before.x) * ux + (b.pos.y - before.y) * uy) / stride, what).toBeGreaterThan(1 - NEAR);
        expect(Math.abs((b.pos.x - before.x) * uy - (b.pos.y - before.y) * ux) / stride, what).toBeLessThan(NEAR);
      }
    }
    expect(cases).toBeGreaterThan(0);
  });

  it('within the feelers\' reach, by a step of the grid, the turn is kept: a boss that the ring\'s wall turned to the solid\'s other side goes on along that side', () => {
    let cases = 0;
    for (const fight of [0, 1]) {
      for (const off of [-1, 0, 1]) {
        const what = `fight ${fight}, off ${off}`;
        const { f, s, feelers } = keptThenBack(fight, off, (l) => l, false);
        const b = bossBody(f);
        expect(solidGap(s.shape, b.pos.x, b.pos.y, b.radius), what).toBeLessThanOrEqual(feelers);
        expect(solidGap(s.shape, b.pos.x, b.pos.y, b.radius), what).toBeGreaterThan(feelers - GRID_L);
        // The side it would take anew is the one it keeps now. It is turned to the other, as where the ring's
        // wall shut the kept side (the bag's own words: the turn, and that it was turned once).
        const turned = -own(f).round;
        own(f).round = turned;
        own(f).roundTurned = true;
        const before = walkingTick(f, what);
        cases += 1;
        expect(own(f).roundOf, what).toBe(s.id);
        expect(own(f).round, what).toBe(turned);
        expect(own(f).roundTurned, what).toBe(true);
        // Along the solid's edge on the turned side: square to the way out of the solid, by the turn.
        const out = { x: before.x - s.shape.x, y: before.y - s.shape.y };
        const far = Math.hypot(out.x, out.y);
        const tx = ((0 - out.y) / far) * turned;
        const ty = (out.x / far) * turned;
        const stride = away(before, b.pos);
        expect(((b.pos.x - before.x) * tx + (b.pos.y - before.y) * ty) / stride, what).toBeGreaterThan(1 - NEAR);
      }
    }
    expect(cases).toBeGreaterThan(0);
  });

  it('the place of LA8.3: a Titan that a pillar leaves no run, the drum lying by the knight far off, walks at him in the rest that takes the Charge\'s place and ends it nearer him', () => {
    const w = fields('Breaker', LAND).find((x) => x.level === 'LA8.3' && x.bounds !== null)!;
    // The worst place of the lattice of J 83 (the READING of still-knight-lands): a place of a witness.
    const knight = { x: 12.36, y: -17.64 };
    const f = fieldFixture(w);
    f.state.rider.pos = { ...knight };
    f.state.rider.prev = { ...knight };
    sight(f);
    warn(f, w.fight);
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && f.state.boss!.stage !== 'fight'; i++) {
      sight(f);
      tickWithHits(f);
    }
    expect(f.state.boss!.stage).toBe('fight');
    const feelers = kitOf(f.data, LAND).feelerAheadL;
    const sign = breakerSign(breakerSigns(), LAND)!;
    const b = bossBody(f);
    const first = own(f).loop;
    // The rests that take the place of an attack, not given ground in, begun while the drum lay farther from
    // the Titan than the feelers reach: where each began, and how far from the knight it began and ended.
    const rests: { from: number; to: number; step: number; loop: number }[] = [];
    let open: { from: number; step: number; loop: number } | null = null;
    let was = { phase: '', attack: '', until: 0 };
    for (let i = 0; i < limit && own(f).loop < first + LOOPS; i++) {
      sight(f);
      tickWithHits(f);
      const o = own(f);
      const k = f.state.rider.pos;
      if (open !== null && (o.step !== open.step || o.loop !== open.loop || (o.phase !== 'rest' && o.phase !== 'opening'))) {
        rests.push({ ...open, to: away(b.pos, k) });
        open = null;
      }
      const begun = o.phase === 'rest' && o.attack === '' && !(was.phase === 'rest' && was.attack === '' && was.until === o.until);
      if (begun && o.gives !== true) {
        const low = sign.seams.low?.(f.state.boss!) ?? [];
        const drums = (f.state.field.barriers ?? []).filter((x) => low.includes(x.id));
        const far = drums.length > 0 && drums.every((d) => solidGap(d.shape, b.pos.x, b.pos.y, b.radius) > feelers);
        // Its body does not stand by his: it has a way to walk.
        if (far && away(b.pos, k) > b.radius + f.data.number('rider_body_radius_L')) open = { from: away(b.pos, k), step: o.step, loop: o.loop - first };
      }
      // The opening is no walk: a rest that the opening follows ends where the opening begins.
      if (open !== null && o.phase === 'opening') {
        rests.push({ ...open, to: away(b.pos, k) });
        open = null;
      }
      was = { phase: o.phase, attack: o.attack, until: o.until };
    }
    console.log(`J KEPT TURN: LA8.3, the knight still at (${knight.x}, ${knight.y}), ${LOOPS} loops: ${rests.length} rests in an attack's place, not given, begun with the drum beyond the feelers: ${rests.map((r) => `loop ${r.loop} place ${r.step}: ${r.from.toFixed(3)} L from him, then ${r.to.toFixed(3)} L`).join('; ')}`);
    // The witness stands: the trace found two such rests in these loops.
    expect(rests.length).toBeGreaterThan(0);
    for (const r of rests) expect(r.to, `loop ${r.loop} place ${r.step}`).toBeLessThan(r.from);
    // No solid of the field is a thing the walk enters: over the whole of it the Titan is in none.
    expect(Math.min(...solidsOf(f.state).map((s) => solidGap(s.shape, b.pos.x, b.pos.y, b.radius)))).toBeGreaterThan(-NEAR);
  });
});
