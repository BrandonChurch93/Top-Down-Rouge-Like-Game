/**
 * A MEASURE, NO CURE (the mapper's row O426, work/OWED.md rev 147: "whether an all-upgrades rider who
 * CHASES catches the stronger Runner is UNKNOWN and not measured"; the lead's order of Dec 6, 2026, 9:29 AM
 * MT, the first open row of the boss roles' area after O415).
 *
 * THE PLAN: a Runner leaves when its escape bar runs out (ENEMIES-bosses.md l.119, l.543, l.186), and "the
 * rider has to chase" it (l.541: it rides "always away from the rider"). The bar runs on every tick its body
 * can be hit, wherever the rider is (src/sim/boss/runner.ts, `lived` against `runner.escape_s`).
 *
 * IT RUNS ONLY WHEN ASKED: `RUNNER_CHASE=all npx vitest run tests/sim/boss/runner-chase.measure.test.ts`
 * (or levels' ids with commas between in the place of `all`, such as LA1.7,LA2.7; `stronger` for the levels
 * whose Runner is of the stronger form). Without the word it is skipped whole: it rides levels on the real
 * loop from their first step, minutes of a machine, and it holds no rule. What it prints is the measure;
 * what it holds is only that each ride came to the Runner's fight and saw it end.
 *
 * WHAT IS RIDDEN: every level whose fights name a Runner, from its first step on every real module
 * (buildModules), on the fixture's first view and the cap row `computer`, to the end of the Runner's fight.
 * THE RIDER is the plan's rider `all` as the riders' builder lays him and steers him, read and not changed:
 * his start (bots/riders.ts, riderStart: every rank of every permanent upgrade and the Revive) and his mind
 * (bots/policy.ts, makeMind and decide: he gathers, takes his cards by the model's score and turns from what
 * he sees), as tests/sim/enemies/sapper-boss-wave.test.ts rides him. Beside it THE ONE SWITCH OF A TEST,
 * RunStart.keptAlive ("the knight's health never falls under 1"), so that a ride reaches the fight and
 * rides it to the Runner's end whatever it costs him; what it costs is counted (the hits of the fight, the
 * health they took, and the lowest his health stood: a rider whose health stood at its floor would have
 * fallen there without the switch).
 * NOT HIS: a weapon the plan's rider would hold from a level before (the riders' builder lends one in the
 * rides of his second table, bots/levels-ride.ts l.509 to l.512; here none is lent), and the view of the
 * level's own bar (bots/bar-view.ts; here the fixture's first view all the way). So a ride of this file is
 * not a ride of his record (bots/out/levels.md): a share measured with a bot says what THAT bot did.
 * THE SEEDS are names of rides, no numbers of the game: 0, the seed of his record, and the next.
 *
 * THE TWO RIDERS, alike to the tick until the Runner stands in its locked ring:
 * - `rides`: the plan's rider by his own mind all the way. His mind knows no chase (the riders' builder's
 *   chaser is a local branch of his, not handed in: work/reports/riders_builder.md l.803).
 * - `chases`: from the first tick the Runner can be fought he steers straight at the Runner's body at full
 *   tilt, every tick, and reads nothing else: no mark, no prop, no other body. The rules stop him where
 *   they stop a knight. He answers a hand, a chest and a prompt by the same mind.
 * PICK (the row names "a rider who CHASES" and no rule of chasing): straight at the body is the most a
 * chase can be; a rider who also minds the marks comes less near. So `chases` is the upper end: where he
 * does not catch it, no kinder chase of this start does. To undo: the one function `chase`.
 *
 * WHAT IS COUNTED, a ride: the tick the fight began and the rider's level then; how it ended (killed, got
 * away, or the cap of steps); its length, from the tick the frame names the fight to the tick it no longer
 * does (its warning, its entry and its leaving stand in it); how much of the escape bar ran in it, by the
 * role's own word of it (BossFight.escapeLeft); the share of its health the Runner had left on the last tick it
 * stood; how far the rider stood from it (the middle of the fight's ticks and the nearest); the hits the
 * rider took in the fight, the health they took in his whole healths, and the lowest share of his health.
 *
 * AND WHETHER IT GOT AWAY WHILE IT COULD NOT BE HIT (the lead's question of Dec 6, 2026, 11:54 AM MT;
 * ENEMIES-bosses.md l.542, LR63: the bar "also stops while the Runner cannot be hit"): by the body's own
 * word of it (Enemy.targetable), read before the step and after it: the ticks of the fight the body could
 * not be hit; the ticks the bar ran on such a tick; the step and the tick the bar ran out and whether the
 * body could be hit then; the ticks of its leaving after that, and how many of them it could not be hit.
 *
 * No number of the game is typed.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levelFactsOf, weaponIdsByName } from '../../../bots/command';
import { BUILD_FILE, MODEL_FILE, SYSTEMS_FILE, readCardScore, readRecipes } from '../../../bots/plan';
import { RIDES_WITH, decide, makeMind } from '../../../bots/policy';
import { riderStart } from '../../../bots/riders';
import { hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import { STEER_GRID, buildData, firstRideStart } from '../../../src/sim/contract/index';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, LevelId, RunStart, State } from '../../../src/sim/index';

/** The levels asked for: nothing (the file is skipped), `all`, `stronger`, or levels' ids. */
const ASKED = (process.env['RUNNER_CHASE'] ?? '').split(',').map((s) => s.trim()).filter((s) => s !== '');

// THE TIME LIMIT of a level of this file, in milliseconds: a named number of the file's own (the lead's rule
// 1 of Dec 4, 2026, 1:22 AM MT). Its ground: a ride is a level's steps up to the end of its Runner's fight
// on the real loop, and the four rides of a level stand in one test: MEASURED Dec 6, 2026, the longest level
// (LA8.7) 263 s of the machine with two more runs of this file beside it. No number of the game.
const LEVEL_MS = 1_800_000;
vi.setConfig({ testTimeout: LEVEL_MS });

// THE CAP of a ride, in lengths of its level: a count of the test's own, as the bed's rides have it
// (tests/sim/integration/bed.ts, CAP_STEPS). A ride that comes to it is said, "the cap of steps".
const CAP_LENGTHS = 2;

const data = buildData();

/**
 * The plan's files the riders' mind is made of, by the riders' own names of them (bots/plan.ts: all three of
 * game-plan/). They are read on the first ride and never before: a skipped measure opens no file at all
 * (tests/bots/files.ts reads a file of research/ on import, which no sparse clone holds: J2's red of Dec 6,
 * 2026, 10:37 AM MT; so that file is not imported here).
 */
let read: { score: ReturnType<typeof readCardScore>['value']; recipes: ReturnType<typeof readRecipes>['value'] } | null = null;
function plan() {
  if (read === null) {
    const text = (file: string): string => readFileSync(join(__dirname, '..', '..', '..', file), 'utf8');
    read = { score: readCardScore(text(MODEL_FILE)).value, recipes: readRecipes(text(SYSTEMS_FILE), text(BUILD_FILE), weaponIdsByName(data)).value };
  }
  return read;
}

/** The role's word in a level's fight. */
const RUNNER = 'Runner';
/** The two riders, by name. */
const RIDERS = ['rides', 'chases'] as const;
type RiderName = (typeof RIDERS)[number];
/** The seeds of the rides: names of rides (the header, THE SEEDS). */
const SEEDS = [0, 1] as const;

/** The Runner's body while it can be fought in the fight `at`; undefined before, after, and under a hand. */
function quarry(state: State, at: number) {
  const fight = state.boss;
  const run = state.run;
  if (fight === null || fight.fight !== at || fight.stage !== 'fight') return undefined;
  if (run.phase !== 'live' || run.pause || run.frozen || run.overlay !== null) return undefined;
  return state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
}

/** The steering of the rider who chases (the header, THE TWO RIDERS): straight at `body`, at full tilt. */
function chase(state: State, body: { pos: { x: number; y: number } }): InputBody[] | null {
  const x = body.pos.x - state.rider.pos.x;
  const y = body.pos.y - state.rider.pos.y;
  const d = hypot(x, y);
  if (!(d > 0)) return null;
  // `+ 0` so that no minus zero goes into an input.
  return [{ type: 'steer', x: Math.round((x / d) * STEER_GRID) + 0, y: Math.round((y / d) * STEER_GRID) + 0 }];
}

interface Want { level: LevelId; fight: number; strong: boolean }

/** Every level whose fights name a Runner, with the fight's place and its form. */
function wanted(): Want[] {
  const wants: Want[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.role === RUNNER);
      if (fight >= 0) wants.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, strong: lv.fights[fight]!.strongerForm === true });
    }
  }
  return wants;
}

interface Ride {
  ended: 'killed' | 'got away' | 'the cap of steps' | 'not met';
  /** The tick the fight began, the rider's level then, and the fight's ticks. */
  from: number;
  level: number;
  ticks: number;
  /** The escape bar: the ticks it held when the role first said it, and the ticks it ran in the fight. */
  bar: number;
  ran: number;
  /** The share of its health the Runner had on the last tick it stood. */
  left: number;
  /** How far the rider's middle stood from the Runner's, a tick of the fight each. */
  apart: number[];
  hits: number;
  /** The health the hits of the fight took, in the rider's whole healths, and the lowest share he stood at. */
  took: number;
  low: number;
  steps: number;
  /** The ticks its body stood in the fight and could not be hit (Enemy.targetable false after the step). */
  dark: number;
  /** The ticks the bar ran while the body could not be hit: after the step, and both before and after it. */
  ranDark: number;
  ranDarkBoth: number;
  /** The step and the tick on which the bar first read nothing left, and whether the body could be hit then. */
  outStep: number;
  outTick: number;
  outHit: 'yes' | 'no' | 'never ran out';
  /** The ticks the body stood after the bar ran out (its leaving), and how many of them it could not be hit. */
  leaving: number;
  leavingDark: number;
  /** On the last tick its body stood: whether it could be hit, and the fight's stage by the frame's word. */
  lastHit: boolean | null;
  lastStage: string;
}

/** One ride of a level by a seed and a rider, to the end of the Runner's fight. */
function ride(want: Want, seed: number, who: RiderName): Ride {
  const begin: RunStart = { ...riderStart('all', { level: want.level, view: firstRideStart(data).view, modelWay: false, data }), keptAlive: true };
  const sim = createSim(structuredClone(begin), seed, 'computer', buildModules());
  const state = sim.state;
  // The rider as every file of bots/ makes him (RIDES_WITH of bots/policy.ts, the lead's ruling of Dec 7, 2026,
  // 5:54 AM MT): this measure asks what the Runner's chase does to the rider the tables ride, so it rides with
  // whatever they ride with and needs him at no boss's body of its own.
  const mind = makeMind({ ...RIDES_WITH, data, seed, ...plan(), modelWay: false, lord: levelFactsOf(want.level, data).lord });
  const cap = CAP_LENGTHS * ticksOf(sim.data.level(want.level).lengthS);
  const out: Ride = {
    ended: 'not met', from: -1, level: 0, ticks: 0, bar: 0, ran: 0, left: 1, apart: [], hits: 0, took: 0, low: 1, steps: 0,
    dark: 0, ranDark: 0, ranDarkBoth: 0, outStep: -1, outTick: -1, outHit: 'never ran out', leaving: 0, leavingDark: 0, lastHit: null, lastStage: '',
  };
  let barWas: number | undefined;
  // Whether the Runner's body could be hit before this step (nothing before the fight names its body).
  let hitWas: boolean | undefined;
  for (; out.steps < cap && state.run.end === null; out.steps++) {
    const body = who === 'chases' ? quarry(state, want.fight) : undefined;
    const events = sim.step((body !== undefined ? chase(state, body) : null) ?? decide(state, mind)).events;
    const fight = state.boss;
    const stands = fight !== null && fight.fight === want.fight;
    if (stands && out.from < 0) {
      out.from = state.clock.tick;
      out.level = state.xp.level;
      out.ended = 'the cap of steps';
    }
    if (out.from < 0) continue;
    for (const e of events) {
      if (e.type === 'bossKilled' && e.fight === want.fight) out.ended = 'killed';
      if (e.type === 'bossEscaped' && e.fight === want.fight) out.ended = 'got away';
      if (e.type === 'riderHit') {
        out.hits += 1;
        out.took += e.taken / state.rider.maxHp;
      }
    }
    if (!stands) break;
    out.ticks += 1;
    // The escape bar as the role says it (BossFight.escapeLeft, the ticks left by the role's own clock).
    const barNow = fight.escapeLeft;
    const barBefore = barWas;
    if (barNow !== undefined) {
      if (barWas === undefined) out.bar = barNow;
      else if (barNow < barWas) out.ran += barWas - barNow;
      barWas = barNow;
    }
    out.low = Math.min(out.low, state.rider.hp / state.rider.maxHp);
    const now = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (now !== undefined && fight.stage === 'fight') {
      out.left = now.hp / now.maxHp;
      out.apart.push(hypot(now.pos.x - state.rider.pos.x, now.pos.y - state.rider.pos.y));
    }
    // The body's own word of whether it can be hit, beside the bar's run on this tick (LR63).
    if (now !== undefined) {
      const ranNow = barNow !== undefined && barBefore !== undefined && barNow < barBefore;
      if (!now.targetable) out.dark += 1;
      if (ranNow && !now.targetable) out.ranDark += 1;
      if (ranNow && !now.targetable && hitWas === false) out.ranDarkBoth += 1;
      if (out.outStep >= 0) {
        out.leaving += 1;
        if (!now.targetable) out.leavingDark += 1;
      }
      if (out.outStep < 0 && barNow === 0) {
        out.outStep = out.steps;
        out.outTick = state.clock.tick;
        out.outHit = now.targetable ? 'yes' : 'no';
      }
      out.lastHit = now.targetable;
      out.lastStage = fight.stage;
    }
    hitWas = now?.targetable;
  }
  return out;
}

const share = (x: number) => `${(x * 100).toFixed(1)}%`;
const middle = (list: readonly number[]) => (list.length === 0 ? NaN : [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]!);

const wants = wanted().filter((w) => ASKED.includes('all') || (ASKED.includes('stronger') && w.strong) || ASKED.includes(w.level));

describe.runIf(ASKED.length > 0)('a measure: the Runner before the plan\'s all-upgrades rider, as he rides and as he chases', () => {
  it('names what it rides', () => {
    console.info(`MEASURE-RUNNER ${wants.length} levels: ${wants.map((w) => `${w.level} fight ${w.fight}${w.strong ? ' (stronger)' : ''}`).join(', ')}; seeds ${SEEDS.join(', ')}; escape ${data.number('runner.escape_s')} s`);
    expect(wants.length).toBeGreaterThan(0);
  });

  for (const want of wants) {
    it(`${want.level}, the ${want.strong ? 'stronger ' : ''}Runner in fight ${want.fight}: each ride comes to its fight and sees it end`, () => {
      for (const seed of SEEDS) {
        for (const who of RIDERS) {
          const began = Date.now();
          const r = ride(want, seed, who);
          console.info(
            `MEASURE-RUNNER ${want.level}${want.strong ? ' stronger' : ' plain'} | seed ${seed} | ${who} | ${r.ended} | fight from tick ${r.from} (rider level ${r.level}), ${(r.ticks / data.stepHz).toFixed(1)} s, its bar ran ${(r.ran / data.stepHz).toFixed(1)} s of ${(r.bar / data.stepHz).toFixed(1)} s | ` +
              `health left ${share(r.left)} | apart middle ${middle(r.apart).toFixed(2)} L, nearest ${Math.min(...r.apart).toFixed(2)} L | hits ${r.hits}, took ${r.took.toFixed(2)} healths, lowest ${share(r.low)} | ` +
              `${r.steps} steps, ${((Date.now() - began) / 1000).toFixed(0)} s of the machine`,
          );
          console.info(
            `MEASURE-RUNNER-HIT ${want.level}${want.strong ? ' stronger' : ' plain'} | seed ${seed} | ${who} | ${r.ended} | ` +
              `could not be hit on ${r.dark} ticks its body stood | the bar ran on ${r.ranDark} of them (${r.ranDarkBoth} of them not to be hit before the step too) | ` +
              `the bar ran out at step ${r.outStep}, tick ${r.outTick}, the body to be hit then: ${r.outHit} | ` +
              `after it the body stood ${r.leaving} ticks, ${r.leavingDark} of them not to be hit | ` +
              `on its last tick: ${r.lastHit === null ? 'no body seen' : r.lastHit ? 'to be hit' : 'not to be hit'}, stage ${r.lastStage}`,
          );
          expect(r.ended === 'killed' || r.ended === 'got away', `${want.level} seed ${seed} ${who}: ${r.ended}`).toBe(true);
        }
      }
    });
  }
});
