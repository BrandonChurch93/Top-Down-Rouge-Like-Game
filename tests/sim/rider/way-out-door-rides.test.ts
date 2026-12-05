// O447's last limit, measured on rides (work/OWED.md, O447: "a door narrower than about a step may be
// missed (errs to no way out)"; the lead's yes of Dec 5, 2026, 5:46 AM MT, and its word of the same hour:
// "of the nulls the squares give where a half-size square finds a way, how many fall on an asking with
// nothing laid (a ridge's lay or raise, a land effect's lay), by land"). The probe is not changed.
//
// THE MEASURE. Whole rides of real levels in the real loop, every module the real one, steered by the
// riders' own mind (bots/policy). Every asking of the rider's way out that a hand of the game makes is
// answered as it is built, and the answer the hand gets is that one; beside it the same asking is made
// with squares of half the size (tests/sim/rider/way-out-door.ts, halfSquares) and the two are counted:
//   asked           every asking; `bare` of them with nothing laid (a ridge's lay or raise, an effect's lay);
//   none            the squares answer no way out;
//   missed          the squares answer none where the half-size squares find a way: the limit's cost;
//   the other way   the squares find a way where the half-size squares find none (a closer look is not
//                   a wider one: the half-size squares ask his speed among bodies at twice the places).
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
import { decide, makeMind } from '../../../bots/policy';
import { riderStart } from '../../../bots/riders';
import { firstRideStart, hashState, levelId } from '../../../src/sim/contract/index';
import type { Ctx, LaidShape, LevelId, Modules, State } from '../../../src/sim/contract/index';
import { RIDGE_CARRIERS } from '../../../src/sim/enemies/ridges';
import { buildModules, createSim } from '../../../src/sim/index';
import { buildText, data, modelText, systemsText } from '../../bots/files';
import { RIDE_LIMIT_MS } from './ride-limit';
import { TWO, halfSquares } from './way-out-door';

const WHOLE = process.env['WAY_OUT_DOOR'] === 'whole';
/** Names of rides, no numbers of the game. */
const SEEDS = [1, 2] as const;
const NEW_SAVE: RiderName = 'none';
const ALL: RiderName = 'all';

interface Ride { land: number; level: LevelId; rider: RiderName; seed: number }

interface Counts {
  asked: number; bare: number;
  none: number; noneBare: number;
  missed: number; missedBare: number;
  converse: number; converseBare: number;
  /** The askings whose two answers agree: a way by both, none by both. */
  bothWay: number; bothNone: number;
  /** The askings after which the state's hash was not the hash before them. */
  impure: number;
}
const noCounts = (): Counts => ({ asked: 0, bare: 0, none: 0, noneBare: 0, missed: 0, missedBare: 0, converse: 0, converseBare: 0, bothWay: 0, bothNone: 0, impure: 0 });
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
        const squares = real(state, ctx, laid);
        const half = real(state, halfSquares(ctx), laid);
        if (hashState(state) !== before) counts.impure += 1;
        const bare = laid.length === 0;
        counts.asked += 1;
        if (bare) counts.bare += 1;
        if (squares === null) {
          counts.none += 1;
          if (bare) counts.noneBare += 1;
        }
        if (squares === null && half !== null) {
          counts.missed += 1;
          if (bare) counts.missedBare += 1;
        } else if (squares !== null && half === null) {
          counts.converse += 1;
          if (bare) counts.converseBare += 1;
        } else if (squares === null) counts.bothNone += 1;
        else counts.bothWay += 1;
        return squares;
      },
    },
  };
  const score = readCardScore(modelText).value;
  const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
  const facts = levelFactsOf(r.level, data);
  const start = riderStart(r.rider, { level: r.level, view: firstRideStart(data).view, modelWay: false, data });
  const sim = createSim(structuredClone(start), r.seed, 'computer', watched);
  const state = sim.state;
  const mind = makeMind({ data, seed: r.seed, score, recipes, modelWay: false, lord: facts.lord });
  const cap = TWO * Math.round(sim.data.level(r.level).lengthS * sim.data.stepHz);
  for (let i = 0; i < cap && state.run.end === null; i++) sim.step(decide(state, mind));
  return { counts, end: state.run.end === null ? 'the cap of steps' : state.run.end.route, ticks: state.clock.tick };
}

const line = (c: Counts): string =>
  `asked ${c.asked} (nothing laid ${c.bare}); none by the squares ${c.none} (nothing laid ${c.noneBare}); MISSED, none by the squares and a way by the half-size ${c.missed} (nothing laid ${c.missedBare}); the other way round ${c.converse} (nothing laid ${c.converseBare})`;

/** What holds for every count, whatever the ride. */
function sound(c: Counts, name: string): void {
  // Neither asking wrote a thing: the way out is a pure function of the state, with either size of squares.
  expect(c.impure, name).toBe(0);
  expect(c.asked, name).toBeGreaterThan(0);
  expect(c.bothWay + c.bothNone + c.missed + c.converse, name).toBe(c.asked);
  expect(c.missed + c.bothNone, name).toBe(c.none);
  expect(c.noneBare, name).toBeLessThanOrEqual(c.bare);
  expect(c.missedBare, name).toBeLessThanOrEqual(c.noneBare);
}

describe('O447, a narrow door: how often the probe\'s squares miss a way on rides of real levels', () => {
  const list = rides();
  it(`${WHOLE ? `the whole measure, ${list.length} rides` : `the sample, ${list[0]!.level} by a new save's rider`}: every asking of a ride answered by the squares and by the half-size squares, counted; neither asking writes the state`, () => {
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
