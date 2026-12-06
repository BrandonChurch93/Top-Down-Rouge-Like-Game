// The Marksman and the Bombardier on a way walled on two sides, pressed at a wall of the way: each comes to
// the wall, and is through it on no tick (src/sim/boss/role.ts: fleeStep with a footing, inBounds,
// holdOnGround; marksman.ts and bombardier.ts, their rides).
//
// The plan: GAME-PLAN-systems.md l.449 and LR71 (LEAD-RULINGS.md l.97), the props "stop bodies (the knight,
// ground enemies, bosses)"; contract 3 (S3), state.field.bounds, "the legal ground, written by the field at
// init on a walled map" (BALANCE-feel.md l.304 to l.306: the Courtyard's four walls, the Bridge's two).
//
// WHY THIS FILE: the ride of role-solids.test.ts ("the ground roles in a ring with props, on an open field
// and inside the walls of a map") chases each role through two loops on three grounds, and on the walled way
// the rider who chases never brings these two to a wall: MEASURED on Dec 6, 2026 on the tree of 112e0865,
// by that ride's rider and props, the nearest the body's edge came to a wall of the way in two loops was
// 1.6310 L (the Marksman), 1.5091 L (its stronger form) and 1.6924 L (the Bombardier); the stronger
// Bombardier alone came to it (883 ticks of its two loops). So on the way the walls were not asked of the
// other three (the walled square asks them: its four walls are nearer). Here the rider presses each at the
// way's nearer wall instead.
//
// THE RIDER (a rider of the test's own): on every tick he rides at a Run, round the props and inside the
// walls and the ring, to the place beside the body on the side away from the way's nearer wall: a third of
// the ring's radius from the body's middle while it attacks, and at its edge in its rest. So a body that
// keeps its distance is driven at that wall in every rest, and along it.
// The third is the test's own length, no number of the game, and it is not free: MEASURED the same day, a
// rider who stays 1.8 L or nearer all the while has the plain Bombardier caught by its own kegs at every
// joint of its loop: it stands open in the place of every rest and moves on no tick of four loops (it
// moves in its rests alone, bombardier.ts, act). At a third of this ring's radius its kegs miss it.
//
// "COMES TO THE WALL": its edge is less than one stride of its own Run from the wall. That is the fleeing
// stride's own rule (role.ts, fleeStep: "where that stride would carry it into the wall it rides along the
// wall instead"): a body that flees does not close the last part of a stride, it turns along the wall.
//
// Every length of the game is read by its name from the data. The ground's helpers (lay, gapOf, props,
// wallGapOf, the way's walls) are role-solids.test.ts's own, written here again as they stand there: that
// file has one writer and this one another.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: no test file stands on vitest's own 5,000). Its ground: such a test
// rides a fixture some thousands of ticks, under a second alone, and a whole run on two cores has made a
// file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { moveRound, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { inBounds } from '../../../src/sim/boss/role';
import { at, loopOf, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** No measure of the game: the rounding two bodies that touch may differ by. */
const TOUCH = 1e-9;
/** The loops a fight is ridden at the least: as many as the ride of role-solids.test.ts. No number of the game. */
const LOOPS = 2;

const n = (f: RoleFixture, name: Parameters<RoleFixture['data']['number']>[0]) => f.data.number(name);
const propR = (f: RoleFixture) => n(f, 'prop_medium_radius_L');
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The rider's stride at a Run. */
const run = (f: RoleFixture) => (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;

/** The props of a test stand on the field: round ones of the data's medium size, at the places given. */
function lay(f: RoleFixture, places: Vec[]): Solid[] {
  const solids = places.map((p, i): Solid => ({ id: i + 1, class: 'medium', shape: solidCircle(p.x, p.y, propR(f)) }));
  f.state.field.solids = solids;
  return solids;
}

/** How far the body is from the nearest prop's edge: under zero it lies over one. */
function gapOf(f: RoleFixture, solids: Solid[]): number {
  return Math.min(...solids.map((s) => solidGap(s.shape, f.body.pos.x, f.body.pos.y, f.body.radius)));
}

/** How far the body's edge is inside the nearest wall of the map: under zero it is through one. */
function wallGapOf(b: Bounds, body: { pos: Vec; radius: number }): number {
  return Math.min(
    b.x0 === null ? Infinity : body.pos.x - body.radius - b.x0,
    b.x1 === null ? Infinity : b.x1 - body.radius - body.pos.x,
    b.y0 === null ? Infinity : body.pos.y - body.radius - b.y0,
    b.y1 === null ? Infinity : b.y1 - body.radius - body.pos.y,
  );
}

/**
 * The walls of the way, written as the field writes them: a way as wide as the ring's radius through the
 * ring's middle (so both gates of the ring lie beyond its walls). The body is staged inside them, where
 * the ring's lock would find it.
 */
function way(f: RoleFixture): Bounds {
  const ring = f.fight.ring!;
  const half = ring.r / 2;
  const b: Bounds = { x0: null, x1: null, y0: ring.y - half, y1: ring.y + half };
  f.state.field.bounds = b;
  const stood = inBounds(b, f.body.radius, f.body.pos);
  f.body.pos = { x: stood.x, y: stood.y };
  f.body.prev = { x: stood.x, y: stood.y };
  return b;
}

/**
 * A ring's props as a field may hold them: each with its edge way_out_clear_L from the ring's wall, round
 * the ring, one in the ring's middle and four at a third of its radius; each is laid only where it stands
 * whole inside the walls, keeps prop_min_gap_L from those laid before it and lies over neither body.
 */
function props(f: RoleFixture, b: Bounds): Solid[] {
  const ring = f.fight.ring!;
  const r = propR(f);
  const least = n(f, 'prop_min_gap_L');
  const wished: Vec[] = [];
  for (let k = 0; k < 12; k += 1) wished.push(at(ring, Math.PI / 4 + (k * Math.PI) / 6, ring.r - n(f, 'way_out_clear_L') - r));
  wished.push({ x: ring.x, y: ring.y });
  for (let k = 0; k < 4; k += 1) wished.push(at(ring, Math.PI / 4 + (k * Math.PI) / 2, ring.r / 3));
  const laid: Vec[] = [];
  for (const p of wished) {
    if (wallGapOf(b, { pos: p, radius: r }) < 0) continue;
    const clearOfBodies = far(p, f.body.pos) > r + f.body.radius && far(p, f.state.rider.pos) > r + n(f, 'rider_body_radius_L');
    if (clearOfBodies && laid.every((q) => far(p, q) - r - r >= least)) laid.push(p);
  }
  expect(laid.length).toBeGreaterThan(0);
  return lay(f, laid);
}

/**
 * The rider presses the body at the way's nearer wall (the header, THE RIDER): one stride at a Run to the
 * place beside the body on the side away from that wall, a third of the ring's radius from its middle
 * while it attacks and at its edge in its rest.
 */
function press(f: RoleFixture, solids: Solid[], b: Bounds): void {
  const ring = f.fight.ring!;
  const riderR = n(f, 'rider_body_radius_L');
  const from = f.state.rider.pos;
  const toUpper = b.y1! - f.body.pos.y < f.body.pos.y - b.y0!;
  const off = loopOf(f).phase === 'rest' ? f.body.radius + riderR : ring.r / 3;
  const goal = { x: f.body.pos.x, y: f.body.pos.y + (toUpper ? -1 : 1) * off };
  const away = far(from, goal);
  if (away <= TOUCH) return;
  const step = Math.min(run(f), away);
  let to = moveRound(solids, from.x, from.y, riderR, ((goal.x - from.x) / away) * step, ((goal.y - from.y) / away) * step);
  const out = far(to, ring);
  if (out > ring.r - riderR) to = { x: ring.x + ((to.x - ring.x) / out) * (ring.r - riderR), y: ring.y + ((to.y - ring.y) / out) * (ring.r - riderR) };
  rideTo(f, inBounds(b, riderR, to));
}

/**
 * A fight on the way, ridden tick by tick by the rider who presses, until the body has come to a wall of the
 * way, a whole loop after the loop it came in is done, and LOOPS are: on every tick the body is over no
 * prop, inside the ring's wall and through no wall of the way. The whole loop after is what makes the ride
 * ask the wall: MEASURED, a ride that ends on the tick the body comes to the wall stays green for the plain
 * Bombardier on a tree whose footing names no wall, for the stride that would carry it through is the next.
 * Gives the ticks on which it was at a wall: nearer it than one stride of its own Run.
 */
function pressed(f: RoleFixture, runLs: number): number {
  const ring = f.fight.ring!;
  const b = way(f);
  const solids = props(f, b);
  const stride = runLs / f.data.stepHz;
  const cap = f.ctx.ticks(n(f, 'level_length_s'));
  let ticks = 0;
  let atWall = 0;
  // The loop it first came to a wall in; none yet.
  let came = -1;
  while (came < 0 || loopOf(f).loop < Math.max(LOOPS, came + 2)) {
    ticks += 1;
    expect(ticks, `the body came to no wall of the way: ${atWall} ticks at one, ${loopOf(f).loop} loops`).toBeLessThan(cap);
    press(f, solids, b);
    tick(f);
    const where = `tick ${ticks}, phase ${loopOf(f).phase} ${loopOf(f).attack}`;
    expect(gapOf(f, solids), where).toBeGreaterThanOrEqual(-TOUCH);
    expect(far(f.body.pos, ring), where).toBeLessThanOrEqual(ring.r - f.body.radius + TOUCH);
    expect(wallGapOf(b, f.body), where).toBeGreaterThanOrEqual(-TOUCH);
    if (wallGapOf(b, f.body) < stride) {
      atWall += 1;
      if (came < 0) came = loopOf(f).loop;
    }
  }
  expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
  return atWall;
}

describe('the Marksman and the Bombardier on a way walled on two sides, pressed at a wall of it (GAME-PLAN-systems.md l.449; contract 3, state.field.bounds)', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    it(`the Marksman, ${form}: it comes to a wall of the way, and is through it and over a prop on no tick`, () => {
      const f = roleFixture(marksman, 'Marksman', strong);
      expect(pressed(f, f.kit.runLs)).toBeGreaterThan(0);
    });

    it(`the Bombardier, ${form}: it comes to a wall of the way, and is through it and over a prop on no tick`, () => {
      const f = roleFixture(bombardier, 'Bombardier', strong);
      // Its ride is on by the data's own lengths: a data set that names none has no ride to ask about.
      expect(f.kit.keepFromL).not.toBeNull();
      expect(f.kit.fleeL).not.toBeNull();
      expect(pressed(f, f.kit.runLs)).toBeGreaterThan(0);
    });
  }
});
