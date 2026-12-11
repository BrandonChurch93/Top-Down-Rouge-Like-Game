// A FREEZE IN A WINDUP ON THE REAL LOOP (the lead's ruling and order ct77 (3) of Dec 10, 2026, 5:43 PM MT).
// THE PLAN: game-plan/BALANCE-build.md l.96, LR67: "A giant, boss or lord may hard-freeze only in a move,
// rest or recovery without a committed hostile tell or strike. A Freeze attempt during a committed tell or
// strike applies `hard_body_control_slow` for the resisted duration and starts Freeze immunity."
// l.87: "`status_freeze_s` ... `status_freeze_immunity_s` ... after thaw"; l.102 to l.106:
// "`boss_freeze_resistance` ... x duration".
// THE RULING: "YES, A WINDUP IS COMMITTED. LR67 names the places where a hard Freeze may be laid: a move, a
// rest or a recovery. A windup is none of the three; the fight already calls it attacking and does not
// hold it; its tell must not slide. So a Freeze attempt in a windup lays the hard body slow for the
// resisted length, with the immunity all the same, and the body is not shown frozen."
// THE ORDER: "a failing test first: a stage built to meet a Freeze inside a windup and one that stands
// into the tell, on the Bombardier of LA1.5."
// THE FINDING IT ANSWERS (MEASURED Dec 10, 2026, 5:32 to 5:35 PM MT, on that level, the bed's first seed,
// the bed's fighter): a weapon's Freeze laid on the step the Bombardier's windup began held its body
// (`Enemy.stunUntil`) for the resisted length and showed it `frozen`, while its fight ran on to the tell
// on the step a body with no Freeze came to it.
// THE WORD OF THE CONTRACT: `BossModule.committed` (src/sim/contract/modules.ts) and its one reader
// `committedNow` (src/sim/contract/state.ts); tests/sim/contract/boss-committed.test.ts holds the word on
// stubs. This file holds the whole on the real modules.
// THE RIDER, the stage's own and no rule: the bed's fighter, but he takes no card: a hand he skips (a
// banish asked of him he cancels). So his build is the starter alone, and what stands on the boss's body
// is the starter's and the hand's. The clause of the stage below asks that the twin's body stood unheld,
// unslowed and showed no Freeze through the stretch the clauses read: a count of a stage built for it.
// THE LEVEL: the first row of the first land whose first fight the table gives the Bombardier; the bed's
// first seed; a view of 1 by name, the knight kept alive, no save's first run.
// THE WATCH is one door of the real modules, the weapons' `fire`, which comes after the boss's `move` in
// a step (src/sim/loop/sim.ts). Before the real one it reads, of the first fight's body: what the fight
// shows (`BossFight.pose`, written at the end of the boss's `move`), whether a hazard of its own is in
// its tell or live, and what the fight answers at the door `committed`. After the real one it reads the
// body's hold (`Enemy.stunUntil`), what it shows (`Enemy.shown`, written in that call) and its slow
// (`Enemy.slowMult`). It writes nothing.
// THE HAND, on a stage, calls the weapons' own Freeze on that body (`freeze` of src/sim/weapons/frame.ts,
// the very function a weapon's Chill ends in) just before the real `fire`, on the steps the stage names.
// No door of the contract lays a weapon's Freeze: `weapons.freeze` is the Phial's, which never hard-freezes
// a hard body. It is imported as tests/sim/contract/box-readers.test.ts imports a module's own function.
// SEVEN RIDES, one hand's step apart:
//   THE TWIN: no hand. It gives the steps: W, the first step the fight shows `windup`; TELL, the first it
//     shows `tell` after it; REST, the first after that on which it shows `rest` or `recovery` with no
//     hazard of its own in its tell or live. A stage rides as the twin to its hand's first step (asked).
//   STAGE A, "a Freeze inside a windup": the hand lays on W, and once more on the step the resisted
//     length is over, inside the immunity and before the strike is done.
//   STAGE B, "one that stands into the tell": the hand lays in the windup, half the resisted length
//     before TELL, so the resisted length ends after TELL.
//   STAGE C, the other side of LR67, so that the hand is shown to be a Freeze and a cure does not reach
//     too far: the hand lays on REST.
//   STAGE D, THE ENTRY (added Dec 10, 2026, on the lead's ct80 of 6:35 PM MT: "the entry of a boss is
//     committed (br181, by LR67 at game-plan/BALANCE-build.md l.96): one stage more for it when the boss
//     builders door stands"): the hand lays on E, the first step the fight shows `entry` with its body on
//     the field. The entry is none of LR67's three either.
//   THE RUNNER'S TWIN AND STAGE F, A REST UNDER A STANDING HAZARD (added Dec 10, 2026, on the lead's
//     ruling ct81 of 7:00 PM MT: "THE WORD ADDS AND NEVER TAKES AWAY. A fight is committed when its
//     module says true OR while a hazard of the bodys own still stands, also in a walk, rest or recovery;
//     a modules false does not lift a standing hazard, so the slow is laid there as before the word"; "a
//     stage where a role rests with a hazard of its own standing and an attempt lays the slow, and one
//     where it rests with none and the hold rises"). The Bombardier of this level rests under no hazard
//     of its own on the twin (MEASURED: of its 516 steps of a rest or a recovery, none), so the first of
//     the two stands on a role that does: the Runner, on the first row of the first land whose first
//     fight is its own, the same rider, seed and start. Its twin gives H, the first step it shows `rest`
//     or `recovery` WITH a hazard of its own in its tell or live. On F the hand lays on H, where the role
//     answers `false` at the door. The second of the two is stage C, on the Bombardier: the Runner's twin
//     rests under none on no step (MEASURED: of its 288 steps of a rest or a recovery, all under one).
// The poses are the Bombardier's own words (READ src/sim/boss/bombardier.ts l.1614: `attacking` is the
// phases windup, tell and strike; src/sim/boss/index.ts, showFight: the role's phase is the pose).
// One clause a test:
//   the table names such a level and the data has the four figures;
//   the stage is whole: the twin met the windup, the tell and the rest in that order; its body stood
//     unheld, unslowed and showed no Freeze from W to the end of the stretch; every stage rode as the twin
//     to its hand's first step, and its hand laid on the steps named, in the pose named;
//   the ruling's first word, on the real modules: the fight answers `true` at the door on every step it
//     shows a windup, a tell or a strike, and `false` on every step it shows a rest or a recovery (the
//     twin; its other poses are counted and asked nothing);
//   "the body is not shown frozen" (A and B): the attempt raises no hold, and from its step to the end
//     of the resisted length the body is on no step held and on none shows `frozen`;
//   "lays the hard body slow for the resisted length" (A and B): after every step from the attempt to
//     the last of the resisted length the body's `slowMult` is no more than the whole less
//     `hard_body_control_slow` and it shows `slow`; after the step the length is over it is whole again;
//   "one that stands into the tell" (B): the resisted length ends after TELL, and the clause above is
//     thereby asked of steps of the tell;
//   "with the immunity all the same" (A): the second attempt, inside the immunity and in a pose of the
//     three, raises no hold and lays no slow: the body stays whole and unheld through a resisted length;
//   "its tell must not slide" (A and B): the stage's first tell begins on the twin's TELL, with a hazard
//     of the body's own in its tell on that step;
//   LR67, "may hard-freeze only in a move, rest or recovery" (C): the attempt on a rest raises the hold
//     to the resisted length from its step, and the body shows `frozen` after that step;
//   the entry (D): the fight answers `true` at the door on every step it shows the entry; the attempt
//     is asked the two clauses of the hold and of the slow with A and B; and the windup begins on the
//     twin's W, the entry unbroken to it;
//   "the word adds and never takes away" (F, ct81): on H the Runner answers `false` and a hazard of its
//     own stands; the attempt is asked the two clauses of the hold and of the slow with A, B and D;
//   the watch moved nothing: the twin's end is the end of the same ride on the plain modules; and the
//     bed's guards find no fault on the twin.
// NO GUARD AND NO HASH are asked of a stage: its hand writes the state.
// RED AS WRITTEN (the failing test first, `fbda9b16`, and the entry's on `fe24ea47`): the door was filled
// by no fight and read by no weapon; the clauses of the door, of the hold, of the slow, of stage B's tell
// and of the entry were red. GREEN AT THE JOIN of the four sides (Dec 10, 2026, 6:54 PM MT): the roles'
// `2f2cbadb`, the lords' `205b80a2`, the weapons' `0fb756f0`, the boss builder's `d684ee6d`.
// STAGE F RED AS WRITTEN on that join (`7e58bfda`; Dec 10, 2026, 7:06 to 7:09 PM MT): the reader let the
// role's `false` stand against the hazard, and the attempt on H raised the hold by the resisted length.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, InputBody, LevelId, Modules, RunStart, State } from '../../../src/sim/index';
import { freeze } from '../../../src/sim/weapons/frame';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** No step: before any. */
const NO_STEP = -ONCE;
/** How many of a clause's finds are printed. */
const SAID = TWO + TWO + TWO;
/** The whole of a body's speed (Enemy.slowMult, "1 = unslowed": a word of the contract's form, no figure of the plan). */
const WHOLE = ONCE;

/** The four figures, read. */
const FREEZE_S = data.number('status_freeze_s');
const RESISTANCE = data.number('boss_freeze_resistance');
const IMMUNITY_S = data.number('status_freeze_immunity_s');
const HARD_SLOW = data.number('hard_body_control_slow');
/** The resisted length in whole steps, as the contract counts a length. */
const RESISTED = ticksOf(FREEZE_S * RESISTANCE);
const IMMUNITY = ticksOf(IMMUNITY_S);

/** The role the order names, as the table of the levels writes it. */
const ROLE = 'Bombardier';
/** The Bombardier's words of what its body does (src/sim/boss/bombardier.ts): the three its fight calls attacking, and the two of LR67 it shows. */
const WINDUP = 'windup';
/** The contract's word of a fight's entry (BossFight.pose, B11: 'entry'). */
const ENTRY = 'entry';
const TELL = 'tell';
const ATTACKING: readonly string[] = [WINDUP, TELL, 'strike'];
const FREE: readonly string[] = ['rest', 'recovery'];
const FROZEN = 'frozen';
const SLOW = 'slow';

/** The first land's first row whose first fight is the Bombardier's. */
const LAND = data.tables.levels[NONE]!;
const LEVELS: readonly LevelId[] = LAND.levels
  .filter((row) => row.fights.length > NONE && row.fights[NONE]!.role === ROLE)
  .map((row) => levelId({ land: LAND.number, level: row.level }))
  .slice(NONE, ONCE);
/** The role that rests under a hazard of its own, and the first land's first row whose first fight is its own. */
const RESTER = 'Runner';
const LEVELS_R: readonly LevelId[] = LAND.levels
  .filter((row) => row.fights.length > NONE && row.fights[NONE]!.role === RESTER)
  .map((row) => levelId({ land: LAND.number, level: row.level }))
  .slice(NONE, ONCE);

/** The bed's fighter who takes no card: the stage's rider. `asked` counts his askings, one a call of the loop. */
class NoCardFighter implements BedRider {
  private readonly fighter = new FightRider();
  asked = NONE;

  inputs(state: State): InputBody[] {
    this.asked += ONCE;
    const overlay = state.run.overlay;
    if (overlay !== null && overlay.kind === 'hand') {
      if (state.run.gateTick < overlay.inputFrom) return [];
      return overlay.banishAsk !== null ? [{ type: 'cancel' }] : [{ type: 'skip' }];
    }
    return this.fighter.inputs(state);
  }
}

/** One step of the first fight's body, as the watch read it. */
interface Step {
  tick: number;
  /** The rider's askings so far. */
  asked: number;
  /** What the fight shows, read after the boss's move. */
  pose: string;
  /** A hazard of the body's own is in its tell or live. */
  own: boolean;
  /** What the fight answers at the door `committed`: 'true', 'false', or 'nothing'. */
  said: string;
  /** After the weapons' fire: the hold, what the body shows, its slow. */
  hold: number;
  shown: readonly string[];
  slow: number;
}
/** One attempt of the hand. */
interface Lay {
  tick: number;
  pose: string;
  own: boolean;
  holdBefore: number;
  holdAfter: number;
  /** The first step the resisted length is over, by the ctx's own count. */
  until: number;
}
interface Seen {
  body: number;
  steps: Step[];
  lays: Lay[];
}

/** The watch, and the hand that lays on the steps `at` names. */
function watched(asked: () => number, at: readonly number[]): { modules: Modules; seen: Seen } {
  const base = buildModules();
  const seen: Seen = { body: NO_STEP, steps: [], lays: [] };
  const modules: Modules = {
    ...base,
    weapons: {
      ...base.weapons,
      fire(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        const fight = state.boss;
        const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
        // The first fight's body alone.
        if (fight === null || body === undefined || (seen.body !== NO_STEP && seen.body !== body.id)) {
          base.weapons.fire(state, ctx);
          return;
        }
        seen.body = body.id;
        const pose = fight.pose ?? '';
        const own = state.hazards.some((h) => h.ownerId === body.id && h.owner === body.owner && (h.phase === 'tell' || h.phase === 'live'));
        const answer = base.boss.committed?.(state, ctx, body.id);
        const said = answer === undefined ? 'nothing' : String(answer);
        if (at.includes(tick)) {
          const holdBefore = body.stunUntil;
          freeze({ now: tick, ctx, state }, body);
          seen.lays.push({ tick, pose, own, holdBefore, holdAfter: body.stunUntil, until: tick + ctx.ticks(FREEZE_S * RESISTANCE) });
        }
        base.weapons.fire(state, ctx);
        seen.steps.push({ tick, asked: asked(), pose, own, said, hold: body.stunUntil, shown: [...(body.shown ?? [])], slow: body.slowMult });
      },
    },
  };
  return { modules, seen };
}

/** The bed's start with a level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
function startOn(level: LevelId): RunStart {
  return { ...start, level, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
}
/** The steps of the twin: a half of the level's length. A bound, no figure of the rule. */
function watchOf(level: LevelId): number {
  return Math.floor(ticksOf(data.level(level).lengthS) / TWO);
}

const LEVEL = LEVELS[NONE]!;
const LEVEL_R = LEVELS_R[NONE]!;
const SEED = BED_SEEDS[NONE]!;

/** A ride behind the watch, its hand laying on the steps named, to `cap` calls. */
function ride(name: string, at: readonly number[], cap: number, level: LevelId = LEVEL): { run: BedRun; seen: Seen } {
  const rider = new NoCardFighter();
  const watch = watched(() => rider.asked, at);
  const run = bedRun(`${name}, ${level}, the fighter who takes no card, seed ${SEED}`, SEED, rider, { start: startOn(level), capSteps: cap, modules: watch.modules });
  return { run, seen: watch.seen };
}

/** The twin. */
const TWIN = ride('the twin of the stages', [], watchOf(LEVEL));
/** The step of the first step of the twin's list, from `from` on, that `is` holds of; NO_STEP for none. */
function firstStep(steps: readonly Step[], from: number, is: (s: Step) => boolean): number {
  return steps.find((s) => s.tick >= from && is(s))?.tick ?? NO_STEP;
}
/** E, W, TELL and REST of the twin. */
const E = firstStep(TWIN.seen.steps, NONE, (s) => s.pose === ENTRY);
const W = firstStep(TWIN.seen.steps, NONE, (s) => s.pose === WINDUP);
const T = W === NO_STEP ? NO_STEP : firstStep(TWIN.seen.steps, W, (s) => s.pose === TELL);
const REST = T === NO_STEP ? NO_STEP : firstStep(TWIN.seen.steps, T, (s) => FREE.includes(s.pose) && !s.own);
/** The step of stage B's hand: half the resisted length before TELL. */
const HALF = Math.floor(RESISTED / TWO);
const B_AT = T === NO_STEP ? NO_STEP : T - HALF;
/** The last step a stage reads: a resisted length past REST. Its cap of calls: the twin's askings to there and the immunity's length more, the stage's own slack. */
const LAST = REST === NO_STEP ? NO_STEP : REST + RESISTED;
const CAP = (TWIN.seen.steps.find((s) => s.tick >= LAST)?.asked ?? NONE) + IMMUNITY;
const met = REST !== NO_STEP && CAP > IMMUNITY;

/** The stages; empty rides where the twin met no stretch (the clause of the stage says so). */
const none = { run: null as BedRun | null, seen: { body: NO_STEP, steps: [], lays: [] } as Seen };
const A = met ? ride('stage A, a Freeze on the first step of a windup', [W, W + RESISTED], CAP) : none;
const B = met ? ride('stage B, a Freeze that stands into the tell', [B_AT], CAP) : none;
const C = met ? ride('stage C, a Freeze on a rest', [REST], CAP) : none;
const D = met && E !== NO_STEP ? ride('stage D, a Freeze in the entry', [E], CAP) : none;
/** The Runner's twin; H of it; the stage's cap of calls as above. */
const TWIN_R = ride('the twin of the stages of a rest', [], watchOf(LEVEL_R), LEVEL_R);
const H = firstStep(TWIN_R.seen.steps, NONE, (s) => FREE.includes(s.pose) && s.own);
const capOf = (step: number): number => (TWIN_R.seen.steps.find((s) => s.tick >= step + RESISTED)?.asked ?? NONE) + IMMUNITY;
const F = H !== NO_STEP ? ride('stage F, a Freeze on a rest under a standing hazard of its own', [H], capOf(H), LEVEL_R) : none;
/** Each stage, its hand's first step, and the step it is read to. */
const STAGES = [
  { name: 'A', of: A, first: W, last: T + RESISTED },
  { name: 'B', of: B, first: B_AT, last: T + RESISTED },
  { name: 'C', of: C, first: REST, last: REST + RESISTED },
  { name: 'D', of: D, first: E, last: T + RESISTED },
] as const;
const STAGES_R = [{ name: 'F', of: F, first: H }] as const;

/** The twin again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  plain ??= bedRun(`the twin on the plain modules, ${LEVEL}, seed ${SEED}`, SEED, new NoCardFighter(), { start: startOn(LEVEL), capSteps: watchOf(LEVEL) });
  return plain;
}

/** The steps of a ride from `from` to before `to`. */
const between = (seen: Seen, from: number, to: number): Step[] => seen.steps.filter((s) => s.tick >= from && s.tick < to);
/** A step's line. */
const lineOf = (s: Step): string => `step ${s.tick}: the fight shows ${s.pose || 'no pose'}, answers ${s.said}; the body held to ${s.hold}, shows ${s.shown.join('+') || 'nothing'}, its slowMult ${s.slow}`;
/** The first of a clause's finds, as one text. */
const some = (lines: readonly string[]): string => lines.slice(NONE, SAID).join('\n');
/** The attempts on a committed body: A's first and B's, in a windup; D's, in the entry. */
const IN_WINDUP = [{ name: 'A', seen: A.seen }, { name: 'B', seen: B.seen }] as const;
const COMMITTED = [...IN_WINDUP, { name: 'D', seen: D.seen }] as const;

/** "The body is not shown frozen": a stage's first attempt raised no hold, and to the end of the resisted length the body is on no step held and on none shows frozen. */
function askNoHold(name: string, seen: Seen): void {
  const lay = seen.lays[NONE];
  expect(lay, `stage ${name} laid nothing`).toBeDefined();
  if (lay === undefined) return;
  expect(lay.holdAfter, `stage ${name}: the attempt on step ${lay.tick}, in ${lay.pose}, raised the hold from ${lay.holdBefore} to ${lay.holdAfter}`).toBe(lay.holdBefore);
  const stretch = between(seen, lay.tick, lay.until + ONCE);
  expect(stretch.length, `stage ${name}`).toBeGreaterThan(RESISTED);
  const held = stretch.filter((s) => s.tick < s.hold || s.shown.includes(FROZEN)).map(lineOf);
  expect(held.length, `stage ${name}: ${held.length} steps held or shown frozen after an attempt on a committed body:\n${some(held)}`).toBe(NONE);
}
/** "Lays the hard body slow for the resisted length": after every step of it the body is slowed and shows it; after the step it is over the body is whole again. */
function askSlow(name: string, seen: Seen): void {
  const lay = seen.lays[NONE];
  expect(lay, `stage ${name} laid nothing`).toBeDefined();
  if (lay === undefined) return;
  const stretch = between(seen, lay.tick, lay.until);
  expect(stretch.length, `stage ${name}`).toBe(RESISTED);
  const unslowed = stretch.filter((s) => !(s.slow <= WHOLE - HARD_SLOW) || !s.shown.includes(SLOW)).map(lineOf);
  expect(unslowed.length, `stage ${name}: ${unslowed.length} of the ${RESISTED} steps of the resisted length without the slow (a slowMult of ${WHOLE - HARD_SLOW} at the most):\n${some(unslowed)}`).toBe(NONE);
  const after = between(seen, lay.until, lay.until + ONCE).filter((s) => s.slow < WHOLE).map(lineOf);
  expect(after.length, `stage ${name}: the slow outlives the resisted length:\n${some(after)}`).toBe(NONE);
}

describe('a Freeze in a windup on the real loop: the hard-body slow and no hold, the tell on its step (LR67, the ruling ct77)', () => {
  it('the table of the first land names a level whose first fight is the Bombardier\'s, and the data has the four figures, each above nothing', () => {
    expect(LEVELS.length).toBe(ONCE);
    for (const figure of [FREEZE_S, RESISTANCE, IMMUNITY_S, HARD_SLOW]) expect(figure).toBeGreaterThan(NONE);
    expect(HARD_SLOW).toBeLessThan(WHOLE);
    expect(RESISTED).toBeGreaterThan(TWO);
    expect(IMMUNITY).toBeGreaterThan(RESISTED);
  });

  it('the stage is whole: the twin met a windup, its tell and a rest in that order, its body unheld, unslowed and showing no Freeze through them; each stage rode as the twin to its hand, and its hand laid on the steps and in the poses named', () => {
    const poses = [...new Set(TWIN.seen.steps.map((s) => s.pose))].join(', ');
    console.log(`the stage on ${LEVEL}, seed ${SEED}: the twin ${TWIN.run.steps} calls, the fight's body ${TWIN.seen.body} read on ${TWIN.seen.steps.length} steps, its poses ${poses || 'none'}; the entry from step ${E}, the windup from ${W}, the tell from ${T}, the rest from ${REST}; the resisted length ${RESISTED} steps, the immunity ${IMMUNITY}; stage B's hand on ${B_AT}; a stage's cap ${CAP} calls`);
    for (const stage of STAGES) console.log(`stage ${stage.name}: ${stage.of.run?.steps ?? NONE} calls; ${stage.of.seen.lays.map((l) => `an attempt on step ${l.tick} in ${l.pose || 'no pose'}, the hold ${l.holdBefore} before and ${l.holdAfter} after, the length over on ${l.until}`).join('; ') || 'no attempt'}`);
    expect(E, 'the twin met no entry').toBeGreaterThan(NO_STEP);
    // The entry runs unbroken to the windup, and a resisted length laid on its first step ends inside it.
    expect(W, 'the twin met no windup').toBeGreaterThan(E + RESISTED);
    expect(between(TWIN.seen, E, W).every((s) => s.pose === ENTRY), 'the twin\'s entry is broken before its windup').toBe(true);
    expect(T, 'the twin met no tell after the windup').toBeGreaterThan(W);
    expect(REST, 'the twin met no rest after the tell').toBeGreaterThan(T);
    // The windup runs unbroken to the tell, and is long enough for stage B's hand to stand inside it.
    expect(between(TWIN.seen, W, T).every((s) => s.pose === WINDUP), 'the twin\'s windup is broken before its tell').toBe(true);
    expect(B_AT).toBeGreaterThan(W);
    expect(B_AT + RESISTED).toBeGreaterThan(T);
    // The second attempt of stage A stands before the strike is done and inside the immunity.
    expect(W + RESISTED).toBeLessThan(REST);
    // What the stages show is the hand's: the twin's body is clean through the stretch.
    const unclean = between(TWIN.seen, E, LAST + ONCE).filter((s) => s.tick < s.hold || s.slow < WHOLE || s.shown.includes(FROZEN)).map(lineOf);
    expect(unclean.length, `the twin's body is held, slowed or shown frozen with no hand:\n${some(unclean)}`).toBe(NONE);
    for (const stage of STAGES) {
      const seen = stage.of.seen;
      expect(seen.body, `stage ${stage.name}`).toBe(TWIN.seen.body);
      expect(between(seen, NONE, stage.first).map(lineOf), `stage ${stage.name} to its hand`).toEqual(between(TWIN.seen, NONE, stage.first).map(lineOf));
      expect(seen.steps.some((s) => s.tick >= stage.last), `stage ${stage.name} ended before its last step`).toBe(true);
      for (const lay of seen.lays) expect(lay.until, `stage ${stage.name}`).toBe(lay.tick + RESISTED);
    }
    expect(A.seen.lays.map((l) => l.tick)).toEqual([W, W + RESISTED]);
    expect(A.seen.lays[NONE]?.pose).toBe(WINDUP);
    expect(ATTACKING).toContain(A.seen.lays[ONCE]?.pose);
    expect(B.seen.lays.map((l) => `${l.tick} ${l.pose}`)).toEqual([`${B_AT} ${WINDUP}`]);
    expect(C.seen.lays.map((l) => `${l.tick} ${l.own}`)).toEqual([`${REST} false`]);
    expect(TWIN.seen.steps.find((s) => s.tick === REST)?.said, `the fight's answer at the door on step ${REST}`).toBe('false');
    expect(FREE).toContain(C.seen.lays[NONE]?.pose);
    expect(D.seen.lays.map((l) => `${l.tick} ${l.pose}`)).toEqual([`${E} ${ENTRY}`]);
  });

  it('"a fight says it is committed from the first step of a windup to the end of its strike": on every step the twin\'s fight shows a windup, a tell or a strike it answers true at the door, and false on every step it shows a rest or a recovery', () => {
    const attacking = TWIN.seen.steps.filter((s) => ATTACKING.includes(s.pose));
    const free = TWIN.seen.steps.filter((s) => FREE.includes(s.pose));
    const other = TWIN.seen.steps.length - attacking.length - free.length;
    console.log(`the door on the twin: ${attacking.length} steps of a windup, a tell or a strike (answered true on ${attacking.filter((s) => s.said === 'true').length}), ${free.length} of a rest or a recovery (answered false on ${free.filter((s) => s.said === 'false').length}), ${other} of another pose, asked nothing`);
    expect(attacking.length).toBeGreaterThan(NONE);
    expect(free.length).toBeGreaterThan(NONE);
    const wrong = [...attacking.filter((s) => s.said !== 'true'), ...free.filter((s) => s.said !== 'false')].map(lineOf);
    expect(wrong.length, `${wrong.length} steps on which the fight does not say it:\n${some(wrong)}`).toBe(NONE);
  });

  it('"the body is not shown frozen": an attempt in a windup or in the entry raises no hold, and from its step to the end of the resisted length the body is on no step held and on none shows frozen', () => {
    for (const { name, seen } of COMMITTED) askNoHold(name, seen);
  });

  it('"lays the hard body slow for the resisted length": after every step from the attempt to the last of that length the body is slowed by `hard_body_control_slow` at the least and shows it; after the step the length is over it is whole again', () => {
    for (const { name, seen } of COMMITTED) askSlow(name, seen);
  });

  it('"one that stands into the tell": stage B\'s resisted length ends after the tell began, and the slow stands on every step of the tell inside it with no hold and no Freeze shown', () => {
    const lay = B.seen.lays[NONE];
    expect(lay, 'stage B laid nothing').toBeDefined();
    if (lay === undefined) return;
    expect(lay.tick).toBeLessThan(T);
    expect(lay.until).toBeGreaterThan(T);
    const inTell = between(B.seen, T, lay.until);
    expect(inTell.length).toBeGreaterThan(NONE);
    expect(inTell.every((s) => s.pose === TELL), `stage B's steps from the tell to the end of the length:\n${some(inTell.map(lineOf))}`).toBe(true);
    const wrong = inTell.filter((s) => s.tick < s.hold || s.shown.includes(FROZEN) || !(s.slow <= WHOLE - HARD_SLOW)).map(lineOf);
    expect(wrong.length, `${wrong.length} steps of the tell held, shown frozen or without the slow:\n${some(wrong)}`).toBe(NONE);
  });

  it('"with the immunity all the same": a second attempt, inside the immunity and before the strike is done, raises no hold and lays no slow: the body stays whole, unheld and not shown frozen through a resisted length', () => {
    const lay = A.seen.lays[ONCE];
    expect(lay, 'stage A laid no second attempt').toBeDefined();
    if (lay === undefined) return;
    expect(lay.tick).toBeLessThan((A.seen.lays[NONE]?.until ?? NO_STEP) + IMMUNITY);
    expect(lay.holdAfter, `the second attempt, on step ${lay.tick} in ${lay.pose}, raised the hold from ${lay.holdBefore} to ${lay.holdAfter}`).toBe(lay.holdBefore);
    const stretch = between(A.seen, lay.tick, lay.until + ONCE);
    expect(stretch.length).toBeGreaterThan(RESISTED);
    const wrong = stretch.filter((s) => s.tick < s.hold || s.shown.includes(FROZEN) || s.slow < WHOLE).map(lineOf);
    expect(wrong.length, `${wrong.length} steps held, shown frozen or slowed after an attempt inside the immunity:\n${some(wrong)}`).toBe(NONE);
  });

  it('"its tell must not slide": on stage A and on stage B the first tell begins on the step it begins on the twin, with a hazard of the body\'s own in its tell on that step', () => {
    expect(TWIN.seen.steps.find((s) => s.tick === T)?.own, 'the twin\'s tell has no hazard of its own on its first step').toBe(true);
    for (const { name, seen } of IN_WINDUP) {
      const began = firstStep(seen.steps, W, (s) => s.pose === TELL);
      expect(began, `stage ${name}: the tell began on step ${began}, on the twin on ${T}`).toBe(T);
      expect(between(seen, W, T).every((s) => s.pose === WINDUP), `stage ${name}: the windup is broken before its tell`).toBe(true);
      expect(seen.steps.find((s) => s.tick === T)?.own, `stage ${name}: no hazard of its own in its tell on step ${T}`).toBe(true);
    }
  });

  it('"the entry of a boss is committed" (ct80): on every step the twin\'s fight shows the entry it answers true at the door; on stage D the entry runs unbroken to the windup, which begins on the twin\'s step', () => {
    const entry = TWIN.seen.steps.filter((s) => s.pose === ENTRY);
    console.log(`the entry on the twin: ${entry.length} steps, answered true on ${entry.filter((s) => s.said === 'true').length}`);
    expect(entry.length).toBeGreaterThan(RESISTED);
    const wrong = entry.filter((s) => s.said !== 'true').map(lineOf);
    expect(wrong.length, `${wrong.length} steps of the entry on which the fight does not say it:\n${some(wrong)}`).toBe(NONE);
    expect(firstStep(D.seen.steps, E, (s) => s.pose !== ENTRY), 'stage D: the entry ended on another step than the twin\'s').toBe(W);
    expect(D.seen.steps.find((s) => s.tick === W)?.pose).toBe(WINDUP);
  });

  it('LR67, "may hard-freeze only in a move, rest or recovery" (and ct81, "one where it rests with none and the hold rises"): an attempt on a rest with no hazard of its own, where the role answers false at the door, raises the hold to the resisted length from its step, and the body shows frozen after that step', () => {
    const lay = C.seen.lays[NONE];
    expect(lay, 'stage C laid nothing').toBeDefined();
    if (lay === undefined) return;
    expect(lay.holdBefore).toBeLessThanOrEqual(lay.tick);
    expect(lay.holdAfter, `the attempt on step ${lay.tick}, in ${lay.pose}: the hold ${lay.holdBefore} before, ${lay.holdAfter} after`).toBe(lay.tick + RESISTED);
    const at = C.seen.steps.find((s) => s.tick === lay.tick);
    expect(at?.shown, at === undefined ? 'no step' : lineOf(at)).toContain(FROZEN);
  });

  it('the stage of a rest is whole: the table names a level whose first fight is the Runner\'s; its twin met a rest or a recovery under a hazard of its own, the fight answering false on it, its body clean through a resisted length from it; the stage rode as the twin to its hand, which laid there', () => {
    const free = TWIN_R.seen.steps.filter((s) => FREE.includes(s.pose));
    console.log(`the stage of a rest on ${LEVEL_R}, seed ${SEED}: the twin ${TWIN_R.run.steps} calls, the fight's body ${TWIN_R.seen.body} read on ${TWIN_R.seen.steps.length} steps, its poses ${[...new Set(TWIN_R.seen.steps.map((s) => s.pose))].join(', ') || 'none'}; ${free.length} steps of a rest or a recovery, ${free.filter((s) => s.own).length} of them under a hazard of its own (answered false on ${free.filter((s) => s.own && s.said === 'false').length}); the first under one ${H}`);
    for (const stage of STAGES_R) console.log(`stage ${stage.name}: ${stage.of.run?.steps ?? NONE} calls; ${stage.of.seen.lays.map((l) => `an attempt on step ${l.tick} in ${l.pose || 'no pose'}, a hazard of its own ${l.own ? 'standing' : 'not standing'}, the hold ${l.holdBefore} before and ${l.holdAfter} after, the length over on ${l.until}`).join('; ') || 'no attempt'}`);
    expect(LEVELS_R.length).toBe(ONCE);
    expect(H, 'the twin met no rest or recovery with a hazard of its own standing').toBeGreaterThan(NO_STEP);
    for (const stage of STAGES_R) {
      const seen = stage.of.seen;
      expect(TWIN_R.seen.steps.find((s) => s.tick === stage.first)?.said, `the fight's answer at the door on step ${stage.first}`).toBe('false');
      const unclean = between(TWIN_R.seen, stage.first, stage.first + RESISTED + ONCE).filter((s) => s.tick < s.hold || s.slow < WHOLE || s.shown.includes(FROZEN)).map(lineOf);
      expect(unclean.length, `the twin's body is held, slowed or shown frozen with no hand:\n${some(unclean)}`).toBe(NONE);
      expect(seen.body, `stage ${stage.name}`).toBe(TWIN_R.seen.body);
      expect(between(seen, NONE, stage.first).map(lineOf), `stage ${stage.name} to its hand`).toEqual(between(TWIN_R.seen, NONE, stage.first).map(lineOf));
      expect(seen.steps.some((s) => s.tick >= stage.first + RESISTED), `stage ${stage.name} ended before its last step`).toBe(true);
      expect(seen.lays.map((l) => `${l.tick} ${l.own} ${l.until}`), `stage ${stage.name}`).toEqual([`${stage.first} true ${stage.first + RESISTED}`]);
      expect(FREE).toContain(seen.lays[NONE]?.pose);
    }
  });

  it('"the word adds and never takes away" (ct81): an attempt on a rest or a recovery with a hazard of the body\'s own standing, where the role answers false at the door, raises no hold and shows no Freeze; it lays the slow for the resisted length', () => {
    askNoHold('F', F.seen);
    askSlow('F', F.seen);
  });

  it('the watch moved nothing: the twin ends as the same ride on the plain modules does; and the bed\'s guards find no fault on the twin', () => {
    const again = plainOf();
    expect(TWIN.run.steps).toBe(again.steps);
    expect(TWIN.run.hash).toBe(again.hash);
    // A minus zero in the state is said and not asked: the contract lets one stand, it is hashed as zero.
    console.log(`the twin: ${TWIN.run.faultCount} faults of the bed's guards; a minus zero in the state: ${TWIN.run.minusZero ?? 'none'}`);
    expect(TWIN.run.faults.slice(NONE, SAID).join('\n')).toBe('');
    expect(TWIN.run.faultCount).toBe(NONE);
  });
});
