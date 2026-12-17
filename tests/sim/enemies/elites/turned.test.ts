// THE GROUND HAS NO FAVOURED PLACE AND NO FAVOURED BEARING. Every bed of this folder lays its elite on the
// ground's origin and, but for a few, its rider on the ground's x. Seven sweeps of small changes over the hand
// (work/reports/elites_builder.md, ELITES 83 to 90) left one kind standing above the rest: a sign or a factor
// on the y part of a place, or on the body's own place, which such a bed reads beside a 0. This file asks the
// kind whole: each of the 32 cards is ridden once as the beds lay it and once more with the SAME lay moved off
// the origin and turned, and on every tick the second ride must be the first one's, moved and turned: the
// body's place, pace, facing and act, every other body, every hazard's shape and its line on the ground, and
// at the end every beat's place.
//
// Two turns. A quarter turn, which every card must bear. And a turn off both axes (the 3-4-5 triangle's, so
// that its cosine and its sine differ), which every card must bear but the Judicator's two: his March goes
// "along the chosen cardinal axis" of "the four terrace cardinal axes (North, South, East or West)" and his
// Cross points "strictly North, South, East and West" (game-plan/ENEMIES-elites.md l.507, l.508, l.519), so
// the ground's own axes are in his cards by the plan's word, and a quarter turn is the one they bear. His
// Cross lays its four arms in the ground's order, not the lock's: its hazards are matched as a set.
//
// THE RIDER STANDS A LITTLE INSIDE where the beds have him (`INSIDE`, a part in 1,024 nearer the body), in
// both rides alike. Many plays stand him exactly ON a card's far range, and one (the Rush) ends the body
// exactly on him: there the rounding of a moved, turned place would answer for the rule (a length a hair past
// its edge; a facing read off a gap no wider than the rounding). A part in 2^20 was tried first and was too
// little for the Rush: the Finish's bearing, read off that gap, stood apart by 1e-9. The part is far wider
// than a rounding and narrower than any length of the game.
//
// WHAT IS TOLD: with a rider no mark hurts, the beats the body sent; with the real rider, the hits that landed
// on him (the bed takes the tick's events for him, so the beats are not kept there).
//
// Every length and time is the data's, read by its name. The bed's view is 1 by name (./bed), and its window
// is moved with the lay.
import { describe, expect, it, vi } from 'vitest';
import type { HazardShape, Vec } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { beatsOf, makeEliteBed, PLAYS, start } from './bed';
import type { Play } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A test of this file rides beds made of the data's views: the rule's least for one that reads a carried file. */
const LIMIT_MS = 60_000;
/** How near two numbers made by different sums must lie: no number of the game. */
const NEAR = 1e-9;
/** The rider's place, scaled: a little inside where the bed has him (see the head). No number of the game. */
const INSIDE = 1 - 2 ** -10;

/** A lay of the ground: a place `p` of the bed's own lay stands at `o + (a p.x + b p.y, c p.x + d p.y)`. */
interface Lay { name: string; a: number; b: number; c: number; d: number; o: Vec }
const place = (l: Lay, p: Vec): Vec => ({ x: l.o.x + l.a * p.x + l.b * p.y, y: l.o.y + l.c * p.x + l.d * p.y });
const turned = (l: Lay, v: Vec): Vec => ({ x: l.a * v.x + l.b * v.y, y: l.c * v.x + l.d * v.y });
const AS_LAID: Lay = { name: 'as the bed lays it', a: 1, b: 0, c: 0, d: 1, o: { x: 0, y: 0 } };

/** What is said of one thing on one tick: words that must be the same, numbers that must be near. */
interface Told { what: string; at: number[] }

/** A shape's numbers on the ground, under a lay. */
function shapeOf(l: Lay, s: HazardShape): number[] {
  switch (s.kind) {
    case 'circle': { const p = place(l, s); return [p.x, p.y, s.r]; }
    case 'ring': { const p = place(l, s); return [p.x, p.y, s.rInner, s.rOuter]; }
    case 'sector': { const p = place(l, s); const d = turned(l, { x: Math.cos(s.dir), y: Math.sin(s.dir) }); return [p.x, p.y, s.rInner, s.rOuter, d.x, d.y, s.halfAngle]; }
    case 'capsule': { const p = place(l, { x: s.x0, y: s.y0 }); const q = place(l, { x: s.x1, y: s.y1 }); return [p.x, p.y, q.x, q.y, s.r]; }
    case 'box': { const p = place(l, s); const h = turned(l, { x: s.hx, y: s.hy }); return [p.x, p.y, h.x, h.y, s.w]; }
    case 'holed': return [...shapeOf(l, s.of), ...shapeOf(l, s.hole)];
  }
}

interface Ride { ticks: { body: Told[]; hazards: Told[] }[]; beats: Told[]; hits: Told[] }

/**
 * One ride of a play on a lay, told in the words of a second lay (`as`): the card to its end, then every card
 * of the body free, for the sum of its cards' cooldowns again (the band, a next cast, what lies on).
 */
function ride(play: Play, veteran: boolean, takes: boolean, lay: Lay, as: Lay): Ride {
  const n = (key: string): number => eliteNumber(play.heading, key);
  const bed = makeEliteBed(play.heading.slice(play.heading.indexOf(',') + 1).trim(), takes, veteran);
  const spot = play.rider(n);
  bed.rider(spot.x * INSIDE, spot.y * INSIDE);
  play.setup?.(bed, n);
  // The lay: every body, the rider with the way he rode, the body's facing, the window.
  for (const o of bed.state.enemies) {
    o.pos = place(lay, o.pos);
    o.prev = place(lay, o.prev);
  }
  const rider = bed.state.rider;
  rider.pos = place(lay, rider.pos);
  rider.prev = place(lay, rider.prev);
  rider.vel = turned(lay, rider.vel);
  rider.dir = turned(lay, rider.dir);
  const k = bed.keys();
  const faced = turned(lay, { x: k.fx, y: k.fy });
  k.fx = faced.x;
  k.fy = faced.y;
  bed.state.view.x += lay.o.x;
  bed.state.view.y += lay.o.y;

  const out: Ride = { ticks: [], beats: [], hits: [] };
  const tell = (): void => {
    const keys = bed.keys();
    const act = bed.e.act;
    const body: Told[] = [
      { what: `says ${String(bed.says)}, card ${bed.bag().card}, act ${bed.bag().act}, state ${bed.bag().st}`, at: [] },
      { what: 'the body\'s place', at: Object.values(place(as, bed.e.pos)) },
      { what: 'the body\'s pace', at: Object.values(turned(as, bed.e.vel)) },
      { what: 'the body\'s facing', at: Object.values(turned(as, { x: keys.fx, y: keys.fy })) },
      { what: `the body's act ${act ? `${act.state} of ${act.card}` : 'none'}`, at: act ? Object.values(turned(as, act.dir)) : [] },
      ...bed.state.enemies.filter((o) => o !== bed.e).map((o) => ({ what: `another body, gone ${o.gone}`, at: Object.values(place(as, o.pos)) })),
    ];
    const hazards: Told[] = bed.state.hazards.map((h) => ({
      what: `a hazard of ${h.attack}, ${h.phase}, live at ${h.liveAt}, ended at ${h.endAt}, ${h.shape.kind}${h.mark ? `, its line a ${h.mark.shape.kind}` : ''}`,
      at: [...shapeOf(as, h.shape), ...(h.mark ? shapeOf(as, h.mark.shape) : [])],
    }));
    out.ticks.push({ body, hazards });
  };
  const at = start(bed, play.heading);
  tell();
  // A loop of this file has a bound: twice the sum of the cooldowns for the card, once more for what follows.
  const after = bed.cards.reduce((sum, c) => sum + c.cooldown, 0);
  let left = after + after;
  while (bed.bag().card === at && left-- > 0) {
    bed.step();
    tell();
  }
  expect(bed.bag().card, `${play.heading} ended within twice the sum of the cooldowns`).not.toBe(at);
  const tick = bed.state.clock.tick;
  bed.bag().cds = bed.bag().cds.map((c) => Math.min(c, tick));
  bed.step(after, tell);
  out.beats = beatsOf(bed).map((b) => ({ what: `the ${b.beat} of ${b.attack}`, at: Object.values(place(as, b.pos)) }));
  out.hits = bed.hits.map((h) => ({ what: `a ${h.class} of ${h.attack} on tick ${h.tick}`, at: [] }));
  return out;
}

const near = (a: Told, b: Told): boolean => a.what === b.what && a.at.length === b.at.length && a.at.every((x, i) => Math.abs(x - b.at[i]!) <= NEAR);
const show = (t: Told | undefined): string => (t ? `${t.what} [${t.at.map((x) => x.toFixed(9)).join(', ')}]` : 'nothing');

/** The first thing the two rides tell apart, or null. `asSet`: a tick's hazards are matched whatever their order. */
function firstApart(a: Ride, b: Ride, asSet: boolean): string | null {
  const inOrder = (x: Told[], y: Told[], where: string): string | null => {
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      if (!x[i] || !y[i] || !near(x[i]!, y[i]!)) return `${where}: as laid, ${show(x[i])}; moved and turned, ${show(y[i])}`;
    }
    return null;
  };
  const asOne = (x: Told[], y: Told[], where: string): string | null => {
    const open = [...y];
    for (const h of x) {
      const i = open.findIndex((o) => near(h, o));
      if (i < 0) return `${where}: as laid, ${show(h)}; moved and turned, none like it`;
      open.splice(i, 1);
    }
    return open.length > 0 ? `${where}: moved and turned, ${show(open[0])}; as laid, none like it` : null;
  };
  const same = asSet ? asOne : inOrder;
  for (let t = 0; t < Math.max(a.ticks.length, b.ticks.length); t++) {
    const x = a.ticks[t];
    const y = b.ticks[t];
    if (!x || !y) return `tick ${t}: one ride is over`;
    const apart = inOrder(x.body, y.body, `tick ${t}`) ?? same(x.hazards, y.hazards, `tick ${t}`);
    if (apart) return apart;
  }
  return same(a.beats, b.beats, 'the beats') ?? inOrder(a.hits, b.hits, 'the hits');
}

const probe = makeEliteBed('Houndmaster');
const size = probe.data.number('enemy_elite_body_radius_L');
/** A place off both axes, by the body's own size: no bed of this folder lays a body there. */
const OFF: Vec = { x: size + size, y: size + size + size };
const QUARTER: Lay = { name: 'moved off the origin and turned a quarter', a: 0, b: -1, c: 1, d: 0, o: OFF };
const OFF_BOTH: Lay = { name: 'moved off the origin and turned off both axes', a: 3 / 5, b: -4 / 5, c: 4 / 5, d: 3 / 5, o: OFF };
/** The cards whose lines name the ground's own axes (ENEMIES-elites.md l.507, l.519). */
const OF_THE_GROUND = ['Cardinal Bastion March, Judicator of the Gate', 'Judgement Halberd-Cross, Judicator of the Gate'];
/**
 * The cards that land no hit on the rider where PLAYS has him (the mapper's row O4165; a ride of Dec 14, 2026,
 * 11:00 PM MT measured these seven and no other). Five are cards of no damage: their own tests name no place
 * they hurt (ironclad-captain, houndmaster, alpha-dire-wolf, coven-mire-witch, blizzard-caller; ./bed prove, "a
 * card of no damage lays neutral marks only"). The Countess's two hurt beside him: her Ring-Volley's test names
 * his place a miss (armillary-countess.test.ts, "round an open arch on the rider"), and her Snare's disk lies
 * ahead of her. The list is held both ways below: a card of it that lands a hit turns the file red, and so does
 * a card off it that lands none.
 */
const UNSTRUCK = [
  'Shield-Wall Rally, Ironclad Captain',
  'Kennel Call, Houndmaster',
  'Pack Snarl, Alpha Dire Wolf',
  'Drowned Toll, Coven Mire-Witch',
  'Drift Summon, Blizzard Caller',
  'Fairy Ring Snare, Armillary Countess',
  'Armillary Ring-Volley, Armillary Countess',
];
/** The body laid plain with a rider no mark hurts, and a veteran with a rider every mark lands on. */
const BODIES: [string, boolean, boolean][] = [['plain', false, false], ['a veteran, the rider struck', true, true]];

describe('the ground has no favoured place and no favoured bearing', () => {
  it('the two lays are turns: each keeps every length', () => {
    for (const l of [QUARTER, OFF_BOTH]) {
      expect(l.a * l.a + l.c * l.c).toBeCloseTo(1);
      expect(l.b * l.b + l.d * l.d).toBeCloseTo(1);
      expect(l.a * l.b + l.c * l.d).toBeCloseTo(0);
      expect(l.a * l.d - l.b * l.c).toBeCloseTo(1);
    }
    expect(OFF_BOTH.a).not.toBeCloseTo(OFF_BOTH.c);
    expect(PLAYS.map((p) => p.heading)).toEqual(expect.arrayContaining(OF_THE_GROUND));
  });

  describe.each(BODIES)('%s', (_name, veteran, takes) => {
    it.each(PLAYS.map((p) => [p.heading, p] as const))('%s: moved off the origin and turned a quarter, the ride is the same ride', (heading, play) => {
      const told = ride(play, veteran, takes, AS_LAID, QUARTER);
      expect(takes && told.hits.length > 0, 'the real rider is struck by every card but those that leave him unstruck where he stands').toBe(takes && !UNSTRUCK.includes(heading));
      expect(takes ? told.beats.length : told.hits.length, 'the beats of a rider no mark hurts, the hits of one they land on').toBe(0);
      expect(takes || told.beats.length > 0, 'beside a rider no mark hurts, the card\'s beats are kept').toBe(true);
      expect(firstApart(told, ride(play, veteran, takes, QUARTER, AS_LAID), OF_THE_GROUND.includes(heading))).toBeNull();
    }, LIMIT_MS);

    it.each(PLAYS.filter((p) => !OF_THE_GROUND.includes(p.heading)).map((p) => [p.heading, p] as const))('%s: moved off the origin and turned off both axes, the ride is the same ride', (_heading, play) => {
      expect(firstApart(ride(play, veteran, takes, AS_LAID, OFF_BOTH), ride(play, veteran, takes, OFF_BOTH, AS_LAID), false)).toBeNull();
    }, LIMIT_MS);
  });
});
