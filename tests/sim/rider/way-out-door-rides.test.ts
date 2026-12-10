// O447's limit and its cure, measured on rides (work/OWED.md, O447: "a door narrower than about a step may
// be missed (errs to no way out)"; the lead's yes of Dec 5, 2026, 5:46 AM MT, and its word of the same hour:
// "of the nulls the squares give ..., how many fall on an asking with nothing laid (a ridge's lay or raise,
// a land effect's lay), by land"; the lead's ruling of Dec 6, 2026, 11:54 AM MT: "a second, closer look at a
// third of the step ONLY where the squares answer none").
//
// THE MEASURE. Whole rides of real levels in the real loop, every module the real one, steered by the
// riders' own mind (bots/policy). Every asking of the rider's way out that a hand of the game makes is
// answered as it is built, and the answer the hand gets is that one; beside it the same asking is made of
// the first look alone (src/sim/rider/way-out.ts, wayOutFirstLook: the way out as it stood before the
// closer look) and the two are counted:
//   asked        every asking; `bare` of them with nothing laid (a ridge's lay or raise, an effect's lay);
//   first none   the first look alone answers no way out: the askings the closer look is made for;
//   found        of them, a way as built: what the closer look is worth;
//   none         no way out as built, by both looks;
//   moved        the first look finds a way and the answer as built is another: never, the closer look
//                is made only where the first answers none.
// The made doors are the measure's other half (./way-out-door.test.ts).
//
// WHAT IS RIDDEN. By default one ride, a new save's rider on the first level of the first land: what holds
// for every ride is asked of it. With WAY_OUT_DOOR=whole (a hand's run, 16 + 4 rides; the whole npm test
// rides the one): the first level of every land by a new save's rider and by the all-upgrades rider, and
// the middle and the last level of the Sand Ridges' land by the all-upgrades rider on two seeds; the counts
// are printed by ride and by land. A ride is what the whole game makes of a seed, so no count of a ride is
// an expected number here: the figures of a hand's run stand in the report with its sha.
// No number of the game is typed: the levels are the data's rows and the seeds are names of rides.
import { describe, expect, it } from 'vitest';
import { levelFactsOf, weaponIdsByName } from '../../../bots/command';
import { readCardScore, readRecipes } from '../../../bots/plan';
import type { RiderName } from '../../../bots/plan';
import { RIDES_WITH, decide, makeMind } from '../../../bots/policy';
import { riderStart } from '../../../bots/riders';
import { firstRideStart, hashState, levelId } from '../../../src/sim/contract/index';
import type { Ctx, LaidShape, LevelId, Modules, State } from '../../../src/sim/contract/index';
import { RIDGE_CARRIERS } from '../../../src/sim/enemies/ridges';
import { buildModules, createSim } from '../../../src/sim/index';
import { wayOutFirstLook } from '../../../src/sim/rider/way-out';
import { buildText, data, modelText, systemsText } from '../../bots/files';
import { RIDE_LIMIT_MS } from './ride-limit';
import { TWO } from './way-out-door';

const WHOLE = process.env['WAY_OUT_DOOR'] === 'whole';
/** Names of rides, no numbers of the game. */
const SEEDS = [1, 2] as const;
const NEW_SAVE: RiderName = 'none';
const ALL: RiderName = 'all';

interface Ride { land: number; level: LevelId; rider: RiderName; seed: number }

interface Counts {
  asked: number; bare: number;
  /** The first look alone answers none. */
  firstNone: number; firstNoneBare: number;
  /** Of them, a way as built: found by the closer look. */
  found: number; foundBare: number;
  /** None as built. */
  none: number; noneBare: number;
  /** The first look finds a way and the answer as built is not that answer, to the bit. */
  moved: number;
  /** The askings after which the state's hash was not the hash before them. */
  impure: number;
}
const noCounts = (): Counts => ({ asked: 0, bare: 0, firstNone: 0, firstNoneBare: 0, found: 0, foundBare: 0, none: 0, noneBare: 0, moved: 0, impure: 0 });
function add(to: Counts, c: Counts): void {
  for (const key of Object.keys(to) as (keyof Counts)[]) to[key] += c[key];
}

/** The land of the Sand Ridges: the one whose roster holds the rule's three carriers (tests/sim/rider/ridge-ride.test.ts). */
function ridgeLand(): number {
  const land = data.tables.rosters.find((l) => RIDGE_CARRIERS.every((name) => l.bodies.some((b) => b.name === name)));
  const rows = land && data.tables.levels.find((l) => `LA${l.number}` === land.code);
  if (!rows) throw new Error('the data holds no land of the three carriers');
  return rows.number;
}

function rides(): Ride[] {
  const lands = data.tables.levels;
  const first = (land: (typeof lands)[number]): LevelId => levelId({ land: land.number, level: land.levels[0]!.level });
  if (!WHOLE) return [{ land: lands[0]!.number, level: first(lands[0]!), rider: NEW_SAVE, seed: SEEDS[0] }];
  const list: Ride[] = [];
  for (const land of lands) for (const rider of [NEW_SAVE, ALL]) list.push({ land: land.number, level: first(land), rider, seed: SEEDS[0] });
  const ridges = lands.find((l) => l.number === ridgeLand())!;
  const rows = ridges.levels;
  for (const row of [rows[Math.floor(rows.length / TWO)]!, rows[rows.length - 1]!]) {
    for (const seed of SEEDS) list.push({ land: ridges.number, level: levelId({ land: ridges.number, level: row.level }), rider: ALL, seed });
  }
  return list;
}

/** One whole ride with both askings counted; how it ended. */
function ride(r: Ride): { counts: Counts; end: string; ticks: number } {
  const counts = noCounts();
  const modules = buildModules();
  const real = modules.rider.wayOut;
  if (real === undefined) throw new Error('the rider of the registry has no way out');
  const watched: Modules = {
    ...modules,
    rider: {
      ...modules.rider,
      wayOut(state: State, ctx: Ctx, laid: readonly LaidShape[]) {
        const before = hashState(state);
        const built = real(state, ctx, laid);
        const first = wayOutFirstLook(state, ctx, laid);
        if (hashState(state) !== before) counts.impure += 1;
        const bare = laid.length === 0;
        counts.asked += 1;
        if (bare) counts.bare += 1;
        if (first === null) {
          counts.firstNone += 1;
          if (bare) counts.firstNoneBare += 1;
          if (built !== null) {
            counts.found += 1;
            if (bare) counts.foundBare += 1;
          }
        } else if (built === null || !Object.is(built.place.x, first.place.x) || !Object.is(built.place.y, first.place.y) || built.at !== first.at || built.still !== first.still) counts.moved += 1;
        if (built === null) {
          counts.none += 1;
          if (bare) counts.noneBare += 1;
        }
        return built;
      },
    },
  };
  const score = readCardScore(modelText).value;
  const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
  const facts = levelFactsOf(r.level, data);
  const start = riderStart(r.rider, { level: r.level, view: firstRideStart(data).view, modelWay: false, data });
  const sim = createSim(structuredClone(start), r.seed, 'computer', watched);
  const state = sim.state;
  // The riders' own mind as every maker of bots/ makes it (RIDES_WITH, bots/policy.ts; the lead's ruling of
  // Dec 7, 2026, 5:54 AM MT and its yes of 6:01 AM): this measure is of the askings of the way out on the rides
  // the riders ride, and needs no knight at the boss's body, so it rides with whatever that object holds.
  const mind = makeMind({ ...RIDES_WITH, data, seed: r.seed, score, recipes, modelWay: false, lord: facts.lord });
  const cap = TWO * Math.round(sim.data.level(r.level).lengthS * sim.data.stepHz);
  for (let i = 0; i < cap && state.run.end === null; i++) sim.step(decide(state, mind));
  return { counts, end: state.run.end === null ? 'the cap of steps' : state.run.end.route, ticks: state.clock.tick };
}

const line = (c: Counts): string =>
  `asked ${c.asked} (nothing laid ${c.bare}); none by the first look alone ${c.firstNone} (nothing laid ${c.firstNoneBare}); FOUND by the closer look ${c.found} (nothing laid ${c.foundBare}); none as built ${c.none} (nothing laid ${c.noneBare}); the first look's way moved ${c.moved}`;

/** What holds for every count, whatever the ride. */
function sound(c: Counts, name: string): void {
  // Neither asking wrote a thing: the way out is a pure function of the state, with one look or with two.
  expect(c.impure, name).toBe(0);
  expect(c.asked, name).toBeGreaterThan(0);
  // The closer look is made only where the first answers none: a way the first look finds is the answer.
  expect(c.moved, name).toBe(0);
  expect(c.none + c.found, name).toBe(c.firstNone);
  expect(c.noneBare + c.foundBare, name).toBe(c.firstNoneBare);
  expect(c.firstNoneBare, name).toBeLessThanOrEqual(c.bare);
}

describe('O447, a narrow door: how often the first look misses a way on rides of real levels, and what the closer look finds', () => {
  const list = rides();
  it(`${WHOLE ? `the whole measure, ${list.length} rides` : `the sample, ${list[0]!.level} by a new save's rider`}: every asking of a ride answered as built and by the first look alone, counted; neither asking writes the state, and a way the first look finds is the answer`, () => {
    const byLand = new Map<number, Counts>();
    const all = noCounts();
    const say: string[] = [];
    for (const r of list) {
      const rode = ride(r);
      const name = `${r.level}, the rider '${r.rider}', seed ${r.seed}`;
      sound(rode.counts, name);
      say.push(`MEASURED ${name} (ended by ${rode.end} at tick ${rode.ticks}): ${line(rode.counts)}`);
      let land = byLand.get(r.land);
      if (land === undefined) byLand.set(r.land, (land = noCounts()));
      add(land, rode.counts);
      add(all, rode.counts);
    }
    for (const [land, c] of byLand) say.push(`MEASURED land ${land}, its rides together: ${line(c)}`);
    say.push(`MEASURED all ${list.length} rides together: ${line(all)}`);
    if (WHOLE || process.env['WAY_OUT_DOOR_SAY']) console.log(say.join('\n'));
    sound(all, 'all rides');
  }, RIDE_LIMIT_MS * list.length);
});
