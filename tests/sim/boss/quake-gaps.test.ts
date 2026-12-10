// A QUAKE STOMP WITH A LAND'S OWN GAP SET: the seam `gaps` of a Breaker's signature (src/sim/boss/breaker.ts,
// BreakerSeams), asked of the frame by the Land 8 team (its mail of Dec 9, 2026, 4:10 PM MT; the keeper's row
// O2389; its failing test tests/lands/la8/card-overrides-ride.test.ts at d2d8b606 on agent/land-8).
//
// THE PLAN (game-plan/boss-cards/LA8-dawnreach-terrace.md l.52, the Gold-Seam Titan's Quake Stomp (Four
// Gaps)): Mark "Shockwave ring FX6-8 with four gaps of 40 degrees, one on each compass point from its feet (a
// gap is 2.1 L wide from 3.07 L from its feet, `LR471 (9) point 5`)"; Overrides "`breaker.quake.gaps` = four,
// 40 degrees each, on the compass points (replaces the one turning gap). LR29: a place in a gap at least
// `boss_safe_gap_L` wide must be reachable in the tell less 0.3 s (no credit for the band's travel); if none
// is, the kit swaps in B1". The kit's own Quake (ENEMIES-bosses.md l.280) has one gap that turns.
//
// WHAT THIS FILE HOLDS, of the FRAME (the seam, not a land's answer to it): every signature of a Breaker is
// given a `gaps` of the test's own here, which answers what the test sets (null: the kit's Quake). With an
// answer:
//  - the band is laid as ONE CAST of as many hazards as there are gaps, the fans between them, under one
//    Hazard.group (the contract's H2: the hazards of one cast share one hit), each a sector about the Breaker
//    with the card's radii, from the tell's first tick; no gap's bearing is filled and every middle between
//    two gaps is, in the tell and on every tick of the strike;
//  - each piece carries the mark `ticks` with its own fan (the Quake's word, quake-ticks.test.ts);
//  - the cast says ONE tell (the further pieces are silent, beats.ts);
//  - the pieces travel together through the strike, the kit's band on every tick, and end together;
//  - a knight at the place the way-out check counted, in a gap, is not hurt, and one in a fan is;
//  - LR29 is checked on the gaps as answered: with gaps too narrow to hold a place boss_safe_gap_L wide
//    anywhere in the ring, no Quake is told and the kit's plain attack stands in its place;
//  - with no answer the Quake is the kit's, one hazard under no group, and the fight's bag holds the same
//    keys with a cast as without (a key more in the bag would move the hash of every stored ride with a
//    Breaker): the cast is kept on its own hazards (their group; beats.ts, PIECE_OF).
//
// No number of the game is typed: the bearings are the compass points (a quarter of a turn apart: geometry),
// the width is a number the data holds (the kit's own gap, `breaker.quake.gap_deg`), the radii are the plan's.
// The Titan's own forty degrees are no datum yet (src/data holds the word "four" alone): its answer is the
// land's to give and is not held here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, events, inside, own, planNumber, radians, rideTo, tick, tickWithHits, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** What the test's `gaps` answers, set by each test before its fight; and how often it was asked. */
const ask = vi.hoisted(() => ({ gaps: null as { mids: number[]; width: number } | null, asked: 0 }));

vi.mock('../../../src/sim/boss/roles', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/sim/boss/roles')>();
  return {
    ...real,
    // Every land's signature as it is, with the seam of the test beside its own.
    breakerSigns: () => real.breakerSigns().map((sign) => ({
      ...sign,
      seams: { ...sign.seams, gaps: () => { ask.asked += 1; return ask.gaps === null ? null : { mids: [...ask.gaps.mids], width: ask.gaps.width }; } },
    })),
  };
});

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The Quake's card in the kit (ENEMIES-bosses.md l.277, "Card B3: Quake Stomp"): a name, no number of the game. */
const QUAKE_CARD = 'B3';
/** The land whose card asks the gap set (LA8-dawnreach-terrace.md l.52): its number, read off the plan's file name. */
const LAND = 8;
/** A quarter of a turn: from one compass point to the next. Geometry. */
const QUARTER = Math.PI / 2;
/** The four compass points as bearings (the contract's angle, atan2(y, x)), and the four between them. */
const POINTS = [0, 1, 2, 3].map((n) => n * QUARTER);
const BETWEEN = POINTS.map((a) => a + QUARTER / 2);
/** Shares of a length, for the places a fan or a gap is sampled at: limits of the test. */
const SHARES = [0.1, 0.3, 0.5, 0.7, 0.9];

/** The land's Breaker in its ring: the first such fight of the land. With `rider` the rider's module is the real one (helpers.ts, tickWithHits). */
function breaker(land: number, rider = false): BossFixture {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker');
    if (fight < 0) continue;
    const level = `LA${land}.${lv.level}` as LevelId;
    const f = bossFixture(rider ? { level, rider } : { level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${land} has no Breaker`);
}

/** The hazards of the Quake that stand: the cast. */
function cast(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.card === QUAKE_CARD && h.phase !== 'spent');
}

/** The places of a bearing from the Breaker's feet, across a band from its inner radius to its outer. */
function placesOn(from: Vec, bearing: number, inner: number, outer: number): Vec[] {
  return SHARES.map((s) => at(from, bearing, inner + (outer - inner) * s));
}

/** The four gaps on the compass points, as wide as the kit's own gap. */
function fourGaps(f: BossFixture): { mids: number[]; width: number } {
  return { mids: [...POINTS], width: radians(f.data.number('breaker.quake.gap_deg')) };
}

describe('a Quake Stomp with a land\'s own gap set (breaker.ts, BreakerSeams.gaps; LA8-dawnreach-terrace.md l.52)', () => {
  it('the seam is asked as a Quake\'s tell begins, and its answer is laid as one cast of fans between the gaps, from the tell\'s first tick', () => {
    ask.gaps = null;
    const f = breaker(LAND);
    ask.gaps = fourGaps(f);
    ask.asked = 0;
    untilPhase(f, 'tell', 'quake');
    expect(ask.asked).toBeGreaterThan(0);
    const pieces = cast(f);
    expect(pieces.length).toBe(POINTS.length);
    const boss = bossBody(f);
    const width = ask.gaps.width;
    // One cast: one number for all, a hazard's id of the cast.
    const group = pieces[0]!.group;
    expect(group).toBeDefined();
    expect(pieces.map((p) => p.id)).toContain(group);
    let angle = 0;
    for (const p of pieces) {
      expect(p.group).toBe(group);
      expect(p.phase).toBe('tell');
      expect(p.tellAt).toBe(f.state.clock.tick);
      expect(p.liveAt).toBe(pieces[0]!.liveAt);
      expect(p.endAt).toBe(pieces[0]!.endAt);
      const s = p.shape;
      if (s.kind !== 'sector') throw new Error('a piece of the Quake is a ' + s.kind + ', no fan');
      expect(s.x).toBe(boss.pos.x);
      expect(s.y).toBe(boss.pos.y);
      expect(s.rInner).toBe(planNumber('breaker.quake.inner_L'));
      expect(s.rOuter).toBe(planNumber('breaker.quake.outer_L'));
      // The Quake's word, each piece its own fan (quake-ticks.test.ts).
      expect(p.mark).toEqual({ kind: 'ticks', shape: s, from: f.state.clock.tick });
      angle += 2 * s.halfAngle;
    }
    // The fans and the gaps make the whole turn.
    expect(angle).toBeCloseTo(2 * Math.PI - POINTS.length * width, 9);
    const inner = planNumber('breaker.quake.inner_L');
    const outer = planNumber('breaker.quake.outer_L');
    // No gap is filled, across its width (its two edges are the fans' own sides: the shares stop short of them).
    for (const mid of POINTS) for (const share of SHARES) {
      const bearing = mid - width / 2 + width * share;
      for (const place of placesOn(boss.pos, bearing, inner, outer)) expect(pieces.some((p) => inside(p.shape, place)), `the gap at ${mid / QUARTER} quarters`).toBe(false);
    }
    // Every middle between two gaps is filled, by one piece.
    for (const mid of BETWEEN) for (const place of placesOn(boss.pos, mid, inner, outer)) {
      expect(pieces.filter((p) => inside(p.shape, place)).length, `the fan at ${mid / QUARTER} quarters`).toBe(1);
    }
    // One tell is said for the cast.
    const told = events(f, 'attackBeat').filter((e) => e.type === 'attackBeat' && e.beat === 'tell' && pieces.some((p) => p.id === e.hazard));
    expect(told.length).toBe(1);
  });

  it('the pieces stand unmoved through the tell, travel together through the strike as the kit\'s band, leave every gap unfilled on every tick, and end together', () => {
    ask.gaps = null;
    const f = breaker(LAND);
    ask.gaps = fourGaps(f);
    untilPhase(f, 'tell', 'quake');
    const boss = bossBody(f);
    const width = ask.gaps.width;
    const ids = cast(f).map((p) => p.id);
    expect(ids.length).toBe(POINTS.length);
    const first = structuredClone(cast(f));
    while (own(f).phase === 'tell') {
      expect(cast(f)).toEqual(first);
      tick(f);
    }
    expect(own(f).phase).toBe('strike');
    let strikes = 0;
    let reach = 0;
    while (own(f).phase === 'strike') {
      const pieces = cast(f);
      expect(pieces.map((p) => p.id)).toEqual(ids);
      const lead = pieces[0]!.shape;
      if (lead.kind !== 'sector') throw new Error('a piece of the Quake is no fan in its strike');
      // The kit's band: no deeper than the card's band, inside the path the tell showed, growing outward.
      expect(lead.rOuter - lead.rInner).toBeLessThanOrEqual(planNumber('breaker.quake.band_L') + 1e-9);
      expect(lead.rInner).toBeGreaterThanOrEqual(planNumber('breaker.quake.inner_L'));
      expect(lead.rOuter).toBeLessThanOrEqual(planNumber('breaker.quake.outer_L'));
      expect(lead.rOuter).toBeGreaterThan(reach);
      reach = lead.rOuter;
      pieces.forEach((p, i) => {
        expect(p.phase).toBe('live');
        const s = p.shape;
        const was = first[i]!.shape;
        if (s.kind !== 'sector' || was.kind !== 'sector') throw new Error('a piece of the Quake is no fan in its strike');
        // The same band for every piece; each piece its own fan, as told.
        expect(s.rInner).toBe(lead.rInner);
        expect(s.rOuter).toBe(lead.rOuter);
        expect(s.dir).toBe(was.dir);
        expect(s.halfAngle).toBe(was.halfAngle);
        expect(p.mark).toEqual({ kind: 'ticks', shape: s, from: first[i]!.tellAt });
      });
      for (const mid of POINTS) for (const share of SHARES) {
        const bearing = mid - width / 2 + width * share;
        for (const place of placesOn(boss.pos, bearing, lead.rInner, lead.rOuter)) expect(pieces.some((p) => inside(p.shape, place)), `the gap at ${mid / QUARTER} quarters, in the strike`).toBe(false);
      }
      for (const mid of BETWEEN) for (const place of placesOn(boss.pos, mid, lead.rInner, lead.rOuter)) {
        expect(pieces.filter((p) => inside(p.shape, place)).length, `the fan at ${mid / QUARTER} quarters, in the strike`).toBe(1);
      }
      strikes += 1;
      tick(f);
    }
    expect(strikes).toBeGreaterThan(0);
    expect(reach).toBe(planNumber('breaker.quake.outer_L'));
    // The strike is over: no piece of the cast stands.
    expect(cast(f)).toEqual([]);
  });

  it('a knight who stands where the way-out check found his place, in a gap, is not hurt by the Quake; one who stands in a fan is', () => {
    // In a gap: the place the frame's own check counted (index.ts, WayOut.place), ridden to in the tell.
    ask.gaps = null;
    const f = breaker(LAND, true);
    ask.gaps = fourGaps(f);
    untilPhase(f, 'tell', 'quake');
    const quake = cast(f)[0]!.attack;
    const way = own(f).way;
    if (way === null) throw new Error('the way-out check kept no place for a Quake it told');
    expect(cast(f).some((p) => inside(p.shape, way.place))).toBe(false);
    rideTo(f, way.place);
    const before = events(f, 'riderHit').length;
    while (own(f).phase === 'tell' || own(f).phase === 'strike') tickWithHits(f);
    expect(events(f, 'riderHit').slice(before).filter((e) => e.type === 'riderHit' && e.attack === quake)).toEqual([]);

    // In a fan: the middle of the band on a bearing between two gaps, where that lies in the ring.
    ask.gaps = null;
    const g = breaker(LAND, true);
    ask.gaps = fourGaps(g);
    untilPhase(g, 'tell', 'quake');
    const ring = g.state.boss!.ring;
    if (!ring) throw new Error('the fight has no ring');
    const boss = bossBody(g);
    const middle = (planNumber('breaker.quake.inner_L') + planNumber('breaker.quake.outer_L')) / 2;
    const spots = BETWEEN.map((mid) => at(boss.pos, mid, middle)).filter((p) => Math.hypot(p.x - ring.x, p.y - ring.y) < ring.r - g.data.number('rider_body_radius_L'));
    expect(spots.length).toBeGreaterThan(0);
    rideTo(g, spots[0]!);
    const was = events(g, 'riderHit').length;
    while (own(g).phase === 'tell' || own(g).phase === 'strike') tickWithHits(g);
    expect(events(g, 'riderHit').slice(was).filter((e) => e.type === 'riderHit' && e.attack === quake).length).toBeGreaterThan(0);
  });

  it('LR29 is checked on the gaps as answered: with no gap wide enough anywhere in the ring no Quake is told, and the plain attack stands in its place', () => {
    ask.gaps = null;
    const f = breaker(LAND);
    const ring = f.state.boss!.ring;
    if (!ring) throw new Error('the fight has no ring');
    // A gap whose chord at the ring's own breadth is under boss_safe_gap_L: no place in it counts, at any distance.
    ask.gaps = { mids: [...POINTS], width: f.data.number('boss_safe_gap_L') / (2 * ring.r) };
    ask.asked = 0;
    const cards = new Set<string>();
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && own(f).loop === 0; i++) {
      tick(f);
      for (const h of f.state.hazards) if (h.owner === 'boss' && h.card !== undefined) cards.add(h.card);
    }
    expect(own(f).loop).toBe(1);
    expect(ask.asked).toBeGreaterThan(0);
    expect(cards.has(QUAKE_CARD)).toBe(false);
    expect(cards.size).toBeGreaterThan(0);
  });

  it('with no answer the Quake is the kit\'s: one hazard with the kit\'s one gap under no group, and the fight\'s bag holds the same keys with a cast as without', () => {
    ask.gaps = null;
    ask.asked = 0;
    const f = breaker(LAND);
    untilPhase(f, 'tell', 'quake');
    expect(ask.asked).toBeGreaterThan(0);
    const pieces = cast(f);
    expect(pieces.length).toBe(1);
    expect(pieces[0]!.group).toBeUndefined();
    const s = pieces[0]!.shape;
    if (s.kind !== 'sector') throw new Error('the kit\'s Quake is no fan');
    expect(s.halfAngle).toBeCloseTo(Math.PI - radians(f.data.number('breaker.quake.gap_deg')) / 2, 9);
    expect(pieces[0]!.own).toEqual({});
    // The same fight with a cast: the bag's keys at the tell's first tick are the kit's, no key more.
    const g = breaker(LAND);
    ask.gaps = fourGaps(g);
    untilPhase(g, 'tell', 'quake');
    expect(cast(g).length).toBe(POINTS.length);
    expect(Object.keys(own(g)).sort()).toEqual(Object.keys(own(f)).sort());
  });
});
