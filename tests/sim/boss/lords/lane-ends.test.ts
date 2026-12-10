// BUILD-36 (the manager, Dec 3, 2026, 4:54 PM MT, by the lead's mail of 5:01 PM MT): "nothing of a lane hurts
// beyond its card's rectangle". A lord's lane is the contract's box, the card's rectangle itself (geometry.ts,
// laneBox and head; the keeper's row O823, the lead's ruling "it ends with the box"), since Dec 10, 2026; until
// then a capsule stood in for it, its round ends inside the stretch its card states, and that capsule is kept
// (geometry.ts, lane) for a beam across a fan and a solid row. These tests hold of both that at every length,
// a stretch shorter than it is wide (a lane the wall cuts short) among them, nothing reaches past either end.
// What a test expects is the plan's own line (plan-lords.ts); the lattice's counts are the test's, none of
// the game.
import { describe, expect, it, vi } from 'vitest';
import type { BoxShape, Hazard, Shape } from '../../../../src/sim/contract/index';
import { head, lane, laneBox } from '../../../../src/sim/boss/lords/geometry';
import { NEAR, at, enter, hazards, inside, lordBody, lordFixture, own, radians, rideTo, tick, toGate, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { toTell } from './lord-suite';
import { take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V4 = 'V4. Last Gate, Castellan Vane';
const B4 = 'B4. Undertow Mooring, The Drowned Baron';
const TURN = 2 * Math.PI;
/** The lattice of the first test: lengths in eighths of the width up to three widths, and the aims of a turn. */
const EIGHTHS = 24;
const AIMS = 16;
/** Where the two tests at the wall stand: a bearing off every axis, and how far round the wall the Baron's rider waits. */
const BEARING = TURN / AIMS;
const ROUND = TURN / (AIMS + AIMS);
/** The slack of a sum of floats, far under any measure of the game. */
const EPS = 1e-9;
/** Lengths of float dust and up, in widths: what a run locked against the wall is left with. */
const DUST_PARTS = [1e-15, 1e-12, 1e-9, 1e-6, 1e-3];

type Capsule = Shape & { kind: 'capsule' };

/**
 * How far a capsule or a box lies along an aim from a point, back and front, and how far to a side of that
 * line: a capsule by its two ends and its round, a box by its four corners (a box of no length by its middle
 * alone, types.ts BoxShape as every reader reads it).
 */
function span(c: Capsule | BoxShape, from: { x: number; y: number }, aim: number): { back: number; front: number; side: number } {
  const ux = Math.cos(aim);
  const uy = Math.sin(aim);
  const on = (x: number, y: number): number => (x - from.x) * ux + (y - from.y) * uy;
  const off = (x: number, y: number): number => Math.abs((y - from.y) * ux - (x - from.x) * uy);
  if (c.kind === 'capsule') {
    return {
      back: Math.min(on(c.x0, c.y0), on(c.x1, c.y1)) - c.r,
      front: Math.max(on(c.x0, c.y0), on(c.x1, c.y1)) + c.r,
      side: Math.max(off(c.x0, c.y0), off(c.x1, c.y1)) + c.r,
    };
  }
  const half = Math.hypot(c.hx, c.hy);
  const corners: [number, number][] = [];
  if (half === 0) corners.push([c.x, c.y]);
  else for (const end of [-1, 1]) for (const side of [-1, 1]) corners.push([c.x + end * c.hx - (side * c.w * c.hy) / half, c.y + end * c.hy + (side * c.w * c.hx) / half]);
  return {
    back: Math.min(...corners.map(([x, y]) => on(x, y))),
    front: Math.max(...corners.map(([x, y]) => on(x, y))),
    side: Math.max(...corners.map(([x, y]) => off(x, y))),
  };
}

/** A lane's shape as the box it must be (the keeper's row O823): the test fails where a capsule stands in. */
function boxOf(s: Hazard['shape']): BoxShape {
  if (s.kind !== 'box') throw new Error(`a lane is laid as a ${s.kind}, not the contract's box`);
  return s;
}

/**
 * The lord held near the wall on a bearing, `inward` short of where his body meets it, and the rider at the wall,
 * `round` of a turn on from him: where the rider's own body can stand, as near the wall as the test's NEAR.
 */
function nearTheWall(f: LordFixture, bearing: number, inward: number, round: number): void {
  const ring = f.state.boss!.ring!;
  const body = lordBody(f);
  body.pos = at(ring, bearing, ring.r - body.radius - inward);
  rideTo(f, at(ring, bearing + round, ring.r - NEAR));
}

describe('a lane reaches past neither end of its stretch (BUILD-36)', () => {
  const [, wide] = take(V4, 'Strike', '^Up to NUM s, Crushing\\. He bursts down the NUM L wide lane at a fixed attack pace of NUM L per NUM s');

  const DUST = DUST_PARTS.map((p) => wide! * p);

  it(`geometry.laneBox and a whole head at ${DUST.length + 1} lengths from float dust to a width and ${AIMS} aims: the box is the lane's rectangle, its long side along the aim however short it is`, () => {
    // A lord against the wall locks a run of float dust (W1's tips, measured in a ride of land 2: a fork of
    // 2.4e-15 L); a box worked from its two ends there loses its aim in the rounding of the two places.
    const from = { x: wide! * 5, y: wide! * 4 };
    for (const length of [...DUST, wide!]) {
      for (let i = 0; i < AIMS; i++) {
        const aim = BEARING / 3 + (TURN * i) / AIMS;
        const ux = Math.cos(aim);
        const uy = Math.sin(aim);
        // The lane, and a head as deep as the lane is long with its front at the lane's end: the same rectangle.
        const boxes = [laneBox(from, aim, length, wide!), head(from, aim, length, wide!, length, length)];
        // The card's rectangle is as long as the card says, to a part in a thousand million.
        expect(Math.abs(Math.hypot(boxes[0]!.hx, boxes[0]!.hy) - length / 2), `length ${length}`).toBeLessThanOrEqual(length * EPS);
        for (const b of boxes) {
          const half = Math.hypot(b.hx, b.hy);
          expect(Math.abs(half - length / 2), `length ${length}`).toBeLessThanOrEqual(EPS);
          expect(b.w).toBeCloseTo(wide! / 2);
          // Its long side lies along the aim: nothing of its half vector across it, to a part in a thousand million.
          expect(Math.abs(b.hx * uy - b.hy * ux), `length ${length}, aim ${i}`).toBeLessThanOrEqual(half * EPS);
          expect(b.hx * ux + b.hy * uy).toBeGreaterThanOrEqual(0);
          // Its middle is the stretch's.
          expect(b.x).toBeCloseTo(from.x + (ux * length) / 2);
          expect(b.y).toBeCloseTo(from.y + (uy * length) / 2);
        }
      }
    }
  });

  it(`geometry.head with no depth, at ${AIMS} aims: a front that has not left the lane's start, or a lane of no length, is that one place and no line across it`, () => {
    const from = { x: wide! / 3, y: -wide! / 7 };
    for (let i = 0; i < AIMS; i++) {
      const aim = (TURN * i) / AIMS;
      for (const c of [head(from, aim, wide! * 2, wide!, wide! / 2, 0), head(from, aim, 0, wide!, wide! / 2, wide!)]) {
        // A box of no length: its middle alone, at the lane's start (types.ts, BoxShape, as every reader reads it).
        expect(c.kind).toBe('box');
        expect(Math.hypot(c.hx, c.hy)).toBe(0);
        expect(Math.hypot(c.x - from.x, c.y - from.y)).toBeCloseTo(0);
        expect(span(c, from, aim).side).toBeCloseTo(0);
      }
    }
  });

  it(`geometry.lane at ${EIGHTHS + 1} lengths from none to three widths and ${AIMS} aims: no part of it lies behind its start, past its length or wider than its width; from one width up it is the whole stretch with its corners rounded off, as before`, () => {
    const from = { x: wide! / 3, y: -wide! / 7 };
    let short = 0;
    for (let k = 0; k <= EIGHTHS; k++) {
      const length = (wide! * k) / 8;
      for (let i = 0; i < AIMS; i++) {
        const aim = (TURN * i) / AIMS;
        const c = lane(from, aim, length, wide!);
        const s = span(c, from, aim);
        expect(s.back, `length ${length}, behind its start`).toBeGreaterThanOrEqual(-EPS);
        expect(s.front, `length ${length}, past its far end`).toBeLessThanOrEqual(length + EPS);
        expect(s.side, `length ${length}, past a side`).toBeLessThanOrEqual(wide! / 2 + EPS);
        // End to end it is the stretch asked for, short or long.
        expect(s.back).toBeCloseTo(0);
        expect(s.front).toBeCloseTo(length);
        // Its round is half the width from one width up; a shorter stretch is as round as it is long.
        expect(c.r).toBeCloseTo(Math.min(wide!, length) / 2);
        // As wide as the card at every length but none (the lead's rule of Dec 3, 2026, 5:27 PM MT: "a capsule
        // as wide as the lane"); a lane of no length is its start alone, as a box of no length is its middle.
        expect(s.side, `length ${length}, its width`).toBeCloseTo(length > 0 ? wide! / 2 : 0);
        // THE LANE THAT HURTS, the box (laneBox): the very stretch, end to end and side to side, square at
        // its corners; and the capsule above lies in it.
        const told = span(laneBox(from, aim, length, wide!), from, aim);
        expect(told.back).toBeCloseTo(0);
        expect(told.front).toBeCloseTo(length);
        expect(told.side, `length ${length}, the box's width`).toBeCloseTo(length > 0 ? wide! / 2 : 0);
        expect(s.back).toBeGreaterThanOrEqual(told.back - EPS);
        expect(s.front).toBeLessThanOrEqual(told.front + EPS);
        expect(s.side).toBeLessThanOrEqual(told.side + EPS);
        // What is told is no narrower and no shorter than what hurts: the front, a half width deep here, at
        // its launch, at each quarter of the stretch and at its end, lies within the told lane's reach and width.
        for (let q = 0; q <= 4; q++) {
          const front = span(head(from, aim, length, wide!, wide! / 2, (length * q) / 4), from, aim);
          expect(front.back, `length ${length}, the front at ${q} quarters`).toBeGreaterThanOrEqual(told.back - EPS);
          expect(front.front, `length ${length}, the front at ${q} quarters`).toBeLessThanOrEqual(told.front + EPS);
          expect(front.side, `length ${length}, the front at ${q} quarters`).toBeLessThanOrEqual(told.side + EPS);
          // The front's own edge is where it is asked, and it is as wide as the lane where it has a depth.
          expect(front.front, `length ${length}, the front at ${q} quarters`).toBeCloseTo((length * q) / 4);
          if (length > 0 && q > 0) expect(front.side, `length ${length}, the front at ${q} quarters`).toBeCloseTo(wide! / 2);
        }
        if (length < wide!) short += 1;
      }
    }
    expect(short).toBe(8 * AIMS);
  });

  it('V4 Last Gate with Vane half a lane\'s width short of the wall and the rider at the wall beyond him: the run is shorter than the lane is wide, and neither the told lane nor the front that hurts holds a place past the run\'s end', () => {
    const f = lordFixture();
    enter(f);
    toPhase(f, 3);
    const ring = f.state.boss!.ring!;
    // His order in Phase III is V5, V2, V4 (ENEMIES-lords.md l.54): the rider waits at the ring's middle until V2 is done, then the
    // lord stands half a lane's width short of the wall with the rider at the wall beyond him.
    let pinned = false;
    toTell(f, 'V4', () => {
      if (own(f).card === 'V2' && own(f).step === 'recovery') pinned = true;
      if (pinned) nearTheWall(f, BEARING, wide! / 2, 0);
      else rideTo(f, { x: ring.x, y: ring.y });
    });
    expect(own(f).fallback).toBe(false);
    const body = lordBody(f);
    const aim = own(f).aim;
    const foot = at(body.pos, aim, body.hurtRadius);
    const travel = own(f).mem['travel'] as number;
    expect(travel).toBeLessThan(wide!);
    const marks = hazards(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]!.phase).toBe('tell');
    const told = span(boxOf(marks[0]!.shape), foot, aim);
    expect(told.front).toBeLessThanOrEqual(travel + EPS);
    expect(told.back).toBeGreaterThanOrEqual(-EPS);
    // Told as wide as the card, short as the run is: the front that hurts is no wider than what was told.
    expect(told.side).toBeCloseTo(wide! / 2);
    expect(inside(marks[0]!.shape, at(foot, aim, travel + NEAR))).toBe(false);
    // The paint: the card's rectangle to the run's end, the plan's width across, from his front foot on his aim.
    const print = marks[0]!.mark!;
    expect(print.kind).toBe('lane');
    if (print.shape.kind !== 'box') throw new Error(`the mark is a ${print.shape.kind}`);
    expect(Math.hypot(print.shape.hx, print.shape.hy) * 2).toBeCloseTo(travel);
    expect(print.shape.w * 2).toBeCloseTo(wide!);
    expect(print.shape.x).toBeCloseTo(at(foot, aim, travel / 2).x);
    expect(print.shape.y).toBeCloseTo(at(foot, aim, travel / 2).y);
    expect(print.shape.hx * Math.sin(aim) - print.shape.hy * Math.cos(aim)).toBeCloseTo(0);
    let live = 0;
    while (own(f).card === 'V4' && own(f).step !== 'recovery') {
      tick(f);
      for (const h of hazards(f)) {
        if (h.phase !== 'live') continue;
        live += 1;
        const hurts = span(boxOf(h.shape), foot, aim);
        expect(hurts.front).toBeLessThanOrEqual(travel + EPS);
        expect(hurts.back).toBeGreaterThanOrEqual(-EPS);
        expect(hurts.side).toBeLessThanOrEqual(told.side + EPS);
      }
    }
    expect(live).toBeGreaterThan(0);
  });

  it('B4 Undertow Mooring with the Baron against the wall and the rider at the wall a little round from him: a wake the wall cuts shorter than it is wide is told as rectangles of the wake\'s whole width, and no front hurts outside what was told', () => {
    const [wakeWide, leftDeg, over, rightDeg] = take(B4, 'When', 'Lock two NUM L constant-curvature wake lanes starting at the flukes on the locked rider bearing: the left arc changes heading by NUM degrees over NUM L and the right by NUM degrees');
    const f = lordFixture({ land: 3 });
    enter(f);
    // B4 is the first tell of Phase II (ENEMIES-lords.md l.211): through the break before it the Baron is held against the wall and
    // the rider at the wall a little round from him, so both wakes meet the wall soon and a way out is left.
    toGate(f);
    until(f, () => { nearTheWall(f, BEARING, 0, ROUND); return own(f).step !== 'break'; }, 'the break ends');
    expect(own(f)).toMatchObject({ step: 'tell', card: 'B4', fallback: false });
    const marks = hazards(f);
    expect(marks.length).toBeGreaterThan(0);
    let short = 0;
    /** What each piece was told as at the lock. */
    const told = new Map<number, BoxShape>();
    const turns = [leftDeg!, rightDeg!].map((deg) => radians(deg));
    for (const h of marks) {
      const travel = h.own['travel'] as number;
      const pieces = marks.filter((m) => m.own['side'] === h.own['side']).length;
      const c = boxOf(h.shape);
      // The paint of a piece: the very box that is told, along the wake there, the wake's width across,
      // short as the wake is.
      const print = h.mark!;
      expect(print.kind).toBe('stampede');
      if (print.shape.kind !== 'box') throw new Error(`the mark is a ${print.shape.kind}`);
      const b = print.shape;
      expect(b).toEqual(c);
      expect(b.w * 2).toBeCloseTo(wakeWide!);
      const half = Math.hypot(b.hx, b.hy);
      expect(half).toBeGreaterThan(0);
      told.set(h.id, c);
      // A piece lies along the wake's own heading at the piece's middle: off the locked bearing by its
      // side's turn over that far along the wake, the left's or the right's.
      const mid = (travel * ((h.own['piece'] as number) + 1 / 2)) / pieces;
      const off = Math.abs(Math.atan2(Math.sin(Math.atan2(b.hy, b.hx) - own(f).aim), Math.cos(Math.atan2(b.hy, b.hx) - own(f).aim)));
      expect(Math.min(...turns.map((t) => Math.abs(off - (t * mid) / over!))), `off the bearing by ${off}`).toBeLessThan(EPS);
      // It is as long as its share of the wake (the straight line between two points of a curve is no
      // longer than the curve), and past each end by no more than brings its corner to its neighbour's.
      const share = travel / pieces;
      const more = wakeWide! * Math.tan((Math.max(...turns) * share) / over! / 2);
      expect(half * 2).toBeLessThanOrEqual(share + more + EPS);
      expect(half * 2).toBeGreaterThan(share * (1 - 1e-3));
      if (travel < wakeWide!) short += 1;
    }
    expect(short).toBeGreaterThan(0);
    // Through the strike: a front that hurts lies inside what its piece was told as at the lock, and its mark
    // is that rectangle still.
    let live = 0;
    while (own(f).card === 'B4' && own(f).step !== 'recovery') {
      tick(f);
      for (const h of hazards(f)) {
        if (h.phase !== 'live') continue;
        if ((h.own['travel'] as number) < wakeWide!) live += 1;
        const print = h.mark!.shape;
        if (print.kind !== 'box') throw new Error(`the mark is a ${print.kind}`);
        expect(print).toEqual(told.get(h.id));
        const half = Math.hypot(print.hx, print.hy);
        const hurts = span(boxOf(h.shape), { x: print.x, y: print.y }, Math.atan2(print.hy, print.hx));
        expect(hurts.back).toBeGreaterThanOrEqual(-half - EPS);
        expect(hurts.front).toBeLessThanOrEqual(half + EPS);
        expect(hurts.side).toBeLessThanOrEqual(print.w + EPS);
      }
    }
    expect(live).toBeGreaterThan(0);
  });
});
