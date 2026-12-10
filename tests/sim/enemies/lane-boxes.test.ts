// ROW O778 of the keeper's list (rev 242): THE BOXES IN THE PLACE OF THE STAND-INS. By the enemies' builder's
// YES of Dec 10, 2026, 6:44 AM MT (STATED by his mail): "O778: YES, tests alone, ONE new file lent by name,
// tests/sim/enemies/lane-boxes.test.ts, RED and unmarked, one sha over main 57b00891; the cure is mine";
// "In your file: the four corners by the card's own length and width from the data, the view of one by
// name, a limit of its own."
//
// THE PLAN: "nothing of a lane hurts beyond its card's rectangle" and "a lane hurts and is painted as its
// card's rectangle" (the manager's BUILD-36 of Dec 3, 2026, as src/sim/enemies/hand.ts and charger.ts quote
// it; game-plan/GAME-PLAN-settings.md l.133, "The hit does not change. Marks, moving fronts, shots and touch
// test the rider's hurt circle against the card's shape"). The cards: game-plan/ENEMIES-behaviours.md l.199
// to l.223 (Ram, Turnback Ram), l.112 to l.121 (Crow Sweep).
// WHAT STANDS ON MAIN: the STAND-IN of the lead's order of Dec 3, 2026, 5:27 PM MT ("no hazard that hurts is
// laid as a box on main" until every reader of a hazard's shape reads a box rightly): what is told and what
// hurts is the largest capsule that lies in the card's rectangle, its four corners short of the card's
// (src/sim/enemies/hand.ts, `laneStandIn`, "To undo: lay the card's rectangle (cardBox) as the hazard's
// shape"). The readers' table is tests/sim/integration/box-readers.test.ts, on main.
//
// WHAT THIS FILE ASKS, of the Ram, of the Turnback Ram's two legs and of the Crow Sweep:
//   1. what is told is the card's rectangle itself: a box, the rectangle of the card's own length and width;
//   2. on every tick of the travel, what hurts is the rectangle the hazard's mark shows;
//   3. a rider who stands still off each of the four corners of the card's rectangle, on the corner's own
//      diagonal, his hurt circle reaching past the corner's point and to no other part of the lane nearer,
//      is hurt once by the lane; asked at three depths of that reach (REACHES), a fresh ride for each.
// The same rectangle is one rectangle whichever of its sides a box's half length lies along (hand.ts,
// `cardBox`): two boxes are held equal by their four corners, not by their fields.
//
// No number of the game is typed: every length is a measure of a card by its name or a setting of the data.
// The halves below are halves of those; ROUND bounds the arithmetic. Every loop is bounded by a count of
// ticks worked from the data.
import { describe, expect, it } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import type { BoxShape, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { charger, legOf } from '../../../src/sim/enemies/charger';
import { crowSweep } from '../../../src/sim/enemies/crow';
import { keysOf } from '../../../src/sim/enemies/hand';
import { classOf, num } from '../../../src/sim/enemies/reads';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { VIEW_OF_ONE } from './driver';
import { RIDE_LIMIT_MS, makeHandBed } from './handbed';
import type { HandBed } from './handbed';

/** The time limit of each test of this file, by name: the hand bed's own (240,000 ms), no number of the game. */
const LANE_BOXES_LIMIT_MS = RIDE_LIMIT_MS;

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const RAM = 'Ram, Telegraphed Charger';
const TURNBACK = 'Turnback Ram, elite Telegraphed Charger';
const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';
const LAND = 'LA1';
const RAMMER = 'Battering Rammer';
const CROWS = 'Carrion Crow-Swarm';

/** The attack's name as a hazard carries it: the card's heading before its comma. */
const attackOf = (heading: string): string => heading.split(',')[0]!.trim();

/** The four corners of a box, whichever side its half length lies along. */
function cornersOf(box: BoxShape): Vec[] {
  const half = Math.hypot(box.hx, box.hy);
  const nx = half > 0 ? (-box.hy / half) * box.w : 0;
  const ny = half > 0 ? (box.hx / half) * box.w : 0;
  return [
    { x: box.x + box.hx + nx, y: box.y + box.hy + ny }, { x: box.x + box.hx - nx, y: box.y + box.hy - ny },
    { x: box.x - box.hx + nx, y: box.y - box.hy + ny }, { x: box.x - box.hx - nx, y: box.y - box.hy - ny },
  ];
}

/** How far a shape is from being the rectangle `card`: the farthest any corner of either lies from the other's nearest; no box at all is endlessly far. */
function awayFrom(shape: Hazard['shape'], card: BoxShape): number {
  if (shape.kind !== 'box') return Number.POSITIVE_INFINITY;
  const a = cornersOf(shape);
  const b = cornersOf(card);
  const nearest = (p: Vec, list: Vec[]): number => Math.min(...list.map((q) => Math.hypot(p.x - q.x, p.y - q.y)));
  return Math.max(...a.map((p) => nearest(p, b)), ...b.map((p) => nearest(p, a)));
}

/** A lane as its card lays it: from the locked feet along a unit bearing, the card's length, the card's half width. */
interface Card { feet: Vec; dir: Vec; len: number; half: number }

const rectOf = (c: Card): BoxShape => shapeBox(c.feet.x, c.feet.y, c.feet.x + c.dir.x * c.len, c.feet.y + c.dir.y * c.len, c.half);

/** The four corners of a card by name: `along` 0 at the locked feet and 1 at the lane's end, `side` to its left or its right. */
const CORNERS: readonly { name: string; along: 0 | 1; side: 1 | -1 }[] = [
  { name: 'at the feet, left', along: 0, side: 1 }, { name: 'at the feet, right', along: 0, side: -1 },
  { name: 'at the far end, left', along: 1, side: 1 }, { name: 'at the far end, right', along: 1, side: -1 },
];

/**
 * How deep the rider's hurt circle reaches past a corner's point, as a share of its radius. PICK (the plan
 * says the hit is the hurt circle against the card's shape and names no depth): three depths by halving,
 * none so shallow that a rounding decides it. Shares of a radius, no number of the game.
 */
const REACHES: readonly { name: string; parts: number }[] = [
  { name: 'half of his radius', parts: 2 }, { name: 'a quarter of his radius', parts: 4 }, { name: 'an eighth of his radius', parts: 8 },
];

/**
 * Where a rider stands off a corner of the card: out of the rectangle on the corner's diagonal, along the
 * lane and across it by the same step, so far that his hurt circle reaches past the corner's point by its
 * radius over `parts` and to no other part of the lane nearer than the corner.
 */
function offCorner(c: Card, corner: { along: 0 | 1; side: 1 | -1 }, hurt: number, parts: number): Vec {
  const off = (hurt - hurt / parts) / Math.SQRT2;
  const a = corner.along === 0 ? 0 - off : c.len + off;
  const s = corner.side * (c.half + off);
  return { x: c.feet.x + c.dir.x * a - c.dir.y * s, y: c.feet.y + c.dir.y * a + c.dir.x * s };
}

/** Far from the lane, beside it and behind its feet: where a rider stands whom nothing of it is to reach. */
function aside(c: Card): Vec {
  const far = c.len + c.len;
  return { x: c.feet.x - c.dir.x * far - c.dir.y * far, y: c.feet.y - c.dir.y * far + c.dir.x * far };
}

// ---------------------------------------------------------------------------------------------------------
// The Ram and the Turnback Ram

interface Leg { name: string; heading: string; form: 'regular' | 'elite'; leg: 0 | 1; length: string }

/** The legs of the two cards, each with the name of its own length in the data. */
const LEGS: readonly Leg[] = [
  { name: 'Ram', heading: RAM, form: 'regular', leg: 0, length: 'laneLength_L' },
  { name: 'Turnback Ram, the run out', heading: TURNBACK, form: 'elite', leg: 0, length: 'laneLength_L' },
  { name: 'Turnback Ram, the run back', heading: TURNBACK, form: 'elite', leg: 1, length: 'returnLength_L' },
];

const midRange = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;

/** A body in the tell of a leg, its lane locked: the bed, the body, the card's rectangle by the data, and the hazard told. */
function atTell(l: Leg): { bed: HandBed; e: Enemy; card: Card; told: Hazard } {
  const bed = makeHandBed([charger], undefined, VIEW_OF_ONE);
  bed.rider({ x: midRange(l.heading), y: 0 });
  const e = bed.put(LAND, RAMMER, l.form, { x: 0, y: 0 });
  const k = keysOf(e);
  bed.step();
  expect(k.st, 'the first tell').toBe('tell');
  if (l.leg === 1) {
    // The rider rides aside of the run out and waits beside its end, in range for the run back
    // (charger.test.ts, the Turnback Ram's own ride).
    bed.rider({ x: num(l.heading, 'laneLength_L'), y: midRange(l.heading) });
    expect(bed.until(() => k.st === 'recover'), 'the run out ends').toBe(true);
    expect(bed.until(() => k.st === 'tell'), 'the run back is told').toBe(true);
    expect(bed.touches, 'the run out reached nobody').toEqual([]);
  }
  const len = num(l.heading, l.length);
  // The hand's own leg is the card's by that name (a body of the bed is no tougher one).
  expect(legOf(bed.state, bed.ctx, e, l.leg).len, 'the leg\'s length is the card\'s').toBe(len);
  const hazards = bed.hazardsOf(e);
  expect(hazards.length, 'one lane told').toBe(1);
  const card: Card = { feet: { x: e.pos.x, y: e.pos.y }, dir: { x: k.dx, y: k.dy }, len, half: num(l.heading, 'laneWidth_L') / 2 };
  expect(Math.hypot(card.dir.x, card.dir.y), 'the locked bearing is a unit').toBeCloseTo(1);
  return { bed, e, card, told: hazards[0]! };
}

describe.each(LEGS)('O778, $name: the lane is its card\'s rectangle, told and where it hurts (BUILD-36; GAME-PLAN-settings.md l.133)', (l) => {
  it('what is told is the card\'s rectangle itself, by the card\'s own length and width', () => {
    const { card, told } = atTell(l);
    expect(told.phase).toBe('tell');
    // Held on main: the mark carries the rectangle for the paint.
    expect(awayFrom(told.mark!.shape, rectOf(card)), 'the mark is the card\'s rectangle').toBeLessThan(ROUND);
    // Owed: the shape that is told, and that Keep a way out is asked with, is that rectangle.
    expect(told.shape.kind, 'the told shape').toBe('box');
    expect(awayFrom(told.shape, rectOf(card)), 'the told shape is the card\'s rectangle').toBeLessThan(ROUND);
  }, LANE_BOXES_LIMIT_MS);

  it('on every tick of the charge what hurts is the rectangle its mark shows', () => {
    const { bed, e, card } = atTell(l);
    const k = keysOf(e);
    bed.rider(aside(card));
    expect(bed.until(() => k.st === 'strike'), 'the charge begins').toBe(true);
    const leg = legOf(bed.state, bed.ctx, e, l.leg);
    const most = bed.ctx.ticks(leg.seconds);
    const short: string[] = [];
    let ticks = 0;
    for (let i = 0; i < most && k.st === 'strike'; i++, bed.step()) {
      const h = bed.hazardsOf(e)[0];
      if (!h) break;
      ticks += 1;
      expect(h.phase).toBe('live');
      const mark = h.mark!.shape;
      if (mark.kind !== 'box') throw new Error(`the lane's mark is a ${mark.kind}`);
      if (!(awayFrom(h.shape, mark) < ROUND)) short.push(`tick ${ticks}: a ${h.shape.kind}`);
    }
    expect(ticks, 'the charge\'s ticks').toBe(most);
    expect(short, 'the ticks on which what hurts is not the mark\'s rectangle').toEqual([]);
    expect(bed.touches, 'the rider aside is not reached').toEqual([]);
  }, LANE_BOXES_LIMIT_MS);

  it.each(CORNERS)('a rider whose hurt circle reaches into the corner $name is hurt once, at each depth of the reach', (corner) => {
    const missed: string[] = [];
    for (const reach of REACHES) {
      const { bed, e, card } = atTell(l);
      const k = keysOf(e);
      const hurt = bed.data.number('rider_hurt_radius_L');
      const place = offCorner(card, corner, hurt, reach.parts);
      // The place is one the card's rectangle reaches, by the rider's own reader of a box.
      expect(shapeTouchesRider(rectOf(card), place, place, hurt), `${reach.name}: the card's rectangle reaches the rider`).toBe(true);
      bed.rider(place);
      expect(bed.until(() => k.st === 'recover'), 'the charge ends').toBe(true);
      const got = bed.touches.map((t) => ({ attack: t.attack, class: t.class, ownerId: t.ownerId }));
      if (got.length === 0) missed.push(`${reach.name}, at (${place.x}, ${place.y})`);
      else expect(got, reach.name).toEqual([{ attack: attackOf(l.heading), class: classOf(l.heading), ownerId: e.id }]);
    }
    expect(missed, 'the reaches into the corner that the lane did not hurt').toEqual([]);
  }, LANE_BOXES_LIMIT_MS);
});

// ---------------------------------------------------------------------------------------------------------
// The Crow Sweep

/**
 * A flock of two ranks, three abreast, outside the left edge of the view, heading right on the line y = 0,
 * its lane locked (crow.test.ts, `flockAt`, written again: that file exports none): the bed, the lane's
 * hazard and the card's rectangle, from the entry edge to the far edge of the view as locked.
 */
function sweepTold(): { bed: HandBed; lane: Hazard; card: Card } {
  const bed = makeHandBed([crowSweep], undefined, VIEW_OF_ONE);
  const { state, data } = bed;
  const edge = state.view.x - state.view.w / 2;
  const far = state.view.x + state.view.w / 2;
  const out = data.number('spawn_ring_margin_L');
  for (const rank of [0, 1]) {
    for (const file of [-1, 0, 1]) {
      const probe = bed.put(LAND, CROWS, 'event', { x: 0, y: 0 });
      probe.pos = { x: edge - out - rank * probe.radius * 2, y: file * probe.radius * 2 };
      probe.prev = { ...probe.pos };
      // The heading of its spawn request (contract 3, E1), which the module writes into the body's facing.
      keysOf(probe).fx = 1;
      keysOf(probe).fy = 0;
    }
  }
  // The rider far from the lane until a test rides into it.
  bed.rider({ x: 0, y: state.view.h });
  bed.step();
  const lanes = state.hazards.filter((h) => h.own['hand'] === 'crow.band');
  expect(lanes.length, 'one lane told').toBe(1);
  return { bed, lane: lanes[0]!, card: { feet: { x: edge, y: 0 }, dir: { x: 1, y: 0 }, len: far - edge, half: num(SWEEP, 'laneWidth_L') / 2 } };
}

const bandOf = (bed: HandBed): Hazard | undefined => bed.state.hazards.find((h) => h.own['hand'] === 'crow.band');

describe('O778, Crow Sweep: the lane is its card\'s rectangle, told and where it hurts (BUILD-36; GAME-PLAN-settings.md l.133)', () => {
  it('what is told is the card\'s rectangle itself, from the entry edge to the far edge of the view, the card\'s own width', () => {
    const { lane, card } = sweepTold();
    expect(lane.phase).toBe('tell');
    // Held on main: the mark carries the rectangle for the paint.
    expect(awayFrom(lane.mark!.shape, rectOf(card)), 'the mark is the card\'s rectangle').toBeLessThan(ROUND);
    // Owed: the shape that is told, and that Keep a way out is asked with, is that rectangle.
    expect(lane.shape.kind, 'the told shape').toBe('box');
    expect(awayFrom(lane.shape, rectOf(card)), 'the told shape is the card\'s rectangle').toBeLessThan(ROUND);
  }, LANE_BOXES_LIMIT_MS);

  it('on every tick of the crossing what hurts is the rectangle its mark shows', () => {
    const { bed, lane } = sweepTold();
    const { state } = bed;
    const before = lane.liveAt - state.clock.tick - 1;
    const most = lane.endAt - lane.liveAt;
    expect(before).toBeGreaterThanOrEqual(0);
    expect(most).toBeGreaterThan(0);
    bed.step(before);
    expect(bandOf(bed)?.phase).toBe('tell');
    const short: string[] = [];
    let ticks = 0;
    bed.step(most, () => {
      const h = bandOf(bed);
      if (!h) return;
      ticks += 1;
      expect(h.phase).toBe('live');
      const mark = h.mark!.shape;
      if (mark.kind !== 'box') throw new Error(`the band's mark is a ${mark.kind}`);
      if (!(awayFrom(h.shape, mark) < ROUND)) short.push(`tick ${ticks}: a ${h.shape.kind}`);
    });
    expect(ticks, 'the crossing\'s ticks').toBeGreaterThan(0);
    expect(short, 'the ticks on which what hurts is not the mark\'s rectangle').toEqual([]);
    expect(bed.touches, 'the rider aside is not reached').toEqual([]);
  }, LANE_BOXES_LIMIT_MS);

  it.each(CORNERS)('a rider whose hurt circle reaches into the corner $name is hurt once, at each depth of the reach', (corner) => {
    const missed: string[] = [];
    for (const reach of REACHES) {
      const { bed, lane, card } = sweepTold();
      const { state } = bed;
      const hurt = bed.data.number('rider_hurt_radius_L');
      const place = offCorner(card, corner, hurt, reach.parts);
      // The place is one the card's rectangle reaches, by the rider's own reader of a box.
      expect(shapeTouchesRider(rectOf(card), place, place, hurt), `${reach.name}: the card's rectangle reaches the rider`).toBe(true);
      bed.rider(place);
      const most = lane.endAt - state.clock.tick;
      expect(most).toBeGreaterThan(0);
      bed.step(most);
      const got = bed.touches.map((t) => ({ attack: t.attack, class: t.class }));
      if (got.length === 0) missed.push(`${reach.name}, at (${place.x}, ${place.y})`);
      else expect(got, reach.name).toEqual([{ attack: attackOf(SWEEP), class: classOf(SWEEP) }]);
    }
    expect(missed, 'the reaches into the corner that the lane did not hurt').toEqual([]);
  }, LANE_BOXES_LIMIT_MS);
});
