// THE WORD `dive` ON THE LANDING RING OF A FLIER'S DIVE (the lead's order en6 (4) of Dec 9, 2026, 10:08 AM MT,
// and en7 (4) of 11:14 AM MT: "write the mark word dive on the Dives hazard in startDive ... and on the Echo
// Dives two rings, as your other makers write their marks (mark: { kind, shape, from })").
// The plan: ENEMIES-behaviours.md l.50 ("Flier Dive: Landing ring", way A: "rotating ticks"), l.441 (the
// Dive's Tell: "Two bright ticks turn clockwise across a still outer edge"), l.452 (the Echo Dive: "Each has
// turning ticks around its own fixed rim"). The contract's word: src/sim/contract/types.ts,
// DANGER_MARK_KINDS, 'dive' ("Its maker writes it on the ring of a Dive, and on each of the two rings of an
// Echo Dive"). Without the word the scene paints the plain ring (the lead's reading of main).
//
// WHAT IS HELD, on the hand's own bed at a view of 1 by name (the rule reads no view: ringRadius of
// src/sim/enemies/flier.ts takes the card's radius alone):
//  1. a regular's Dive: from the first tick of its tell the ring carries the mark { kind 'dive', the ring's
//     own circle, from the tick the tell began }, and carries it unmoved on every tick the ring stands;
//  2. a tougher regular's Dive: the mark's circle is the tougher ring's;
//  3. an elite's Echo Dive: each of its two rings carries the word, each on its own circle, each from the
//     first tick of its own tell;
//  4. the ring with the word breaks no rule of the contract's marks (neutralMarkStrays, frontStrays,
//     sweepStrays), on every tick of 1 and 3.
// Every number is a card's own measure by its name. What it does NOT hold: what the scene paints for the
// word (the marks' painter's, tests/world/marks), the ring's own shape and times (./flier.test.ts).
import { describe, expect, it } from 'vitest';
import { frontStrays, neutralMarkStrays, sweepStrays } from '../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { flier, ringOf } from '../../../src/sim/enemies/flier';
import { markTougher, num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE } from './driver';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const LIMIT_MS = RIDE_LIMIT_MS;
const DIVE = 'Dive, Flier';
const ECHO = 'Echo Dive, elite Flier';
const LAND = 'LA1';
const BODY = 'Rookery Gargoyle';
/** The contract's word of a Dive's Landing ring. */
const WORD = 'dive';

const mid = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;

/** A Flier at the origin, the rider standing in the middle of its range to its right. */
function bedWith(form: 'regular' | 'elite'): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([flier], undefined, VIEW_OF_ONE);
  bed.rider({ x: mid(form === 'elite' ? ECHO : DIVE), y: 0 });
  return { bed, e: bed.put(LAND, BODY, form, { x: 0, y: 0 }) };
}

/** What is asked of a ring on a tick: the word, its own circle, the tick its tell began; and no rule of the marks broken. */
function wearsIt(ring: Hazard, from: number, what: string): void {
  expect(ring.mark, `${what}, ${ring.phase}: the ring's mark`).toEqual({ kind: WORD, shape: ring.shape, from });
  expect([neutralMarkStrays(ring), frontStrays(ring), sweepStrays(ring)], `${what}: no rule of the marks is broken`).toEqual([false, [], []]);
}

describe('the word `dive` on a Dive\'s Landing ring (ENEMIES-behaviours.md l.50, l.441, l.452; the contract\'s DANGER_MARK_KINDS)', () => {
  it('a regular\'s Dive: the ring carries the word on its own circle from the first tick of its tell, unmoved while the ring stands', { timeout: LIMIT_MS }, () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const first = { ...state.rider.pos };
    bed.step();
    const at = state.clock.tick;
    const ring = ringOf(state, e)!;
    expect(ring.phase).toBe('tell');
    expect(ring.shape).toEqual({ kind: 'circle', x: first.x, y: first.y, r: num(DIVE, 'ringRadius_L') });
    wearsIt(ring, at, 'the first tick of the tell');
    // The rider leaves the locked disk, so the ring (a thing of one touch) stands its whole strike.
    bed.rider({ x: first.x, y: first.y + mid(DIVE) });
    let inTell = 0;
    let hurting = 0;
    const whole = ctx.ticks(num(DIVE, 'tell_s')) + ctx.ticks(num(DIVE, 'strike_s'));
    bed.step(whole, () => {
      const now = state.hazards.find((h) => h.id === ring.id);
      if (now === undefined) return;
      if (state.clock.tick < now.liveAt) inTell += 1;
      else hurting += 1;
      wearsIt(now, at, `tick ${state.clock.tick - at} of the dive`);
    });
    // The ring was read before its touchdown and from it on.
    expect(inTell).toBeGreaterThan(0);
    expect(hurting).toBeGreaterThan(0);
    expect(bed.touches).toEqual([]);
  });

  it('a tougher regular\'s Dive: the mark is on the tougher ring\'s circle', { timeout: LIMIT_MS }, () => {
    const { bed, e } = bedWith('regular');
    const { state } = bed;
    markTougher(e);
    bed.step();
    const ring = ringOf(state, e)!;
    expect(ring.shape).toEqual({ kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: num(DIVE, 'tougher_ringRadius_L') });
    wearsIt(ring, state.clock.tick, 'the tougher ring');
  });

  it('an elite\'s Echo Dive: each of its two rings carries the word, on its own circle, from the first tick of its own tell', { timeout: LIMIT_MS }, () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx } = bed;
    const first = { ...state.rider.pos };
    bed.step();
    const at = state.clock.tick;
    const ring1 = ringOf(state, e)!;
    expect(ring1.shape).toEqual({ kind: 'circle', x: first.x, y: first.y, r: num(ECHO, 'ringRadius_L') });
    wearsIt(ring1, at, 'the first ring, the first tick of its tell');
    // The rider leaves the first disk and stands in range of the new shadow; the second tell begins as the first recovery ends.
    const rec1 = at + ctx.ticks(num(ECHO, 'tell_s')) + ctx.ticks(num(ECHO, 'strike_s')) + ctx.ticks(num(ECHO, 'recovery_s'));
    const second = { x: first.x, y: first.y + mid(ECHO) };
    bed.rider(second);
    bed.step(rec1 - at, () => {
      const now = state.hazards.find((h) => h.id === ring1.id);
      if (now !== undefined) wearsIt(now, at, `the first ring, tick ${state.clock.tick - at}`);
    });
    const ring2 = ringOf(state, e)!;
    expect(ring2.id).not.toBe(ring1.id);
    expect(ring2.shape).toEqual({ kind: 'circle', x: second.x, y: second.y, r: num(ECHO, 'secondRingRadius_L') });
    wearsIt(ring2, rec1, 'the second ring, the first tick of its tell');
    let seen = 0;
    bed.step(ctx.ticks(num(ECHO, 'secondTell_s')) + ctx.ticks(num(ECHO, 'strike_s')), () => {
      const now = state.hazards.find((h) => h.id === ring2.id);
      if (now === undefined) return;
      seen += 1;
      wearsIt(now, rec1, `the second ring, tick ${state.clock.tick - rec1}`);
    });
    expect(seen).toBeGreaterThan(0);
  });
});
