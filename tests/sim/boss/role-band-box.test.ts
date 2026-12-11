// WHAT A LANE HURTS IS ITS CARD'S RECTANGLE, CORNERS AND ALL (the keeper's row O783, the part left of it; the
// lead's YES of Dec 10, 2026, 7:54 AM MT, br170: "after the three places of the cue, failing test first, named
// A MOVER if a ride moves").
//
// The plan: game-plan/ENEMIES-bosses.md l.155, "Travel hurt box: a travelling body hurts only with its leading
// edge, a band as wide as the lane and 1 L deep at its front"; GAME-PLAN-settings.md l.133, "Marks, moving
// fronts, shots and touch test the rider's hurt circle against the card's shape"; the contract's box is "an
// oriented rectangle with square ends (a lane as the plan draws it; a capsule's ends are round)"
// (src/sim/contract/types.ts, BoxShape).
// What stood since Dec 3, 2026 (the lead's words of 5:25 and 5:27 PM MT, BUILD-36 1 (e)): a STAND-IN, a
// capsule as wide as the lane drawn in at both ends, its four corners short of the rectangle, "until the lead
// mails that every reader takes a box". Every reader does (tests/sim/integration/box-readers.test.ts, on main).
//
// A BOLT LINE IS NO LANE and keeps its round ends: GAME-PLAN-settings.md l.146, "A Bolt line's footprint is the
// path swept by the shot's disk"; l.154, "The track's two ends are round, a half circle of the track's width";
// ENEMIES-bosses.md l.156, "Shots: a shot covers its whole line". It is held here as it was.
//
// What is held:
//   1. `bandOn`: the box of the part of a lane from `back` to `front`, as wide as the lane, cut at the lane's
//      own two ends: its four corners are the part's four corners, on a lattice of lanes, widths and parts;
//      a part with no depth is the line across the lane and no point;
//   2. `leadingBand`, `laneTold` and `rolledPart` are that box of their own numbers; `laneTold` is the box
//      the mark carries (`laneBox`);
//   3. `boltOn`, `boltTold` and `flownPart`: a capsule as wide as the line, its two rims on the part's two
//      ends where the part is at least as long as the line is wide;
//   4. IN A RIDE of each of the five cards whose mark carries the card's rectangle (S1, S4, the drum of land
//      4, R3, Bo2): on every tick the hazard is told what is told is the mark's rectangle; on every tick it
//      hurts what hurts is a box as wide as the card, its four corners inside the card's rectangle; and of
//      the Marksman's bolts, on every tick, a capsule.
// No number of the game is typed: every length is a setting of the plan or the kit's own; the whole numbers
// below count steps and name ways by two whole steps.
import { describe, expect, it, vi } from 'vitest';
import { wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape, Vec } from '../../../src/sim/contract/index';
import { settingNumber } from '../../../src/data/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { runner } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { bandOn, boltOn, boltTold, flownPart, laneBox, laneTold, leadingBand, rolledPart } from '../../../src/sim/boss/role';
import type { LaneLine } from '../../../src/sim/boss/role';
import { rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: no test stands on vitest's own). PICK (no line of the plan): what the measure of the corners
 * beside it names (role-corners.measure.test.ts), which rides the same fixtures as long. No rule of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The lattice's unit: the rider's hurt circle. */
const U = settingNumber('rider_hurt_radius_L');
/** A hair: two sums of the same length differ in their last bits. */
const HAIR = U / (1 << 20);
/** The ways a lane lies: each by two whole steps, so no angle is worked. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [0, 1], [3, 4], [-5, 12], [-1, 0], [1, -1]];
/** A lane's length and width, in units. */
const SIZES: readonly (readonly [number, number])[] = [[20, 4], [9, 3], [3, 5], [1, 2]];
/** A part's back and front as shares of the lane's length, in eighths: behind its start, inside it, beyond its end, and with no depth. */
const PARTS: readonly (readonly [number, number])[] = [[0, 8], [-2, 3], [2, 5], [6, 11], [0, 0], [4, 4], [8, 8], [3, 4]];
const EIGHTH = 8;

/** As many ticks as the measure of the corners rides: a limit of the test. */
const RIDE_TICKS = 9000;
/** The rider's place for the Runner's card, as lane-ends.test.ts keeps it: a condition of the test. */
const CLOSE = 2.5;
/** The land whose block rolls (LA4-scorched-wastes.md l.123). */
const DRUM_LAND = 4;

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

function lanes(): { lane: LaneLine; wide: number }[] {
  const out: { lane: LaneLine; wide: number }[] = [];
  for (const [a, b] of WAYS) for (const [l, w] of SIZES) {
    const long = Math.sqrt(a * a + b * b);
    const length = l * U;
    out.push({ lane: { x0: U, y0: 0 - U - U, x1: U + (a / long) * length, y1: 0 - U - U + (b / long) * length, length }, wide: w * U });
  }
  return out;
}

/** The four corners of a box of the contract. */
function boxCorners(b: BoxShape): Vec[] {
  const half = Math.sqrt(b.hx * b.hx + b.hy * b.hy);
  expect(half, 'a box with no length has no way for its width to lie').toBeGreaterThan(0);
  const nx = (0 - b.hy) / half;
  const ny = b.hx / half;
  const out: Vec[] = [];
  for (const a of [1, -1]) for (const s of [1, -1]) out.push({ x: b.x + a * b.hx + s * nx * b.w, y: b.y + a * b.hy + s * ny * b.w });
  return out;
}

/** The four corners of the part of a lane from `back` to `front`, as wide as `wide`, cut at the lane's two ends. */
function partCorners(lane: LaneLine, wide: number, back: number, front: number): Vec[] {
  const ux = (lane.x1 - lane.x0) / lane.length;
  const uy = (lane.y1 - lane.y0) / lane.length;
  const to = Math.min(Math.max(front, 0), lane.length);
  const from = Math.min(Math.max(back, 0), to);
  const out: Vec[] = [];
  for (const along of [from, to]) for (const s of [1, -1]) out.push({ x: lane.x0 + ux * along - s * uy * (wide / 2), y: lane.y0 + uy * along + s * ux * (wide / 2) });
  return out;
}

/** Every corner of the one lies on a corner of the other, to a hair: the two are one rectangle. */
function sameCorners(got: Vec[], want: Vec[], what: string): void {
  for (const w of want) expect(Math.min(...got.map((g) => far(g, w))), what).toBeLessThanOrEqual(HAIR);
  for (const g of got) expect(Math.min(...want.map((w) => far(g, w))), what).toBeLessThanOrEqual(HAIR);
}

/** How far a place lies outside a box: 0 or less inside it or on its edge. */
function outsideOf(b: BoxShape, p: Vec): number {
  const half = Math.sqrt(b.hx * b.hx + b.hy * b.hy);
  const along = ((p.x - b.x) * b.hx + (p.y - b.y) * b.hy) / half;
  const across = ((p.y - b.y) * b.hx - (p.x - b.x) * b.hy) / half;
  return Math.max(Math.abs(along) - half, Math.abs(across) - b.w);
}

function asBox(s: AnyShape, what: string): BoxShape {
  expect(s.kind, what).toBe('box');
  return s as BoxShape;
}

describe('what a lane hurts is its card\'s rectangle: the box of a part of a lane (role.ts, bandOn)', () => {
  it('bandOn: the four corners of the part, cut at the lane\'s two ends; a part with no depth is the line across the lane', () => {
    let asked = 0;
    for (const { lane, wide } of lanes()) for (const [b, f] of PARTS) {
      const back = (lane.length * b) / EIGHTH;
      const front = (lane.length * f) / EIGHTH;
      const what = `a lane ${lane.length / U} long and ${wide / U} wide, the part from ${b} to ${f} eighths`;
      sameCorners(boxCorners(asBox(bandOn(lane, wide, back, front), what)), partCorners(lane, wide, back, front), what);
      asked += 1;
    }
    expect(asked).toBe(WAYS.length * SIZES.length * PARTS.length);
  });

  it('leadingBand, laneTold and rolledPart are that box of their own numbers; laneTold is the box the mark carries', () => {
    for (const { lane, wide } of lanes()) {
      const deep = Math.min(wide, lane.length) / 2;
      for (const [, f] of PARTS) {
        const front = (lane.length * f) / EIGHTH;
        expect(leadingBand(lane, wide, deep, front)).toEqual(bandOn(lane, wide, front - deep, front));
        const was = Math.max(0, front - deep);
        expect(rolledPart(lane, wide, was, front)).toEqual(bandOn(lane, wide, was - wide / 2, front + wide / 2));
      }
      expect(laneTold(lane, wide)).toEqual(bandOn(lane, wide, 0, lane.length));
      sameCorners(boxCorners(asBox(laneTold(lane, wide), 'a lane as told')), boxCorners(laneBox(lane, wide)), 'the lane as told beside the mark\'s box');
    }
  });

  it('a Bolt line keeps its round ends: boltOn, boltTold and flownPart give a capsule as wide as the line, its rims on the part\'s two ends', () => {
    for (const { lane, wide } of lanes()) {
      const ux = (lane.x1 - lane.x0) / lane.length;
      const uy = (lane.y1 - lane.y0) / lane.length;
      for (const [b, f] of PARTS) {
        const back = (lane.length * b) / EIGHTH;
        const front = (lane.length * f) / EIGHTH;
        const s = boltOn(lane, wide, back, front);
        expect(s.kind).toBe('capsule');
        if (s.kind !== 'capsule') continue;
        const to = Math.min(Math.max(front, 0), lane.length);
        const from = Math.min(Math.max(back, 0), to);
        if (to - from < wide) continue;
        expect(s.r).toBeCloseTo(wide / 2, 9);
        // the two rims: each end of the spine drawn out by the radius is an end of the part
        const ends = [{ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }].map((p) => (p.x - lane.x0) * ux + (p.y - lane.y0) * uy);
        expect(Math.min(...ends) - s.r).toBeCloseTo(from, 9);
        expect(Math.max(...ends) + s.r).toBeCloseTo(to, 9);
      }
      expect(boltTold(lane, wide)).toEqual(boltOn(lane, wide, 0, lane.length));
      expect(flownPart(lane, wide, 0, lane.length / 2)).toEqual(boltOn(lane, wide, 0 - wide / 2, lane.length / 2 + wide / 2));
    }
  });
});

interface Seen { hazards: number; toldTicks: number; liveTicks: number }

/**
 * A role's ride: of every hazard of the card that carries a box in its mark, what is told beside the mark's
 * rectangle and what hurts beside it.
 */
function ride(f: RoleFixture, attack: string, wide: number, chase = 0): Seen {
  const ids = new Set<number>();
  const c: Seen = { hazards: 0, toldTicks: 0, liveTicks: 0 };
  for (let t = 0; t < RIDE_TICKS; t++) {
    if (chase > 0) {
      const ring = f.fight.ring!;
      const dx = ring.x - f.body.pos.x;
      const dy = ring.y - f.body.pos.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      rideTo(f, { x: f.body.pos.x + (dx / d) * chase, y: f.body.pos.y + (dy / d) * chase });
    }
    tick(f);
    for (const h of f.state.hazards) {
      if (h.owner !== 'boss' || h.attack !== attack || h.phase === 'spent') continue;
      const mark = h.mark?.shape;
      if (!mark || mark.kind !== 'box') continue;
      if (!ids.has(h.id)) {
        ids.add(h.id);
        c.hazards += 1;
      }
      const what = `${attack}, hazard ${h.id}, tick ${f.state.clock.tick}, ${h.phase}`;
      const shape = asBox(wholeOf(h.shape), what);
      expect(mark.w, what).toBeCloseTo(wide / 2, 9);
      if (h.phase === 'live') {
        c.liveTicks += 1;
        // as wide as the card, and nothing of it beyond the card's rectangle
        const half = Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy);
        const lies = Math.abs(shape.hx * mark.hx + shape.hy * mark.hy) > Math.abs(shape.hx * mark.hy - shape.hy * mark.hx);
        expect(lies ? shape.w : half, `${what}: its width across the lane`).toBeCloseTo(wide / 2, 9);
        for (const p of boxCorners(shape)) expect(outsideOf(mark, p), `${what}: a corner of what hurts beside the card's rectangle`).toBeLessThanOrEqual(HAIR);
      } else {
        c.toldTicks += 1;
        sameCorners(boxCorners(shape), boxCorners(mark), `${what}: what is told beside the card's rectangle`);
      }
    }
  }
  return c;
}

function held(c: Seen): void {
  expect(c.hazards).toBeGreaterThan(0);
  expect(c.toldTicks).toBeGreaterThan(0);
  expect(c.liveTicks).toBeGreaterThan(0);
}

describe('in a ride: what is told of a lane is its card\'s rectangle, and what hurts is a box as wide as the card inside it', () => {
  it('S1 Swoop', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord');
    held(ride(f, f.kit.swoop.name, f.kit.swoop.wideL));
  });

  it('S4 Cross Swoop', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord', true);
    held(ride(f, f.kit.cross.name, f.kit.cross.wideL));
  });

  it('S2 Block Drop, the drum of land 4', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord', false, DRUM_LAND);
    expect(f.kit.drop.roll).not.toBeNull();
    held(ride(f, f.kit.drop.name, f.kit.drop.roll!.wideL));
  });

  it('R3 Wheel and Gore', () => {
    const f = roleFixture<RunnerKit>(runner, 'Runner');
    held(ride(f, f.kit.gore.name, f.kit.gore.wideL, CLOSE));
  });

  it('Bo2 Fuse Roll', () => {
    const f = roleFixture<BombardierKit>(bombardier, 'Bombardier');
    held(ride(f, f.kit.roll.name, f.kit.roll.wideL));
  });

  it('the Marksman\'s bolts stay capsules, told and in flight', () => {
    const f = roleFixture<MarksmanKit>(marksman, 'Marksman');
    let told = 0;
    let live = 0;
    for (let t = 0; t < RIDE_TICKS; t++) {
      tick(f);
      for (const h of f.state.hazards) {
        if (h.owner !== 'boss' || h.phase === 'spent' || h.mark?.kind !== 'boltLine') continue;
        expect(wholeOf(h.shape).kind, `${h.attack}, hazard ${h.id}, tick ${f.state.clock.tick}, ${h.phase}`).toBe('capsule');
        expect(h.mark.shape.kind).toBe('capsule');
        if (h.phase === 'live') live += 1;
        else told += 1;
      }
    }
    expect(told).toBeGreaterThan(0);
    expect(live).toBeGreaterThan(0);
  });
});
