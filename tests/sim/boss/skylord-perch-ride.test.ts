// THE SKYLORD'S PERCHES IN THE REAL FIGHTS ON THE WALLED MAPS: the count the record owed (the keeper's row
// O730: "the count of perches at a map's wall"; work/reports/boss_roles_builder.md, THE ROC BEYOND A MAP'S
// WALL, "How many are left by the ring's reach alone", UNKNOWN there).
//
// tests/sim/boss/skylord-map-wall.test.ts holds the law on a fixture whose walls the test sets itself. This
// file rides the REAL loop with every real module, on every fight of the Skylord the data lays on a walled
// map (the Walled Courtyard and the Bridge: src/sim/field/maps.ts, walledLevel), with the ring where the
// frame's own law locks it and the walls where the field writes them (contract 3, S3: state.field.bounds),
// and holds the same law on each perch as it is taken:
//  - ENEMIES-bosses.md l.435: the perch "standing 1 L inside the wall at the lane's far end, so it can always
//    be reached"; the lead's word of Dec 3, 2026, 2:49 PM MT: on the ground the Skylord stands inside the
//    map's walls, its perch that far inside the nearer wall along its lane, the ring's or the map's;
//  - the manager's BUILD-55 point 3: "a body is held by its circle", so its circle is through no wall, the
//    map's or the ring's: where the lane's own place would lay its circle over one, it stands at the nearest
//    place inside.
// And it counts: the perches, those whose lane a wall of the map cuts short of its far end (the cure of
// Dec 3 had something to do), those on a lane too short, those held by its circle at either wall.
//
// TWO RIDES. The bed's kiter (EveryTickRider), who rides where his stream takes him from the start; and the
// same kiter held in a corner of the Walled Courtyard until the fight's ring has locked, where no ring that
// holds him lies whole inside the walls (addendum 007, rule 5: the ring gives way), so that a lane's far end can
// lie beyond a wall of the map. The Bridge is wider than a ring and open along its length: it has no such
// place, and none is ridden. (A knight who is left in the corner with no hand on him is not ridden. STATED,
// by two probes of Dec 10, 2026, 9:32 and 10:24 PM MT, never committed and held by no test, LA2.6, 12,000
// ticks of fight a corner: left alone he is moved half an L from his place, deeper into the wedge between
// the ring's wall and the map's corner, and the Swoop is told once in one corner and never in the next, a
// rest in the air in its place; held on his place on every tick he is dived at 22 to 24 times a corner.
// STATED, by a reading of skylord.ts: in the wedge the Swoop's check finds him no way out and the card's
// own ladder takes its place, l.144 the plain attack and l.145 the rest. No fault is named; the kiter is
// the ride.)
//
// Every distance to a wall is the test's own reading, written apart from the role's. No number of the game
// is typed here: the kit's length is read from the role's kit by name.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { SKYLORD_KEY, skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Bounds, LevelId } from '../../../src/sim/contract/index';
import { WALLED_COURTYARD, shapeOfLevel, walledLevel } from '../../../src/sim/field/maps';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

type P = { x: number; y: number };
type Lane = { x0: number; y0: number; x1: number; y1: number; length: number };
/** A hair: the sums of a place along a lane, no number of the game. */
const EPS = 1e-9;
/** Two places are one: the sums of a place held by a circle, no number of the game. */
const NEAR = 1e-6;

/** How far a place is beyond the map's walls: nothing or less inside them. */
function beyond(b: Bounds, p: P): number {
  return Math.max(
    b.x0 === null ? -Infinity : b.x0 - p.x,
    b.x1 === null ? -Infinity : p.x - b.x1,
    b.y0 === null ? -Infinity : b.y0 - p.y,
    b.y1 === null ? -Infinity : p.y - b.y1,
  );
}

/** The part of a lane inside the map's walls, from `from` to `to` along it (the test's own arithmetic); `to` below `from`: none. */
function partInside(b: Bounds, lane: Lane): { from: number; to: number } {
  const u = { x: (lane.x1 - lane.x0) / lane.length, y: (lane.y1 - lane.y0) / lane.length };
  let from = 0;
  let to = lane.length;
  const cut = (edge: number | null, p0: number, d: number, lower: boolean): void => {
    if (edge === null) return;
    if (d === 0) {
      if (lower ? p0 < edge : p0 > edge) to = -1;
      return;
    }
    const s = (edge - p0) / d;
    if ((d > 0) === lower) from = Math.max(from, s);
    else to = Math.min(to, s);
  };
  cut(b.x0, lane.x0, u.x, true);
  cut(b.x1, lane.x0, u.x, false);
  cut(b.y0, lane.y0, u.y, true);
  cut(b.y1, lane.y0, u.y, false);
  return { from, to };
}

/** The lane's own place for the perch, `inside` from the nearer wall at its far end, before it is held by its circle. */
function perchPlace(part: { from: number; to: number }, lane: Lane, inside: number): P {
  const mid = (part.from + part.to) / 2;
  const along = part.to > part.from ? Math.max(part.to - inside, mid) : lane.length;
  const s = Math.min(Math.max(lane.length - inside, lane.length / 2), Math.max(Math.min(inside, lane.length / 2), along));
  return { x: lane.x0 + ((lane.x1 - lane.x0) / lane.length) * s, y: lane.y0 + ((lane.y1 - lane.y0) / lane.length) * s };
}

/** A fight of the Skylord on a walled map, as the data lays it. */
interface Where {
  level: LevelId;
  land: number;
  number: number;
  fight: number;
  strong: boolean;
}

/** Every fight of the Skylord the data lays on a level whose map has a wall, in the data's order. */
const WALLED: Where[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    if (!walledLevel(lv.level)) continue;
    lv.fights.forEach((f, at) => {
      if (f.role === 'Skylord') WALLED.push({ level: `LA${land.number}.${lv.level}`, land: land.number, number: lv.level, fight: at, strong: f.strongerForm });
    });
  }
}
/** Of them: those in a Walled Courtyard, the one walled map with a corner. */
const COURTS = WALLED.filter((w) => shapeOfLevel(w.number) === WALLED_COURTYARD);

/** The corners of a map walled on all four sides, by the signs of the way to each from its middle. */
const CORNERS: readonly (readonly [number, number])[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

/**
 * How many perches a ride sees before it ends: a number of the file's own, no number of the game. Its
 * ground: a loop of the kit holds two dives and the stronger form's three, so this is a handful of loops,
 * and a ride of it is a second or two of the machine.
 */
const PERCHES_A_RIDE = 16;

/** What a ride saw. */
interface Seen {
  /** Ticks of the fight, and those on which it stood on the ground. */
  ticks: number;
  ground: number;
  /** The farthest its circle's edge stood beyond a wall of the map on a tick of the fight (nothing or less: inside). */
  edge: number;
  /** How far the ring's wall reached beyond a wall of the map, at its farthest (nothing or less: the ring lies inside). */
  ringOut: number;
  /** Perches taken. */
  perches: number;
  /** Of them: a wall of the map cut the lane short of its far end, so the map's wall was the nearer wall. */
  byMapWall: number;
  /** Of them: the lane's part inside every wall was too short for the kit's length from both ends. */
  short: number;
  /** Of them: its circle stood against a wall of the map; against the ring's wall. */
  heldByMap: number;
  heldByRing: number;
  /** Of them: a perch the land's own card set (a lane cut at a fallen block, a crash): not the kit's line, counted apart. */
  cards: number;
  /** Of the perches no wall of the map held: how far the body stood from the place the test reads for it, at the most. */
  miss: number;
}

/**
 * One ridden fight, the knight kept alive, from the tick before the fight is called to so many perches, the
 * kill or a level's length of fight (tests/sim/boss/warlord-guards-keep.test.ts, rideIn: the same door into
 * a fight of the data). `corner`: nothing, the bed's kiter rides from the start's own place; a corner of
 * the map, the knight is held there from the tick before the fight is called until its ring has locked, his
 * circle clear of both walls by his own radius, and the kiter rides on from there, inside that ring.
 */
function ride(where: Where, seed: number, corner: readonly [number, number] | null): Seen {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const inside = skylordKit(data, where.land).insideL;
  const knight = data.number('rider_body_radius_L');
  const seen: Seen = { ticks: 0, ground: 0, edge: -Infinity, ringOut: -Infinity, perches: 0, byMapWall: 0, short: 0, heldByMap: 0, heldByRing: 0, cards: 0, miss: 0 };
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  let was = { phase: '', attack: '', stop: -1 };
  let set = corner === null;
  for (let steps = 0; state.run.end === null && seen.ticks < cap && steps < 4 * cap && seen.perches < PERCHES_A_RIDE; steps++) {
    state.rider.hp = state.rider.maxHp;
    const walls = state.field.bounds ?? null;
    if (!set && walls !== null && walls.x0 !== null && walls.x1 !== null && walls.y0 !== null && walls.y1 !== null) {
      // The corner: his circle clear of each wall by his own radius.
      const off = knight + knight;
      state.rider.pos.x = corner![0] < 0 ? walls.x0 + off : walls.x1 - off;
      state.rider.pos.y = corner![1] < 0 ? walls.y0 + off : walls.y1 - off;
      // He is held there until the ring has locked about him: from then the kiter rides on.
      set = state.boss !== null && state.boss.fight === where.fight && state.boss.stage === 'fight';
    }
    const tick = state.clock.tick;
    const events = sim.step(rider.inputs(state)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) break;
    const fight = state.boss;
    if (fight === null || fight.fight !== where.fight || fight.stage !== 'fight' || fight.own[SKYLORD_KEY] === undefined) continue;
    if (state.clock.tick === tick) continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId);
    const ring = fight.ring;
    const bounds = state.field.bounds ?? null;
    if (body === undefined || ring === null || bounds === null) continue;
    seen.ticks += 1;
    const own = skylordOwn(fight);
    const pos = { x: body.pos.x, y: body.pos.y };
    const radius = body.radius;
    seen.edge = Math.max(seen.edge, beyond(bounds, pos) + radius);
    seen.ringOut = Math.max(seen.ringOut, beyond(bounds, { x: ring.x - ring.r, y: ring.y }), beyond(bounds, { x: ring.x + ring.r, y: ring.y }), beyond(bounds, { x: ring.x, y: ring.y - ring.r }), beyond(bounds, { x: ring.x, y: ring.y + ring.r }));
    if (own.air === 'ground') seen.ground += 1;
    const dived = was.phase === 'strike' && (was.attack === 'swoop' || was.attack === 'cross');
    if (dived && own.phase === 'perch') {
      seen.perches += 1;
      const lane = own.lane;
      const what = `${where.level}, seed ${seed}${corner === null ? '' : `, the corner (${corner[0]}, ${corner[1]})`}, tick ${state.clock.tick}`;
      if (own.crashed || was.stop >= 0) {
        seen.cards += 1;
      } else {
        const part = partInside(bounds, lane);
        if (part.to < lane.length - EPS) seen.byMapWall += 1;
        if (part.to - part.from < inside * 2 - EPS) seen.short += 1;
        // The lane's own place, the kit's length inside the nearer wall along it.
        const want = perchPlace(part, lane, inside);
        // Held by its circle inside the ring's wall: the nearest place inside, toward the ring's middle.
        const reach = Math.hypot(want.x - ring.x, want.y - ring.y);
        const most = ring.r - radius;
        const inRing = reach > most + EPS;
        const held = inRing ? { x: ring.x + ((want.x - ring.x) / reach) * most, y: ring.y + ((want.y - ring.y) / reach) * most } : want;
        if (inRing) seen.heldByRing += 1;
        const off = Math.hypot(pos.x - held.x, pos.y - held.y);
        if (beyond(bounds, held) + radius > EPS) {
          // Its circle would lie over a wall of the map there: held inside, off that place by no more than its radius along each wall.
          seen.heldByMap += 1;
          expect(Math.abs(pos.x - held.x), `${what}: a perch held by a wall of the map is off its place by no more than its radius`).toBeLessThanOrEqual(radius + NEAR);
          expect(Math.abs(pos.y - held.y), `${what}: a perch held by a wall of the map is off its place by no more than its radius`).toBeLessThanOrEqual(radius + NEAR);
        } else {
          seen.miss = Math.max(seen.miss, off);
          expect(off, `${what}: the perch stands the kit's length inside the nearer wall along its lane, the ring's or the map's (its lane's part inside the map from ${part.from} to ${part.to} of ${lane.length}), held inside the ring by its circle`).toBeLessThanOrEqual(NEAR);
        }
      }
    }
    was = { phase: own.phase, attack: own.attack, stop: own.stop };
  }
  return seen;
}

/** The counts of the whole file, a ride a line; printed by its last test. */
const LINES: string[] = [];
type Sum = { rides: number; perches: number; byMapWall: number; short: number; heldByMap: number; heldByRing: number; cards: number; ringOut: number };
const none = (): Sum => ({ rides: 0, perches: 0, byMapWall: 0, short: 0, heldByMap: 0, heldByRing: 0, cards: 0, ringOut: 0 });
const KITER = none();
const CORNER = none();

function count(sum: Sum, what: string, seen: Seen): void {
  expect(seen.ticks, `${what}: the fight was ridden`).toBeGreaterThan(0);
  expect(seen.perches, `${what}: it perched`).toBeGreaterThan(0);
  expect(seen.edge, `${what}: its circle's edge beyond a wall of the map`).toBeLessThanOrEqual(NEAR);
  sum.rides += 1;
  sum.perches += seen.perches;
  sum.byMapWall += seen.byMapWall;
  sum.short += seen.short;
  sum.heldByMap += seen.heldByMap;
  sum.heldByRing += seen.heldByRing;
  sum.cards += seen.cards;
  if (seen.ringOut > EPS) sum.ringOut += 1;
  LINES.push(`${what}: ${seen.ticks} ticks; the ring ${seen.ringOut > EPS ? `${seen.ringOut.toFixed(3)} L beyond a wall` : 'inside the walls'}; ${seen.perches} perches, ${seen.byMapWall} at a wall of the map, ${seen.short} short, ${seen.heldByMap} held by the map's wall, ${seen.heldByRing} by the ring's, ${seen.cards} the land's card's`);
}

const said = (sum: Sum): string => `${sum.rides} rides; the ring reached beyond a wall of the map in ${sum.ringOut}; ${sum.perches} perches, ${sum.byMapWall} of them at a wall of the map, ${sum.short} on a lane too short, ${sum.heldByMap} held by its circle at a wall of the map, ${sum.heldByRing} at the ring's, ${sum.cards} set by a land's card`;

describe('the Skylord\'s perches in the real fights on the walled maps (ENEMIES-bosses.md l.435; the keeper\'s row O730)', () => {
  it('the data lays fights of the Skylord on walled maps, a Walled Courtyard among them and a walled map that is none', () => {
    expect(COURTS.length).toBeGreaterThan(0);
    expect(WALLED.length).toBeGreaterThan(COURTS.length);
  });

  for (const where of WALLED) {
    it(`THE BED'S KITER, ${where.level}, fight ${where.fight}${where.strong ? ', stronger form' : ''}: its circle is through no wall of the map on any tick, and every perch on the kit's line stands the kit's length inside the nearer wall along its lane, held inside the walls by its circle`, () => {
      for (const seed of BED_SEEDS) count(KITER, `the kiter, ${where.level}, seed ${seed}`, ride(where, seed, null));
    });
  }

  for (const where of COURTS) {
    it(`THE KITER FROM A CORNER, ${where.level}, fight ${where.fight}${where.strong ? ', stronger form' : ''}: the same, from each corner of the Courtyard`, () => {
      for (const corner of CORNERS) count(CORNER, `a corner (${corner[0]}, ${corner[1]}), ${where.level}, seed ${BED_SEEDS[0]}`, ride(where, BED_SEEDS[0], corner));
    });
  }

  it('THE COUNT, printed: the perches of every ride, and those at a wall of the map', () => {
    // The rides before this test filled the lines: it stands last in the file and reads them.
    console.log(`THE SKYLORD'S PERCHES ON THE WALLED MAPS (at most ${PERCHES_A_RIDE} a ride)\nTHE BED'S KITER: ${said(KITER)}\nTHE KITER FROM A CORNER OF THE COURTYARD: ${said(CORNER)}\n${LINES.join('\n')}`);
    expect(KITER.rides).toBe(WALLED.length * BED_SEEDS.length);
    expect(CORNER.rides).toBe(COURTS.length * CORNERS.length);
    // What gives the count its weight: a ring locked about a knight in a corner reaches beyond the map's
    // walls in every such ride, and there a wall of the map is the nearer one at a lane's end.
    expect(CORNER.ringOut, 'a ring locked in a corner reaches beyond a wall of the map').toBe(CORNER.rides);
    expect(CORNER.byMapWall, 'perches at a wall of the map, from the corners').toBeGreaterThan(0);
    expect(KITER.perches, 'perches of the bed\'s kiter').toBeGreaterThan(0);
  });
});
