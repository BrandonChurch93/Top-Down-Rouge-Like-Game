// WHERE THE RUNNER'S HELPERS STAND WHEN ITS RING REACHES PAST A WALL OF THE MAP, ON THE REAL LOOP (the keeper's
// row O416, "where the Runner's helpers enter when the ring gives way past a map's wall"; the lead's ruling of
// Dec 10, 2026, 3:24 PM MT, his fr8r177: "O416: (a) stands as built; you write the one test in tests/sim/boss").
//
// What is built. The Runner lets its helpers loose "through the ring wall at the two ends of the line through
// the rider" (src/sim/boss/runner.ts, flanks; game-plan/ENEMIES-behaviours.md l.546, and ENEMIES-bosses.md
// l.107, "through the ring wall or on an entry mark"): that place is reckoned on the ring's wall alone and
// reads no bound of the map, and tests/sim/boss/runner.test.ts holds each helper ON the ring wall, on a
// fixture whose enemies are the contract's stub. On a walled map a ring locked by a wall reaches past it
// (the frame's slide keeps the knight inside the ring, not the ring inside the map), so a helper can be ASKED
// at a place beyond the wall. In the game the enemies' own module makes the body: "A ground body is born
// clear of every solid" (src/sim/enemies/index.ts, spawn: the field's freePlace, the walls of the map being
// solids of the field), and it holds every body of its own inside the bounds at the end of its move
// (heldByBounds). No test of main held the two together.
//
// Here they ride together: the real loop, buildModules and no stub, the first Runner's fight of the data on
// its own level (a field with four walls: the test says so and stops where it is not), the knight stood at
// the middle of each wall and in each corner until the ring locks, then standing, kept alive. The one thing
// of the test's own in the registry is a note taken at the door of enemies.spawn: the place each helper was
// asked at, and the place it was born at. It changes nothing of what is spawned.
//   - THE CASE IS MET (and it is the red control of the measure): of the helpers asked, some were asked at a
//     place where a body of that radius would cross a wall of the map, and the measure says so of that place.
//   - AS BUILT: every helper is born with its whole body inside the walls, and on no step of the ride, from
//     its birth to its end, does a helper's body cross a wall.
// The plan: game-plan/BALANCE-feel.md l.304 (the Courtyard's four walls); ENEMIES-behaviours.md l.25 ("Walled
// Courtyard and Bridge have solid boundary walls"). No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Bounds, Modules, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, data, start } from '../integration/bed';
import { NEAR, fightOf } from './role-helpers';

// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1: at least 240,000 for a test that rides the real loop). No number of the game.
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const SEED = BED_SEEDS[0];
/** How many times the helpers are let loose before a ride is ended: a count of the test's looking, no number of the game. */
const LOOSINGS = 2;
/** Half: the middle of a wall, and the share of the level's length a ride may last (the guard of tests/sim/boss/warlord-la8-place-ride.test.ts). */
const HALF = 1 / 2;

/** The room a round body at `p` has to the nearest wall of the map: nothing where it touches, less where it crosses. Infinity where the map has no wall. */
function room(b: Bounds, p: Vec, radius: number): number {
  let least = Infinity;
  if (b.x0 !== null) least = Math.min(least, p.x - radius - b.x0);
  if (b.x1 !== null) least = Math.min(least, b.x1 - radius - p.x);
  if (b.y0 !== null) least = Math.min(least, p.y - radius - b.y0);
  if (b.y1 !== null) least = Math.min(least, b.y1 - radius - p.y);
  return least;
}

type Helper = { id: number; radius: number; asked: Vec; born: Vec; tick: number };
type Seen = {
  at: string;
  /** The ring locked, and the least room its own wall had to a wall of the map at the lock (less than nothing: it reaches past). */
  locked: boolean;
  ringRoom: number;
  helpers: Helper[];
  /** The least room a helper's body had to a wall on any step of the ride, and where. */
  least: number;
  leastAt: string;
  /** The steps on which a helper stood. */
  steps: number;
};

/** The places the knight is stood at: the middle of each wall and each corner, his own body's width inside. */
function places(b: Bounds, body: number): { at: string; pos: Vec }[] {
  const x = [b.x0! + body, b.x0! + (b.x1! - b.x0!) * HALF, b.x1! - body];
  const y = [b.y0! + body, b.y0! + (b.y1! - b.y0!) * HALF, b.y1! - body];
  const out: { at: string; pos: Vec }[] = [];
  for (let i = 0; i < x.length; i++) {
    for (let j = 0; j < y.length; j++) {
      // the middle of the map is no wall
      if (i === 1 && j === 1) continue;
      out.push({ at: `${['west', 'middle', 'east'][i]} ${['north', 'middle', 'south'][j]}`, pos: { x: x[i]!, y: y[j]! } });
    }
  }
  return out;
}

const WHERE = fightOf('Runner', false);
const ROW = data.level(WHERE.level);

/** The walls of the level's field, as its own state says them. */
function wallsOf(): Bounds | null {
  return createSim({ ...start, level: WHERE.level, firstRun: false }, SEED, 'computer', buildModules()).state.field.bounds ?? null;
}

function ride(at: string, stand: Vec): Seen {
  const real = buildModules();
  const helpers: Helper[] = [];
  // The note at the door of enemies.spawn: what was asked and what was made. Nothing of the call is changed.
  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      spawn(state, ctx, request) {
        const e = real.enemies.spawn.call(real.enemies, state, ctx, request);
        if (request.form === 'helper') helpers.push({ id: e.id, radius: e.radius, asked: { x: request.pos.x, y: request.pos.y }, born: { x: e.pos.x, y: e.pos.y }, tick: state.clock.tick });
        return e;
      },
    },
  };
  const sim = createSim({ ...start, level: WHERE.level, firstRun: false }, SEED, 'computer', modules);
  const state = sim.state;
  const who = WHERE.fight;
  state.fightsDone = ROW.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(ROW.fights[who]!.atS) - 1;
  const b = state.field.bounds!;
  const cap = ticksOf(ROW.lengthS) * HALF;
  const seen: Seen = { at, locked: false, ringRoom: Infinity, helpers, least: Infinity, leastAt: '', steps: 0 };
  const loosings = new Set<number>();
  for (let steps = 0, ridden = 0; state.run.end === null && ridden < cap && steps < 4 * cap && loosings.size <= LOOSINGS; steps++) {
    state.rider.hp = state.rider.maxHp;
    const fightBefore = state.boss;
    // He is stood at the wall until the ring locks; from then on he is left where the fight puts him.
    if (fightBefore === null || fightBefore.stage !== 'fight') state.rider.pos = { x: stand.x, y: stand.y };
    const tick = state.clock.tick;
    sim.step([]);
    if (state.clock.tick === tick) continue;
    ridden += 1;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight') {
      if (seen.locked) break;
      continue;
    }
    if (!seen.locked && fight.ring !== null) {
      seen.locked = true;
      // the ring's own wall against the walls of the map: its middle's room less its radius
      seen.ringRoom = room(b, fight.ring, fight.ring.r);
    }
    let stood = false;
    for (const e of state.enemies) {
      if (e.form !== 'helper' || e.gone) continue;
      stood = true;
      const r = room(b, e.pos, e.radius);
      if (r < seen.least) {
        seen.least = r;
        seen.leastAt = `helper ${e.id} at tick ${state.clock.tick}`;
      }
    }
    if (stood) seen.steps += 1;
    for (const h of helpers) loosings.add(h.tick);
  }
  return seen;
}

describe('the Runner\'s helpers on a walled map, on the real loop: asked through the ring\'s wall, born and held inside the walls of the map (O416)', () => {
  const walls = wallsOf();
  const walled = walls !== null && walls.x0 !== null && walls.x1 !== null && walls.y0 !== null && walls.y1 !== null;

  it('the first Runner\'s fight of the data is on a field with a wall on each of its four sides', () => {
    expect(walled, `${WHERE.level}: the field's bounds are ${JSON.stringify(walls)}`).toBe(true);
  });

  it('the knight stood at each wall and in each corner: the ring locks, helpers are let loose, some are ASKED at a place where their body would cross a wall of the map (the case is met, and the measure can say no), and every one is BORN inside the walls and crosses none on any step of the ride', () => {
    expect(walled).toBe(true);
    const b = walls!;
    const all = places(b, data.number('rider_body_radius_L')).map((p) => ride(p.at, p.pos));
    const helpers = all.flatMap((s) => s.helpers);
    const askedPast = helpers.filter((h) => room(b, h.asked, h.radius) < -NEAR);
    const middlePast = helpers.filter((h) => room(b, h.asked, 0) < -NEAR);
    const moved = helpers.filter((h) => Math.hypot(h.born.x - h.asked.x, h.born.y - h.asked.y) > NEAR);
    const bornPast = helpers.filter((h) => room(b, h.born, h.radius) < -NEAR);
    const farthest = Math.max(0, ...helpers.map((h) => -room(b, h.asked, 0)));
    const least = all.reduce((a, s) => (s.least < a.least ? s : a));
    console.log(
      `THE RUNNER'S HELPERS AND THE WALLS OF THE MAP, ${WHERE.level} fight ${WHERE.fight}, seed ${SEED}, the real loop: ${all.length} rides, ${all.filter((s) => s.locked).length} locked, ` +
      `${all.filter((s) => s.ringRoom < -NEAR).length} rings reach past a wall; ${helpers.length} helpers asked, ${askedPast.length} where the body would cross a wall, ${middlePast.length} with the middle beyond it ` +
      `(the farthest ${farthest} L past); ${moved.length} born at another place than asked, ${bornPast.length} born across a wall; ` +
      `the least room of a helper's body to a wall on ${all.reduce((a, s) => a + s.steps, 0)} steps: ${least.least} L (${least.at}, ${least.leastAt})`,
    );
    // Every ride came to its fight and its helpers.
    for (const s of all) {
      expect(s.locked, s.at).toBe(true);
      expect(s.helpers.length, s.at).toBeGreaterThan(0);
      expect(s.steps, s.at).toBeGreaterThan(0);
    }
    // THE CASE IS MET, and the red control: the measure says of an asked place that it lies across a wall.
    expect(all.some((s) => s.ringRoom < -NEAR)).toBe(true);
    expect(askedPast.length).toBeGreaterThan(0);
    // AS BUILT: born inside, each of them; and each helper asked across a wall was born at another place.
    expect(bornPast.map((h) => `helper ${h.id}, tick ${h.tick}`)).toEqual([]);
    for (const h of askedPast) expect(moved, `helper ${h.id}, tick ${h.tick}`).toContain(h);
    // AS BUILT: on no step of any ride does a helper's body cross a wall.
    for (const s of all) expect(s.least, `${s.at}: ${s.leastAt}`).toBeGreaterThanOrEqual(-NEAR);
  });
});
