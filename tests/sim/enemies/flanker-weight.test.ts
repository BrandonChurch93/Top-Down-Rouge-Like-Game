// The Pack Flankers weighed, in the real loop (the lead's row of Dec 6, 2026, 4:11 AM MT: "weigh the Pack
// Flankers ... over more seeds and a second level, HELD BY A TEST, before any number of theirs is touched").
// The finding it follows (the lead's mail of Dec 6, 2026, 3:59 AM MT): with addendum 036's rule 6 (against a
// rider who stands the Pack Flanker's line and the director's heading ask the way forward) the rider `all`
// with his own start died on seed 3 of LA7.7 before the level's first fight, by a Flanker's Cut-in.
//
// What is ridden: the rider `all` with his own start, by his own `decide` in the order `playRun` keeps
// (bots/play.ts), in the commands' window, from the level's first tick to the warning of its first fight or to
// his own end. Each seed is ridden once and every clause reads that one ride. It is a ride of the level as the
// data lays it, the view's start with it (field_zoom_start): no bed is laid here.
//
// What is held: on each level the Flankers do land on him (the premise); more than half of the seeds come to
// the first fight; and the Flankers land on a rider who rides, not on one who stands (rule 6 moves only what a
// standing rider gives them). What is NOT held is a bound on the weight itself: the plan gives none
// (game-plan/ENEMIES-behaviours.md l.123 to l.137 give the Flanker's cards and no share of the hits). The
// weight is PRINTED, a line a level ("FLANKERS WEIGHED"), so a rev that touches a number of theirs reads it
// before and after. FLANKER_WEIGH_SEEDS=<count> rides that many seeds from 0 in the place of the finding's
// four (the wider weighing: about twenty seconds a ride of LA7.7).
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/contract/index';
import * as hudTop from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { barViewOf } from '../../../bots/bar-view';
import { CAP_ROW, levelFactsOf, startWindow, weaponIdsByName } from '../../../bots/command';
import type { HudStrip } from '../../../bots/command';
import { readCardScore, readRecipes } from '../../../bots/plan';
import { NO_END_WORDS, STEP_GUARD } from '../../../bots/play';
import { RIDES_WITH, decide, makeMind } from '../../../bots/policy';
import { riderStart } from '../../../bots/riders';
import { buildText, data, modelText, read, systemsText } from '../../bots/files';

/**
 * The levels weighed: the finding's own, and the first level of the game.
 * PICK (the lead's row names "a second level" and not which): LA1.1, the level every player meets first and
 * the one whose Flankers (the Gargoyle Hound, first met on level 1) he learns the role by. To undo: another
 * id here.
 */
const LEVELS: readonly LevelId[] = ['LA7.7', 'LA1.1'];
/** The seeds of the finding (tests/bots/lane-ride.test.ts rode them; seed 3 is the ride that died). */
const FINDING_SEEDS = [0, 1, 2, 3] as const;
/** The wider weighing: so many seeds from 0, by the switch; the finding's own without it. */
const wide = Number(process.env.FLANKER_WEIGH_SEEDS ?? 0);
const SEEDS: readonly number[] = wide > 0 ? Array.from({ length: wide }, (_, i) => i) : FINDING_SEEDS;
/** The fight the ride goes to: the level's first. */
const FIGHT = 0;
/** The role weighed, the plan's word (ENEMIES-behaviours.md l.123). */
const ROLE = 'Pack Flanker';
/** The time limit of one ride through the real loop to the first fight's warning, in milliseconds. */
const RIDE_MS = 480_000;
/** The time limit of a clause that reads every ride of a level (it rides them where they are not ridden yet). */
const LEVEL_MS = RIDE_MS * SEEDS.length;

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
/** A share as a percent: a unit, no number of the game. */
const PERCENT = 100;
const textPct = textScales()[0]! * PERCENT;
/** The strip as bots/run.mjs hands it in: the app's own functions. */
const strip: HudStrip = {
  shareOf: (name, size) => hudTop.hudTopShareOf(referenceWindow(name, size), textPct),
  viewOf: (name, size, _data, kind) => {
    const win = referenceWindow(name, size);
    return hudTop.windowView(win, layoutWindow(win), data, textPct, kind);
  },
  bar: hudTop,
  from: 'the test',
};

/** One ride's weight. */
interface Weight {
  /** Whether he came to the first fight's warning. */
  came: boolean;
  /** The tick the ride ended at: the warning's, or his own end's. */
  tick: number;
  /** Every hit he took and what it took of his health. */
  hits: number;
  taken: number;
  /** Those of a Pack Flanker, and of them the hits landed on a tick he stood on. */
  flank: number;
  flankTaken: number;
  flankStood: number;
}

const rides = new Map<string, Weight>();
const weightOf = (level: LevelId, seed: number): Weight => {
  const key = `${level} ${seed}`;
  let w = rides.get(key);
  if (!w) {
    w = ride(level, seed);
    rides.set(key, w);
  }
  return w;
};

function ride(level: LevelId, seed: number): Weight {
  const { viewOfKind } = startWindow(simIndex, { read }, data, strip);
  const barView = barViewOf(hudTop, data, level, viewOfKind);
  const start = riderStart('all', { level, view: barView.start, modelWay: false, data });
  const run = simIndex.createSim(structuredClone(start), seed, CAP_ROW, simIndex.buildModules(), { data, buildCommit: '' });
  // The rider as every file of bots/ makes him (RIDES_WITH of bots/policy.ts, the lead's ruling of Dec 7, 2026,
  // 5:54 AM MT): this test weighs what the Flankers land on the rider the tables ride, and rides to the first
  // fight's warning, so it needs him nowhere near a boss's body.
  const mind = makeMind({ ...RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: levelFactsOf(level, data).lord });
  const tell = barView.teller();
  const state = run.state;
  const guard = data.level(level).lengthS * data.stepHz * STEP_GUARD;
  const roleOf = new Map<number, string>();
  const w: Weight = { came: false, tick: 0, hits: 0, taken: 0, flank: 0, flankTaken: 0, flankStood: 0 };
  for (let steps = 0; state.run.end === null && !w.came; steps++) {
    if (steps >= guard) throw new Error(`${level}, seed ${seed}: ${NO_END_WORDS} ${guard} calls of step()`);
    const told = tell?.(state) ?? null;
    const inputs = decide(state, mind);
    // Before the step: who is on the field (a body that hits and dies on one tick is still named), and
    // whether he stands.
    for (const e of state.enemies) roleOf.set(e.id, e.role);
    const stands = state.rider.vel.x === 0 && state.rider.vel.y === 0;
    const report = run.step(told === null ? inputs : [...inputs, told]);
    for (const event of report.events) {
      if (event.type === 'bossWarning' && event.fight === FIGHT) w.came = true;
      if (event.type !== 'riderHit') continue;
      w.hits++;
      w.taken += event.taken;
      if (roleOf.get(event.from) !== ROLE) continue;
      w.flank++;
      w.flankTaken += event.taken;
      if (stands) w.flankStood++;
    }
  }
  w.tick = state.clock.tick;
  return w;
}

const sum = (level: LevelId, of: (w: Weight) => number): number => SEEDS.reduce((s, seed) => s + of(weightOf(level, seed)), 0);

describe.each(LEVELS.map((level) => [level] as const))('the Pack Flankers weighed on %s, in the real loop (the lead, Dec 6, 2026, 4:11 AM MT)', (level) => {
  it('the level has a first fight to ride to', () => {
    expect(data.level(level).fights.length).toBeGreaterThan(FIGHT);
  }, RIDE_MS);

  it.each(SEEDS.map((seed) => [seed] as const))('seed %i is ridden to the first fight\'s warning or to his end', (seed) => {
    const w = weightOf(level, seed);
    expect(w.tick).toBeGreaterThan(0);
    // The counts nest: a Flanker's hits among all the hits, those landed while he stood among the Flanker's.
    expect(w.flank).toBeLessThanOrEqual(w.hits);
    expect(w.flankStood).toBeLessThanOrEqual(w.flank);
  }, RIDE_MS);

  it('the Flankers do land on him: the weighing is of something', () => {
    expect(sum(level, (w) => w.flank)).toBeGreaterThan(0);
  }, LEVEL_MS);

  it('more than half of the seeds come to the first fight', () => {
    const came = sum(level, (w) => (w.came ? 1 : 0));
    expect(came + came).toBeGreaterThan(SEEDS.length);
  }, LEVEL_MS);

  it('the Flankers land on a rider who rides: fewer of their hits fall on a tick he stands on than on one he rides on', () => {
    const stood = sum(level, (w) => w.flankStood);
    expect(stood).toBeLessThan(sum(level, (w) => w.flank) - stood);
  }, LEVEL_MS);

  it('the weight is printed, a line a level', () => {
    const round = (n: number): number => Math.round(n);
    const bySeed = SEEDS.map((seed) => {
      const w = weightOf(level, seed);
      return `${seed}: ${w.flank} of ${w.hits}, ${round(w.flankTaken)} of ${round(w.taken)}${w.came ? '' : ` (his end at tick ${w.tick})`}`;
    }).join('; ');
    const line = `FLANKERS WEIGHED ${level}, ${SEEDS.length} seeds from ${SEEDS[0]}: came to the first fight ${sum(level, (w) => (w.came ? 1 : 0))}; hits ${sum(level, (w) => w.hits)}, taken ${round(sum(level, (w) => w.taken))}; of a ${ROLE} ${sum(level, (w) => w.flank)} hits (${sum(level, (w) => w.flankStood)} while he stood), taken ${round(sum(level, (w) => w.flankTaken))}; by seed (the Flankers' hits of all, their taken of all): ${bySeed}`;
    console.log(line);
    expect(line).toContain(level);
  }, LEVEL_MS);
});
