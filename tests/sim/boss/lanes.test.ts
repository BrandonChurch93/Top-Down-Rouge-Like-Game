// A lane hurts, is told and is checked by its card's rectangle (the manager's ruling BUILD-36 of Dec 3, 2026,
// 4:54 PM MT, in the lead's mail of 5:01 PM MT): "One: nothing of a lane hurts beyond its card's rectangle.
// Two: the way-out check and the dodge check read that rectangle grown by their distance as a true offset:
// two sides, two flat ends, four round corners. Three: the paint is the card's rectangle grown by 0.47 L as a
// true offset with round corners." The plan's lines: ENEMIES-bosses.md l.153 (a lane starts at the front edge
// of the body), l.260 (as wide as the body, its length long or to the ring wall); GAME-PLAN-settings.md l.132,
// l.133 (the hit tests the card's shape).
// Every expected place is worked here from the body, its aim and the lane's length, and from no arithmetic of
// the module; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { platesOwn, underRing } from '../../../src/sim/boss/breaker-la6';
import { FRAME } from '../../../src/sim/boss/index';
import { laneAway, laneBox, laneKept, laneTold } from '../../../src/sim/boss/lane';
import type { Lane } from '../../../src/sim/boss/lane';
import { wholeOf } from '../../../src/sim/contract/index';
import type { DangerMarkKind, Hazard, HazardShape, LevelId, Shape, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, hazard, inside, laneOf, own, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** What two workings of one place may differ by: the arithmetic's, no number of the game. */
const TINY = 1e-9;
/** The seconds a fight is ridden for its lanes: a limit of the test. */
const RIDE_S = 90;
/** The distance a clear disk's centre keeps, in the tests of the bare lane: any, no number of the game. */
const KEEP = 0.37;

/** The first Breaker of a land in its ring, plain or stronger. */
function breaker(land: number, strong: boolean): BossFixture {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    return f;
  }
  throw new Error(`land ${land} has no such Breaker`);
}

/** The card's rectangle of a run as its tell locks: from the body's front (l.153), the lane's length long, as wide as the body (l.260). */
function cardOf(f: BossFixture): Lane {
  const b = bossBody(f);
  const o = own(f);
  const from = at(b.pos, o.aim, b.hurtRadius);
  const to = at(from, o.aim, o.lane);
  return { x0: from.x, y0: from.y, x1: to.x, y1: to.y, r: b.hurtRadius };
}

/** How far a shape reaches beyond a rectangle: past its far end, before its near end, past a side. */
function reachOf(shape: HazardShape, card: Lane): { far: number; near: number; side: number } {
  // A reach, not "does this place hurt": the whole shape, by name (a hole takes no reach away).
  const s = wholeOf(shape);
  const long = Math.hypot(card.x1 - card.x0, card.y1 - card.y0);
  const ux = (card.x1 - card.x0) / long;
  const uy = (card.y1 - card.y0) / long;
  const on = (x: number, y: number): number => (x - card.x0) * ux + (y - card.y0) * uy;
  const off = (x: number, y: number): number => Math.abs((y - card.y0) * ux - (x - card.x0) * uy);
  let places: Vec[];
  let grown: number;
  if (s.kind === 'capsule') {
    places = [{ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }];
    grown = s.r;
  } else if (s.kind === 'box') {
    const half = Math.hypot(s.hx, s.hy);
    const nx = half > 0 ? (-s.hy / half) * s.w : 0;
    const ny = half > 0 ? (s.hx / half) * s.w : 0;
    places = [
      { x: s.x + s.hx + nx, y: s.y + s.hy + ny }, { x: s.x + s.hx - nx, y: s.y + s.hy - ny },
      { x: s.x - s.hx + nx, y: s.y - s.hy + ny }, { x: s.x - s.hx - nx, y: s.y - s.hy - ny },
    ];
    grown = 0;
  } else throw new Error(`a lane is no ${s.kind}`);
  return {
    far: Math.max(...places.map((p) => on(p.x, p.y))) + grown - long,
    near: grown - Math.min(...places.map((p) => on(p.x, p.y))),
    side: Math.max(...places.map((p) => off(p.x, p.y))) + grown - card.r,
  };
}

/** The lane's shape lies in its card's rectangle, and holds its middle line end to end and its whole width. */
function expectInCard(s: HazardShape, card: Lane, what: string): void {
  const reach = reachOf(s, card);
  expect(reach.far, `${what}: beyond the far end`).toBeLessThanOrEqual(TINY);
  expect(reach.near, `${what}: before the near end`).toBeLessThanOrEqual(TINY);
  expect(reach.side, `${what}: past a side`).toBeLessThanOrEqual(TINY);
  const long = Math.hypot(card.x1 - card.x0, card.y1 - card.y0);
  const aim = Math.atan2(card.y1 - card.y0, card.x1 - card.x0);
  const from = { x: card.x0, y: card.y0 };
  expect(inside(s, at(from, aim, Math.min(NEAR, long / 2))), `${what}: its near end`).toBe(true);
  expect(inside(s, at(from, aim, Math.max(long - NEAR, long / 2))), `${what}: its far end`).toBe(true);
  for (const turn of [Math.PI / 2, -Math.PI / 2]) {
    expect(inside(s, at(at(from, aim, long / 2), aim + turn, card.r - NEAR)), `${what}: its side`).toBe(true);
  }
}

/**
 * THE BOX IN THE STAND-IN'S PLACE (the keeper's rows O779 and O842; the lead's bb29 of Dec 10, 2026, 6:19 AM
 * MT; lane.ts, laneTold: "It ends when every reader of a hazard's shape takes the contract's box"): the shape
 * a lane is told by, and so the ground it may hurt on, IS its card's rectangle, the contract's box, its four
 * corners with it; no capsule drawn in at the ends, and none laid across a lane shorter than it is wide.
 */
function expectIsCard(s: HazardShape, card: Lane, what: string): void {
  if (s.kind !== 'box') throw new Error(`${what}: the lane's shape is a ${s.kind}, no box`);
  const box = laneBox(card);
  for (const k of ['x', 'y', 'hx', 'hy', 'w'] as const) expect(Math.abs(s[k] - box[k]), `${what}: the shape's ${k}`).toBeLessThanOrEqual(TINY);
}

/**
 * The hazard's mark is the card's rectangle as the contract's box, for the paint, under its word: lane for a
 * lane that is told and run, patch for the ground a run leaves burning (the lead's ruling of Dec 5, 2026,
 * 9:09 AM MT), chevrons for a lane the plan gives way A (T50).
 */
function expectBox(h: Hazard, card: Lane, what: string, word: 'lane' | 'patch' | 'chevrons' = 'lane'): void {
  const m = h.mark;
  expect(m?.kind, what).toBe(word);
  const s = m!.shape;
  if (s.kind !== 'box') throw new Error(`${what}: the mark's shape is a ${s.kind}, no box`);
  const box = laneBox(card);
  for (const k of ['x', 'y', 'hx', 'hy', 'w'] as const) expect(Math.abs(s[k] - box[k]), `${what}: the box's ${k}`).toBeLessThanOrEqual(TINY);
}

/** The rider rides round the ring's middle, near and far by turns, so that the runs are long and short. */
function rideRound(f: BossFixture, i: number): void {
  const hz = f.data.stepHz;
  const ring = f.state.boss!.ring!;
  const ang = (i / hz) * 0.7;
  const away = (Math.floor(i / (hz * 7)) % 2 === 0 ? 0.35 : 0.8) * ring.r;
  rideTo(f, { x: ring.x + Math.cos(ang) * away, y: ring.y + Math.sin(ang) * away });
}

describe('the Charge is told by its card\'s rectangle (ENEMIES-bosses.md l.153, l.260; BUILD-36)', () => {
  for (const [strong, attack] of [[false, 'charge'], [true, 'charge'], [true, 'twin']] as const) {
    it(`${strong ? 'the stronger' : 'the plain'} Breaker's ${attack}: the told shape reaches past neither end and no side; its mark is the rectangle as a box`, () => {
      const f = breaker(1, strong);
      let told = 0;
      for (let i = 0; i < RIDE_S * f.data.stepHz; i++) {
        rideRound(f, i);
        const was = own(f).phase;
        tick(f);
        if (own(f).phase !== 'tell' || was === 'tell' || own(f).attack !== attack) continue;
        const what = `${attack} ${told}, run ${own(f).run}, tick ${f.state.clock.tick}`;
        const card = cardOf(f);
        const h = hazard(f);
        expectInCard(h.shape, card, what);
        expectIsCard(h.shape, card, what);
        expectBox(h, card, what);
        told += 1;
      }
      expect(told).toBeGreaterThan(1);
    });
  }

  it('a run a pillar cuts shorter than the lane is wide: its told shape lies in its rectangle all the same', () => {
    const f = breaker(1, false);
    const ring = f.state.boss!.ring!;
    const pillarR = bossBody(f).hurtRadius;
    let short = 0;
    for (let i = 0; i < RIDE_S * f.data.stepHz && short === 0; i++) {
      // The rider keeps a place; a pillar stands in the Ogre's way to him, less than the lane's width from its body
      // and no less than the front that hurts: a lane under that front is no run and is not told (the lead's
      // ruling of Dec 6, 2026, 9:35 PM MT; charge-short-lane.test.ts). The gap: midway between the two lengths.
      const b = bossBody(f);
      rideTo(f, { x: ring.x + ring.r / 2, y: ring.y });
      const aim = Math.atan2(f.state.rider.pos.y - b.pos.y, f.state.rider.pos.x - b.pos.x);
      const front = f.data.number('boss_leading_edge_L');
      expect(front).toBeLessThan(b.hurtRadius * 2);
      const gap = (front + b.hurtRadius * 2) / 2;
      const p = at(b.pos, aim, b.radius + gap + pillarR);
      f.state.field.solids = own(f).phase === 'tell' || own(f).phase === 'strike' ? f.state.field.solids : [{ id: 1, class: 'pillar', shape: { kind: 'circle', x: p.x, y: p.y, r: pillarR } }];
      const was = own(f).phase;
      tick(f);
      if (own(f).phase !== 'tell' || was === 'tell' || own(f).attack !== 'charge') continue;
      if (own(f).lane >= bossBody(f).hurtRadius * 2) continue;
      const card = cardOf(f);
      expect(own(f).lane).toBeGreaterThan(0);
      expectInCard(hazard(f).shape, card, `a short lane of ${own(f).lane}`);
      expectIsCard(hazard(f).shape, card, `a short lane of ${own(f).lane}`);
      expectBox(hazard(f), card, 'a short lane');
      short += 1;
    }
    expect(short).toBe(1);
  });
});

describe('Cracked Step Plates: the crack hurts nowhere beyond the Charge\'s rectangle (LA6-ashen-citadel.md l.28; GAME-PLAN-settings.md l.133)', () => {
  it('each crack is laid in its Charge\'s rectangle, holds its middle line end to end, and carries the rectangle as a box', () => {
    const f = breaker(6, false);
    let card: Lane | null = null;
    const seen = new Set<number>();
    for (let i = 0; i < RIDE_S * f.data.stepHz; i++) {
      rideRound(f, i);
      const was = own(f).phase;
      tick(f);
      if (own(f).phase === 'tell' && was !== 'tell' && own(f).attack === 'charge') card = cardOf(f);
      for (const c of platesOwn(f.state.boss!).cracks) {
        if (seen.has(c.id) || c.hazard < 0) continue;
        seen.add(c.id);
        const h = f.state.hazards.find((x) => x.id === c.hazard)!;
        expect(h.phase).toBe('live');
        expectInCard(h.shape, card!, `crack ${c.id}`);
        expectIsCard(h.shape, card!, `crack ${c.id}`);
        expectBox(h, card!, `crack ${c.id}`, 'patch');
        // The crack the signature keeps is the rectangle itself: its middle line and its half width.
        const box = laneBox(c);
        const want = laneBox(card!);
        for (const k of ['x', 'y', 'hx', 'hy', 'w'] as const) expect(Math.abs(box[k] - want[k])).toBeLessThanOrEqual(TINY);
      }
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('a Smash\'s ring is over a plate when it overlaps the plate\'s rectangle, and not when it only comes within the old round end', () => {
    const lane: Lane = { x0: 0, y0: 0, x1: 4, y1: 0, r: 1 };
    const r = 2;
    // Past the far end on the middle line: touching the rectangle's end, and clear of it by less than the lane's half width.
    expect(underRing(lane, { x: lane.x1 + r - NEAR, y: 0, r })).toBe(true);
    expect(underRing(lane, { x: lane.x1 + r + lane.r / 2, y: 0, r })).toBe(false);
    expect(underRing(lane, { x: lane.x0 - r - lane.r / 2, y: 0, r })).toBe(false);
    // Past a side, and off a corner by the corner's own distance.
    expect(underRing(lane, { x: 2, y: lane.r + r - NEAR, r })).toBe(true);
    expect(underRing(lane, { x: 2, y: lane.r + r + NEAR, r })).toBe(false);
    const k = Math.SQRT1_2;
    expect(underRing(lane, { x: lane.x1 + k * (r - NEAR), y: lane.r + k * (r - NEAR), r })).toBe(true);
    expect(underRing(lane, { x: lane.x1 + k * (r + NEAR), y: lane.r + k * (r + NEAR), r })).toBe(false);
  });
});

/** T50: the word of a lane whose tell is the plan's way A (the contract's DANGER_MARK_KINDS; tsc holds the name). */
const CHEVRONS: DangerMarkKind = 'chevrons';
/**
 * The giant's lunges the plan gives way A, by the module's words for them: the Giant Cut-in (ENEMIES-behaviours.md
 * l.48; LEAD-RULINGS.md LR270) and the Pounce Chain (ENEMIES-bosses.md l.638). The Giant Ram (ENEMIES-behaviours.md
 * l.49, way B) and the Wall Breaker's lane (ENEMIES-bosses.md l.649, "both fill") are not.
 */
const WAY_A: readonly string[] = ['cutin', 'pounce'];

// THE SCENE MOVED WITH THE RULE (the lead's ruling of Dec 7, 2026, 12:28 AM MT, the mapper's row O1885: "A lunge
// whose lane a SOLID cuts to under its marks width is not laid ... The ring wall stays as it is"): a lunge
// shorter than it is wide was made here by a pillar in the giant's way, half its hurt radius from its body;
// such a lunge is no longer told (giant-lunge-short-lane.test.ts holds that). The lane shorter than it is
// wide that is left is the one the ring's wall alone cuts, and what is held of it is what was held: the told
// shape and the body that hurts lie in the lane's rectangle on every tick.
describe('a giant\'s lunge the ring\'s wall cuts shorter than it is wide hurts nowhere beyond its lane (ENEMIES-bosses.md l.155; GAME-PLAN-settings.md l.133)', () => {
  for (const kind of ['Charger', 'Pack Flanker']) {
    it(`the giant ${kind}: the told shape and the body that hurts lie in the lane's rectangle on every tick`, () => {
      let made: BossFixture | null = null;
      for (const land of levels) {
        for (const lv of land.levels) {
          const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === kind);
          if (fight < 0 || made !== null) continue;
          made = bossFixture({ level: `LA${land.number}.${lv.level}` as LevelId });
          enter(made, fight);
        }
      }
      const f = made!;
      const ring = f.state.boss!.ring!;
      const watched = new Map<number, Lane>();
      let short = 0;
      let live = 0;
      for (let i = 0; i < RIDE_S * f.data.stepHz; i++) {
        // While a slot of the loop is open the giant stands with its front its own hurt radius from the ring's
        // wall (the test's own length), and the rider against its body, between it and the wall: the lunge at
        // him runs along a lane the wall cuts shorter than it is wide. No solid stands in the ring.
        const b = bossBody(f);
        const from = { x: ring.x + ring.r - 2 * b.hurtRadius, y: ring.y };
        if (own(f).phase === 'approach') {
          b.pos = { ...from };
          b.prev = { ...from };
        }
        rideTo(f, { x: from.x + b.radius + f.data.number('rider_body_radius_L'), y: ring.y });
        const was = own(f).phase;
        const feet = { ...b.pos };
        tick(f);
        if (own(f).phase === 'tell' && was !== 'tell') {
          const h = f.state.hazards.find((x) => x.id === own(f).hazard);
          const word = h?.mark?.kind;
          if (h && (word === 'lane' || word === CHEVRONS)) {
            // T50: a lunge of way A says chevrons, every other lunge says lane.
            expect(word, `${own(f).attack} at tick ${f.state.clock.tick}`).toBe(WAY_A.includes(own(f).attack) ? CHEVRONS : 'lane');
            // The lane's rectangle: from the body's front edge, its hurt radius from its feet along the aim
            // (ENEMIES-bosses.md l.153; the ruling of row O3219), the lunge's length long, as wide as its
            // mark says.
            const half = laneOf(h).r;
            const edge = at(feet, own(f).aim, b.hurtRadius);
            const to = at(edge, own(f).aim, own(f).lane);
            const card: Lane = { x0: edge.x, y0: edge.y, x1: to.x, y1: to.y, r: half };
            expectBox(h, card, `${own(f).attack} at tick ${f.state.clock.tick}`, word);
            // The told shape is the lane's rectangle itself, long or short.
            expectIsCard(h.shape, card, `${own(f).attack} at tick ${f.state.clock.tick}, told`);
            if (own(f).lane < half * 2) {
              watched.set(h.id, card);
              short += 1;
            }
          }
        }
        for (const h of f.state.hazards) {
          const card = watched.get(h.id);
          if (card === undefined) continue;
          const reach = reachOf(h.shape, card);
          const what = `${h.attack}, ${h.phase}, tick ${f.state.clock.tick}`;
          expect(reach.far, `${what}: beyond the far end`).toBeLessThanOrEqual(TINY);
          expect(reach.near, `${what}: before the near end`).toBeLessThanOrEqual(TINY);
          expect(reach.side, `${what}: past a side`).toBeLessThanOrEqual(TINY);
          if (h.phase === 'live') live += 1;
        }
      }
      console.log(`LANES: the giant ${kind}: ${short} lunges told along a lane the ring's wall cut shorter than it is wide, ${live} ticks of a live shape of theirs looked at`);
      expect(short).toBeGreaterThan(1);
      expect(live).toBeGreaterThan(0);
    });
  }
});

describe('the lane as the way-out check reads it: the rectangle grown as a true offset (BUILD-36, point two)', () => {
  // A lane that lies askew, so that no working is right by an axis alone.
  const from: Vec = { x: 3, y: -2 };
  const aim = 0.61;
  const long = 5;
  const lane: Lane = { x0: from.x, y0: from.y, x1: at(from, aim, long).x, y1: at(from, aim, long).y, r: 0.8 };
  /** A place by how far it is along the lane and off its middle line. */
  const place = (on: number, off: number): Vec => at(at(from, aim, on), aim + Math.PI / 2, off);
  /** How far a place is from the rectangle, worked in the lane's own axes. */
  const away = (on: number, off: number): number => Math.hypot(Math.max(0, -on, on - long), Math.max(0, Math.abs(off) - lane.r));

  it('a place counts when it is the distance or more from the rectangle: flat ends, two sides, round corners', () => {
    const kept = laneKept(lane, KEEP, 0);
    let counted = 0;
    let shut = 0;
    const step = 1 / 16;
    for (let on = -2; on <= long + 2; on += step) {
      for (let off = -3; off <= 3; off += step) {
        const d = away(on, off);
        if (Math.abs(d - KEEP) < NEAR) continue;
        const p = place(on, off);
        expect(kept.counts(p), `along ${on}, off ${off}`).toBe(d > KEEP);
        expect(Math.abs(laneAway(lane, p.x, p.y) - d)).toBeLessThanOrEqual(TINY);
        if (d > KEEP) counted += 1; else shut += 1;
      }
    }
    expect(counted).toBeGreaterThan(0);
    expect(shut).toBeGreaterThan(0);
    // The flat ends: on the middle line the ground is shut to the distance past an end and no farther (a round
    // end shut it to the distance and the lane's half width).
    expect(kept.counts(place(long + KEEP + NEAR, 0))).toBe(true);
    expect(kept.counts(place(long + KEEP - NEAR, 0))).toBe(false);
    expect(kept.counts(place(-KEEP - NEAR, 0))).toBe(true);
    expect(kept.counts(place(-KEEP + NEAR, 0))).toBe(false);
    // A round corner: off a corner along its diagonal.
    const k = Math.SQRT1_2;
    expect(kept.counts(place(long + k * (KEEP + NEAR), lane.r + k * (KEEP + NEAR)))).toBe(true);
    expect(kept.counts(place(long + k * (KEEP - NEAR), lane.r + k * (KEEP - NEAR)))).toBe(false);
  });

  it('its edges are four lines and four circles, and every place of the grown rectangle\'s edge lies on one', () => {
    const kept = laneKept(lane, KEEP, 0);
    expect(kept.corners).toEqual([]);
    expect(kept.edges.filter((e) => 'r' in e).length).toBe(4);
    expect(kept.edges.filter((e) => !('r' in e)).length).toBe(4);
    const onEdge = (p: Vec): boolean => kept.edges.some((e) => {
      if ('r' in e) return Math.abs(Math.hypot(p.x - e.x, p.y - e.y) - e.r) <= TINY;
      return Math.abs((p.x - e.p.x) * e.e.y - (p.y - e.p.y) * e.e.x) <= TINY;
    });
    const edge: Vec[] = [];
    for (let s = 0; s <= 1; s += 1 / 32) {
      edge.push(place(s * long, lane.r + KEEP), place(s * long, -lane.r - KEEP));
      edge.push(place(-KEEP, (s * 2 - 1) * lane.r), place(long + KEEP, (s * 2 - 1) * lane.r));
      const a = (s * Math.PI) / 2;
      edge.push(place(long + Math.cos(a) * KEEP, lane.r + Math.sin(a) * KEEP), place(long + Math.cos(a) * KEEP, -lane.r - Math.sin(a) * KEEP));
      edge.push(place(-Math.cos(a) * KEEP, lane.r + Math.sin(a) * KEEP), place(-Math.cos(a) * KEEP, -lane.r - Math.sin(a) * KEEP));
    }
    for (const p of edge) {
      expect(onEdge(p)).toBe(true);
      expect(Math.abs(laneAway(lane, p.x, p.y) - KEEP)).toBeLessThanOrEqual(TINY);
    }
  });

  it('the shape a lane is told by lies in the rectangle, as wide as it and end to end, for a long lane and for one shorter than it is wide', () => {
    for (const len of [long, lane.r * 2, lane.r, lane.r / 8]) {
      const to = at(from, aim, len);
      const l: Lane = { ...lane, x1: to.x, y1: to.y };
      expectInCard(laneTold(l), l, `a lane ${len} long`);
      expectIsCard(laneTold(l), l, `a lane ${len} long`);
    }
    // A lane of no length holds no ground.
    const none = laneTold({ ...lane, x1: lane.x0, y1: lane.y0 });
    expect(none).toEqual({ kind: 'capsule', x0: lane.x0, y0: lane.y0, x1: lane.x0, y1: lane.y0, r: 0 });
  });
});

// The lead's word of Dec 3, 2026, 5:27 PM MT, on the contract's table of the readers of a box: "the places
// typed Shape and not AnyShape (... shapeMark boss/index.ts ... layTell ...) are opened so a box can be laid
// and checked". The frame's way-out check takes a box and reads it as the rectangle it is.
describe('the frame\'s way-out check reads a box of the contract as its rectangle, flat ends and all (role.ts, Frame.wayOut)', () => {
  it('a box across the whole ring with one end before the rider: the way out is past that flat end, and in reach by the plan\'s own sum', () => {
    const f = breaker(1, false);
    const fight = f.state.boss!;
    const ring = fight.ring!;
    const n = f.data.number;
    const rider: Vec = { x: ring.x, y: ring.y };
    // The box runs from beyond the wall behind the boss, through the rider, to an end half the ring's radius
    // past him; it is wider than the ring, so no side of it is on the floor.
    const b = bossBody(f);
    const aim = Math.atan2(ring.y - b.pos.y, ring.x - b.pos.x);
    const past = ring.r / 2;
    const from = at(rider, aim, -ring.r * 2);
    const to = at(rider, aim, past);
    const box = laneBox({ x0: from.x, y0: from.y, x1: to.x, y1: to.y, r: ring.r * 2 });
    // The nearest centre of a clear disk is boss_safe_gap_L / 2 past the flat end; his pivot need only get to
    // the disk's near edge (LR471 (1) point 2).
    const need = past + n('boss_safe_gap_L') / 2 - n('way_out_clear_L') / 2;
    expect(past + n('boss_safe_gap_L') / 2).toBeLessThan(ring.r - n('way_out_clear_L') / 2);
    const tellFor = (ride: number): number => n('boss_reach_margin_s') + ride / n('knight_ride_speed_L_s');
    const marks = [box] as unknown as Shape[];
    expect(FRAME.wayOut(f.state, f.ctx, fight, rider, tellFor(need + NEAR), marks)).toBe(true);
    expect(FRAME.wayOut(f.state, f.ctx, fight, rider, tellFor(need - NEAR), marks)).toBe(false);
    // A box that holds the whole ring leaves no way out; one that is nowhere near leaves the rider's own place.
    const all = laneBox({ x0: from.x, y0: from.y, x1: at(rider, aim, ring.r * 2).x, y1: at(rider, aim, ring.r * 2).y, r: ring.r * 2 });
    expect(FRAME.wayOut(f.state, f.ctx, fight, rider, tellFor(ring.r), [all] as unknown as Shape[])).toBe(false);
    const off = at(rider, aim + Math.PI / 2, ring.r * 4);
    const none = laneBox({ x0: off.x, y0: off.y, x1: off.x + 1, y1: off.y, r: 1 });
    expect(FRAME.wayOut(f.state, f.ctx, fight, rider, tellFor(0), [none] as unknown as Shape[])).toBe(true);
  });
});

// The lead's ruling of Dec 3, 2026, 5:25 PM MT: "THE LEADING EDGE IS CUT AT THE LANE'S START ... the Charge's
// and the Twin's leading edge hurts nowhere behind the card's near end (the lane's start); its depth
// (boss_leading_edge_L), its width and its place at the body's front are otherwise untouched". Until then the
// band lay its whole depth behind the front from the run's first tick, 0.870 L behind the lane's start there.
describe('the leading edge of a run hurts nowhere behind the lane\'s start (ENEMIES-bosses.md l.153, l.155; BUILD-36, point one)', () => {
  /** How far a place is from the band: nothing inside it. */
  function awayFrom(s: HazardShape, p: Vec): number {
    if (s.kind === 'box') {
      const half = Math.hypot(s.hx, s.hy);
      // A box of no length is its middle point alone, as the rules' own readers read it (row O3143).
      if (half === 0) return Math.hypot(p.x - s.x, p.y - s.y);
      const on = Math.abs(((p.x - s.x) * s.hx + (p.y - s.y) * s.hy) / half);
      const off = Math.abs(((p.x - s.x) * -s.hy + (p.y - s.y) * s.hx) / half);
      return Math.hypot(Math.max(0, on - half), Math.max(0, off - s.w));
    }
    if (s.kind !== 'capsule') throw new Error(`the leading edge is a ${s.kind}`);
    const ax = s.x1 - s.x0;
    const ay = s.y1 - s.y0;
    const len2 = ax * ax + ay * ay;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - s.x0) * ax + (p.y - s.y0) * ay) / len2));
    return Math.max(0, Math.hypot(p.x - (s.x0 + ax * t), p.y - (s.y0 + ay * t)) - s.r);
  }

  for (const [strong, attack] of [[false, 'charge'], [true, 'twin']] as const) {
    it(`the ${attack}: on every tick of the run the band lies in the lane; a rider beside the body, behind the lane's start, is not hurt on the first tick`, () => {
      const f = breaker(1, strong);
      const hurtR = f.data.number('rider_hurt_radius_L');
      const deep = f.data.number('boss_leading_edge_L');
      let runs = 0;
      let whole = 0;
      let card: Lane | null = null;
      let aim = 0;
      let first = false;
      for (let i = 0; i < RIDE_S * f.data.stepHz; i++) {
        rideRound(f, i);
        const was = own(f).phase;
        tick(f);
        const o = own(f);
        if (o.attack !== attack) continue;
        if (o.phase === 'tell' && was !== 'tell') {
          card = cardOf(f);
          aim = o.aim;
          first = true;
        }
        if (o.phase !== 'strike' || card === null) continue;
        const h = hazard(f);
        expect(h.phase).toBe('live');
        const what = `${attack}, run ${o.run}, tick ${f.state.clock.tick}`;
        const reach = reachOf(h.shape, card);
        expect(reach.near, `${what}: behind the lane's start`).toBeLessThanOrEqual(TINY);
        expect(reach.far, `${what}: beyond the lane's end`).toBeLessThanOrEqual(TINY);
        expect(reach.side, `${what}: past a side`).toBeLessThanOrEqual(TINY);
        // Where the body's front is now, along the lane from its start.
        const b = bossBody(f);
        const ran = (b.pos.x - card.x0) * Math.cos(aim) + (b.pos.y - card.y0) * Math.sin(aim) + b.hurtRadius;
        const start = { x: card.x0, y: card.y0 };
        // The band is at the body's front and still hurts there, on the lane's middle line.
        expect(inside(h.shape, at(start, aim, ran - Math.min(NEAR, ran / 2))), `${what}: at the front`).toBe(true);
        if (first) {
          first = false;
          runs += 1;
          expect(ran).toBeLessThan(deep);
          // A rider beside the body, behind the lane's start and inside the lane's width: his hurt circle
          // is clear of the band, on either side of the body.
          for (const turn of [Math.PI / 2, -Math.PI / 2]) {
            const beside = at(at(start, aim, -hurtR - NEAR), aim + turn, card.r - hurtR);
            expect(awayFrom(h.shape, beside), `${what}: a rider beside the body`).toBeGreaterThan(hurtR);
          }
          // A rider in the lane before the front is hurt as before.
          expect(awayFrom(h.shape, at(start, aim, ran / 2))).toBe(0);
        }
        if (ran >= deep + NEAR) {
          // Once the front is the band's depth past the start the band is whole: boss_leading_edge_L deep, as wide as the lane.
          whole += 1;
          expect(inside(h.shape, at(start, aim, ran - deep + NEAR)), `${what}: its back`).toBe(true);
          expect(inside(h.shape, at(start, aim, ran - deep - NEAR)), `${what}: behind its back`).toBe(false);
          for (const turn of [Math.PI / 2, -Math.PI / 2]) {
            expect(inside(h.shape, at(at(start, aim, ran - deep / 2), aim + turn, card.r - NEAR)), `${what}: its side`).toBe(true);
            // The band is "as wide as the lane and boss_leading_edge_L deep at its front" (l.155), a
            // rectangle: its four corners hurt with it, at its back and at its front (O779).
            expect(inside(h.shape, at(at(start, aim, ran - deep + NEAR), aim + turn, card.r - NEAR)), `${what}: a back corner`).toBe(true);
            expect(inside(h.shape, at(at(start, aim, ran - NEAR), aim + turn, card.r - NEAR)), `${what}: a front corner`).toBe(true);
          }
        }
      }
      expect(runs).toBeGreaterThan(1);
      expect(whole).toBeGreaterThan(runs);
    });
  }
});

describe('the printed lane of a run stays as it was told', () => {
  it('the mark stays the told rectangle, letter for letter, to the run\'s end', () => {
    const f = breaker(1, false);
    untilPhase(f, 'tell', 'charge');
    const card = cardOf(f);
    const told = structuredClone(hazard(f).mark!);
    const id = hazard(f).id;
    untilPhase(f, 'strike', 'charge');
    until(f, () => own(f).phase !== 'strike' || !f.state.hazards.some((h) => h.id === id), 'the run\'s end');
    const h = f.state.hazards.find((x) => x.id === id);
    if (h) expect(h.mark).toEqual(told);
    expectBox({ mark: told } as Hazard, card, 'the told mark');
  });
});
