// THE GOLD-SEAM TITAN'S QUAKE OF FOUR GAPS: the land's own answer to the frame's seam `gaps`
// (src/sim/boss/breaker-la8.ts; the seam: src/sim/boss/breaker.ts, BreakerSeams.gaps, held by
// quake-gaps.test.ts with an answer of that test's own). The keeper's row O2389; the Land 8 team's failing
// test tests/lands/la8/card-overrides-ride.test.ts (its mail of Dec 9, 2026, 4:10 PM MT); the lead's bb16
// (6:26 PM MT): "the seam file breaker-la8.ts is YOURS to answer".
//
// THE PLAN (game-plan/boss-cards/LA8-dawnreach-terrace.md l.52, the Titan's row "Quake Stomp (Four Gaps)",
// kit card B3): Mark "Shockwave ring FX6-8 with four gaps of 40 degrees, one on each compass point from its
// feet (a gap is 2.1 L wide from 3.07 L from its feet, `LR471 (9) point 5`), lined up with the floor's
// stars"; Overrides "`breaker.quake.gaps` = four, 40 degrees each, on the compass points (replaces the one
// turning gap). LR29: a place in a gap at least `boss_safe_gap_L` wide must be reachable in the tell less
// 0.3 s (no credit for the band's travel); if none is, the kit swaps in B1".
//
// HELD:
//  - the Titan's Quake is told as one cast of as many fans as the compass has points, under one group; no
//    compass point from its feet is filled across the card's width, in the tell and on every tick of the
//    strike, and every bearing midway between two points is filled, by one fan;
//  - the fans and the gaps make the whole turn: each gap is as wide as the card says;
//  - a gap of that width is `boss_safe_gap_L` wide inside the band's path (LR29 can be met);
//  - a knight who stands on a compass point in the band's path is not hurt by the Quake; one who stands
//    midway between two is;
//  - every other land's Breaker tells the kit's Quake: one hazard, under no group;
//  - ONE RIDE ON THE REAL LOOP: the land's level whose Titan comes soonest, ridden from its first step on
//    every real module from the all-upgrades rider's start (bots/riders.ts, riderStart) by the bed's kiter
//    (tests/sim/integration/bed.ts), to the end of the Titan's fight: a Quake is told in it, and every Quake
//    told is the cast of four fans with the compass points unfilled. What the fight told, card by card,
//    and the Quake's hits on the kiter are printed (`READING ...`): read, not held.
//
// No number of the game is typed. The width is read HERE off the card's cell "Mark" in the data ("four gaps
// of 40 degrees"). The signature asks the data for it by name (`titan.quake_gap_deg`, and the count by
// `titan.quake_gaps`: the pipeline reads both off the cell "Overrides", "four, 40 degrees each"; the keeper's
// row O2480, 35ef224d, now in main): two cells of the plan that say one number, read apart. The compass
// points are a quarter of a turn apart (geometry); the radii are the plan's.
import { describe, expect, it, vi } from 'vitest';
import { riderStart } from '../../../bots/riders';
import { bossCards, cardOverride, levels } from '../../../src/data/index';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { at, bossBody, bossFixture, enter, events, inside, own, planNumber, radians, rideTo, tick, tickWithHits, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 60_000;
/** The limit of the test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The Quake's card in the kit (ENEMIES-bosses.md l.277, "Card B3: Quake Stomp"), and the plan's name of the card's cell: names. */
const QUAKE_CARD = 'B3';
const GAPS_NAME = 'breaker.quake.gaps';
/** The land whose card asks the gap set (LA8-dawnreach-terrace.md l.52): its number, read off the plan's file name. */
const LAND = 8;
/** A quarter of a turn: from one compass point to the next. Geometry. */
const QUARTER = Math.PI / 2;
/** The four compass points as bearings (the contract's angle, atan2(y, x)), and the four midway between them. */
const POINTS = [0, 1, 2, 3].map((n) => n * QUARTER);
const BETWEEN = POINTS.map((a) => a + QUARTER / 2);
/** Shares of a length, for the places a fan or a gap is sampled at: limits of the test. */
const SHARES = [0.1, 0.3, 0.5, 0.7, 0.9];

/** The lands of the data. */
const LANDS = levels.map((l) => l.number);

/** The width of a gap in degrees, as the card's cell "Mark" says it (the head of the file). */
function markDegrees(): number {
  const card = (bossCards[`LA${LAND}`] ?? []).find((c) => c.role === 'Breaker');
  if (!card) throw new Error(`the data holds no Breaker's card of land ${LAND}`);
  const row = card.tables.flatMap((t) => t.rows).find((r) => r['Kit card']?.raw === QUAKE_CARD);
  if (!row) throw new Error(`the card ${card.name} holds no row of the kit card ${QUAKE_CARD}`);
  const said = row['Mark']?.raw.match(/gaps of (\d+(?:\.\d+)?) degrees/);
  if (!said) throw new Error(`the cell "Mark" of ${card.name}'s Quake names no width of its gaps: ${row['Mark']?.raw}`);
  return Number(said[1]);
}

/** A Breaker's fight of the data: its level, its place in the level's list, the second of the level it comes at, whether it is the stronger form. */
interface Where { level: LevelId; fight: number; atS: number; stronger: boolean }

/** The fights of a land's Breaker, in the data's order. */
function breakerFights(land: number): Where[] {
  const out: Where[] = [];
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    lv.fights.forEach((x, fight) => {
      if (x.role !== 'Breaker') return;
      if (x.at_s === null) throw new Error(`the data gives the Breaker's fight ${fight} of LA${land}.${lv.level} no second`);
      out.push({ level: `LA${land}.${lv.level}` as LevelId, fight, atS: x.at_s, stronger: x.strongerForm });
    });
  }
  if (out.length === 0) throw new Error(`land ${land} has no Breaker`);
  return out;
}

/** The Titan's fights. */
const TITANS = breakerFights(LAND);

/** A Breaker in its ring. With `rider` the rider's module is the real one (helpers.ts, tickWithHits). */
function inRing(where: Where, rider = false): BossFixture {
  const f = bossFixture(rider ? { level: where.level, rider } : { level: where.level });
  enter(f, where.fight);
  expect(own(f).kind).toBe('breaker');
  return f;
}

/** The land's Breaker in its ring: the first such fight of the land. */
function breaker(land: number, rider = false): BossFixture {
  return inRing(breakerFights(land)[0]!, rider);
}

/** The hazards of the Quake that stand: the cast. */
function cast(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.card === QUAKE_CARD && h.phase !== 'spent');
}

/** The places of a bearing from the Breaker's feet, across a band from its inner radius to its outer. */
function placesOn(from: Vec, bearing: number, inner: number, outer: number): Vec[] {
  return SHARES.map((s) => at(from, bearing, inner + (outer - inner) * s));
}

/** No compass point is filled across the width, and every bearing midway between two is filled by one piece, across a band. */
function fourGapsStand(pieces: Hazard[], from: Vec, width: number, inner: number, outer: number, when: string): void {
  for (const mid of POINTS) for (const share of SHARES) {
    const bearing = mid - width / 2 + width * share;
    for (const place of placesOn(from, bearing, inner, outer)) expect(pieces.some((p) => inside(p.shape, place)), `the gap at ${mid / QUARTER} quarters, ${when}`).toBe(false);
  }
  for (const mid of BETWEEN) for (const place of placesOn(from, mid, inner, outer)) {
    expect(pieces.filter((p) => inside(p.shape, place)).length, `the fan at ${mid / QUARTER} quarters, ${when}`).toBe(1);
  }
}

describe('the Gold-Seam Titan\'s Quake Stomp of four gaps (breaker-la8.ts; LA8-dawnreach-terrace.md l.52)', () => {
  it('the data holds the card\'s cell for the Titan\'s own body, and the card\'s Mark names the width of a gap', () => {
    const f = breaker(LAND);
    const cell = cardOverride(bossBody(f).body, QUAKE_CARD, GAPS_NAME);
    expect(cell).not.toBeNull();
    expect(cell!.land).toBe(`LA${LAND}`);
    expect(markDegrees()).toBeGreaterThan(0);
    // The gaps do not meet: a gap is narrower than the quarter turn from one to the next.
    expect(radians(markDegrees())).toBeLessThan(QUARTER);
  });

  it.each(TITANS)('$level, fight $fight (the stronger form: $stronger): the Quake is told as one cast of four fans under one group, the four compass points from its feet unfilled across the card\'s width', (where) => {
    const f = inRing(where);
    untilPhase(f, 'tell', 'quake');
    const pieces = cast(f);
    expect(pieces.length).toBe(POINTS.length);
    const boss = bossBody(f);
    const width = radians(markDegrees());
    const group = pieces[0]!.group;
    expect(group).toBeDefined();
    let angle = 0;
    for (const p of pieces) {
      expect(p.group).toBe(group);
      expect(p.phase).toBe('tell');
      const s = p.shape;
      if (s.kind !== 'sector') throw new Error('a piece of the Quake is a ' + s.kind + ', no fan');
      expect(s.x).toBe(boss.pos.x);
      expect(s.y).toBe(boss.pos.y);
      angle += 2 * s.halfAngle;
    }
    // The fans and the gaps make the whole turn: each gap is as wide as the card says.
    expect(angle).toBeCloseTo(2 * Math.PI - POINTS.length * width, 9);
    fourGapsStand(pieces, boss.pos, width, planNumber('breaker.quake.inner_L'), planNumber('breaker.quake.outer_L'), 'in the tell');
    // One tell is said for the cast.
    expect(events(f, 'attackBeat').filter((e) => e.type === 'attackBeat' && e.beat === 'tell' && pieces.some((p) => p.id === e.hazard)).length).toBe(1);
  });

  it('a gap of the card\'s width is boss_safe_gap_L wide inside the band\'s path (LR29 can be met)', () => {
    const f = breaker(LAND);
    const width = radians(markDegrees());
    // The breadth of a gap at a distance from the feet: the chord between its two sides.
    expect(2 * planNumber('breaker.quake.outer_L') * Math.sin(width / 2)).toBeGreaterThanOrEqual(f.data.number('boss_safe_gap_L'));
  });

  it('the four compass points stay unfilled on every tick of the strike, and the cast ends together', () => {
    const f = breaker(LAND);
    untilPhase(f, 'tell', 'quake');
    const boss = bossBody(f);
    const width = radians(markDegrees());
    const ids = cast(f).map((p) => p.id);
    while (own(f).phase === 'tell') tick(f);
    expect(own(f).phase).toBe('strike');
    let strikes = 0;
    while (own(f).phase === 'strike') {
      const pieces = cast(f);
      expect(pieces.map((p) => p.id)).toEqual(ids);
      const lead = pieces[0]!.shape;
      if (lead.kind !== 'sector') throw new Error('a piece of the Quake is no fan in its strike');
      fourGapsStand(pieces, boss.pos, width, lead.rInner, lead.rOuter, 'in the strike');
      strikes += 1;
      tick(f);
    }
    expect(strikes).toBeGreaterThan(0);
    expect(cast(f)).toEqual([]);
  });

  it('a knight who stands on a compass point in the band\'s path is not hurt by the Quake; one who stands midway between two is', () => {
    const middle = (planNumber('breaker.quake.inner_L') + planNumber('breaker.quake.outer_L')) / 2;
    /** The first of the bearings whose place in the band's middle lies in the ring, the knight's body clear of the wall. */
    const spot = (f: BossFixture, bearings: number[]): Vec => {
      const ring = f.state.boss!.ring;
      if (!ring) throw new Error('the fight has no ring');
      const spots = bearings.map((b) => at(bossBody(f).pos, b, middle)).filter((p) => Math.hypot(p.x - ring.x, p.y - ring.y) < ring.r - f.data.number('rider_body_radius_L'));
      expect(spots.length).toBeGreaterThan(0);
      return spots[0]!;
    };
    /** The hits of the Quake on the knight, he standing at a place from the tell's first tick to the strike's end. */
    const hitsAt = (bearings: number[]): number => {
      const f = breaker(LAND, true);
      untilPhase(f, 'tell', 'quake');
      const quake = cast(f)[0]!.attack;
      rideTo(f, spot(f, bearings));
      const before = events(f, 'riderHit').length;
      while (own(f).phase === 'tell' || own(f).phase === 'strike') tickWithHits(f);
      return events(f, 'riderHit').slice(before).filter((e) => e.type === 'riderHit' && e.attack === quake).length;
    };
    expect(hitsAt(POINTS)).toBe(0);
    expect(hitsAt(BETWEEN)).toBeGreaterThan(0);
  });

  it.each(LANDS.filter((n) => n !== LAND))('land %i: the Breaker tells the kit\'s Quake, one hazard under no group', (land) => {
    const f = breaker(land);
    expect(cardOverride(bossBody(f).body, QUAKE_CARD, GAPS_NAME)).toBeNull();
    untilPhase(f, 'tell', 'quake');
    const pieces = cast(f);
    expect(pieces.length).toBe(1);
    expect(pieces[0]!.group).toBeUndefined();
  });

  it('ONE RIDE on the real loop, the level whose Titan comes soonest: a Quake is told in its fight, and every Quake told is the cast of four fans with the compass points unfilled', () => {
    const where = TITANS.reduce((a, b) => (b.atS < a.atS ? b : a));
    const sim = createSim(riderStart('all', { level: where.level, view: start.view, modelWay: false, data }), BED_SEEDS[0], 'computer', buildModules());
    const state = sim.state;
    const rider = new EveryTickRider(BED_SEEDS[0]);
    const width = radians(markDegrees());
    /** The tells of the fight, by the kit card of the mark each named. */
    const told = new Map<string, number>();
    let quakes = 0;
    let hits = 0;
    let stood = false;
    let killed = false;
    const cap = 2 * sim.ctx.ticks(data.level(where.level).lengthS);
    for (let steps = 0; steps < cap && state.run.end === null; steps++) {
      const out = sim.step(rider.inputs(state)).events;
      const fight = state.boss;
      if (out.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) killed = true;
      if (fight === null || fight.fight !== where.fight) {
        if (stood) break;
        continue;
      }
      stood = true;
      const boss = state.enemies.find((e) => e.id === fight.enemyId);
      const pieces = state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.card === QUAKE_CARD && h.phase !== 'spent');
      for (const e of out) {
        if (e.type === 'riderHit' && pieces.some((p) => p.attack === e.attack)) hits += 1;
        if (e.type !== 'attackBeat' || e.id !== fight.enemyId || e.beat !== 'tell') continue;
        const mark = state.hazards.find((h) => h.id === e.hazard);
        if (!mark || mark.card === undefined) continue;
        told.set(mark.card, (told.get(mark.card) ?? 0) + 1);
        if (mark.card !== QUAKE_CARD || !boss) continue;
        quakes += 1;
        expect(pieces.length, `the Quake told at tick ${state.clock.tick}`).toBe(POINTS.length);
        for (const p of pieces) expect(p.group).toBe(mark.id);
        const s = mark.shape;
        if (s.kind !== 'sector') throw new Error('the Quake is told by a ' + s.kind + ', no fan');
        fourGapsStand(pieces, { x: s.x, y: s.y }, width, s.rInner, s.rOuter, `in the tell at tick ${state.clock.tick}`);
      }
    }
    console.log(`READING ${where.level}, fight ${where.fight}, the Titan${where.stronger ? ' (stronger form)' : ''}, seed ${BED_SEEDS[0]}: the fight ended at tick ${state.clock.tick}, the Titan ${killed ? 'killed' : 'not killed'}, the run's end ${JSON.stringify(state.run.end)}; tells by kit card: ${[...told.entries()].sort().map(([c, n]) => `${c} ${n}`).join(', ') || 'none'}; the Quake's hits on the kiter: ${hits}`);
    expect(stood, `the ride never came to the fight; it ended ${JSON.stringify(state.run.end)} at tick ${state.clock.tick}`).toBe(true);
    expect(quakes).toBeGreaterThan(0);
  }, RIDE_MS);
});
