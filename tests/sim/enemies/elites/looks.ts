// The neutral looks of the elites' marks (CONTRACT R71, src/sim/contract/types.ts, NEUTRAL_MARK_KINDS: "a
// neutral kind stands only on a hazard that has an effect"; "the maker of a hazard with an effect writes
// `mark` with one of these words and the shape that is drawn"). The lead's rulings of Dec 5, 2026, 5:55 and
// 5:56 AM MT: "The summons' circles carry the contract's 'spot' ... with the two auras (LA3 Drowned Toll, LA8
// Harmonic Cadence), as ONE rev of their own, red first"; of the LA2 Pack Snarl's and the LA4 Solar
// Standard's rings: "YES, your pick, both 'aura' ... red first, one test each".
// The lead's ruling of 6:15 AM MT: "for a cast of the kind aura the rules hand the mark a live length of the
// cards Strike (the Rally 0.20 s, 12 steps; each other aura by its own card), so the locked ring stands through
// the strike; today with live 0 it stands one step".
// One helper for the tests of the cards, each in its elite's own file: the card is begun on the elites' bed
// with the rider where its "When" has him (./bed PLAYS, as the card's own test), and the marks of its tell's
// first tick are handed back. No number is typed: a size is the card's, read by its key.
import { expect } from 'vitest';
import { isNeutralMarkKind, markFamilyOf, neutralMarkStrays } from '../../../../src/sim/contract/index';
import type { Hazard, NeutralMarkKind } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, PLAYS, start } from './bed';
import type { EliteBed } from './bed';

export interface Tell {
  bed: EliteBed;
  /** The card's number by its key. */
  n: (key: string) => number;
  /** The tick the tell began on. */
  tellAt: number;
  /** Every hazard of the tell's first tick. */
  marks: Hazard[];
  /** The circles of that tick with the radius the key names, in the order laid. */
  circles(key: string): Hazard[];
}

/** The card begun on its elite's bed, as its own test begins it. `takes`: the rider's own module takes the hits of every tick (./bed). */
export function tellOf(heading: string, takes = false): Tell {
  const play = PLAYS.find((p) => p.heading === heading);
  if (!play) throw new Error(`No play of ${heading}`);
  const n = (key: string): number => eliteNumber(heading, key);
  const bed = makeEliteBed(heading.slice(heading.indexOf(',') + 1).trim(), takes);
  const r = play.rider(n);
  bed.rider(r.x, r.y);
  play.setup?.(bed, n);
  start(bed, heading);
  const marks = bed.hazards();
  return { bed, n, tellAt: bed.state.clock.tick, marks, circles: (key) => marks.filter((h) => h.shape.kind === 'circle' && h.shape.r === n(key)) };
}

/**
 * A mark that never hurts prints the contract's neutral word: on a hazard with the effect 'none', in its tell,
 * the word, the shape that is drawn (a copy of the hazard's own, not the same object) and the tick its tell
 * began on; and by the contract's own rule it is no stray.
 */
export function printsNeutral(h: Hazard, kind: NeutralMarkKind, tellAt: number): void {
  expect(h).toMatchObject({ phase: 'tell', effect: 'none', raw: 0, tellAt });
  expect(h.mark).toEqual({ kind, shape: h.shape, from: tellAt });
  expect(h.mark!.shape).not.toBe(h.shape);
  expect(isNeutralMarkKind(h.mark!.kind)).toBe(true);
  expect(neutralMarkStrays(h)).toBe(false);
}

/** The same marks on the tell's last tick: each stands in its tell still, with the word and the shape as written. */
export function holdsToTellsEnd(t: Tell, marks: readonly Hazard[], kind: NeutralMarkKind): void {
  const first = marks[0]!;
  t.bed.step(first.liveAt - t.tellAt - 1);
  expect(t.bed.state.clock.tick).toBe(first.liveAt - 1);
  for (const m of marks) {
    const last = t.bed.hazards().find((h) => h.id === m.id);
    expect(last?.phase).toBe('tell');
    expect(last?.mark).toEqual({ kind, shape: last?.shape, from: t.tellAt });
  }
}

/**
 * A summon's circles (ENEMIES-elites.md l.21, "marking only the exact count of circles that will actually
 * spawn"; ENEMIES-behaviours.md l.378, "neutral broken circles"): as many as the sites the hand told, each on
 * one of them at the card's mark radius, each printing 'spot' from the tell's first tick to its last.
 */
export function summonPrintsSpots(heading: string): Tell {
  const SPOT: NeutralMarkKind = 'spot';
  const t = tellOf(heading);
  const spots = t.circles('mark_L');
  const told = t.bed.bag().spots;
  expect(told.length).toBe(t.n('batch'));
  expect(spots.map((h) => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : null))).toEqual(told.map((p) => ({ x: p.x, y: p.y })));
  for (const h of spots) printsNeutral(h, SPOT, t.tellAt);
  // No other mark of the card is called a spot.
  for (const h of t.marks) if (!spots.includes(h)) expect(h.mark?.kind).not.toBe(SPOT);
  holdsToTellsEnd(t, spots, SPOT);
  return t;
}

/**
 * A rally's ring about the body (the key names its radius): one, printing its card's word of the aura's family
 * (`word`: the plain 'aura' for the Captain, the card's own for the four others; O1738) from the tell's first tick to
 * its last, and then locked through the card's Strike (the lead's ruling of Dec 5, 2026, 6:15 AM MT): the
 * hazard is live for the Strike's ticks and no longer, the ring where it was laid with the word and the shape
 * as written, and it hurts nobody: the rider's own module takes every tick's hits with him inside the ring,
 * and none lands.
 */
export function ringPrintsAura(heading: string, word: NeutralMarkKind, key = 'reach_L'): { t: Tell; ring: Hazard } {
  const AURA: NeutralMarkKind = word;
  expect(markFamilyOf(word)).toBe('aura');
  const t = tellOf(heading, true);
  const rings = t.circles(key);
  expect(rings).toHaveLength(1);
  const ring = rings[0]!;
  expect(ring.shape).toEqual({ kind: 'circle', x: t.bed.e.pos.x, y: t.bed.e.pos.y, r: t.n(key) });
  printsNeutral(ring, AURA, t.tellAt);
  holdsToTellsEnd(t, rings, AURA);
  // The Strike: the card's own time, read by its key.
  const strike = t.bed.ctx.ticks(t.n('strike_s'));
  expect(strike).toBeGreaterThan(0);
  expect(ring.liveAt - t.tellAt).toBe(t.bed.ctx.ticks(t.n('tell_s')));
  expect(ring.endAt - ring.liveAt).toBe(strike);
  const drawn = { ...ring.shape };
  // He rides into the ring for the Strike: midway between its middle and its rim.
  if (ring.shape.kind !== 'circle') throw new Error('A ring is a circle');
  const inside = { x: ring.shape.x + half(ring.shape.r), y: ring.shape.y };
  t.bed.rider(inside.x, inside.y);
  for (let i = 0; i < strike; i++) {
    t.bed.step();
    const now = t.bed.hazards().find((h) => h.id === ring.id);
    expect(now, `the ring on the Strike's tick ${i}`).toBeDefined();
    expect(now).toMatchObject({ phase: 'live', effect: 'none', raw: 0, tellAt: t.tellAt });
    expect(now!.shape).toEqual(drawn);
    expect(now!.mark).toEqual({ kind: AURA, shape: drawn, from: t.tellAt });
    expect(neutralMarkStrays(now!)).toBe(false);
    expect(t.bed.touched(inside)).toBe(false);
  }
  expect(t.bed.state.clock.tick).toBe(ring.endAt - 1);
  // The tick after the Strike's last: the ring is off the ground.
  t.bed.step();
  expect(t.bed.hazards().some((h) => h.id === ring.id)).toBe(false);
  expect(t.bed.hits).toEqual([]);
  return { t, ring };
}
