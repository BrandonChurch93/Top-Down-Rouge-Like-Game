// The integration bed: whole runs of the first level on whatever modules src/sim/index.ts holds, watched at
// every tick. Nothing here is a module of the game and nothing here mends one: a fault is written down with
// its tick and held up by the test.
//
// No number of the game is typed here: the caps, the patience and the bounds are computed from settings and
// from the level's row. The seeds and the legs of the scripted steering are the script's own, no numbers of
// the game.
import { TAU, cos, hypot, sin } from '../../../src/core/math';
import { Stream } from '../../../src/core/rng';
import { kitCard } from '../../../src/data';
import {
  EVENT_TYPES, MODULE_NAMES, NO_TICK, STEER_GRID, STEPS, barrierStrays, blastStrays, buildData, buildModules, createSim, directorWordsStray, entryMarksStray, faceToldStrays, fieldZoomRateStrays, fieldZoomStart, hitKindStrays, firstHit, firstRideStart, hashState, killKind, moveRound,
  figureStrays, frontStrays, gatePassStrays, groundStrays, makerStrays, partStandStrays, pieceStrays, resumeSim, riderDirStrays, riderHitPosStrays, seenStrays, sentStrays, shapeShowStrays, shapeWhatStrays, shotStrays, strikeBeatStrays, sinceTurnStrays, sweepStrays, solidGap, solidsOf, stubModules, teethStrays, ticksOf,
} from '../../../src/sim/index';
import type { CapRowName, InputBody, Modules, ReplayFile, RunStart, Sim, SimEvent, Solid, State, StepReport, Vec, WeaponShape } from '../../../src/sim/index';
import { fillFaults, fillLine, newFillFacts, newFillWatch } from './fills';
import type { FillFacts } from './fills';
import { markFaults, markLine, newMarkFacts, newMarkWatch } from './marks';
import type { MarkFacts } from './marks';
import { knightRoom, newRingFacts, newRingWatch, notePushes, ringLine, watchRing } from './ring';
import type { RingFacts } from './ring';
import { newPostFacts, newPostWatch, postFaults, postLine, postsAfter, postsBefore } from './posts';
import type { PostFacts } from './posts';
import { lockLines, newLockFacts, noteLocks } from './locks';
import type { LockFacts, NearReader } from './locks';
import { newPlaceFacts, notePlace, placeLines } from './place';
import type { PlaceFacts } from './place';
import { newSolidFacts, newSolidWatch, solidFaults, solidLine } from './solid-to-be';
import type { SolidFacts } from './solid-to-be';
import { newWayFacts, noteWay, wayLine } from './way';
import type { EventsHeld } from './events-held';
import type { WayFacts } from './way';

export const data = buildData();
export const start: RunStart = firstRideStart(data);
export const level = data.level(start.level);

/** Whole numbers that are only the seeds of the bed. */
export const BED_SEEDS = [20261202, 20261203] as const;

/** A second of ticks: a unit of time. */
const SECOND = ticksOf(1);

/** The word of a LiftRider who has not let go yet: the contract's word for no tick. */
export const LIFT_NOT_YET = NO_TICK;

/** The word of a PocketRider for no tick of his own: none to stand from (the scout), none met yet. The contract's word for no tick. */
export const POCKET_NEVER = NO_TICK;

/**
 * The stated cap of a run, in calls of step(): twice the level's length. A run that reaches it has not ended
 * by a named end (a boss no weapon can kill holds the wave clock for ever); the bed says so and holds the
 * run's ticks to the same rules.
 */
export const CAP_STEPS = 2 * ticksOf(level.lengthS);

/** How long the rider of the bed tries to close a hand, a chest or a prompt before he calls it stuck: run_checkpoint_s of gate ticks. */
const PATIENCE = ticksOf(data.number('run_checkpoint_s'));

// ---------------------------------------------------------------------------------------------------
// Which modules are real

const stubs = stubModules();

/** The names of the modules of a registry that are not the contract's stubs. */
export function realModules(modules: Modules = buildModules()): string[] {
  return MODULE_NAMES.filter((name) => modules[name] !== stubs[name]);
}

// ---------------------------------------------------------------------------------------------------
// The spy: every call the loop makes of a module, apart from the calls one module makes of another

export interface Spy {
  modules: Modules;
  /** The calls made by the loop since the last take, as "<module>.<function>". */
  take(): string[];
  /** How often each function was called by another module (through ctx.modules), by name. */
  nested: Record<string, number>;
  /** How many calls of enemies.damage gave back damage dealt: the landed hits. */
  landed: number;
  /** Called when a function of a module has given back, with its name and what it was called with. */
  after: ((label: string, args: unknown[]) => void) | null;
  /** Called when a function of a module begins, with its name and how many functions of modules run above it (R73: who wrote a post). */
  before: ((label: string, above: number) => void) | null;
}

export function spyOn(modules: Modules): Spy {
  let depth = 0;
  let calls: string[] = [];
  const nested: Record<string, number> = {};
  const out: Record<string, Record<string, unknown>> = {};
  for (const name of MODULE_NAMES) {
    const module = modules[name] as unknown as Record<string, unknown>;
    const wrapped: Record<string, unknown> = {};
    for (const key of Object.keys(module)) {
      const fn = module[key];
      if (typeof fn !== 'function') {
        wrapped[key] = fn;
        continue;
      }
      const label = `${name}.${key}`;
      wrapped[key] = (...args: unknown[]) => {
        if (depth === 0) calls.push(label);
        else nested[label] = (nested[label] ?? 0) + 1;
        spy.before?.(label, depth);
        depth += 1;
        try {
          const result = (fn as (...a: unknown[]) => unknown).apply(module, args);
          if (label === 'enemies.damage' && (result as { dealt?: number } | undefined)?.dealt! > 0) spy.landed += 1;
          spy.after?.(label, args);
          return result;
        } finally {
          depth -= 1;
        }
      };
    }
    out[name] = wrapped;
  }
  const spy: Spy = {
    modules: out as unknown as Modules,
    take() {
      const taken = calls;
      calls = [];
      return taken;
    },
    nested,
    landed: 0,
    after: null,
    before: null,
  };
  return spy;
}

/** The functions of the registry a world tick runs, in the order of STEPS (steps 2 to 15; "loop" is the loop's own). */
const WORLD: string[] = STEPS.filter((s) => s.n >= 2).flatMap((s) => s.calls as readonly string[]).filter((c) => !c.startsWith('loop.'));
/** Those the contract words for every live tick, whatever is due: the steps with one call of a module and no condition. */
const ALWAYS: string[] = WORLD.filter((c) => !['field.quarter', 'field.beginClear', 'chests.open', 'boss.falling', 'cards.openHand', 'boss.warning'].includes(c));
/** The steps skipped once the level is cleared in step 8. */
const AFTER_CLEAR: string[] = STEPS.filter((s) => s.skippedAfterClear).flatMap((s) => s.calls as readonly string[]);
/**
 * What the loop calls when it takes an input `view`, at the gate and under a closed gate too
 * (src/sim/contract/modules.ts, solidsWindow: "the loop calls it when it takes an input `view` at the gate,
 * where no step of the field runs"). It is no step of the table, so STEPS does not name it. Until Dec 8, 2026
 * the list below did not hold it and no rider of the bed sent a view: a turned window was called a fault
 * (tests/sim/integration/restless-ride.test.ts).
 */
const AT_A_VIEW = 'field.solidsWindow';
/** What the gate may call (steps 0 and 1, what opens after a closed overlay, and the solids' window at a view). */
const GATE: string[] = [
  ...STEPS.filter((s) => s.n < 2).flatMap((s) => s.calls as readonly string[]).filter((c) => !c.startsWith('loop.')),
  'chests.open', 'boss.falling', 'cards.openHand', 'rider.rewardsClosed', 'field.endRun', AT_A_VIEW,
];

function inOrder(calls: string[], order: string[]): boolean {
  let at = 0;
  for (const call of calls) {
    const found = order.indexOf(call, at);
    if (found < 0) return false;
    at = found + 1;
  }
  return true;
}

/** What is wrong with the order of one call of step(), or null. `views`: how many inputs `view` the step was given. */
export function orderFault(calls: string[], worldTick: boolean, phaseBefore: State['run']['phase'], views: number): string | null {
  // The loop asks the solids' window once for every view it takes, and for nothing else.
  const asked = calls.filter((c) => c === AT_A_VIEW).length;
  if (asked !== views) return `the solids' window was asked ${asked} times at the gate for ${views} views sent`;
  if (!worldTick) return calls.every((c) => GATE.includes(c)) ? null : 'a world step under a closed gate';
  if (phaseBefore === 'settling') {
    const world = calls.filter((c) => !GATE.includes(c));
    // The camera's step, where the rider holds one, then the settlement (the loop's settleTick; the lead's
    // ruling of Dec 2, 2026, 9:11 PM MT).
    const settle = world.filter((c) => c !== 'rider.settleCamera');
    const cameraFirst = world.indexOf('rider.settleCamera') <= 0 && world.filter((c) => c === 'rider.settleCamera').length <= 1;
    return settle.length === 1 && settle[0] === 'field.settle' && cameraFirst ? null : `more than the camera and the settlement in a settling tick: ${world.join(', ')}`;
  }
  const first = calls.findIndex((c) => WORLD.includes(c) && !GATE.includes(c));
  if (first < 0) return 'a world tick that ran no step';
  if (!calls.slice(0, first).every((c) => GATE.includes(c))) return 'a world step before the gate was done';
  const tick = calls.slice(first);
  if (!tick.every((c) => WORLD.includes(c))) return `a call that is no step of STEPS: ${tick.find((c) => !WORLD.includes(c))}`;
  if (!inOrder(tick, WORLD)) return 'out of the order of STEPS';
  if (tick.includes('field.beginClear')) {
    const run = tick.find((c) => AFTER_CLEAR.includes(c));
    return run === undefined ? null : `a step that is skipped after Clear ran: ${run}`;
  }
  // A tick the rider's death ends early (step 12) runs no later step; every step before it must have run.
  const last = WORLD.indexOf(tick[tick.length - 1]!);
  const missing = ALWAYS.find((c) => WORLD.indexOf(c) <= last && !tick.includes(c));
  return missing === undefined ? null : `a step left out: ${missing}`;
}

// ---------------------------------------------------------------------------------------------------
// The state at every tick

/** Where a value of the state is not plain data (a number that is not finite, undefined, a function, a class), or null. */
export function notPlain(value: unknown, path: string, zeros: string[]): string | null {
  switch (typeof value) {
    case 'number':
      if (!Number.isFinite(value)) return `${path} is ${String(value)}`;
      if (Object.is(value, -0) && zeros.length === 0) zeros.push(path);
      return null;
    case 'string':
    case 'boolean':
      return null;
    case 'object':
      break;
    default:
      return `${path} is ${typeof value}`;
  }
  if (value === null) return null;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const fault = notPlain(value[i], `${path}[${i}]`, zeros);
      if (fault !== null) return fault;
    }
    return null;
  }
  const proto = Object.getPrototypeOf(value) as unknown;
  if (proto !== Object.prototype && proto !== null) return `${path} is no plain object`;
  const object = value as Record<string, unknown>;
  for (const key in object) {
    // A key whose value is undefined is as if it were not there (the rule of the hash, and JSON drops it).
    if (object[key] === undefined) continue;
    const fault = notPlain(object[key], `${path}.${key}`, zeros);
    if (fault !== null) return fault;
  }
  return null;
}

function whole(n: number): boolean {
  return Number.isInteger(n) && n >= 0;
}

/** Ids rising and under the next id of their kind; gives a fault or null. */
function idFault(list: readonly { id: number }[], next: number, name: string, ordered: boolean): string | null {
  const seen = ordered ? null : new Set<number>();
  let last = -1;
  for (const thing of list) {
    if (!whole(thing.id) || thing.id >= next) return `${name}: the id ${thing.id} is not under nextId ${next}`;
    if (seen === null) {
      if (thing.id <= last) return `${name}: the id ${thing.id} follows ${last} (ids are unique and in id order)`;
      last = thing.id;
    } else {
      if (seen.has(thing.id)) return `${name}: the id ${thing.id} is there twice`;
      seen.add(thing.id);
    }
  }
  return null;
}

/** The bounds of the far removal (game-plan/BALANCE-feel.md l.400): past the screen edge by this, for longer than this. */
const FAR_MARGIN = data.number('despawn_far_margin_L');
/**
 * The plan removes a non-attacking ordinary body after despawn_far_delay_s beyond the margin, and names
 * exceptions (a cued attacker). The bed allows twice the delay before it calls a body left too far out.
 */
const FAR_TICKS = 2 * ticksOf(data.number('despawn_far_delay_s'));

/** The plan's word of the role that runs with its loot (game-plan/ENEMIES-behaviours.md l.486). */
const PLUNDERER = 'Plunderer';
/** "One live Plunderer in a level at a time" (game-plan/ENEMIES-behaviours.md l.488): the plan's own count. */
const ONE_RUNNER = 1;

/**
 * WHY A BODY AT NO HEALTH MAY STAND IN THE LIST, by the plan; null where it may not, and the bed calls it.
 * Found Dec 7, 2026 on the fighter's rides of the levels after the fifth: the guard was written on the first
 * level, which sends neither thing, and called both.
 * - A boss's part (src/sim/boss/role.ts, PART_FORM; CONTRACT 3, B15; the Warchief's planted standard,
 *   game-plan/boss-cards/LA1-borderland-keep.md l.148, l.149): "its bar is its hp over its maxHp ... the
 *   frame's boss.damage lowers its health by the hit and never removes it". Toppled, the standard lies at
 *   no health until it is raised "with a full bar".
 * - A lord whose victory is locked (game-plan/ENEMIES-lords.md l.43: "On reaching zero in the final phase,
 *   lock victory immediately, ... stop damage globally and play its six death keys ... in lord_death_s"):
 *   the fight's own body, in a fight that has phases (BossFight.phases: "Absent ... a boss or a giant"),
 *   and no target any more. A lord at no health who is still a target is called as before.
 * Everything else at no health and not gone is called as before: a body of the waves, a helper, a boss or
 * a giant. It reads the fight and the body alone, so that a test hands it both.
 */
export function zeroHealthLeave(
  fight: Pick<NonNullable<State['boss']>, 'enemyId' | 'phases'> | null,
  enemy: Pick<State['enemies'][number], 'id' | 'owner' | 'form' | 'targetable'>,
): string | null {
  if (enemy.owner !== 'boss') return null;
  if (enemy.form === 'part') return 'a part of a boss: its bar is its health, and it is never removed for it';
  if (fight !== null && fight.enemyId === enemy.id && fight.phases !== undefined && !enemy.targetable) return 'a lord whose victory is locked';
  return null;
}

/**
 * WHY A BODY OF THE WAVES MAY STAND FAR PAST THE SCREEN'S EDGE, by the plan; null where the far removal is
 * its rule, and the bed calls a body left out longer than twice its delay. A Plunderer
 * (game-plan/ENEMIES-behaviours.md l.488: "Do not escape before that clock expires ... When eligible, only
 * crossing an authored gate on a walled field or reaching off-camera in Open Field finishes the escape ...
 * no disappearance short of it"; game-plan/BALANCE.md l.197): on a walled field he runs from the rider past
 * the screen's edge and stands off until his clock lets him go out by a gate, longer than the far
 * removal's delay. Found Dec 7, 2026 on the fighter's rides of the levels after the fifth. NOT HELD by the
 * bed in its place: that he goes at all; "One live Plunderer in a level at a time" is.
 */
export function farLeave(enemy: Pick<State['enemies'][number], 'role'>): string | null {
  return enemy.role === PLUNDERER ? 'a Plunderer: he leaves by his own escape, never by the far removal' : null;
}

/**
 * "One live Plunderer in a level at a time" (game-plan/ENEMIES-behaviours.md l.488): the fault where more
 * than one body of the waves of that role stands not gone, else null. The guard the bed holds of a
 * Plunderer in the place of the far removal's.
 */
export function runnersFault(enemies: readonly Pick<State['enemies'][number], 'id' | 'body' | 'owner' | 'role' | 'gone'>[]): string | null {
  const runners = enemies.filter((e) => e.owner === 'enemies' && e.role === PLUNDERER && !e.gone);
  return runners.length > ONE_RUNNER ? `${runners.length} Plunderers live at once: ${runners.map((e) => `enemy ${e.id} (${e.body})`).join(', ')}` : null;
}

/** The watch of one run: what it remembers from tick to tick. */
interface Watch {
  far: Map<number, number>;
  nextId: State['nextId'];
  kills: number;
  tick: number;
  wave: number;
  gateTick: number;
  /** The view's zoom after the last call, and whether a fight has stood in the ride. */
  zoom: number;
  fought: boolean;
  /** The weapons' shapes as they stood after the last call, each a copy of its own. */
  shapes: WeaponShape[];
}

function newWatch(state: State): Watch {
  return { far: new Map(), nextId: { ...state.nextId }, kills: state.stats.kills, tick: state.clock.tick, wave: state.clock.wave, gateTick: state.run.gateTick, zoom: state.view.zoom, fought: state.boss !== null, shapes: state.shapes.map((shape) => ({ ...shape })) };
}

/** Every fault of the state after one call of step(). */
function stateFaults(state: State, worldTick: boolean, watch: Watch, zeros: string[]): string[] {
  const faults: string[] = [];
  const plain = notPlain(state, 'state', zeros);
  if (plain !== null) faults.push(`not plain data: ${plain}`);

  // The clocks.
  const clock = state.clock;
  if (!whole(clock.tick) || !whole(clock.wave) || !whole(state.run.gateTick)) faults.push('a clock is no whole number');
  if (clock.wave > clock.tick) faults.push(`the wave clock ${clock.wave} is ahead of the world clock ${clock.tick}`);
  if (clock.tick !== watch.tick + (worldTick ? 1 : 0)) faults.push(`the world clock went from ${watch.tick} to ${clock.tick} in a call with${worldTick ? '' : ' no'} world tick`);
  if (clock.wave < watch.wave || clock.wave > watch.wave + 1) faults.push(`the wave clock went from ${watch.wave} to ${clock.wave}`);
  if (state.run.gateTick !== watch.gateTick + 1) faults.push(`the gate clock went from ${watch.gateTick} to ${state.run.gateTick}`);
  watch.tick = clock.tick;
  watch.wave = clock.wave;
  watch.gateTick = state.run.gateTick;

  // Ids.
  const next = state.nextId;
  for (const kind of Object.keys(next) as (keyof State['nextId'])[]) {
    if (next[kind] < watch.nextId[kind]) faults.push(`nextId.${kind} went back from ${watch.nextId[kind]} to ${next[kind]}`);
    watch.nextId[kind] = next[kind];
  }
  const ids = [
    idFault(state.enemies, next.enemy, 'enemies', true),
    idFault(state.hazards, next.hazard, 'hazards', true),
    idFault(state.field.gems, next.gem, 'gems', false),
    idFault(state.field.coins, next.coin, 'coins', false),
    idFault(state.field.pickups, next.pickup, 'pickups', false),
    idFault(state.field.chests, next.chest, 'chests', false),
    idFault(state.field.props, next.prop, 'props', false),
  ];
  for (const fault of ids) if (fault !== null) faults.push(fault);

  // Health.
  const rider = state.rider;
  const live = state.run.phase === 'live';
  if (!(rider.maxHp > 0)) faults.push(`the rider's maximum health is ${rider.maxHp}`);
  if (rider.hp > rider.maxHp) faults.push(`the rider's health ${rider.hp} is over its maximum ${rider.maxHp}`);
  if (rider.maxHp !== state.build.derived.maxHp) faults.push(`rider.maxHp ${rider.maxHp} does not follow build.derived.maxHp ${state.build.derived.maxHp}`);
  if (live && worldTick && rider.hp <= 0 && state.run.overlay?.kind !== 'revive') faults.push(`the rider is at ${rider.hp} health and the run goes on with no revive prompt`);
  if (rider.facing !== 1 && rider.facing !== -1) faults.push(`the rider faces ${String(rider.facing)}`);
  for (const enemy of state.enemies) {
    if (!(enemy.maxHp > 0) || enemy.hp > enemy.maxHp) faults.push(`enemy ${enemy.id} (${enemy.body}) has ${enemy.hp} health of ${enemy.maxHp}`);
    if (live && worldTick && enemy.gone) faults.push(`enemy ${enemy.id} (${enemy.body}) is gone and still in the list after the clean-up`);
    else if (live && worldTick && enemy.hp <= 0 && zeroHealthLeave(state.boss, enemy) === null) faults.push(`enemy ${enemy.id} (${enemy.body}) is at ${enemy.hp} health, not gone, after the tick`);
    if (!(enemy.radius > 0) || !(enemy.hurtRadius > 0)) faults.push(`enemy ${enemy.id} (${enemy.body}) has the radius ${enemy.radius} and the hurt radius ${enemy.hurtRadius}`);
  }
  if (live && worldTick) for (const hazard of state.hazards) if (hazard.phase === 'spent') faults.push(`hazard ${hazard.id} (${hazard.attack}) is spent and still in the list after the clean-up`);
  // T49, Hazard.flown: a shot's way flown is a number, never under nought.
  for (const hazard of state.hazards) if (shotStrays(hazard)) faults.push(`hazard ${hazard.id} (${hazard.attack}) says a way flown of ${String(hazard.flown)}`);
  // Hazard.strikeBeat (row O2229): the beat a mark strikes on is a whole number, one or more.
  for (const hazard of state.hazards) if (strikeBeatStrays(hazard)) faults.push(`hazard ${hazard.id} (${hazard.attack}) says the beat ${String(hazard.strikeBeat)}`);
  // T52, the swept fan: its mark is the whole fan and the part that hurts on a live tick lies in it.
  for (const hazard of state.hazards) for (const fault of sweepStrays(hazard)) faults.push(`hazard ${hazard.id} (${hazard.attack}) at the world tick ${state.clock.tick}: ${fault}`);
  // T53: a mark kept whole while a front hurts inside it (marks.ts, frontStrays; the five words of DANGER_MARK_KINDS, T53).
  for (const hazard of state.hazards) for (const fault of frontStrays(hazard)) faults.push(`hazard ${hazard.id} (${hazard.attack}) at the world tick ${state.clock.tick}: ${fault}`);
  // The round after T53, Hazard.pieceOf: the pieces of one drawn thing name one first piece and stand first piece first (pieces.ts, pieceStrays).
  for (const fault of pieceStrays(state.hazards)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // Hazard.figures: the figures a row shows are each a body's word and a place (figures.ts, figureStrays).
  for (const fault of figureStrays(state.hazards)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // Hazard.seen: seen and hurting no more is a word of the two, on a hazard a hit spends (seen.ts, seenStrays).
  for (const fault of seenStrays(state.hazards)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // T52, the word teeth: on a lane alone, and written by no maker but a lord's.
  for (const hazard of state.hazards) for (const fault of teethStrays(hazard, state.boss)) faults.push(`hazard ${hazard.id} (${hazard.attack}) at the world tick ${state.clock.tick}: ${fault}`);
  // T49, Barrier.from: a barrier was raised at or before this tick and before its own end.
  for (const barrier of state.field.barriers ?? []) if (barrierStrays(barrier, state.clock.tick)) faults.push(`barrier ${barrier.id} says it was raised at tick ${String(barrier.from)}, at the world tick ${state.clock.tick}, with its end at ${barrier.until}`);
  // T49, BossFight.entryMarks: a call's marks hold a point and their ticks never run backwards. T50: and
  // no state holds marks whose end is the tick it holds or behind it (the key goes in the step of the tick endAt).
  if (entryMarksStray(state.boss, state.clock.tick)) faults.push(`the fight's entry marks stray: ${state.boss!.entryMarks!.marks.length} points, from ${state.boss!.entryMarks!.from}, live at ${state.boss!.entryMarks!.liveAt}, end at ${state.boss!.entryMarks!.endAt}, at the world tick ${state.clock.tick}`);
  // R26, BossFight.grounds: a signature's neutral grounds hold their form, and none stands past its end (grounds.ts, groundStrays).
  for (const fault of groundStrays(state.boss, state.clock.tick)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // Enemy.passesGates: a body its owner asks the gates for as their passer says true or nothing (gate-pass.ts, gatePassStrays).
  for (const fault of gatePassStrays(state.enemies)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // O297, Enemy.goTo, harmlessUntil, pausedUntil: a helper its boss sends or stands still says a place of two finite numbers and whole ticks, or nothing (sent.ts, sentStrays).
  for (const fault of sentStrays(state.enemies)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // The marks' edges, Hazard.ownerId: a mark's maker is a body the state has made, or NO_MAKER (maker.ts, makerStrays).
  for (const fault of makerStrays(state.hazards, state.nextId.enemy)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // O433, O43, O44: the words of the director's bag that the enemies read have their form (director-words.ts, directorWordsStray).
  for (const fault of directorWordsStray(state)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // T50, Rider.dir: the last direction ridden is a pair of length 1 in every state (GAME-PLAN-systems.md l.92).
  if (riderDirStrays(state)) faults.push(`the rider's last direction ridden is no pair of length 1: ${JSON.stringify(state.rider.dir)}`);
  // T51, Rider.faceToldDir: a told direction stands only beside a told side and is of length 1.
  if (faceToldStrays(state)) faults.push(`the rider's told direction strays: ${JSON.stringify(state.rider.faceToldDir)} beside the told side ${String(state.rider.faceTold)}`);
  // T51, Enemy.stand: a part alone says how it stands, by a word of the three, since a tick not ahead; a lying one alone says when it stands again, a tick ahead.
  if (partStandStrays(state)) faults.push(`a body's word of how it stands strays at the world tick ${state.clock.tick}: ${JSON.stringify(state.enemies.filter((body) => body.stand !== undefined).map((body) => ({ id: body.id, form: body.form, stand: body.stand })))}`);
  // T51, WeaponShape.show: a show is never listed again with a later last tick, says the word on every tick it is listed, and is no flight.
  if (shapeShowStrays(watch.shapes, state.shapes)) faults.push(`a weapon's shape strays in its word \`show\` at the world tick ${state.clock.tick}: ${JSON.stringify(state.shapes.filter((shape) => 'show' in shape).map((shape) => [shape.id, shape.weapon, shape.from, shape.until, shape.flight ?? false]))}`);
  // WeaponShape.sinceTurn: a shape in flight alone says how far it has flown since its turn, a length of nought or more (shapes.ts, sinceTurnStrays).
  for (const fault of sinceTurnStrays(state.shapes)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  // WeaponShape.what: a shape that holds the key holds a word of one letter or more (shapes.ts, shapeWhatStrays).
  for (const fault of shapeWhatStrays(state.shapes)) faults.push(`at the world tick ${state.clock.tick}: ${fault}`);
  watch.shapes = state.shapes.map((shape) => ({ ...shape }));
  // The contract's revision 1: state.departed holds the last tick's leavings and this one's, in the order they left.
  let leftAt = state.clock.tick - 1;
  for (const d of state.departed) {
    if (d.tick < leftAt || d.tick > state.clock.tick) faults.push(`state.departed holds enemy ${d.enemyId} that left at tick ${d.tick}, out of its two ticks or out of order`);
    else leftAt = d.tick;
    if (state.enemies.some((e) => e.id === d.enemyId && !e.gone)) faults.push(`state.departed holds enemy ${d.enemyId}, which is still on the field`);
    // T48, Departure.blast: the leaving's tick, then the strike's end, then the recovery's.
    if (blastStrays(d)) faults.push(`state.departed holds enemy ${d.enemyId} (${d.body}) that left at tick ${d.tick} with a blast whose strike ends at ${d.blast!.strikeUntil} and whose recovery ends at ${d.blast!.recoverUntil}: out of their order`);
  }

  // The counts.
  const stats = state.stats;
  if (!whole(stats.kills) || stats.kills < watch.kills) faults.push(`the kill count went from ${watch.kills} to ${stats.kills}`);
  watch.kills = stats.kills;
  if (!whole(state.xp.level) || state.xp.current < 0) faults.push(`the run level is ${state.xp.level} with ${state.xp.current} experience`);
  for (const [name, left] of Object.entries(state.charges)) if (!whole(left)) faults.push(`the charge ${name} is ${left}`);
  if (state.gold.collected < 0 || state.gold.banked < 0) faults.push(`gold: ${state.gold.collected} collected, ${state.gold.banked} banked`);
  if (!(state.view.w > 0) || !(state.view.h > 0)) faults.push(`the view is ${state.view.w} by ${state.view.h}`);
  // The field zoom (the lead's order of Dec 5, 2026, 1:06 PM MT): the sides shown are the base's times the
  // zoom that stands, and no tick shows a view closer than the ride's start value.
  if (state.view.w !== state.view.base.w * state.view.zoom || state.view.h !== state.view.base.h * state.view.zoom) {
    faults.push(`the view is ${state.view.w} by ${state.view.h}, not its base ${state.view.base.w} by ${state.view.base.h} times its zoom ${state.view.zoom}`);
  }
  if (state.view.zoom < fieldZoomStart(state.meta.start, data)) faults.push(`the view's zoom ${state.view.zoom} is closer than the ride's start value ${fieldZoomStart(state.meta.start, data)}`);
  // T51, the field zoom's rate (addendum 031, rules 1 and 5): before the ride's first fight the view's zoom is
  // the field's value itself: from one world tick to the next it never falls and rises by no more than one
  // tick of the rate. From the first fight on the row rests: the ease into a ring and back goes by the camera's own time.
  if (state.boss !== null) watch.fought = true;
  if (worldTick && !watch.fought && fieldZoomRateStrays(watch.zoom, state.view.zoom, data)) faults.push(`the view's zoom went from ${watch.zoom} to ${state.view.zoom} in one world tick before any fight: it fell, or rose faster than the rate`);
  watch.zoom = state.view.zoom;

  // No ordinary body farther outside the field than the plan allows.
  if (worldTick && live) {
    const halfW = state.view.w / 2 + FAR_MARGIN;
    const halfH = state.view.h / 2 + FAR_MARGIN;
    const seen = new Set<number>();
    for (const enemy of state.enemies) {
      if (enemy.owner !== 'enemies' || enemy.form !== 'regular' || farLeave(enemy) !== null) continue;
      const out = Math.abs(enemy.pos.x - state.view.x) > halfW + enemy.radius || Math.abs(enemy.pos.y - state.view.y) > halfH + enemy.radius;
      if (!out) continue;
      seen.add(enemy.id);
      const ticks = (watch.far.get(enemy.id) ?? 0) + 1;
      watch.far.set(enemy.id, ticks);
      if (ticks === FAR_TICKS + 1) {
        faults.push(`enemy ${enemy.id} (${enemy.body}) stood more than despawn_far_margin_L past the screen edge for more than twice despawn_far_delay_s: at ${enemy.pos.x.toFixed(2)}, ${enemy.pos.y.toFixed(2)}, the view at ${state.view.x.toFixed(2)}, ${state.view.y.toFixed(2)}`);
      }
    }
    for (const id of watch.far.keys()) if (!seen.has(id)) watch.far.delete(id);
    const runners = runnersFault(state.enemies);
    if (runners !== null) faults.push(runners);
  }
  return faults;
}

// Contract 3B: EVENT_TYPES is every event name (contract 3's names stand in it), so it alone is the list.
const KINDS: readonly string[] = EVENT_TYPES;

/** The bed's check of a tick's events: each is a kind of the contract, carries a tick that has run, and is plain data. */
export function eventFaults(events: readonly SimEvent[], state: State): string[] {
  const faults: string[] = [];
  for (const event of events) {
    if (!KINDS.includes(event.type)) faults.push(`an event of no kind of the contract: ${String(event.type)}`);
    if (!whole(event.tick) || event.tick > state.clock.tick) faults.push(`the event ${event.type} carries the tick ${event.tick} at the world tick ${state.clock.tick}`);
    const plain = notPlain(event, `event ${event.type}`, []);
    if (plain !== null) faults.push(`not plain data: ${plain}`);
    // T51: a hit's event says `kind` for a tick of a status alone; a blow's word on it is a sender's fault.
    if (hitKindStrays(event)) faults.push(`enemyHit of enemy ${String((event as { id?: number }).id)} carries a kind that is not 'status'`);
    // O199: a hit on the rider names the place it came from as a pair of finite numbers, or names none (hits.ts, riderHitPosStrays).
    if (riderHitPosStrays(event)) faults.push(`riderHit (${String((event as { attack?: string }).attack)}) carries a place that is none: ${JSON.stringify((event as { pos?: unknown }).pos)}`);
    // T49, the end's own word: a barrier that is told as ended stands in the list no longer.
    if (event.type === 'barrierEnded' && event.tick === state.clock.tick && (state.field.barriers ?? []).some((b) => b.id === event.id)) faults.push(`barrierEnded (${event.how}) names barrier ${event.id}, which still stands`);
  }
  return faults;
}

/**
 * The contract's revision 1, the three kinds of a kill's credit: a helper that the rider kills pays no XP,
 * gold or chest and counts in the run's raw kills. Read before stateFaults, while the watch still holds the
 * counts of the tick before. A thing the field drops lies where the body fell, so a new pickup or a chest
 * at a killed helper's place is its pay.
 */
function creditFaults(events: readonly SimEvent[], state: State, watch: Watch): string[] {
  const faults: string[] = [];
  let earned = 0;
  for (const event of events) {
    if (event.type !== 'enemyKilled') continue;
    const kind = killKind(event);
    if (kind !== 'removal') earned += 1;
    if (event.helper !== undefined && event.helper !== (event.form === 'helper')) faults.push(`enemyKilled of enemy ${event.id} says helper ${String(event.helper)} of a body of the form ${event.form}`);
    if (kind !== 'helperKill') continue;
    const here = (pos: { x: number; y: number }) => pos.x === event.pos.x && pos.y === event.pos.y;
    for (const pickup of state.field.pickups) if (pickup.id >= watch.nextId.pickup && here(pickup.pos)) faults.push(`the killed helper ${event.id} left the pickup ${pickup.id} (${pickup.kind}, ${pickup.amount})`);
    for (const other of events) if (other.type === 'chestDropped' && other.tick === event.tick && here(other.pos)) faults.push(`the killed helper ${event.id} dropped the chest ${other.id}`);
  }
  if (state.stats.kills - watch.kills < earned) faults.push(`${earned} kills the rider earned in the tick (helpers among them) and the run's kill count rose by ${state.stats.kills - watch.kills}`);
  for (const d of state.departed) if (d.helper !== (d.form === 'helper')) faults.push(`state.departed says helper ${String(d.helper)} of enemy ${d.enemyId} of the form ${d.form}`);
  return faults;
}

// ---------------------------------------------------------------------------------------------------
// What a run saw, per module

export interface Facts {
  loop: { steps: number; worldTicks: number; end: string; endTick: number; waveS: number; checkpoints: Record<string, number> };
  rider: { ridden: number; hits: number; taken: number; hitsTaken: number; healed: number; lowestHp: number; maxHp: number; revivePrompts: number; revived: number };
  director: { spawned: Record<string, number>; mostBodies: number; elitesArrived: number; events: number };
  /**
   * `foeHits`: the events enemyHit that say `source: 'enemy'` (CONTRACT 3, H13, src/sim/contract/events.ts:
   * a hit no weapon of the rider dealt, the Sapper's blast, the Dead Fuse). Such a hit is landed by the
   * enemies themselves with no call of enemies.damage, so it is no hit of `weapons.hits` and none of `landed`.
   */
  enemies: { hazards: number; killed: number; helpersKilled: number; removed: number; kills: number; leftAtEnd: number; foeHits: number };
  weapons: { hits: number; dealt: number; byWeapon: Record<string, number>; carried: string[]; relics: string[]; evolved: number; fused: number };
  boss: {
    warnings: number; fieldCleared: number; ringsLocked: number; openings: number; killed: number; startTicks: number[]; killTicks: number[];
    /**
     * The fights that ended with no kill (the event bossEscaped; CONTRACT 3, B5), in the order told: the
     * fight's place in the level's row, its card, the world's tick as it stood after the step that told
     * it, and the health of the fight's own body as the bed last saw it standing (`bodyLast`: after the
     * step before, since the body is out of the list by the telling); null where the bed saw none.
     */
    escapes: { fight: number; card: string; tick: number; hp: number | null; maxHp: number | null }[];
    bodyLast: { hp: number; maxHp: number } | null;
    /** The tick of each opening's start, and each tick on which helpers were called (a rally). */
    openTicks: number[]; rallyTicks: number[];
    /** In a fight: the most helpers standing at once, how many stood at each opening's start, and the rider's hits by attack and class. */
    mostHelpers: number; helpersAtOpen: number[]; hitsBy: Record<string, number>; takenBy: Record<string, number>;
    /**
     * In a fight: every mark the boss laid, as it first stood in the state: the hazard's id, the tick, the
     * attack's name on its card, the tick it goes live, and, once that tick has run with the mark still
     * standing at the call before it, how many helpers stood at that call (null for a mark that never came to
     * its strike: the fight ended, or the loop began again at a revive).
     */
    marks: { id: number; tick: number; attack: string; liveAt: number; helpersBefore: number | null }[];
    /** The bed's own bookkeeping for `marks`: the highest hazard id seen, and the boss's marks and the helpers at the last call. */
    lastHazard: number; standing: number[]; helpersLast: number;
  };
  cards: { xp: number; levels: number; runLevel: number; hands: number; picks: number; skips: number; tools: number };
  /**
   * The chests of the ride by its events. `chosen`: the choices that named a recipe (the event
   * chestChoice with a choice; exact-rules D3); `notNow`: those that named none.
   */
  chests: { dropped: number; opened: number; collected: number; chosen: number; notNow: number };
  field: { pickups: Record<string, number>; quarters: number; gold: number; banked: number; lines: Record<string, number>; gemsLeft: number; coinsLeft: number };
  events: Record<string, number>;
  nested: Record<string, number>;
  /** The calls of enemies.damage that dealt damage: the landed hits of the weapons. */
  landed: number;
  /** The camera at a ring and the pushes at its wall (ring.ts). */
  ring: RingFacts;
  /** Contract 3's fills as the run showed them (fills.ts). */
  fills: FillFacts;
  /** The starts that asked a way out, as the rider and the enemies count them (way.ts). */
  way: WayFacts;
  /** The printed footprints of the hazards, by their words, and the neutral ones that strayed (marks.ts). */
  marks: MarkFacts;
  /** The hazards that will be a solid, and those that stood live with no barrier under them (solid-to-be.ts). */
  solids: SolidFacts;
  posts: PostFacts;
  /** The fights in which no place passed for the Hierarch's standard (place.ts; addendum 014, rule 4). */
  place: PlaceFacts;
  /** The locks the ride met, read by rules 2 and 5 of addendum 007 (locks.ts; rule 9's second and third measures, the bed's half). */
  locks: LockFacts;
  /** The ride's field events, started and not held, by kind and by why (events-held.ts). */
  held: EventsHeld;
  /** A walled level: the field laid bounds on the state at the run's start. */
  walled: boolean;
}

function newFacts(): Facts {
  return {
    loop: { steps: 0, worldTicks: 0, end: 'none', endTick: 0, waveS: 0, checkpoints: {} },
    rider: { ridden: 0, hits: 0, taken: 0, hitsTaken: 0, healed: 0, lowestHp: 0, maxHp: 0, revivePrompts: 0, revived: 0 },
    director: { spawned: {}, mostBodies: 0, elitesArrived: 0, events: 0 },
    enemies: { hazards: 0, killed: 0, helpersKilled: 0, removed: 0, kills: 0, leftAtEnd: 0, foeHits: 0 },
    weapons: { hits: 0, dealt: 0, byWeapon: {}, carried: [], relics: [], evolved: 0, fused: 0 },
    boss: { warnings: 0, fieldCleared: 0, ringsLocked: 0, openings: 0, killed: 0, startTicks: [], killTicks: [], escapes: [], bodyLast: null, openTicks: [], rallyTicks: [], mostHelpers: 0, helpersAtOpen: [], hitsBy: {}, takenBy: {}, marks: [], lastHazard: -1, standing: [], helpersLast: 0 },
    cards: { xp: 0, levels: 0, runLevel: 0, hands: 0, picks: 0, skips: 0, tools: 0 },
    chests: { dropped: 0, opened: 0, collected: 0, chosen: 0, notNow: 0 },
    field: { pickups: {}, quarters: 0, gold: 0, banked: 0, lines: {}, gemsLeft: 0, coinsLeft: 0 },
    events: {},
    nested: {},
    landed: 0,
    ring: newRingFacts(),
    fills: newFillFacts(),
    way: newWayFacts(),
    marks: newMarkFacts(),
    solids: newSolidFacts(),
    posts: newPostFacts(),
    place: newPlaceFacts(),
    locks: newLockFacts(),
    held: { started: {}, notHeld: {} },
    walled: false,
  };
}

function bump(counts: Record<string, number>, key: string, by = 1): void {
  counts[key] = (counts[key] ?? 0) + by;
}

function countEvents(facts: Facts, events: readonly SimEvent[]): void {
  for (const e of events) {
    bump(facts.events, e.type);
    switch (e.type) {
      case 'enemySpawned':
        bump(facts.director.spawned, e.form);
        if (e.form === 'helper' && facts.boss.rallyTicks[facts.boss.rallyTicks.length - 1] !== e.tick) facts.boss.rallyTicks.push(e.tick);
        break;
      case 'eliteArrived': facts.director.elitesArrived += 1; break;
      case 'eventStarted': facts.director.events += 1; bump(facts.held.started, e.kind); break;
      case 'eventNotHeld': {
        const row = (facts.held.notHeld[e.kind] ??= {});
        row[e.why] = (row[e.why] ?? 0) + 1;
        break;
      }
      case 'enemyKilled': {
        const kind = killKind(e);
        if (kind === 'removal') facts.enemies.removed += 1;
        else facts.enemies.killed += 1;
        if (kind === 'helperKill') facts.enemies.helpersKilled += 1;
        break;
      }
      case 'enemyHit':
        // A foe's hit on a foe is told by the same event and is none of the weapons' (Facts.enemies.foeHits).
        if (e.source === 'enemy') facts.enemies.foeHits += 1;
        else { facts.weapons.hits += 1; facts.weapons.dealt += e.amount; }
        break;
      case 'evolved': facts.weapons.evolved += 1; break;
      case 'fused': facts.weapons.fused += 1; break;
      case 'riderHit': facts.rider.hits += 1; facts.rider.taken += e.taken; break;
      case 'riderHealed': facts.rider.healed += e.amount; break;
      case 'revivePrompt': facts.rider.revivePrompts += 1; break;
      case 'revived': facts.rider.revived += 1; break;
      case 'pickupCollected': bump(facts.field.pickups, e.kind); break;
      case 'quarterReached': facts.field.quarters += 1; break;
      case 'xpGained': facts.cards.xp += e.amount; break;
      case 'levelEarned': facts.cards.levels += 1; break;
      case 'handOpened': facts.cards.hands += 1; break;
      case 'handPicked': facts.cards.picks += 1; break;
      case 'handSkipped': facts.cards.skips += 1; break;
      case 'toolUsed': facts.cards.tools += 1; break;
      case 'chestDropped': facts.chests.dropped += 1; break;
      case 'chestOpened': facts.chests.opened += 1; break;
      case 'chestCollected': facts.chests.collected += 1; break;
      case 'chestChoice': if (e.choice === null) facts.chests.notNow += 1; else facts.chests.chosen += 1; break;
      case 'bossWarning': facts.boss.warnings += 1; break;
      case 'fieldCleared': facts.boss.fieldCleared += 1; break;
      case 'ringLocked': facts.boss.ringsLocked += 1; break;
      case 'bossOpen': if (e.open) { facts.boss.openings += 1; facts.boss.openTicks.push(e.tick); } break;
      case 'bossKilled': facts.boss.killed += 1; break;
      case 'checkpoint': bump(facts.loop.checkpoints, e.why); break;
      default: break;
    }
  }
}

function closeFacts(facts: Facts, state: State, steps: number, spy: Spy, firstHazard: number): void {
  noteWay(facts.way, state);
  facts.loop.steps = steps;
  facts.loop.worldTicks = state.clock.tick;
  facts.loop.end = state.run.end === null ? 'cap' : state.run.end.route;
  facts.loop.endTick = state.run.end === null ? state.clock.tick : state.run.end.tick;
  facts.loop.waveS = state.clock.wave / data.stepHz;
  facts.rider.hitsTaken = state.stats.hitsTaken;
  facts.rider.maxHp = state.rider.maxHp;
  facts.enemies.hazards = state.nextId.hazard - firstHazard;
  facts.enemies.kills = state.stats.kills;
  facts.enemies.leftAtEnd = state.enemies.length;
  facts.weapons.byWeapon = { ...state.stats.damageByWeapon };
  facts.weapons.carried = state.build.weapons.map((s) => `${s.item}:${s.rank}${s.form === 'base' ? '' : `:${s.form}`}`);
  facts.weapons.relics = state.build.relics.map((s) => `${s.item}:${s.rank}`);
  facts.boss.startTicks = [...state.stats.bossStartTicks];
  facts.boss.killTicks = [...state.stats.bossKillTicks];
  facts.cards.runLevel = state.xp.level;
  facts.field.gold = state.gold.collected;
  facts.field.banked = state.gold.banked;
  facts.field.lines = { ...state.gold.lines };
  facts.field.gemsLeft = state.field.gems.length;
  facts.field.coinsLeft = state.field.coins.length;
  facts.nested = { ...spy.nested };
  facts.landed = spy.landed;
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/** What a fight did to the rider and how many helpers stood: read after each call, while a boss stands in its ring. */
/** The fights that ended with no kill, each with its body's health as last seen (Facts, boss.escapes). */
function escapeFacts(facts: Facts, events: readonly SimEvent[], state: State): void {
  for (const e of events) {
    if (e.type !== 'bossEscaped') continue;
    const last = facts.boss.bodyLast;
    facts.boss.escapes.push({ fight: e.fight, card: e.card, tick: state.clock.tick, hp: last === null ? null : last.hp, maxHp: last === null ? null : last.maxHp });
  }
  const fight = state.boss;
  const own = fight === null ? undefined : state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  facts.boss.bodyLast = own === undefined ? null : { hp: own.hp, maxHp: own.maxHp };
}

function fightFacts(facts: Facts, events: readonly SimEvent[], state: State): void {
  if (state.boss === null || state.boss.stage !== 'fight') return;
  let helpers = 0;
  for (const enemy of state.enemies) if (enemy.form === 'helper' && !enemy.gone) helpers += 1;
  if (helpers > facts.boss.mostHelpers) facts.boss.mostHelpers = helpers;
  for (const e of events) {
    if (e.type === 'bossOpen' && e.open) facts.boss.helpersAtOpen.push(helpers);
    if (e.type === 'riderHit') {
      const key = `${e.attack} (${e.class})`;
      bump(facts.boss.hitsBy, key);
      bump(facts.boss.takenBy, key, e.taken);
    }
  }
  // The boss's marks: a hazard of the boss's that the bed has not seen (the ids only rise).
  let highest = facts.boss.lastHazard;
  for (const h of state.hazards) {
    if (h.owner !== 'boss' || h.id <= facts.boss.lastHazard) continue;
    if (h.id > highest) highest = h.id;
    facts.boss.marks.push({ id: h.id, tick: state.clock.tick, attack: h.attack, liveAt: h.liveAt, helpersBefore: null });
  }
  facts.boss.lastHazard = highest;
  // A mark comes to its strike when the tick it goes live at has run and it stood at the call before.
  for (const mark of facts.boss.marks) {
    if (mark.helpersBefore === null && mark.liveAt === state.clock.tick && facts.boss.standing.includes(mark.id)) mark.helpersBefore = facts.boss.helpersLast;
  }
  facts.boss.standing = state.hazards.filter((h) => h.owner === 'boss').map((h) => h.id);
  facts.boss.helpersLast = helpers;
}

/** The giant's cry in the first fight (card G1): the marks of that name laid before the fight's end. */
export function criesOf(f: Facts): Facts['boss']['marks'] {
  const end = f.boss.killTicks[0] ?? Infinity;
  const cry = kitCard('G1').name;
  return f.boss.marks.filter((m) => m.attack === cry && m.tick < end);
}

/** The lengths between the starts of the openings of the first fight, in seconds: a boss's loop as a rider meets it. */
export function loopsOf(f: Facts): { count: number; shortestS: number; longestS: number; meanS: number } | null {
  const end = f.boss.killTicks[0] ?? Infinity;
  const ticks = f.boss.openTicks.filter((t) => t <= end);
  if (ticks.length < 2) return null;
  const gaps = ticks.slice(1).map((t, i) => (t - ticks[i]!) / SECOND);
  return { count: gaps.length, shortestS: Math.min(...gaps), longestS: Math.max(...gaps), meanS: gaps.reduce((a, b) => a + b, 0) / gaps.length };
}

/** The facts of a run as the lines the bed prints: one line a module. */
export function factLines(name: string, real: readonly string[], f: Facts): string[] {
  const tag = (module: string): string => `${module}${real.includes(module) ? '' : ' (stub)'}`;
  const loops = loopsOf(f);
  const list = (counts: Record<string, number>): string => Object.entries(counts).map(([k, v]) => `${k} ${round(v)}`).join(', ') || 'none';
  return [
    `BED ${name}: ended by ${f.loop.end} at tick ${f.loop.endTick} (wave clock ${round(f.loop.waveS)} s), ${f.loop.steps} calls, ${f.loop.worldTicks} world ticks; checkpoints: ${list(f.loop.checkpoints)}`,
    `  ${tag('rider')}: rode ${round(f.rider.ridden)} L; hits ${f.rider.hits} (stats ${f.rider.hitsTaken}), health taken ${round(f.rider.taken)}, healed ${round(f.rider.healed)}, lowest ${round(f.rider.lowestHp)} of ${round(f.rider.maxHp)}; revive prompts ${f.rider.revivePrompts}, revived ${f.rider.revived}`,
    `  ${tag('director')}: spawned ${list(f.director.spawned)}; most bodies at once ${f.director.mostBodies}; elites arrived ${f.director.elitesArrived}; events ${f.director.events}`,
    `  ${tag('enemies')}: hazards made ${f.enemies.hazards}; killed ${f.enemies.killed}, helpers among them ${f.enemies.helpersKilled} (stats.kills ${f.enemies.kills}; enemyKilled without credit ${f.enemies.removed}); bodies left at the end ${f.enemies.leftAtEnd}`,
    `  ${tag('weapons')}: landed hits ${f.landed}, events enemyHit ${f.weapons.hits}, damage ${round(f.weapons.dealt)} by events; by stats: ${list(f.weapons.byWeapon)}; carried ${f.weapons.carried.join(' ') || 'none'}; relics ${f.weapons.relics.join(' ') || 'none'}; evolved ${f.weapons.evolved}, fused ${f.weapons.fused}`,
    `  ${tag('boss')}: warnings ${f.boss.warnings}, field clearings ${f.boss.fieldCleared}, rings locked ${f.boss.ringsLocked}, openings ${f.boss.openings}, killed ${f.boss.killed}; fights began at ${f.boss.startTicks.join(', ') || 'none'}, ended at ${f.boss.killTicks.join(', ') || 'none'}${loops === null ? '' : `; the first fight: its first opening ${round((f.boss.openTicks[0]! - f.boss.startTicks[0]!) / SECOND)} s in, ${loops.count} loops between openings of ${round(loops.shortestS)} to ${round(loops.longestS)} s (mean ${round(loops.meanS)} s), helpers called at ${f.boss.rallyTicks.length} ticks, the cry of card G1 laid ${criesOf(f).length} times and struck ${criesOf(f).filter((m) => m.helpersBefore !== null).length}`}${f.boss.startTicks.length === 0 ? '' : `; in the fights: most helpers at once ${f.boss.mostHelpers}, at each opening ${f.boss.helpersAtOpen.join(' ') || 'none'}; the rider hit by ${list(f.boss.hitsBy)}, health taken by ${list(f.boss.takenBy)}`}`,
    `  ${tag('cards')}: experience ${round(f.cards.xp)}, levels earned ${f.cards.levels} (run level ${f.cards.runLevel}), hands ${f.cards.hands}, picks ${f.cards.picks}, skips ${f.cards.skips}, tools ${f.cards.tools}`,
    `  ${tag('chests')}: dropped ${f.chests.dropped}, opened ${f.chests.opened}, collected ${f.chests.collected}`,
    `  ${tag('field')}: pickups ${list(f.field.pickups)}; quarters ${f.field.quarters}; gold collected ${round(f.field.gold)}, banked ${round(f.field.banked)}; lines: ${list(f.field.lines)}; left on the ground: ${f.field.gemsLeft} gems, ${f.field.coinsLeft} coins`,
    `  calls between modules: ${list(f.nested)}`,
    ringLine(f.ring),
    // Only for a ride that met a lock: every other ride prints what it printed before (locks.ts).
    ...lockLines(f.locks),
    fillLine(f.fills),
    wayLine(f.way),
    markLine(f.marks),
    solidLine(f.solids),
    postLine(f.posts),
    // Only for a fight with no place: every other ride prints what it printed before (place.ts).
    ...placeLines(f.place),
  ];
}

// ---------------------------------------------------------------------------------------------------
// The riders of the bed: they read the state as a player reads the screen and answer through inputs alone

export interface BedRider {
  inputs(state: State): InputBody[];
}

/** The answers to a hand, a chest and the revive prompt, the same for both riders. */
class Answers {
  private overlayKey = '';
  private openFor = 0;

  /** The inputs for an open overlay; null when none is open. Throws when an overlay cannot be closed. */
  answer(state: State): InputBody[] | null {
    const overlay = state.run.overlay;
    if (overlay === null) {
      this.overlayKey = '';
      return null;
    }
    const key = overlay.kind === 'hand' ? `hand ${overlay.handNo}` : overlay.kind === 'chest' ? `chest ${overlay.chestId}` : 'the revive prompt';
    if (key !== this.overlayKey) {
      this.overlayKey = key;
      this.openFor = 0;
    }
    this.openFor += 1;
    if (state.run.gateTick < overlay.inputFrom) return [];
    const waited = state.run.gateTick - overlay.inputFrom;
    if (waited > 2 * PATIENCE || this.openFor > 4 * PATIENCE) throw new Error(`${key} could not be closed by any input in ${this.openFor} gate ticks`);
    if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
    if (overlay.kind === 'chest') {
      if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
      return [{ type: 'prompt', prompt: 'chestCollect' }];
    }
    if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
    if (overlay.cards.length === 0 || waited > PATIENCE) return [{ type: 'skip' }];
    return [{ type: 'pick', position: overlay.handNo % overlay.cards.length }];
  }
}

/** The share of the view's narrower side the bed's rider looks: one part in so many, a count of the bed. */
const LOOK_PARTS = 4;

/**
 * HOW FAR THE BED'S RIDER LOOKS, in L: a quarter of the NARROWER side of the view as the state holds it,
 * after the zoom (the lead's ruling of Dec 6, 2026, 1:58 AM MT on the boss builder's finding). The one
 * function of that share: the kiter turns from the bodies within it (EveryTickRider) and looks that far
 * round a solid (clearSteer); a test or a probe that needs the share reads it here and keeps no copy.
 * Before the ruling it was a quarter of the view's WIDTH. On the bed's own start that is the same length
 * (the view is a square, firstRideStart), and on a view taller than wide; on a window wider than tall it
 * reached past the screen's top and foot (on a sideways phone in a ring a quarter of the width is more
 * than half the height), so the rider turned from bodies the screen does not show and stood off a boss
 * beyond his own reach. It reads the view after the zoom, as a player reads the screen: at a closer start
 * he looks less far, in a ring farther.
 */
export function lookOf(state: State): number {
  return Math.min(state.view.w, state.view.h) / LOOK_PARTS;
}

/** The steers a rider who looks for a way weighs: sixteen, even round the compass. */
export const COMPASS: readonly (readonly [number, number])[] = Array.from({ length: 16 }, (_, k) => [cos((k * TAU) / 16), sin((k * TAU) / 16)] as const);

/** The knight's body, as the solids and a ring's wall stop it. */
export const BODY_L = data.number('rider_body_radius_L');

/** The ring that holds the knight now: the locked ring of a fight that is on; null when none does. */
function wallOf(state: State): { x: number; y: number; r: number } | null {
  const fight = state.boss;
  return fight !== null && fight.ring !== null && fight.ring.locked && fight.stage !== 'dead' ? fight.ring : null;
}

/** The solids of the state's list any part of which the knight's body could reach within `look` L of where he stands. */
function solidsAbout(state: State, look: number): Solid[] {
  return solidsOf(state).filter((s) => solidGap(s.shape, state.rider.pos.x, state.rider.pos.y, BODY_L) < look);
}

/**
 * Where the knight would stand after he held the steer (cx, cy) for `look` L: the way taken in parts of his
 * body's radius, each part's end put out of every solid it lies in (the contract's moveRound, the sum the
 * rules slide a body by) and brought back inside the wall of a ring that holds him. A rider's reckoning and
 * no rule: it reads the state and writes nothing.
 */
export function rideOn(state: State, about: readonly Solid[], cx: number, cy: number, look: number): Vec {
  const wall = wallOf(state);
  const most = wall === null ? 0 : Math.max(0, wall.r - BODY_L);
  let at: Vec = { x: state.rider.pos.x, y: state.rider.pos.y };
  const parts = Math.ceil(look / BODY_L);
  for (let k = 0; k < parts; k++) {
    at = moveRound(about, at.x, at.y, BODY_L, (cx * look) / parts, (cy * look) / parts);
    if (wall === null) continue;
    const out = hypot(at.x - wall.x, at.y - wall.y);
    if (out > most) at = { x: wall.x + ((at.x - wall.x) * most) / out, y: wall.y + ((at.y - wall.y) * most) / out };
  }
  return at;
}

/**
 * The way round: null when no solid stands within a look of the knight, or when the steer (x, y) leads a
 * look ahead past every solid and inside the wall, so that a ride that meets no solid is steered as it was
 * before the bed knew of them. Else the steer of the wanted one and the sixteen of the compass that does
 * best by this sum: how far the look's ride carries him along the wanted way, less what of the look he
 * loses standing against a solid or a wall. So a free ride across the wanted way beats a ride into a corner,
 * and he goes round a solid by the side that keeps most of his way.
 */
export function clearSteer(state: State, x: number, y: number): readonly [number, number] | null {
  // A look: as far as the kiter sees the bodies he turns from (lookOf).
  const look = lookOf(state);
  const about = solidsAbout(state, look);
  if (about.length === 0) return null;
  const p = state.rider.pos;
  const wall = wallOf(state);
  const end = { x: p.x + x * look, y: p.y + y * look };
  const inside = wall === null || hypot(end.x - wall.x, end.y - wall.y) <= Math.max(0, wall.r - BODY_L);
  if (inside && firstHit(about, p.x, p.y, end.x, end.y, BODY_L) === null) return null;
  let best: readonly [number, number] = [x, y];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const [cx, cy] of [[x, y] as const, ...COMPASS]) {
    const at = rideOn(state, about, cx, cy, look);
    const dx = at.x - p.x;
    const dy = at.y - p.y;
    const score = dx * x + dy * y - (look - hypot(dx, dy));
    if (score > bestScore) { bestScore = score; best = [cx, cy]; }
  }
  return best;
}

/**
 * The way to the nearest gem the knight can reach, a steer of length 1 (the gatherer's, EveryTickRider): of
 * the gems on the ground, inside the wall of a ring that holds him, the one nearest him; null where there
 * is none or he stands on it.
 * A rider's reckoning and no rule: it reads the state and writes nothing.
 */
function gemWay(state: State): readonly [number, number] | null {
  const p = state.rider.pos;
  const wall = wallOf(state);
  let best: readonly [number, number] | null = null;
  let least = Number.POSITIVE_INFINITY;
  for (const gem of state.field.gems) {
    if (wall !== null && hypot(gem.pos.x - wall.x, gem.pos.y - wall.y) > Math.max(0, wall.r - BODY_L)) continue;
    const dx = gem.pos.x - p.x;
    const dy = gem.pos.y - p.y;
    const d = hypot(dx, dy);
    if (d > 0 && d < least) { least = d; best = [dx / d, dy / d]; }
  }
  return best;
}

/** The legs of the scripted steering: the eight ways of the compass, each ridden for LEG_S seconds, then the next. */
const DIAGONAL = Math.round(STEER_GRID * Math.SQRT1_2);
const LEGS: readonly (readonly [number, number])[] = [
  [STEER_GRID, 0], [DIAGONAL, DIAGONAL], [0, STEER_GRID], [-DIAGONAL, DIAGONAL],
  [-STEER_GRID, 0], [-DIAGONAL, -DIAGONAL], [0, -STEER_GRID], [DIAGONAL, -DIAGONAL],
];
const LEG_S = 3;

/** The scripted rider: a round of the compass, a new leg every LEG_S seconds; the seed turns the round's first leg. */
export class ScriptedRider implements BedRider {
  private readonly answers = new Answers();
  private sent = -1;

  constructor(private readonly seed: number) {}

  inputs(state: State): InputBody[] {
    const answer = this.answers.answer(state);
    if (answer !== null) return answer;
    const leg = (Math.floor(state.clock.tick / (LEG_S * SECOND)) + this.seed) % LEGS.length;
    if (leg === this.sent) return [];
    this.sent = leg;
    const [x, y] = LEGS[leg]!;
    return [{ type: 'steer', x, y }];
  }
}

/**
 * The knight who never steers (kit/addenda/042-no-hurt-before-the-first-steer.md, rule 1: "a press that is
 * no move ... does not end the window"): he answers a hand, a chest and the prompt as the other riders of
 * the bed do, and sends nothing else. `hold`, where it is given, is the knight who took hold on the
 * level's first step and let go: the steer is sent once, at his first asking with no overlay open, a steer
 * of nought at the next, and nothing ever after.
 */
export class StandRider implements BedRider {
  private readonly answers = new Answers();
  private asked = 0;

  constructor(private readonly hold: (InputBody & { type: 'steer' }) | null = null) {}

  inputs(state: State): InputBody[] {
    const answer = this.answers.answer(state);
    if (answer !== null || this.hold === null) return answer ?? [];
    this.asked += 1;
    if (this.asked === 1) return [this.hold];
    if (this.asked === 2) return [{ type: 'steer', x: 0, y: 0 }];
    return [];
  }
}

/**
 * The knight who rides one way, turns for a few steps as a lifting thumb rolls, and lets go
 * (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md, rule 1: "On the tick the steering falls silent
 * after a ride"). He answers a hand, a chest and the prompt as the other riders of the bed do. At his
 * askings with no overlay open he sends `way` for `ride` of them, `turn` for `roll` more (`way` on, where
 * `turn` is null: the twin who never rolled), a steer of nought at the next, and nothing ever after.
 * `letGoAt` is the world's tick he was asked on when he sent the nought, LIFT_NOT_YET until then. `seen`,
 * where it is given, is handed the state at every asking, before anything is answered.
 */
export class LiftRider implements BedRider {
  private readonly answers = new Answers();
  private asked = 0;
  letGoAt: number = LIFT_NOT_YET;

  constructor(
    private readonly way: InputBody & { type: 'steer' },
    private readonly ride: number,
    private readonly turn: (InputBody & { type: 'steer' }) | null,
    private readonly roll: number,
    private readonly seen: ((state: State) => void) | null = null,
  ) {}

  inputs(state: State): InputBody[] {
    this.seen?.(state);
    const answer = this.answers.answer(state);
    if (answer !== null) return answer;
    this.asked += 1;
    if (this.asked <= this.ride) return [this.way];
    if (this.asked <= this.ride + this.roll) return [this.turn ?? this.way];
    if (this.asked > this.ride + this.roll + 1) return [];
    this.letGoAt = state.clock.tick;
    return [{ type: 'steer', x: 0, y: 0 }];
  }
}

/**
 * The knight who rides one way, lets go, stands, and taps a way (kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md,
 * rule 3: "a tap from a standstill turns him to the tap"). He answers a hand, a chest and the prompt as the
 * other riders of the bed do. At his askings with no overlay open he sends `way` for `ride` of them, a steer
 * of nought at the next, nothing until `stand` of them have passed since his last sample of the ride, `tap`
 * for `taps` of them, a steer of nought at the next, and nothing ever after. Where `tap` is null he sends
 * nothing at the tap's askings and none of its noughts: the knight who never tapped, on the same steps.
 * `letGoAt`, `tapAt` and `tapLetGoAt` are the world's ticks he was asked on when he sent the ride's nought,
 * the tap's first sample and the tap's nought (or would have), LIFT_NOT_YET until then. `seen`, where it is
 * given, is handed the state at every asking, before anything is answered.
 */
export class TapRider implements BedRider {
  private readonly answers = new Answers();
  private asked = 0;
  letGoAt: number = LIFT_NOT_YET;
  tapAt: number = LIFT_NOT_YET;
  tapLetGoAt: number = LIFT_NOT_YET;

  constructor(
    private readonly way: InputBody & { type: 'steer' },
    private readonly ride: number,
    private readonly stand: number,
    private readonly tap: (InputBody & { type: 'steer' }) | null,
    private readonly taps: number,
    private readonly seen: ((state: State) => void) | null = null,
  ) {}

  inputs(state: State): InputBody[] {
    this.seen?.(state);
    const answer = this.answers.answer(state);
    if (answer !== null) return answer;
    this.asked += 1;
    const tapFrom = this.ride + this.stand;
    if (this.asked <= this.ride) return [this.way];
    if (this.asked === this.ride + 1) {
      this.letGoAt = state.clock.tick;
      return [{ type: 'steer', x: 0, y: 0 }];
    }
    if (this.asked <= tapFrom) return [];
    if (this.asked <= tapFrom + this.taps) {
      if (this.asked === tapFrom + 1) this.tapAt = state.clock.tick;
      return this.tap === null ? [] : [this.tap];
    }
    if (this.asked > tapFrom + this.taps + 1) return [];
    this.tapLetGoAt = state.clock.tick;
    return this.tap === null ? [] : [{ type: 'steer', x: 0, y: 0 }];
  }
}

/**
 * The knight who fights and meets a hand of Level Up (game-plan/BALANCE.md l.59, the first card "8 to 17 s
 * into a run"), with the thumb the app tells the rules of (tests/app/page-check.mjs, "the finger on the
 * stick through a hand: no steer off the ride, the steer again when the ride comes back"). Until the run's
 * first hand opens he rides at the nearest body, at full tilt on the steer's grid, and sends nothing while
 * no body is on the field. He answers a hand, a chest and the prompt as the other riders of the bed do. At
 * his askings under that hand (and under what opens after it with no live step between) he sends the steers
 * of `under`, one an asking, and then, where `tells`, a steer of nought once: the app's word when a hand
 * opens. Where `held`, he sends his last steer of the ride again at his first asking after it: the app's
 * word when the ride is back and the finger never left. And nothing ever after. `openAt` and `backAt` are
 * the world's ticks he was asked on when that hand was first open and first gone, LIFT_NOT_YET until then;
 * `lean` is his last steer of the ride, null while he has sent none; `told` counts the steers he sent under
 * the hand. `turnAt`, where it is a tick, is the world's tick from whose asking on he rides a quarter turn
 * off his last steer at the body, until the hand opens: a turn in the last steps before it. `seen`, where
 * it is given, is handed the state at every asking, before anything is answered. `over` is the reward he
 * waits for: the run's first hand, or its first chest (a reward of the other kind that opens before it he
 * answers, and the ride goes on); he seeks no chest: he meets one that drops in his touch.
 */
export class HandRider implements BedRider {
  private readonly answers = new Answers();
  private words: (InputBody & { type: 'steer' })[] | null = null;
  private turned = false;
  openAt: number = LIFT_NOT_YET;
  backAt: number = LIFT_NOT_YET;
  lean: (InputBody & { type: 'steer' }) | null = null;
  told = 0;

  constructor(
    private readonly tells: boolean,
    private readonly under: (lean: InputBody & { type: 'steer' }) => readonly (InputBody & { type: 'steer' })[],
    private readonly held: boolean,
    private readonly turnAt: number = LIFT_NOT_YET,
    private readonly seen: ((state: State) => void) | null = null,
    private readonly over: 'hand' | 'chest' = 'hand',
  ) {}

  inputs(state: State): InputBody[] {
    this.seen?.(state);
    const answer = this.answers.answer(state);
    if (this.openAt === LIFT_NOT_YET) {
      if (answer === null) {
        if (this.turnAt !== LIFT_NOT_YET && state.clock.tick >= this.turnAt && this.lean !== null) {
          if (!this.turned) this.lean = { type: 'steer', x: -this.lean.y + 0, y: this.lean.x };
          this.turned = true;
          return [this.lean];
        }
        const way = bodyWay(state);
        if (way === null) return [];
        this.lean = way;
        return [way];
      }
      // A reward of another kind, or the prompt, before the one he waits for is answered, and the ride goes on.
      if (state.run.overlay?.kind !== this.over) return answer;
      this.openAt = state.clock.tick;
      this.words = this.lean === null ? [] : [...this.under(this.lean)];
      if (this.tells) this.words.push({ type: 'steer', x: 0, y: 0 });
    }
    if (this.backAt === LIFT_NOT_YET) {
      if (answer !== null) {
        const word = this.words?.shift();
        if (word === undefined) return answer;
        this.told += 1;
        return [word, ...answer];
      }
      this.backAt = state.clock.tick;
      return this.held && this.lean !== null ? [this.lean] : [];
    }
    return answer ?? [];
  }
}

/**
 * The steer at the nearest body, at full tilt on the steer's grid (the first of the list where two are as
 * near); null with no body on the field.
 * A PART THAT IS NO TARGET IS NO BODY HERE (Enemy.form 'part', Enemy.targetable false): it cannot be struck,
 * and a rider who steers at it stands on it to the ride's end (found Dec 7, 2026, on LA3.8: the Drowned
 * Bell-Captain's clapper stands through his whole fight and is a target only in its window). A part that is
 * a target is ridden at, and every other body as before, a target or not.
 * tests/sim/integration/fight-rider-part.test.ts holds it.
 */
function bodyWay(state: State): (InputBody & { type: 'steer' }) | null {
  let near = Infinity;
  let way: readonly [number, number] | null = null;
  for (const enemy of state.enemies) {
    if (enemy.form === 'part' && !enemy.targetable) continue;
    const dx = enemy.pos.x - state.rider.pos.x;
    const dy = enemy.pos.y - state.rider.pos.y;
    const d = hypot(dx, dy);
    if (d <= 0 || d >= near) continue;
    near = d;
    way = [dx / d, dy / d];
  }
  // `+ 0` so that no minus zero goes into an input, as the kiter's steer.
  return way === null ? null : { type: 'steer', x: Math.round(way[0] * STEER_GRID) + 0, y: Math.round(way[1] * STEER_GRID) + 0 };
}

/**
 * THE BED'S FIGHTER: a rider who is in every fight a level sends. At every asking with no reward open he
 * says one thing, the steer at the nearest body at full tilt on the steer's grid (bodyWay: a part that is
 * no target is no body to him), to the ride's end; with no body on the field he says nothing; a hand, a chest and the prompt he answers as the bed's
 * riders do, and gives no steer under them. He seeks no gem and turns from no body and round no solid: a
 * ride of his that is not kept alive ends where the bodies end it. HandRider is NOT he: that rider steers
 * at the nearest body only until the reward he waits for and gives no steer after it.
 * tests/sim/integration/fight-rider.test.ts holds that he is what this says. A rider of the bed and no
 * rule of the game.
 */
export class FightRider implements BedRider {
  private readonly answers = new Answers();

  inputs(state: State): InputBody[] {
    const answer = this.answers.answer(state);
    if (answer !== null) return answer;
    const way = bodyWay(state);
    return way === null ? [] : [way];
  }
}

/**
 * The kiter who stands in a prop's pocket through a boss's warning (kit/addenda/007-a-ring-and-the-solids.md,
 * rules 2 and 6: through the warning BossRing's x and y are "where the ring would lock on this tick", slid
 * off a prop that would make a pocket at its wall). He rides as EveryTickRider does, and answers a hand, a
 * chest and the prompt as he does. Through the first warning he reads, as a player reads the faint ring, how
 * far the ring that would lock stands off him SIDE TO SIDE (the way the view has to cross after the lock:
 * kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md, rule 3), and keeps the farthest and the
 * world's tick he was asked on (`most`, `mostAt`). From the world's tick `standFrom` on, while that ring is
 * not locked, he lets go and stands (`stood` askings); with POCKET_NEVER he rides on: the scout. `lockAt`:
 * the first tick he saw the ring locked, and `sideAtLock` how far its centre stood off him side to side
 * then. After it he rides as the kiter again. A rider's reading and no rule: it writes nothing.
 */
export class PocketRider implements BedRider {
  private readonly kiter: EveryTickRider;
  most = 0;
  mostAt: number = POCKET_NEVER;
  lockAt: number = POCKET_NEVER;
  sideAtLock = 0;
  stood = 0;

  constructor(seed: number, private readonly standFrom: number = POCKET_NEVER) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const ridden = this.kiter.inputs(state);
    const ring = state.boss === null ? null : state.boss.ring;
    if (ring === null || state.run.overlay !== null || this.lockAt !== POCKET_NEVER) return ridden;
    const off = Math.abs(ring.x - state.rider.pos.x);
    if (ring.locked) {
      this.lockAt = state.clock.tick;
      this.sideAtLock = off;
      return ridden;
    }
    if (off > this.most) {
      this.most = off;
      this.mostAt = state.clock.tick;
    }
    if (this.standFrom === POCKET_NEVER || state.clock.tick < this.standFrom) return ridden;
    this.stood += 1;
    return [{ type: 'steer', x: 0, y: 0 }];
  }
}

/**
 * The knight who stands in a pillar's pocket through a boss's warning on a walled map
 * (kit/addenda/007-a-ring-and-the-solids.md, rule 2: the ring that would lock is slid off a solid that would
 * make a pocket at its wall; game-plan/BALANCE-feel.md l.305, the Walled Courtyard's pinned pillars). A
 * PocketRider finds his pocket where the kiter's ride happens to pass one; on a walled level the bed's kiter
 * passes none in the warning, so this rider goes to one. He rides as EveryTickRider does, and answers a hand,
 * a chest and the prompt as he does, until the world's tick `goFrom`. From then, while no ring is told, he
 * rides to the spot on the map's middle line, side to side, that lies on the level of a pillar: of the
 * pillars nearest the map's middle, the one nearest him on that tick (`pillar`). He slows inside his own
 * body's radius of the spot and stands on it. Through the warning he rides at full tilt straight at the
 * pillar, side to side alone, so that a ring that slides off it slides the way the view has to cross
 * (kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md, rule 3), and reads as a PocketRider
 * does how far the ring that would lock stands off him side to side (`most`, `mostAt`). `offLevel`: how far
 * he stood from that spot when he first saw the warning's ring. From the world's tick `standFrom` on, while
 * the ring is not locked, he lets go and stands (`stood` askings); with POCKET_NEVER he rides on to the
 * pillar: the scout. `lockAt`, `sideAtLock`: as a PocketRider's. After the lock he is the kiter again. On a
 * map with no walls or no pillar he is the kiter throughout. A rider's reading and no rule: it writes nothing.
 */
export class PillarRider implements BedRider {
  private readonly kiter: EveryTickRider;
  pillar: Vec | null = null;
  offLevel = Infinity;
  most = 0;
  mostAt: number = POCKET_NEVER;
  lockAt: number = POCKET_NEVER;
  sideAtLock = 0;
  stood = 0;

  constructor(seed: number, private readonly goFrom: number, private readonly standFrom: number = POCKET_NEVER) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    // The kiter is asked every tick, so that his answers and his stream go on as in a ride of his own.
    const ridden = this.kiter.inputs(state);
    const bounds = state.field.bounds;
    if (state.run.overlay !== null || state.clock.tick < this.goFrom || this.lockAt !== POCKET_NEVER) return ridden;
    if (bounds === undefined || bounds.x0 === null || bounds.x1 === null || bounds.y0 === null || bounds.y1 === null) return ridden;
    const at = state.rider.pos;
    const mid = { x: (bounds.x0 + bounds.x1) / 2, y: (bounds.y0 + bounds.y1) / 2 };
    if (this.pillar === null) {
      let least = Infinity;
      let near = Infinity;
      for (const solid of solidsOf(state)) {
        if (solid.class !== 'pillar' || solid.shape.kind !== 'circle') continue;
        const fromMid = hypot(solid.shape.x - mid.x, solid.shape.y - mid.y);
        const fromHim = hypot(solid.shape.x - at.x, solid.shape.y - at.y);
        // Nearer the map's middle wins; of those as near it (to a thousandth of his body), the one nearer him.
        if (fromMid < least - BODY_L / STEER_GRID || (fromMid <= least + BODY_L / STEER_GRID && fromHim < near)) {
          least = Math.min(least, fromMid);
          near = fromHim;
          this.pillar = { x: solid.shape.x, y: solid.shape.y };
        }
      }
      if (this.pillar === null) return ridden;
    }
    const ring = state.boss === null ? null : state.boss.ring;
    if (ring === null) {
      const dx = mid.x - at.x;
      const dy = this.pillar.y - at.y;
      const d = hypot(dx, dy);
      if (!(d > 0)) return [{ type: 'steer', x: 0, y: 0 }];
      const tilt = Math.min(1, d / BODY_L);
      return [{ type: 'steer', x: Math.round((dx / d) * tilt * STEER_GRID) + 0, y: Math.round((dy / d) * tilt * STEER_GRID) + 0 }];
    }
    if (this.offLevel === Infinity) this.offLevel = hypot(mid.x - at.x, this.pillar.y - at.y);
    const off = Math.abs(ring.x - at.x);
    if (ring.locked) {
      this.lockAt = state.clock.tick;
      this.sideAtLock = off;
      return ridden;
    }
    if (off > this.most) {
      this.most = off;
      this.mostAt = state.clock.tick;
    }
    if (this.standFrom !== POCKET_NEVER && state.clock.tick >= this.standFrom) {
      this.stood += 1;
      return [{ type: 'steer', x: 0, y: 0 }];
    }
    return [{ type: 'steer', x: (this.pillar.x < at.x ? -STEER_GRID : STEER_GRID) + 0, y: 0 }];
  }
}

/**
 * The riders' kind of input: a new steering every tick. The rider wanders by a draw of his own stream and
 * turns away from the bodies that come near, as a player who reads the screen would. A solid in his way
 * he rides round, and he does not ride on into a corner of a solid and a ring's wall (clearSteer).
 */
export class EveryTickRider implements BedRider {
  private readonly answers = new Answers();
  private readonly stream: Stream;
  private heading = 0;

  /**
   * `gathers` (the lead's ruling of Dec 6, 2026, 3:36 AM MT: "one more rider of the bed, the kiter who turns
   * to the nearest gem when no body stands within lookOf, used by the ONE named ride alone"): false, the
   * bed's kiter as he always rode, who seeks no gem and takes what he rides over; true, the gatherer, who
   * rides to the nearest gem he can reach, at full tilt, while no body stands within his look, and is the
   * kiter again while one does. The draws of his stream are the same in both, so a kiter rides as before
   * the word, and a gatherer with no gem on the ground rides as the kiter.
   */
  constructor(seed: number, private readonly gathers = false) {
    this.stream = new Stream(seed, 'bed.rider');
  }

  inputs(state: State): InputBody[] {
    const answer = this.answers.answer(state);
    if (answer !== null) return answer;
    // A turn of at most a twentieth of a round a tick, and a tilt anywhere from none to full.
    this.heading += this.stream.range(-Math.PI / 10, Math.PI / 10);
    let tilt = this.stream.next();
    let x = cos(this.heading);
    let y = sin(this.heading);
    // The kiter's wanted way is his drawn heading; the gatherer's, where a gem lies, is to the nearest one.
    const gem = this.gathers ? gemWay(state) : null;
    // Away from every body within a look (lookOf: a quarter of the view's narrower side), the nearer the stronger.
    const near = lookOf(state);
    let awayX = 0;
    let awayY = 0;
    for (const enemy of state.enemies) {
      const dx = state.rider.pos.x - enemy.pos.x;
      const dy = state.rider.pos.y - enemy.pos.y;
      const d = hypot(dx, dy);
      if (d <= 0 || d > near + enemy.radius) continue;
      awayX += dx / (d * d * d);
      awayY += dy / (d * d * d);
    }
    const away = hypot(awayX, awayY);
    if (away > 0) {
      x = awayX / away + x / 4;
      y = awayY / away + y / 4;
      const n = hypot(x, y);
      x /= n;
      y /= n;
      tilt = 1;
    } else if (gem !== null) {
      // No body within his look: the gatherer rides to the gem at full tilt.
      [x, y] = gem;
      tilt = 1;
    }
    // Round a solid that stands in the way, and out of a pocket between a solid and a ring's wall.
    const clear = clearSteer(state, x, y);
    if (clear !== null) {
      [x, y] = clear;
      tilt = 1;
    }
    // `+ 0` so that no minus zero goes into an input: a replay file written as text would hold a zero there.
    return [{ type: 'steer', x: Math.round(x * tilt * STEER_GRID) + 0, y: Math.round(y * tilt * STEER_GRID) + 0 }];
  }
}

// ---------------------------------------------------------------------------------------------------
// A run of the bed

/**
 * The riders of addendum 005: each rides as the kiter does until a boss stands in its ring. From then on
 * `straight` steers only along the line from the boss to himself, at full tilt, and so ends pressed on the
 * ring's wall; `far` keeps as far from the boss as the ring lets him: of sixteen steers he takes the one
 * whose place a quarter of the ring's radius on, held inside the wall, lies farthest from the boss.
 */
export class AwayRider implements BedRider {
  private readonly kiter: EveryTickRider;

  constructor(seed: number, private readonly way: 'straight' | 'far') {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (state.run.overlay !== null || fight === null || body === undefined) return this.kiter.inputs(state);
    let x = state.rider.pos.x - body.pos.x;
    let y = state.rider.pos.y - body.pos.y;
    const d = hypot(x, y);
    if (!(d > 0)) return this.kiter.inputs(state);
    x /= d;
    y /= d;
    const ring = fight.ring;
    if (this.way === 'far' && ring !== null) {
      // With a solid within the look he reckons where the ride really leaves him (slid along the solid, held
      // by the wall); with none he reckons as he did before the bed knew of solids.
      const about = solidsAbout(state, ring.r / 4);
      let best = -1;
      for (const [cx, cy] of COMPASS) {
        // Where a quarter of the ring's radius along this steer leads, brought back inside the wall.
        let px = state.rider.pos.x + (cx * ring.r) / 4 - ring.x;
        let py = state.rider.pos.y + (cy * ring.r) / 4 - ring.y;
        const out = hypot(px, py);
        if (out > ring.r) { px *= ring.r / out; py *= ring.r / out; }
        if (about.length > 0) {
          const at = rideOn(state, about, cx, cy, ring.r / 4);
          px = at.x - ring.x;
          py = at.y - ring.y;
        }
        const far = hypot(px + ring.x - body.pos.x, py + ring.y - body.pos.y);
        if (far > best) { best = far; x = cx; y = cy; }
      }
    }
    return [{ type: 'steer', x: Math.round(x * STEER_GRID) + 0, y: Math.round(y * STEER_GRID) + 0 }];
  }
}

export interface BedSave {
  /** The index of the checkpoint in the log at which the state was kept. */
  checkpoint: number;
  why: string;
  overlay: boolean;
  /** The kept state, as a text: what a save would write. */
  json: string;
}

export interface BedRun {
  name: string;
  seed: number;
  file: ReplayFile;
  /** The hash of the state at the end. */
  hash: string;
  facts: Facts;
  /** Every fault, each with the gate tick and the world tick it was seen at. At most MOST_FAULTS are kept. */
  faults: string[];
  /** How many faults there were, kept or not. */
  faultCount: number;
  /** The first place a number of the state was minus zero (it does not come back from JSON as it went), or null. */
  minusZero: string | null;
  saves: BedSave[];
  capped: boolean;
  /** Milliseconds are not measured: the bed reads no clock. */
  steps: number;
}

const MOST_FAULTS = 12;

export interface BedOptions {
  /** Keep the state of every checkpoint, for the resume. */
  keepSaves?: boolean;
  /** Stop after this many calls (for a short run of a test of the bed itself). */
  capSteps?: number;
  modules?: Modules;
  /** The start of the run; firstRideStart() when not given. */
  start?: RunStart;
  /** The cap row of the run's window (BALANCE.md l.303); the computer's when not given. */
  capRow?: CapRowName;
  /** The reader of the solids near a lock (locks.ts): the field's own solidsNear, unspied, when not given; null for a ride whose locks are not read. */
  locksNear?: NearReader | null;
}

/** Ride a whole run of the first level and watch every tick. */
export function bedRun(name: string, seed: number, rider: BedRider, options: BedOptions = {}): BedRun {
  const bare = options.modules ?? buildModules();
  const spy = spyOn(bare);
  const cap = options.capSteps ?? CAP_STEPS;
  const sim = createSim(options.start ?? start, seed, options.capRow ?? 'computer', spy.modules);
  spy.take(); // the inits
  const facts = newFacts();
  facts.walled = sim.state.field.bounds !== undefined;
  // The reader a lock is read with: the field's pure reader, called on the module itself so that the spy counts no call of the bed's own.
  const locksNear: NearReader | null = options.locksNear !== undefined ? options.locksNear : (state, at, reach) => bare.field.solidsNear?.(state, sim.ctx, at, reach) ?? solidsOf(state);
  const faults: string[] = [];
  let faultCount = 0;
  const zeros: string[] = [];
  const saves: BedSave[] = [];
  const watch = newWatch(sim.state);
  const ringWatch = newRingWatch(knightRoom(data));
  const fillWatch = newFillWatch(sim.state);
  const markWatch = newMarkWatch();
  const solidWatch = newSolidWatch();
  const postWatch = newPostWatch();
  spy.before = (label, above) => note(postsBefore(sim.state, postWatch, facts.posts, label, above));
  spy.after = (label) => {
    if (label === 'enemies.push') notePushes(facts.ring, ringWatch, sim.state);
    note(postsAfter(sim.state, postWatch, facts.posts, label));
  };
  const state = sim.state;
  facts.rider.lowestHp = state.rider.hp;
  const firstHazard = state.nextId.hazard;
  const note = (found: string[]): void => {
    for (const fault of found) {
      faultCount += 1;
      // The same fault tick after tick is kept once.
      const bare = fault.replace(/-?\d+(\.\d+)?/g, '#');
      if (faults.length < MOST_FAULTS && !faults.some((f) => f.split(': ').slice(1).join(': ').replace(/-?\d+(\.\d+)?/g, '#') === bare)) {
        faults.push(`gate ${state.run.gateTick}, tick ${state.clock.tick}: ${fault}`);
      }
    }
  };

  let steps = 0;
  let ended = 0;
  while (state.run.end === null && steps < cap) {
    let inputs: InputBody[];
    try {
      inputs = rider.inputs(state);
    } catch (error) {
      note([`the rider of the bed gave up: ${(error as Error).message}`]);
      break;
    }
    const phaseBefore = state.run.phase;
    const before = { x: state.rider.pos.x, y: state.rider.pos.y };
    const pickupBefore = state.nextId.pickup;
    let report: StepReport;
    try {
      report = sim.step(inputs);
    } catch (error) {
      note([`step() threw: ${(error as Error).message}`]);
      break;
    }
    steps += 1;
    // A field that has no window of solids (the stub) is asked for none.
    const views = spy.modules.field.solidsWindow === undefined ? 0 : inputs.filter((input) => input.type === 'view').length;
    const order = orderFault(spy.take(), report.worldTick, phaseBefore, views);
    if (order !== null) note([`the order of the tick: ${order}`]);
    note(eventFaults(report.events, state));
    note(creditFaults(report.events, state, watch));
    note(stateFaults(state, report.worldTick, watch, zeros));
    note(fillFaults(report.events, state, report.worldTick, fillWatch, facts.fills, pickupBefore));
    note(markFaults(state, markWatch, facts.marks));
    note(solidFaults(state, solidWatch, facts.solids));
    note(postFaults(state, postWatch, facts.posts));
    countEvents(facts, report.events);
    escapeFacts(facts, report.events, state);
    fightFacts(facts, report.events, state);
    watchRing(facts.ring, ringWatch, state, report.worldTick);
    noteLocks(facts.locks, data, state, locksNear);
    noteWay(facts.way, state);
    notePlace(facts.place, state);
    for (const e of report.events) if (e.type === 'runEnded') ended += 1;
    facts.rider.ridden += hypot(state.rider.pos.x - before.x, state.rider.pos.y - before.y);
    if (state.rider.hp < facts.rider.lowestHp) facts.rider.lowestHp = state.rider.hp;
    if (state.enemies.length > facts.director.mostBodies) facts.director.mostBodies = state.enemies.length;
    if (report.checkpoints.length > 0) {
      // At a checkpoint the state goes to a text and comes back, and must hash as it did.
      const hash = report.checkpoints[report.checkpoints.length - 1]!.hash;
      let back = '';
      try {
        back = hashThroughJson(state);
      } catch (error) {
        back = (error as Error).message;
      }
      if (back !== hash) note([`the state does not come back from JSON as it went: ${back} for ${hash}`]);
    }
    if (options.keepSaves && report.checkpoints.length > 0 && state.run.end === null) {
      const kept = sim.saved();
      const last = report.checkpoints[report.checkpoints.length - 1]!;
      saves.push({ checkpoint: kept.log.checkpoints.length - 1, why: last.why, overlay: kept.run.overlay !== null, json: JSON.stringify(kept) });
    }
  }

  // The end, as the contract words it.
  const end = state.run.end;
  if (end !== null) {
    if (ended !== 1) note([`the run ended and the event runEnded came ${ended} times`]);
    if (end.kills !== state.stats.kills) note([`the end holds ${end.kills} kills, the stats ${state.stats.kills}`]);
    if (end.bankedGold !== state.gold.banked) note([`the end holds ${end.bankedGold} banked gold, the state ${state.gold.banked}`]);
    if (end.runLevel !== state.xp.level) note([`the end holds the run level ${end.runLevel}, the state ${state.xp.level}`]);
    if (state.run.phase === 'live' || state.run.phase === 'settling') note([`the run has an end and the phase ${state.run.phase}`]);
  }
  closeFacts(facts, state, steps, spy, firstHazard);
  return {
    name, seed, file: sim.replay(), hash: sim.hash(), facts, faults, faultCount, minusZero: zeros[0] ?? null, saves,
    capped: end === null, steps,
  };
}

/** The inputs of a replay file by the tick of the gate at which they were taken, without their ticks. */
export function inputsByTick(file: ReplayFile): Map<number, InputBody[]> {
  const out = new Map<number, InputBody[]>();
  for (const input of file.inputs) {
    const { tick, ...body } = input;
    const list = out.get(tick) ?? [];
    list.push(body as InputBody);
    out.set(tick, list);
  }
  return out;
}

/** Take a run up from a save of the bed and play the rest of the file. Gives the sim at the file's last call. */
export function resumeFrom(save: BedSave, file: ReplayFile, modules: Modules = buildModules()): Sim {
  const state = JSON.parse(save.json) as State;
  const sim = resumeSim(state, modules);
  const inputs = inputsByTick(file);
  for (let at = state.run.gateTick; at < file.steps; at++) sim.step(inputs.get(at) ?? []);
  return sim;
}

/** A registry with the same modules under the other order of its keys. */
export function otherOrder(modules: Modules): Modules {
  return Object.fromEntries(Object.entries(modules).reverse()) as unknown as Modules;
}

/** The hash of a state that went to a text and came back: equal to the state's own when the state is JSON-clean. */
export function hashThroughJson(state: State): string {
  return hashState(JSON.parse(JSON.stringify(state)) as State);
}
