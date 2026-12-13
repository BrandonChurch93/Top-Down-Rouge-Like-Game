// The ride of the levels, `npm run levels` (the lead's mails of Dec 3, 2026, 12:27 AM MT, RIDERS H2, and
// 1:28 AM MT, BUILD-19: "each of the 80 levels ridden once headless with no throw", by "a rider who lives",
// "one line a level, printed and committed, as the riders' table is"; work/PHASE-2-MAP.md, 2.1 and the row H2):
// one ride of every level of the data in every judged window, each to its end or to its throw; one line a
// level; what the rides show beside the caps (kit/07-QUALITY-BAR.md, M6) and of the sound cues (M10).
//
// A ride here is a ride of a level the model may have no cell for: it reads no target row and no reading of
// the model, only what every level has (the data's level, the rider's start, the plan's card score and
// recipes). It gives the run's end and its counts, and what of the level the ride met: its waves, elites,
// giants, bosses and lord.
//
// A throw does not stop the ride of the levels: it is kept with its words and the file and line it was
// thrown at, the level's line reads `not built`, and the next ride is played. No clock of the machine is read
// here; the command (bots/levels.mjs) reads the wall time outside. The name `probe` is not this file's: it is
// the measurement page's (kit/05 l.136).
import { hypot } from '../src/core/math';
import { views } from '../src/data/index';
import { CAP_ROW_NAMES, levelId, parseLevelId, ticksAtRate } from '../src/sim/contract/index';
import type { CapRowName, DataId, EndRoute, LevelFight, LevelId, RunStart, SimData, SimEvent, State, ViewSize } from '../src/sim/contract/index';
import { barViewOf, owedRule } from './bar-view';
import type { BarKind, BarRule } from './bar-view';
import { SHOWCASE_FILE, levelFactsOf, weaponIdsByName } from './command';
import type { CommandIo, SimApi } from './command';
import { BALANCE_FILE, BUILD_FILE, CORRECTED_OUTPUT_FILE, MODEL_FILE, RIDER_NAMES, SYSTEMS_FILE, S_PER_MIN, readCardScore, readModelSeeds, readRecipes } from './plan';
import type { RiderName } from './plan';
import { BOSS_OWNER, NO_END_WORDS, PART_FORM, playRun } from './play';
import type { SimLike } from './play';
import { RIDES_WITH, makeMind } from './policy';
import { expectedGoldOf, ownsRevive, ranksBought, riderStartOfLand } from './riders';
import { NOT_THE_PLANS_EXPECTED, harmNotes, show } from './table';

/** The table the whole ride writes when no file is named, and the record the gate reads. */
export const LEVELS_TABLE = 'bots/out/levels.md';
export const LEVELS_RECORD = 'out/work/bots/levels.json';
/** The word of a ride that reached no end within the guard of the command (bots/play.ts, STEP_GUARD): no throw of the game, and no level that is not built. */
export const NO_END = 'NO END';
/** The plan's file that names its own sample of the land rules' shares ("Sample the regular minutes of full portrait runs on levels ..."). */
export const SAMPLE_FILE = 'game-plan/ENEMIES-behaviours.md';
/** The form of a body an event of the director lands (EnemyForm of the contract). */
export const EVENT_FORM = 'event';
/** The owner whose bodies the director counts, and the owner of a boss's own bodies (Enemy.owner of the contract). */
export const DIRECTOR_OWNER = 'enemies';
export { BOSS_OWNER, PART_FORM };
/** The two caps of a row, as the gate names them. */
export const CAP_KINDS = ['ordinary', 'event'] as const;
export type CapKind = (typeof CAP_KINDS)[number];

/**
 * The test rider of the ride of the levels (the lead's mail of Dec 3, 2026, 1:28 AM MT: "a test rider the ride
 * keeps alive, named as such and never used for M5"). He is no rider of game-plan/BALANCE.md: the three of
 * RIDER_NAMES are the plan's, and the command of M5's table (bots/command.ts, parseArgs) takes those alone, so
 * it refuses this name (tests/bots/levels.test.ts holds it so).
 */
export const TEST_RIDER = 'kept-alive';
/** The rider of the plan the test rider starts as and thinks as: the all-upgrades rider, who lives longest of the three. */
export const TEST_RIDER_AS: RiderName = 'all';
export type LevelsRider = RiderName | typeof TEST_RIDER;
export const LEVELS_RIDERS: readonly LevelsRider[] = [...RIDER_NAMES, TEST_RIDER];
/** The rider of the ride of the levels when no word names one. */
export const LEVELS_RIDER: LevelsRider = TEST_RIDER;
/** The rider of the plan a rider of this ride starts and thinks as. */
export const planRiderOf = (rider: LevelsRider): RiderName => (rider === TEST_RIDER ? TEST_RIDER_AS : rider);

/**
 * How the test rider is kept alive: his start says `keptAlive` (CONTRACT 3, R11, src/sim/contract/types.ts,
 * RunStart.keptAlive), and the rule is the rider module's (src/sim/rider/index.ts, KEPT_ALIVE_HP: a hit lands,
 * is counted and is sent as it is, and his health does not fall under that floor by it). The ride writes no
 * health from outside the modules.
 */

/** The end of a level that is its own (EndRoute of the contract): every other end is named in the level's line. */
export const OWN_END: EndRoute = 'clear';
/** The word of a level's line when a ride of it threw. */
export const NOT_BUILT = 'not built';

/** The kinds of a level's fights the line counts apart. */
export const FIGHT_KINDS = ['giant', 'boss', 'lord'] as const;
export type FightKind = (typeof FIGHT_KINDS)[number];

/**
 * The kind of a fight of a level: the lord by the data's flag; a giant as bots/command.ts reads one
 * (levelFactsOf: the row holds `giantOf`, or its words begin with Giant; kit/addenda/004-the-model-corrected.md,
 * rule 3); every other a boss.
 */
export function fightKind(fight: LevelFight): FightKind {
  if (fight.row.lord === true) return 'lord';
  if (fight.row.giantOf !== undefined || fight.row.who.startsWith('Giant')) return 'giant';
  return 'boss';
}

/**
 * Whose a file of the repo is, for the line of a level that is not built: the module's folder and its owner,
 * as work/PHASE-2-MAP.md, 3.1, names them. The first prefix that fits is taken.
 */
export const OWNERS: readonly (readonly [string, string])[] = [
  ['src/sim/boss/', 'the boss module (J: J1 to J3)'],
  ['src/sim/enemies/', 'the enemies module (D: D1, D2)'],
  ['src/sim/director/', 'the director (D: D1)'],
  ['src/sim/rider/', 'the rider module (B: B1)'],
  ['src/sim/field/', 'the field module (B: B1)'],
  ['src/sim/weapons/', 'the weapons module (C: C1 to C3)'],
  ['src/sim/cards/', 'the cards module (E: E1)'],
  ['src/sim/chests/', 'the chests module (E: E1)'],
  ['src/sim/contract/', 'the contract (A: A1)'],
  ['src/sim/', 'the loop of the rules (A)'],
  ['src/sound/', 'the sound events (S1)'],
  ['src/data/', 'the data (DATA1, DATA2)'],
  ['bots/', 'the riders (H)'],
];
export function whoseOf(file: string | null): string {
  if (file === null) return 'not known: the stack names no file of the repo';
  return OWNERS.find(([prefix]) => file.startsWith(prefix))?.[1] ?? `the owner of ${file}`;
}

/** A judged window as the ride of the levels takes it: its name in config/showcase.json, the cap row it takes, its view. */
export interface RideWindow {
  name: string;
  capRow: CapRowName;
  /** The window's view under the plain bar: the level's start may hold another kind's strip (bots/bar-view.ts). */
  view: ViewSize;
  /** The top HUD strip's share of the height the view was made with. */
  share: number;
  /** The window's size as config/showcase.json gives it: what the window rule is asked by. */
  box: { width: number; height: number };
}

/**
 * What the ride needs of the window rule (src/ui/), handed in by the command: the top HUD strip's share of a
 * window's height, the window's view, the rule of the bar's view and the cap row the window takes. All of it
 * is owed (the lead's order of Dec 5, 2026, 1:24 AM MT, "the silent fall"): a rule that is absent, or holds no
 * `viewOf` or no `bar`, is refused (rideWindows, levelsSetup), where before every window fell without a word
 * to the plan's share for its shape, the ground alone and the cap row Computer.
 */
export interface WindowRule {
  shareOf(windowName: string, size: { width: number; height: number }): number;
  /**
   * The window's whole view as the app hands it to the rules (src/ui/hud-top.ts, windowView): the ground, the
   * strip of a kind of the boss's bar (no kind named: the plain bar's) and the HUD's parts over the field.
   */
  viewOf(windowName: string, size: { width: number; height: number }, data: SimData, kind?: BarKind): ViewSize;
  /** The app's rule of which kind of bar a run is told and when (bots/bar-view.ts). */
  bar: BarRule;
  /** The family the window rule gives the window (src/ui/window-rule.ts, layoutWindow). */
  familyOf(windowName: string, size: { width: number; height: number }): string;
  from: string;
}

/** The window rule's family with no touch. */
export const FAMILY_COMPUTER = 'computer';
/** The window rule's family of the iPad. */
export const FAMILY_IPAD = 'ipad';

/**
 * The cap row a family of the window rule takes (game-plan/BALANCE.md, On-screen caps: "no touch, Computer; a
 * touch window whose shorter side is 600 pt or more, iPad; any other, Phone"; LR515 (i)).
 * PICK (the app's own reading, capRowOfWindow of src/app/core.ts, is a closure this file cannot call): the same
 * three lines stand here until the app gives the function: computer, computer; ipad, ipad; any other, phone.
 */
export function capRowOfFamily(family: string): CapRowName {
  const row = family === FAMILY_COMPUTER ? 'computer' : family === FAMILY_IPAD ? 'ipad' : 'phone';
  if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`The contract names no cap row "${row}"`);
  return row;
}

/** The sound cues of one run, heard as its events pass: the ids of the plan's sound list each moment fires. */
export interface CueRun {
  /** The run begins. */
  begin(): readonly string[];
  /** One event of the rules: none, one or many cues. */
  event(event: SimEvent): readonly string[];
}

/**
 * The one seam the ride counts sound cues through (M10); the command hands in the sound owner's counter
 * (src/sound/count.ts, SoundCounter, when the tree holds it; else Phase 1's table, src/sound/cues.ts).
 */
export interface CueMap {
  open(start: RunStart): CueRun;
  /** The cue ids the rules of today can fire, to name the ones no ride reached; absent when the owner gives no list. */
  reachable?: readonly string[];
  /** Every cue id of the sound list (src/data/sound.json, cueOrder), to name a cue fired that the list lacks; absent when not handed in. */
  list?: readonly string[];
  /**
   * The sound owner's own reading of a count against its lists (src/sound/count.ts, reachOf): the cues the
   * rides did not reach and the cues that fired outside the list. When it is handed in it is the reading the
   * table prints and the command fails on; without it the two lists above are read here.
   */
  reach?(counts: Readonly<Record<string, number>>): { notReached: readonly string[]; outside: readonly string[] };
  from: string;
}

export interface LevelsArgs {
  /** Null: every level of the data. */
  levels: LevelId[] | null;
  /** Null: every window of config/showcase.json. */
  windows: string[] | null;
  rider: LevelsRider;
  /** How many seeds a level and window, from the model's first seed. */
  seeds: number;
  /** A file to write the table to, from the repo's root; null for none. */
  out: string | null;
  /** How many commands ride side by side; null for the command's own count. The table is the same for every count. */
  jobs: number | null;
  /** One share of the rides, for a command that rides side by side with others: the rides whose place leaves `index` over `of`. */
  part: { index: number; of: number } | null;
  /**
   * Null: the ride of the levels. Else the second table (bots/held.ts): the weapons the rider holds, one ride
   * each a level, by their data ids; the one word `status` stands for every weapon that lays a status.
   */
  holds: string[] | null;
}

/** The words after the command, read. Throws with the usage on a word it does not know. */
export function parseLevelsArgs(argv: readonly string[]): LevelsArgs {
  const usage = `Usage: node bots/levels.mjs [--levels LA1.1,LA1.2 | --land N] [--windows wide,ipad] [--rider ${LEVELS_RIDERS.join('|')}] [--seeds N] [--out FILE] [--jobs N] [--holds status|WEAPON,WEAPON]`;
  const args: LevelsArgs = { levels: null, windows: null, rider: LEVELS_RIDER, seeds: 1, out: null, jobs: null, part: null, holds: null };
  let land: number | null = null;
  for (let i = 0; i < argv.length; i++) {
    const word = argv[i]!;
    const value = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${word} needs a value. ${usage}`);
      return v;
    };
    if (word === '--levels') {
      args.levels = value().split(',').map((id) => levelId(parseLevelId(id)));
    } else if (word === '--land') {
      land = Number(value());
      if (!Number.isInteger(land) || land < 1) throw new Error(`--land needs a whole number of a land. ${usage}`);
    } else if (word === '--windows') {
      args.windows = value().split(',');
    } else if (word === '--rider') {
      const rider = value();
      if (!(LEVELS_RIDERS as readonly string[]).includes(rider)) throw new Error(`--rider is one of ${LEVELS_RIDERS.join(', ')}. ${usage}`);
      args.rider = rider as LevelsRider;
    } else if (word === '--seeds') {
      args.seeds = Number(value());
      if (!Number.isInteger(args.seeds) || args.seeds < 1) throw new Error(`--seeds needs a whole number, one or more. ${usage}`);
    } else if (word === '--out') {
      args.out = value();
    } else if (word === '--jobs') {
      args.jobs = Number(value());
      if (!Number.isInteger(args.jobs) || args.jobs < 1) throw new Error(`--jobs needs a whole number, one or more. ${usage}`);
    } else if (word === '--holds') {
      args.holds = value().split(',');
      if (args.holds.some((id) => !/^[a-z][a-z0-9_]*$/.test(id))) throw new Error(`--holds takes "status" or the ids of weapons such as iron_snares. ${usage}`);
    } else if (word === '--part') {
      // The command's own word to the commands it starts: "--part 2/4".
      const m = /^(\d+)\/(\d+)$/.exec(value());
      if (!m || Number(m[1]) >= Number(m[2])) throw new Error(`--part needs a share as "index/count", the index below the count. ${usage}`);
      args.part = { index: Number(m[1]), of: Number(m[2]) };
    } else throw new Error(`"${word}" is no word of the ride of the levels. ${usage}`);
  }
  if (land !== null) {
    if (args.levels !== null) throw new Error(`--land and --levels do not go together. ${usage}`);
    args.levels = [`LA${land}.*` as LevelId];
  }
  return args;
}

/** Every level of the data, in the data's order. */
export function everyLevel(data: SimData): LevelId[] {
  return data.tables.levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
}

/** The levels the words ask for: every level, the levels named, or a land's (the word "LA<n>.*" of --land). */
export function levelsAsked(args: LevelsArgs, data: SimData): LevelId[] {
  const all = everyLevel(data);
  if (args.levels === null) return all;
  const out: LevelId[] = [];
  for (const asked of args.levels) {
    const whole = /^LA(\d+)\.\*$/.exec(asked);
    const found = whole ? all.filter((id) => parseLevelId(id).land === Number(whole[1])) : all.filter((id) => id === asked);
    if (found.length === 0) throw new Error(`The data holds no level ${asked}`);
    out.push(...found);
  }
  return out;
}

/**
 * The judged windows of config/showcase.json as the ride takes them, in the file's order.
 * PICK (kit/07-QUALITY-BAR.md, M6: "the highest count seen in each window beside its cap"; the lead's mail of
 * Dec 3, 2026, 12:27 AM MT asks the rows phone and ipad beside computer and names no window): every entry of
 * `windows` that has a width and a height is ridden, with the cap row the window rule gives it.
 */
export function rideWindows(_sim: unknown, io: Pick<CommandIo, 'read'>, data: SimData, rule: WindowRule): RideWindow[] {
  // `_sim` keeps the place it had (the contract's viewOf made the view that is refused now), so that a caller
  // of before meets the words of owedRule and no other throw.
  const app = owedRule(rule, 'rideWindows (bots/levels-ride.ts)');
  const windows = (JSON.parse(io.read(SHOWCASE_FILE)) as { windows: Record<string, unknown> }).windows;
  const out: RideWindow[] = [];
  for (const [name, entry] of Object.entries(windows)) {
    const size = entry as { width?: unknown; height?: unknown };
    if (typeof size.width !== 'number' || typeof size.height !== 'number') continue;
    const box = { width: size.width, height: size.height };
    out.push({ name, capRow: capRowOfFamily(app.familyOf(name, box)), view: app.viewOf(name, box, data), share: app.shareOf(name, box), box });
  }
  return out;
}

/** Where an error was thrown. */
export interface Thrown {
  message: string;
  /** The file from the repo's root and the line of the first frame of the stack that lies in the repo's own code; null when the stack names none. */
  file: string | null;
  line: number | null;
}

/** The folders of the repo's own code a throw is looked for in, in a stack's frames. */
const OWN_CODE = ['src', 'bots', 'tools', 'tests'];

/**
 * The file and line an error was thrown at: the first frame of its stack that lies in the repo's own code
 * (a path that holds /src/, /bots/, /tools/ or /tests/ and ends in a line and a column).
 */
export function thrownAt(error: unknown): Thrown {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error && typeof error.stack === 'string' ? error.stack : '';
  const frame = new RegExp(`(?:^|[/(\\s])((?:${OWN_CODE.join('|')})/[^\\s():?]+)(?:\\?[^\\s():]*)?:(\\d+):\\d+`);
  for (const line of stack.split('\n')) {
    if (line.includes('node_modules')) continue;
    const m = frame.exec(line);
    if (m) return { message, file: m[1]!, line: Number(m[2]) };
  }
  return { message, file: null, line: null };
}

/** The end of a ride that reached one: what is kept of the run measured (bots/play.ts, RunRecord). */
export interface RideEnd {
  route: string;
  /** The calls of step(). */
  steps: number;
  kills: number;
  /** The rider's level at the end. */
  runLevel: number;
  /** The fights won, of the level's fights. */
  fightsWon: number;
}

/** A body with no pose told stands on the ground, and one with no act told moves (Enemy.pose, E3; Enemy.act, E15). */
export const GROUND_POSE = 'ground';
export const MOVE_ACT = 'move';
/** A body a status was laid on that the list no longer held when the event was read. */
export const GONE_BODY = 'gone';

/** One ride: a level in a window on a seed, to its end or its throw. Plain data: it can ride in a file. */
export interface LevelRide {
  level: LevelId;
  window: string;
  capRow: CapRowName;
  seed: number;
  /** The run's end; null when the ride threw. */
  end: RideEnd | null;
  thrown: Thrown | null;
  /** How often each event of the rules fired, to the end or to the throw. */
  events: Record<string, number>;
  /** How often each sound cue fired, to the end or to the throw. */
  cues: Record<string, number>;
  /** The most bodies alive at the end of any call of step(), to the end or to the throw, and the wave clock, in seconds, it was first seen at. */
  mostAlive: number;
  mostAliveS: number;
  /** The most bodies on screen (within the view, by their radius) at the end of any call of step(). */
  mostOnScreen: number;
  /**
   * The most enemies alive beside each cap, at the end of a step judged under that cap (`capKindAt`): `event`
   * at a step with a body of an event alive and at one with what an event left standing over the ordinary
   * cap, `ordinary` at every other. Null for a kind the ride never saw.
   * PICK (kit/07-QUALITY-BAR.md, M6, "the count of enemies alive never passes the cap ..., ordinary or event";
   * game-plan/BALANCE.md l.297 names "Cap during an event" and no state tells an event is on): every enemy
   * alive is counted, whoever owns it, and an event is on while a body of the form `event` lives. The
   * director's own count stands beside it in `mostDirector`, and the director's count is the one judged
   * (`capHolds`, the manager's BUILD-41B, 2 (b)). Which cap a step with no such body alive is judged under
   * is the lead's ruling mp236, at `capKindAt`.
   */
  most: Record<CapKind, number | null>;
  /**
   * The director's count beside each cap (the lead's mail of Dec 3, 2026, 8:41 PM MT): the most bodies of owner
   * `enemies` that are no part, at a step's end of that kind. It is the count the director stops its arrivals
   * by (src/sim/director/index.ts, `bodies`). Null for a kind the ride never saw.
   */
  mostDirector: Record<CapKind, number | null>;
  /**
   * The wave clock, in seconds, at which the land's rule first acted on this ride (the event `landRuleMet`):
   * the lesson's moment. Null when it never did.
   */
  ruleMetS: number | null;
  /** What stood beside the director's count at the step `most` of that kind was first seen at. */
  beside: Record<CapKind, Beside | null>;
  /** The same at the step `mostAlive` was first seen at. */
  mostAliveBeside: Beside;
  /** The wave clock, in seconds, at the end or at the throw. */
  waveS: number;
  /** The world ticks run, to the end or to the throw. */
  ticks: number;
  /**
   * The level's fights by their place in the level, from 0: whose warning came, whose ring locked, which were
   * killed (the events bossWarning, ringLocked and bossKilled of the contract).
   */
  fights: { warned: number[]; met: number[]; killed: number[] };
  /** The elite slots, from 0, an elite arrived in (the event eliteArrived). */
  eliteSlots: number[];
  /** Only on a ride whose rider holds a weapon (LevelsSetup.holds, the second table, bots/held.ts): what he held and what it laid. */
  held?: HeldFacts;
  /** His stays at one place inside a locked ring (`standSeen`, row O1042). Absent on a ride written before this count. */
  stand?: Stand;
}

/**
 * The locked ring's stand count (row O1042 of work/OWED.md): how long the rider stays at one place while a
 * ring is locked. A stay is a run of world ticks, a ring locked at the end of each, in which he keeps within
 * STAND_WITHIN_L of the place the run began at; a tick with no ring locked ends it, and a step out of that
 * reach begins a new stay at the new place.
 * PICK (the plan names no such count: game-plan/ENEMIES-bosses.md l.78 gives the ring its wall and no word of a
 * rider who stands; the measure is the riders' own since Dec 4, 2026, work/reports/riders_builder.md, "the
 * longest he stayed within 0.5 L of one place while a ring was locked", with the rides that hold "a stay of
 * 600 ticks or more"): the half length and the ten seconds below are that measure's two numbers, no numbers
 * of the game, and "one place" is read as the place the stay began at. It counts how the TEST rider rides and
 * judges nothing. To undo: drop `Stand`, `standSeen`, the two calls in `levelRide` and the section in
 * `printLevels`; no ride, end or other count moves by it.
 */
export const STAND_WITHIN_L = 0.5;
/** The seconds of a long stay: the record's "600 ticks", said in seconds of the rules' clock (`ticksAtRate` turns it to whole ticks at data.stepHz). */
export const STAND_LONG_S = 10;

export interface Stand {
  /** The longest stay, in world ticks. */
  longest: number;
  /** The stays of STAND_LONG_S or more. */
  long: number;
  /** The world ticks that ended with a ring locked. */
  locked: number;
}

/** The stay that runs: the place it began at, null with no ring locked, and its ticks so far. */
export interface StandWatch {
  at: { x: number; y: number } | null;
  run: number;
}

export const standWatch = (): StandWatch => ({ at: null, run: 0 });

/** The head of the stand count's section in the levels' table. */
export const STAND_HEAD = '## The longest stay at one place inside a locked ring (row O1042)';

/** One world tick's end: the stay goes on, begins anew or ends. `longTicks` is STAND_LONG_S in ticks of the data's clock. */
export function standSeen(stand: Stand, watch: StandWatch, state: Pick<State, 'boss' | 'rider'>, longTicks: number): void {
  const ring = state.boss?.ring;
  if (!ring || !ring.locked) {
    watch.at = null;
    watch.run = 0;
    return;
  }
  stand.locked++;
  const p = state.rider.pos;
  if (watch.at !== null && hypot(p.x - watch.at.x, p.y - watch.at.y) <= STAND_WITHIN_L) watch.run++;
  else {
    watch.at = { x: p.x, y: p.y };
    watch.run = 1;
  }
  if (watch.run > stand.longest) stand.longest = watch.run;
  // A stay is counted once, at the tick it becomes long.
  if (watch.run === longTicks) stand.long++;
}

/** What a ride of a rider who holds a weapon tells of it (bots/held.ts prints it). Plain data. */
export interface HeldFacts {
  weapon: DataId;
  /** The world tick the weapon joined his build (Slot.since); null when no hand gave it. */
  since: number | null;
  /** Its rank and form when he last held it (to the end or the throw, or to the fusion that closed it); 0 and '' when he never held it. */
  rank: number;
  form: string;
  /** The event statusLaid by this weapon: how often, by status, then by the state of the body on that tick (stateOf: "burrower under move"). */
  laid: Record<string, Record<string, number>>;
  /** The states off the ground or in an act of a card (stateOf) the ride's bodies were seen in: how many different bodies each. */
  states: Record<string, number>;
  /**
   * The bodies that showed a status (Enemy.shown, E14) while in such a state: how many different bodies, by
   * the shown status, then by the state. Every weapon of his counts here, not the held one alone: a body
   * shows a status and not who laid it.
   */
  shown: Record<string, Record<string, number>>;
}

/** The state of a body as the second table names it: its role, its pose (E3) and what its attack card does (E15). */
export function stateOf(enemy: Pick<State['enemies'][number], 'role' | 'pose' | 'act'>): string {
  return `${enemy.role} ${enemy.pose ?? GROUND_POSE} ${enemy.act?.state ?? MOVE_ACT}`;
}

/** Whether a body is in a state the second table counts: off the ground, or in an act of its card. */
export function inState(enemy: Pick<State['enemies'][number], 'pose' | 'act'>): boolean {
  return (enemy.pose ?? GROUND_POSE) !== GROUND_POSE || (enemy.act?.state ?? MOVE_ACT) !== MOVE_ACT;
}

/** What a ride needs that is the same for every ride. */
export interface LevelsSetup {
  sim: SimApi;
  data: SimData;
  rider: LevelsRider;
  score: ReturnType<typeof readCardScore>['value'];
  recipes: ReturnType<typeof readRecipes>['value'];
  cues?: CueMap;
  buildCommit?: string;
  /** The window rule of the app: by its `viewOf` and `bar` a ride holds the view the app tells (bots/bar-view.ts). */
  windowRule: WindowRule;
  /**
   * Only on a setup whose rider is `expected`: the two files his gold is read from (bots/riders.ts,
   * riderStartOfLand), read once when the setup is made, so that every ride starts him with the gold his
   * level's land is come to with (row O2419 of work/OWED.md). No other rider reads them.
   */
  read?: (file: string) => string;
}

/** The files the gold of the rider expected is read from, held once. */
function expectedFiles(io: Pick<CommandIo, 'read'>): (file: string) => string {
  const held = new Map([CORRECTED_OUTPUT_FILE, MODEL_FILE].map((file) => [file, io.read(file)]));
  return (file) => {
    const text = held.get(file);
    if (text === undefined) throw new Error(`The start of the rider expected reads ${[...held.keys()].join(' and ')}, and not ${file}`);
    return text;
  };
}

/** The reader of a setup that holds none: the start of the rider expected is refused, and no other start reads. */
const noRead = (file: string): string => {
  throw new Error(`This setup of the ride of the levels holds no reader of ${file}: the rider expected starts with the gold his land is come to with, read by levelsSetup (bots/levels-ride.ts)`);
};

/** The setup of the rides, from the plan's files. */
export function levelsSetup(sim: SimApi, io: Pick<CommandIo, 'read'>, rider: LevelsRider, cues: CueMap | undefined, buildCommit: string, windowRule: WindowRule): LevelsSetup {
  owedRule(windowRule, 'levelsSetup (bots/levels-ride.ts)');
  const data = sim.buildData();
  const score = readCardScore(io.read(MODEL_FILE)).value;
  const recipes = readRecipes(io.read(SYSTEMS_FILE), io.read(BUILD_FILE), weaponIdsByName(data)).value;
  return { sim, data, rider, score, recipes, ...(cues ? { cues } : {}), buildCommit, windowRule, ...(rider === 'expected' ? { read: expectedFiles(io) } : {}) };
}


/** The bodies that stand beside the director's count: a boss's own, and the parts of the enemies. */
export interface Beside {
  /** The bodies of owner `boss` alive (the boss, its helpers, its parts). */
  ofBoss: number;
  /** The parts of owner `enemies` alive (contract 3A3: a thing an elite planted). */
  parts: number;
}

/** The bodies alive in a state, counted the two ways M6 is read. */
export interface AliveCount extends Beside {
  /** Every body alive, whoever owns it: the kit's letter (kit/07-QUALITY-BAR.md, M6). */
  alive: number;
  /** The director's count: the bodies of owner `enemies` that are no part. `alive` is this and the two of Beside. */
  director: number;
  /** The event's while a body of the form `event` lives, the ordinary else. The cap a step is judged under is `capKindAt`'s. */
  kind: CapKind;
  /** The bodies within the view, by their radius. */
  onScreen: number;
}

/** The two counts of M6 on one state (the lead's mail of Dec 3, 2026, 8:41 PM MT). A body that is gone is no body. */
export function aliveCount(state: State): AliveCount {
  const halfW = state.view.w / 2;
  const halfH = state.view.h / 2;
  const out: AliveCount = { alive: 0, director: 0, ofBoss: 0, parts: 0, kind: 'ordinary', onScreen: 0 };
  for (const e of state.enemies) {
    if (e.gone) continue;
    out.alive++;
    if (e.owner === BOSS_OWNER) out.ofBoss++;
    else if (e.form === PART_FORM) out.parts++;
    else out.director++;
    if (e.form === EVENT_FORM) out.kind = 'event';
    if (Math.abs(e.pos.x - state.view.x) <= halfW + e.radius && Math.abs(e.pos.y - state.view.y) <= halfH + e.radius) out.onScreen++;
  }
  return out;
}

/** What a ride keeps from step to step to say which cap a step is judged under (`capKindAt`). */
export interface CapWatch {
  /** The ids of the director's bodies seen alive at the end of a step. */
  seen: Set<number>;
  /** True when a body of an event was alive at the end of the step before. */
  eventBefore: boolean;
  /** The births promised at the end of the step before, when that step read them. */
  promised: number;
  /** Of them, those that stood promised while a body of an event was alive and are not yet born. */
  owed: number;
  /** True while what stands over the ordinary cap is what an event left, with the births promised beside it. */
  left: boolean;
}
export const capWatch = (): CapWatch => ({ seen: new Set(), eventBefore: false, promised: 0, owed: 0, left: false });

/**
 * The cap the step that ended in `state` is judged under. Call it once at the end of every step, in order:
 * it keeps in `watch` what the next step is judged by. `promisedBirths` is the contract's word for the births
 * the casters have told and not yet laid (src/sim/contract/modules.ts, EnemiesModule.promisedBirths); it is
 * asked only while a body of an event is alive and while a birth promised beside one is still owed.
 *
 * PICK (the lead's ruling mp236 of Dec 12, 2026, 11:26 PM MT, logged as his own pick, where the plan gives no
 * line for the bodies that stand over the ordinary cap when an event's last body has died: game-plan/BALANCE.md
 * l.295 to l.301 and l.309, game-plan/ENEMIES-behaviours.md l.340; kit/07-QUALITY-BAR.md, M6): "AS BUILT
 * STANDS. (a) No body is taken off the field at the end of an event; the count falls by the knight's kills
 * alone. (b) With no event body alive nothing new is laid over the ordinary cap: no arrival of the director
 * and no child of a cast, save a birth promised under a shown warning while the event stood ... (c) The count
 * never passes the event's cap." So, on the director's count:
 *   - a body of an event alive: the event's cap;
 *   - none alive and the count within the ordinary cap: the ordinary cap;
 *   - none alive and the count over the ordinary cap: the event's cap while it is what an event left, with
 *     the births promised beside it, for (a) lets it stand and (c) still binds it; but the ORDINARY cap, and
 *     so a FAIL of it, from a step that laid a new body over the ordinary cap that no promise covers (b), and
 *     on until the count is within the ordinary cap again. A count over the ordinary cap that no event left
 *     is judged under the ordinary cap, as before.
 * The readings of this file's own, each the easiest to undo:
 *   - a body is new at the step its id is first seen alive at;
 *   - a promise covers a new body that names a parent, one for each birth by which the promised count fell at
 *     that step, and no more than stood promised at the last step with a body of an event alive. The word
 *     gives a count and no caster: a promise that leaves with its dead caster at the very step another cast's
 *     unpromised child is laid over the cap would cover that child. No ride has shown it;
 *   - the step at which the event's last body died is judged with the event: what was laid at that step was
 *     laid on a tick the event stood at the start of, and a step's end cannot tell the order within it.
 * To undo: return `now.kind`, the reading before (a step with no body of an event alive under the ordinary cap).
 */
export function capKindAt(state: State, now: AliveCount, watch: CapWatch, promisedBirths: (state: State) => number): CapKind {
  let fresh = 0;
  let children = 0;
  for (const e of state.enemies) {
    if (e.gone || e.owner === BOSS_OWNER || e.form === PART_FORM || watch.seen.has(e.id)) continue;
    watch.seen.add(e.id);
    fresh++;
    if (e.parent !== undefined) children++;
  }
  const eventBefore = watch.eventBefore;
  watch.eventBefore = now.kind === 'event';
  if (now.kind === 'event') {
    watch.promised = promisedBirths(state);
    watch.owed = watch.promised;
    watch.left = true;
    return 'event';
  }
  // No body of an event is alive. The births promised beside one that came at this step, if any is still owed.
  let covered = 0;
  if (watch.owed > 0) {
    const promised = promisedBirths(state);
    covered = Math.min(children, Math.max(0, watch.promised - promised), watch.owed);
    watch.owed = Math.min(watch.owed - covered, promised);
    watch.promised = promised;
  }
  const over = now.director - state.meta.capRow.ordinary;
  if (over <= 0) {
    watch.left = false;
    return 'ordinary';
  }
  if (eventBefore) return 'event';
  if (Math.min(fresh, over) > covered) watch.left = false;
  else if (covered > 0) watch.left = true;
  return watch.left ? 'event' : 'ordinary';
}

/**
 * Ride one level in one window on one seed: the ride of a level with or without a cell of the model. It
 * never throws: what the rules, the rider or the start throw is kept in `thrown`.
 */
export function levelRide(setup: LevelsSetup, level: LevelId, window: RideWindow, seed: number, holds?: DataId): LevelRide {
  const { sim, data } = setup;
  const ride: LevelRide = { level, window: window.name, capRow: window.capRow, seed, end: null, thrown: null, events: {}, cues: {}, mostAlive: 0, mostAliveS: 0, mostOnScreen: 0, most: { ordinary: null, event: null }, mostDirector: { ordinary: null, event: null }, beside: { ordinary: null, event: null }, ruleMetS: null, mostAliveBeside: { ofBoss: 0, parts: 0 }, waveS: 0, ticks: 0, fights: { warned: [], met: [], killed: [] }, eliteSlots: [] };
  let run: SimLike | null = null;
  try {
    if (!sim.createSim) throw new Error('src/sim/index.ts gives no createSim: the loop of the rules (src/sim/loop/) is not on this branch');
    const facts = levelFactsOf(level, data);
    const kept = setup.rider === TEST_RIDER;
    // The view the app tells (bots/bar-view.ts): the strip of the level's first bar at the start, the next kind's as the app's step() tells it.
    const rule = owedRule(setup.windowRule, 'levelRide (bots/levels-ride.ts)');
    const barView = barViewOf(rule.bar, data, level, (kind) => (kind !== undefined ? rule.viewOf(window.name, window.box, data, kind) : window.view));
    const tell = barView.teller();
    // PICK (game-plan/GAME-PLAN-exact-rules.md l.69, E2, lends the scheduled found weapon and names no ride that is lent another): a rider who holds a weapon
    // starts with it as the level's loan, so the first hand offers it by the rules' own guarantee and he takes it
    // there (Mind.holds). To undo: no loan, and the weapon in RunStart.poolUnlocks; then a later hand gives it.
    const start: RunStart = { ...riderStartOfLand(planRiderOf(setup.rider), { level, view: barView.start, modelWay: false, data }, setup.read ?? noRead), ...(kept ? { keptAlive: true } : {}), ...(holds !== undefined ? { loan: holds } : {}) };
    const modules = sim.buildModules();
    const made = sim.createSim(structuredClone(start), seed, window.capRow, modules, { data, buildCommit: setup.buildCommit ?? '' });
    run = made;
    // The cap each step is judged under (capKindAt): absent, the word of the promised births is 0, as the contract says.
    const watch = capWatch();
    const promisedBirths = (state: State): number => modules.enemies.promisedBirths?.(state) ?? 0;
    const heard = setup.cues?.open(start);
    const count = (cues: readonly string[]) => {
      for (const cue of cues) ride.cues[cue] = (ride.cues[cue] ?? 0) + 1;
    };
    if (heard) count(heard.begin());
    const once = (list: number[], n: number) => {
      if (!list.includes(n)) list.push(n);
    };
    // A rider who holds a weapon: what it laid, and which bodies showed a status off the ground or in an act.
    if (holds !== undefined) ride.held = { weapon: holds, since: null, rank: 0, form: '', laid: {}, states: {}, shown: {} };
    const seenIn = new Set<string>();
    const tally = (bag: Record<string, Record<string, number>>, status: string, cell: string) => {
      const row = (bag[status] ??= {});
      row[cell] = (row[cell] ?? 0) + 1;
    };
    // The locked ring's stand count (row O1042): the ride holds it from here on, so a ride that throws keeps it to its throw.
    const stood: Stand = { longest: 0, long: 0, locked: 0 };
    ride.stand = stood;
    const standing = standWatch();
    // Whole ticks by the rules' own rounding (LR86): a stay becomes long at one tick, whatever the step rate.
    const longTicks = ticksAtRate(STAND_LONG_S, data.stepHz);
    // The ride's own counts are taken as the events pass, so that a ride that throws keeps what it had.
    const counted: SimLike = {
      get state() {
        return made.state;
      },
      step(inputs) {
        const out = made.step(inputs);
        for (const event of out.events) {
          ride.events[event.type] = (ride.events[event.type] ?? 0) + 1;
          if (event.type === 'bossWarning') once(ride.fights.warned, event.fight);
          else if (event.type === 'ringLocked') once(ride.fights.met, event.fight);
          else if (event.type === 'bossKilled') once(ride.fights.killed, event.fight);
          else if (event.type === 'eliteArrived') once(ride.eliteSlots, event.slot);
          else if (event.type === 'landRuleMet' && ride.ruleMetS === null) ride.ruleMetS = made.state.clock.wave / data.stepHz;
          else if (event.type === 'statusLaid' && ride.held && event.weapon === holds) {
            const body = made.state.enemies.find((e) => e.id === event.id);
            tally(ride.held.laid, event.status, body ? stateOf(body) : GONE_BODY);
          }
          if (heard) count(heard.event(event));
        }
        const state = made.state;
        if (ride.held) {
          // What he holds of it now: a weapon a fusion closed later keeps the rank and form it had last.
          const slot = state.build.weapons.find((w) => w.item === ride.held!.weapon);
          if (slot) {
            ride.held.since = slot.since;
            ride.held.rank = slot.rank;
            ride.held.form = slot.form;
          }
          for (const e of state.enemies) {
            if (e.gone || !inState(e)) continue;
            const cell = stateOf(e);
            if (!seenIn.has(`${e.id} ${cell}`)) {
              seenIn.add(`${e.id} ${cell}`);
              ride.held.states[cell] = (ride.held.states[cell] ?? 0) + 1;
            }
            for (const status of e.shown ?? []) {
              const key = `${e.id} ${cell} ${status}`;
              if (seenIn.has(key)) continue;
              seenIn.add(key);
              tally(ride.held.shown, status, cell);
            }
          }
        }
        const now = aliveCount(state);
        const kind = capKindAt(state, now, watch, promisedBirths);
        const beside: Beside = { ofBoss: now.ofBoss, parts: now.parts };
        if (now.alive > ride.mostAlive) {
          ride.mostAlive = now.alive;
          ride.mostAliveS = state.clock.wave / data.stepHz;
          ride.mostAliveBeside = beside;
        }
        if (now.onScreen > ride.mostOnScreen) ride.mostOnScreen = now.onScreen;
        if (now.alive > (ride.most[kind] ?? -1)) {
          ride.most[kind] = now.alive;
          ride.beside[kind] = beside;
        }
        if (now.director > (ride.mostDirector[kind] ?? -1)) ride.mostDirector[kind] = now.director;
        // His stays inside a locked ring, by the ticks of the world alone: a step under a pause moves no stay.
        if (out.worldTick) standSeen(stood, standing, state, longTicks);
        return out;
      },
      replay: () => made.replay(),
    };
    const mind = makeMind({ ...RIDES_WITH, data, seed, score: setup.score, recipes: setup.recipes, modelWay: false, lord: facts.lord, ...(holds !== undefined ? { holds } : {}) });
    const record = playRun(counted, mind, { data, aliveAtS: [], tell });
    ride.end = { route: record.route, steps: record.steps, kills: record.kills, runLevel: record.runLevel, fightsWon: record.bossKillS.filter((s) => s !== null).length };
  } catch (error) {
    ride.thrown = thrownAt(error);
  }
  if (run) {
    ride.waveS = run.state.clock.wave / data.stepHz;
    ride.ticks = run.state.clock.tick;
  }
  return ride;
}

/** True for a ride that reached no end within the guard of the command: the guard's own throw, told by its words. */
export function reachedNoEnd(ride: Pick<LevelRide, 'thrown'>): boolean {
  return ride.thrown !== null && ride.thrown.message.includes(NO_END_WORDS);
}

/**
 * The rides that are the plan's own sample of the land rules' shares (SAMPLE_FILE, "Sample the regular minutes
 * of full portrait runs on levels 4, 7 and 10 ... never boss arenas, lesson pauses or minutes without a carrier
 * scheduled"; the manager's BUILD-41B, 8 (b): the table says which of its rides are that sample). The levels
 * are read from the plan's words (views.landRuleTargets.review.sampleLevels).
 * PICK (SAMPLE_FILE, the same sentence: "portrait" names no window): a window taller than wide is a portrait
 * one, read from the view it rides. To undo: `isPortrait`.
 */
export const isPortrait = (window: RideWindow): boolean => window.view.h > window.view.w;
export function planSampleOf(rides: readonly LevelRide[], windows: readonly RideWindow[]): LevelRide[] {
  const levels = views.landRuleTargets.review.sampleLevels.levels;
  const portrait = windows.filter(isPortrait).map((w) => w.name);
  return rides.filter((r) => portrait.includes(r.window) && levels.includes(parseLevelId(r.level).level));
}

/** The files and the line of progress of the command. */
export interface LevelsIo extends Pick<CommandIo, 'read' | 'write'> {
  progress?(done: number, total: number, ride: LevelRide): void;
}

/**
 * One cap of a row beside the highest counts the rides saw under it: the gate's reading of M6. `highest` is
 * every body alive (the kit's letter); `laid` is the director's own count, the one judged (the manager's
 * BUILD-41B, 2 (b); the names are the ones the gate's reader takes, the lead's mail of Dec 4, 2026, 1:32 AM MT).
 */
export interface CapLine {
  row: CapRowName;
  kind: CapKind;
  /** Every body alive, the highest. Null when no ride of the row saw a step of this kind. */
  highest: number | null;
  cap: number;
  /** The level the highest count was seen on, and its window. */
  level: LevelId | null;
  window: string | null;
  /** Of `highest`: the bodies of owner `boss` and the parts of the enemies, at the step it was first seen at. */
  ofBoss: number | null;
  parts: number | null;
  /** The director's count, the highest: the bodies of owner `enemies` that are no part. Null as `highest` is. */
  laid: number | null;
  /** The level the director's highest count was seen on, and its window. */
  laidLevel: LevelId | null;
  laidWindow: string | null;
}

/** The six caps beside what the rides saw: each row of the contract, ordinary and event. */
export function capLines(rides: readonly LevelRide[], data: SimData): CapLine[] {
  const out: CapLine[] = [];
  for (const row of CAP_ROW_NAMES) {
    const caps = data.capRow(row);
    for (const kind of CAP_KINDS) {
      let top: LevelRide | null = null;
      let topDirector: LevelRide | null = null;
      for (const r of rides) {
        if (r.capRow !== row) continue;
        const n = r.most[kind];
        if (n !== null && (top === null || n > top.most[kind]!)) top = r;
        const d = r.mostDirector[kind];
        if (d !== null && (topDirector === null || d > topDirector.mostDirector[kind]!)) topDirector = r;
      }
      out.push({
        row, kind, highest: top ? top.most[kind] : null, cap: caps[kind], level: top?.level ?? null, window: top?.window ?? null,
        ofBoss: top?.beside[kind]?.ofBoss ?? null, parts: top?.beside[kind]?.parts ?? null,
        laid: topDirector ? topDirector.mostDirector[kind] : null, laidLevel: topDirector?.level ?? null, laidWindow: topDirector?.window ?? null,
      });
    }
  }
  return out;
}

/**
 * The verdict of one cap's line (the manager's BUILD-41B, 2 (b), in the lead's mail of Dec 4, 2026, 1:12 AM MT:
 * the table prints both counts and judges the director's; the verdict over by the letter is dropped). The
 * director's count within the cap holds, over it is a plain fail; every body alive is printed beside it and
 * judged by no line.
 */
export function capHolds(c: CapLine): string {
  if (c.laid === null) return 'not measured';
  return c.laid <= c.cap ? 'yes' : 'FAIL';
}

/** How many of a kind of thing a level has and the ride met. */
export interface Met {
  of: number;
  met: number;
}

/**
 * The line of a level: its ride in the first window on the first seed, as the lead's mail of Dec 3, 2026,
 * 1:28 AM MT asks it ("level id, seed, the end (the level's own, or the other end by name), ticks, waves met
 * of waves, elites, giants, boss, lord (met, not met, none in the level), throws, sound events fired").
 */
export interface LevelLine {
  level: LevelId;
  seed: number;
  window: string;
  /** The route the line's ride ended by; null when it threw. */
  end: string | null;
  /** True when the line's ride ended by the level's own end. */
  ownEnd: boolean;
  /** When the end is not the level's own: the words that name it (the other end, or `not built` and what throws). */
  named: string | null;
  /** The wave clock, in seconds, and the world ticks at the end or at the throw. */
  atS: number;
  ticks: number;
  waves: Met;
  elites: Met;
  /** The fights of each kind the level has, those whose ring locked, and those killed. */
  fights: Record<FightKind, Met & { killed: number }>;
  /** How many rides of the level threw, of how many. */
  throws: number;
  rides: number;
  /** The first throw of the level's rides: its words with its place, its file and line, and whose the file is. */
  error: string | null;
  file: string | null;
  line: number | null;
  whose: string | null;
  /** The sound cues the line's ride fired: how many of them, and how often in all. */
  cues: number;
  cuesFired: number;
  /** The ends of the level's other rides where they differ from the line's; '' when every ride ended alike. */
  others: string;
}

export interface LevelsResult {
  text: string;
  rides: LevelRide[];
  /** The rides that threw, those that reached no end among them. */
  thrown: number;
  /** Of them, the rides that reached no end within the guard of the command. */
  noEnd: number;
  windows: RideWindow[];
  levels: LevelId[];
  lines: LevelLine[];
  /** The levels every ride of which reached the level's own end. */
  levelsEnded: number;
  caps: CapLine[];
  /** The cues fired that the sound list does not name (M10: there must be none). */
  cuesOutside: string[];
  /** The cues the rules of today can fire that no ride reached; null when no list of them was handed in. */
  cuesNotReached: string[] | null;
  /** True when every level reached its own end in every ride and no cue fired outside the list. */
  pass: boolean;
}

export function bar(cells: (string | number)[]): string {
  return `| ${cells.join(' | ')} |`;
}

/** A wave clock as minutes and seconds. */
export function clockText(seconds: number): string {
  const s = Math.round(seconds);
  const m = Math.floor(s / S_PER_MIN);
  return `${m}:${String(s - m * S_PER_MIN).padStart(2, '0')}`;
}

/** A throw's place as words. */
export function placeText(t: Thrown): string {
  return t.file === null ? 'the stack names no file of the repo' : `${t.file} l.${t.line}`;
}

/** A ride's end in a few words: the route and the wave clock, or the throw. */
export function endCell(ride: LevelRide): string {
  if (ride.end) return `${ride.end.route} at ${clockText(ride.waveS)}`;
  return `${reachedNoEnd(ride) ? NO_END : 'THROWS'} at ${clockText(ride.waveS)}`;
}

/**
 * The waves of a level and those a ride met.
 * PICK (the lead's mail of Dec 3, 2026, 1:28 AM MT, asks "waves met of waves"; the plan numbers no waves of a
 * level; game-plan/BALANCE.md l.215 gives a level one wave profile "at each minute of the wave clock",
 * `wave_profile_by_minute`): a wave is a minute of the level's wave clock, and one is met when the ride's
 * wave clock ran into it. To undo: this function.
 */
export function wavesOf(lengthS: number, waveS: number): Met {
  const of = Math.ceil(lengthS / S_PER_MIN);
  return { of, met: Math.min(of, Math.ceil(waveS / S_PER_MIN)) };
}

/** The cue counts of rides, added together. */
export function cueSums(rides: readonly LevelRide[]): Record<string, number> {
  const sums: Record<string, number> = {};
  for (const r of rides) for (const [cue, n] of Object.entries(r.cues)) sums[cue] = (sums[cue] ?? 0) + n;
  return Object.fromEntries(Object.keys(sums).sort().map((cue) => [cue, sums[cue]!]));
}

/** The cues the rides did not reach and the cues that fired outside the list: the owner's reading when it is handed in, else the two lists'. */
export function cueReach(sums: Readonly<Record<string, number>>, cues: CueMap | undefined): { notReached: string[] | null; outside: string[] | null } {
  if (!cues) return { notReached: null, outside: null };
  if (cues.reach) {
    const read = cues.reach(sums);
    return { notReached: [...read.notReached], outside: [...read.outside] };
  }
  const fired = Object.keys(sums).filter((cue) => (sums[cue] ?? 0) > 0);
  const { reachable, list } = cues;
  return {
    notReached: reachable ? reachable.filter((cue) => !fired.includes(cue)).sort() : null,
    outside: list ? fired.filter((cue) => !list.includes(cue)).sort() : null,
  };
}

/**
 * The line of a level from its rides (in the plan's order: the first is the line's ride).
 * PICK (the lead's mail of Dec 3, 2026, 1:28 AM MT: "met, not met, none in the level"; no line of the plan
 * says when a fight is met): a fight is met when its ring locks (the event ringLocked); its warning alone
 * is not the fight. An elite slot is met when an elite arrives in it (the event eliteArrived).
 */
export function levelLine(level: LevelId, mine: readonly LevelRide[], data: SimData): LevelLine {
  const facts = data.level(level);
  const lead = mine[0];
  const threw = mine.find((r) => r.thrown !== null)?.thrown ?? null;
  const fights = Object.fromEntries(FIGHT_KINDS.map((kind) => {
    const places = facts.fights.map((f, i) => (fightKind(f) === kind ? i : -1)).filter((i) => i >= 0);
    return [kind, { of: places.length, met: places.filter((i) => lead?.fights.met.includes(i)).length, killed: places.filter((i) => lead?.fights.killed.includes(i)).length }];
  })) as LevelLine['fights'];
  const end = lead?.end?.route ?? null;
  const ownEnd = end === OWN_END;
  const error = threw ? `${threw.message} (${placeText(threw)})` : null;
  const whose = threw ? whoseOf(threw.file) : null;
  const named = ownEnd ? null : lead?.thrown ? `${reachedNoEnd(lead) ? NO_END : NOT_BUILT}: ${lead.thrown.message} (${placeText(lead.thrown)}), ${whoseOf(lead.thrown.file)}` : lead?.end ? `another end: ${endCell(lead)}` : 'not ridden';
  const others = lead ? mine.slice(1).filter((r) => endCell(r) !== endCell(lead)).map((r) => `${r.window}${mine.some((o) => o !== r && o.window === r.window) ? `, seed ${r.seed}` : ''}: ${endCell(r)}`).join('; ') : '';
  return {
    level, seed: lead?.seed ?? 0, window: lead?.window ?? '', end, ownEnd, named, atS: lead?.waveS ?? 0, ticks: lead?.ticks ?? 0,
    waves: wavesOf(facts.lengthS, lead?.waveS ?? 0),
    elites: { of: facts.eliteTimesS.length, met: lead?.eliteSlots.length ?? 0 },
    fights, throws: mine.filter((r) => r.thrown !== null).length, rides: mine.length,
    error, file: threw?.file ?? null, line: threw?.line ?? null, whose,
    cues: lead ? Object.keys(lead.cues).length : 0, cuesFired: lead ? Object.values(lead.cues).reduce((a, n) => a + n, 0) : 0,
    others,
  };
}

/** The words of a level's line when the data gives the level no elite slot (LevelData.eliteTimesS is empty): the data's to mend, not a level without elites. */
export const NO_ELITE_TIMES = 'no elite times in the data';

/** A kind of fight in a level's line: met, not met, or none in the level; with the counts when the level has more than one. */
function metCell(m: Met): string {
  if (m.of === 0) return 'none in the level';
  const word = m.met === m.of ? 'met' : 'not met';
  return m.of === 1 ? word : `${word}, ${m.met} of ${m.of}`;
}

export interface LevelsTableInput {
  rides: readonly LevelRide[];
  levels: readonly LevelId[];
  windows: readonly RideWindow[];
  data: SimData;
  rider: LevelsRider;
  seedFrom: number;
  seeds: number;
  buildCommit: string;
  /** A line on the rules the rides ran on; '' when not known. */
  rules: string;
  eventTypes: readonly string[];
  cues?: CueMap;
  windowRule: WindowRule;
  /** The words on the gold of the rider expected (expectedLandsNote); '' or absent for another rider's table. */
  expectedNote?: string;
}

/**
 * The words of a table of the rider expected on his gold: with what gold each land ridden past the first is
 * come to and what it buys him, and on which levels he is not ridden as the plan means him (the PICK of
 * riderStartOfLand, bots/riders.ts). '' for another rider, and for a table of first levels of the first land.
 */
export function expectedLandsNote(rider: LevelsRider, levels: readonly LevelId[], data: SimData, io: Pick<CommandIo, 'read'>): string {
  if (rider !== 'expected') return '';
  const refs = levels.map((id) => ({ id, ...parseLevelId(id) }));
  const lands = data.tables.levels.filter((l) => refs.some((r) => r.land === l.number));
  const correctedText = io.read(CORRECTED_OUTPUT_FILE);
  const modelText = io.read(MODEL_FILE);
  const share = data.number('upgrade_spend_share');
  const comes = lands.flatMap((l) => {
    const { arrival, gold } = expectedGoldOf(correctedText, modelText, data, l.number);
    if (arrival.after === null) return [];
    return [`The rider expected comes to land ${l.number} with ${show(arrival.banked)} gold banked: the gold the model's campaign has banked by the end of land ${arrival.after} (${arrival.file} l.${arrival.line}), the corrected copy, and not gold the riders banked (${BALANCE_FILE} l.39: the expected rider is the rider of the model's campaign). Its share buys him ${ranksBought(arrival.banked * share, gold.buyOrder ?? []).count} ranks; the Revive is ${ownsRevive(arrival.banked, data) ? 'owned' : 'not owned'}.`];
  });
  const later = refs.filter((r) => lands.find((l) => l.number === r.land)?.levels[0]?.level !== r.level).map((r) => r.id);
  const notPlans = later.length === 0
    ? []
    : [`The rider expected is ${NOT_THE_PLANS_EXPECTED} on ${later.join(', ')}: the plan's has spent his share of the gold earned on the levels before each (${BALANCE_FILE} l.39), and this command starts him with the gold of the land's start alone and nothing of the land's levels before (in the first land: on a new save, with nothing banked and no rank, so that his rides there are the rider none's under another name); the campaign (bots/campaign.mjs) rides him with his gold.`];
  return [...comes, ...notPlans].join(' ');
}

/** The words of the table's head on its rider. */
export function riderWords(rider: LevelsRider): string {
  if (rider !== TEST_RIDER) return `the rider \`${rider}\` of game-plan/BALANCE.md, section 1`;
  return `the TEST RIDER \`${TEST_RIDER}\`: no rider of the plan and never a rider of M5's table (bots/command.ts refuses his name). He starts and thinks as the rider \`${TEST_RIDER_AS}\` of game-plan/BALANCE.md, section 1, and his start says \`keptAlive\` (the contract's RunStart.keptAlive: the rider module lets no hit take his health under its floor), so that a level is ridden to its own end`;
}

/** The table of the ride of the levels, as text with bars. */
export function printLevels(input: LevelsTableInput): string {
  const { rides, levels, windows, data } = input;
  const out: string[] = [];
  const ofLevel = (level: LevelId) => rides.filter((r) => r.level === level);
  const lines = levels.map((level) => levelLine(level, ofLevel(level), data));
  const ended = levels.filter((level) => ofLevel(level).length > 0 && ofLevel(level).every((r) => r.end?.route === OWN_END));
  const thrown = rides.filter((r) => r.thrown !== null);
  const noEnd = thrown.filter(reachedNoEnd);
  const other = rides.filter((r) => r.end !== null && r.end.route !== OWN_END);
  const last = input.seedFrom + input.seeds - 1;
  const first = windows[0];
  out.push(`# Dusk Knight, the ride of the levels: ${levels.length} levels, ${windows.length} windows`);
  out.push('');
  out.push(`One ride a level, window and seed (${input.seeds === 1 ? `seed ${input.seedFrom}` : `seeds ${input.seedFrom} to ${last}`}), each to its end or to its throw, by ${riderWords(input.rider)}. Data ${data.hash}, build ${input.buildCommit || 'not known'}.${input.rules ? ` ${input.rules}` : ''}`);
  if (input.expectedNote) out.push('', input.expectedNote);
  // PICK (game-plan/ENEMIES-behaviours.md l.168, "No ground mark for a regular", gives the riders' tables no word;
  // the lead's ruling of Dec 6, 2026, 3:56 PM MT says "every table of yours that counts harm" and names none; row
  // O3437 of work/OWED.md): this table counts harm for every rider of its own, the end of a ride being a death
  // where he can fall and `riderHit` standing among the events fired, also for the rider kept alive, who thinks
  // as the rider `all`. So its head says the lines of the table of rides and of the campaign's (bots/table.ts,
  // harmNotes), for the levels it holds. No ride and no count moves by it. To undo: drop the line under this.
  for (const note of harmNotes(levels.map((id) => ({ id, fights: data.level(id).fights })))) out.push('', note);
  out.push('');
  out.push(`${ended.length} of ${levels.length} levels reach their own end (${OWN_END}) in every ride; ${levels.length - ended.length} do not. Of ${rides.length} rides, ${rides.length - thrown.length - other.length} reach the level's own end, ${other.length} end another way, ${thrown.length - noEnd.length} throw${noEnd.length === 0 ? '' : `, ${noEnd.length} reach no end within the guard of the command (${NO_END}: ${noEnd.map((r) => `${r.level} in ${r.window}${input.seeds === 1 ? '' : `, seed ${r.seed}`}`).join('; ')})`}.`);
  out.push('');
  out.push(`The windows are those of ${SHOWCASE_FILE}; each rides the cap row of the family the window rule gives it (${input.windowRule.from}): ${windows.map((w) => `${w.name} ${show(w.view.w)} by ${show(w.view.h)} L, row ${w.capRow}`).join('; ')}.`);

  // One line a level.
  out.push('', '## The levels, one line a level', '');
  out.push(`A level's line is its ride in the first window${first ? ` (${first.name})` : ''} on the first seed; its other rides are named where they end another way. A wave is a minute of the level's wave clock; an elite is met when it arrives in its slot; a giant, a boss and a lord are met when their ring locks. A level a ride of which throws reads \`${NOT_BUILT}\`, with what throws and whose it is.`, '');
  const heads = ['Level', 'Seed', 'The end', 'Ticks', 'Waves met', 'Elites met', 'Giants', 'Boss', 'Lord', 'Fights won', 'Throws', 'What throws (its file and line), and whose it is', 'Sound events fired', 'Most alive', 'The other windows'];
  out.push(bar(heads), bar(heads.map(() => '---')));
  for (const line of lines) {
    const mine = ofLevel(line.level);
    const lead = mine[0];
    const won = FIGHT_KINDS.reduce((n, kind) => n + line.fights[kind].killed, 0);
    const all = FIGHT_KINDS.reduce((n, kind) => n + line.fights[kind].of, 0);
    out.push(bar([
      line.level, line.seed,
      !lead ? 'not ridden' : lead.thrown && reachedNoEnd(lead) ? `${NO_END} (the wave clock at ${clockText(line.atS)})` : line.throws > 0 ? `${NOT_BUILT}${lead.thrown ? ` (throws at ${clockText(line.atS)})` : ` (${endCell(lead)} in ${line.window}; another ride throws)`}` : line.ownEnd ? `the level's own: ${endCell(lead)}` : `another end: ${endCell(lead)}`,
      line.ticks, `${line.waves.met} of ${line.waves.of}`, line.elites.of === 0 ? NO_ELITE_TIMES : `${line.elites.met} of ${line.elites.of}`,
      metCell(line.fights.giant), metCell(line.fights.boss), metCell(line.fights.lord), `${won} of ${all}`,
      line.throws === 0 ? 0 : `${line.throws} of ${line.rides} rides`,
      line.error === null ? '-' : `${line.error}; ${line.whose}`,
      `${line.cues} cues, ${line.cuesFired} times`,
      Math.max(0, ...mine.map((r) => r.mostAlive)),
      line.others || (mine.length > 1 ? 'the same end' : '-'),
    ]));
  }

  // The throws, gathered by where they were thrown: what each level that is not built waits on.
  out.push('', `## What each \`${NOT_BUILT}\` waits on: the throws, by their file and line`, '');
  if (thrown.length === 0) out.push('No ride threw.');
  else {
    const groups = new Map<string, { place: string; rides: LevelRide[] }>();
    for (const r of thrown) {
      const place = placeText(r.thrown!);
      const g = groups.get(place) ?? { place, rides: [] };
      g.rides.push(r);
      groups.set(place, g);
    }
    out.push(bar(['Thrown at', 'Whose it is', 'Rides', 'Levels', 'Which levels', 'The words of the first']), bar(['---', '---', '---', '---', '---', '---']));
    const sorted = [...groups.values()].sort((a, b) => b.rides.length - a.rides.length || (a.place < b.place ? -1 : a.place > b.place ? 1 : 0));
    for (const g of sorted) {
      const which = [...new Set(g.rides.map((r) => r.level))];
      out.push(bar([g.place, whoseOf(g.rides[0]!.thrown!.file), g.rides.length, which.length, which.join(' '), g.rides[0]!.thrown!.message]));
    }
  }
  if (other.length > 0) {
    out.push('', `The rides that end another way than the level's own (${other.length}): ${other.map((r) => `${r.level} in ${r.window}${input.seeds === 1 ? '' : `, seed ${r.seed}`}, ${endCell(r)}`).join('; ')}.`);
  }

  // The plan's own sample of the land rules' shares: which of these rides are it.
  const rules = views.landRuleTargets;
  const sample = planSampleOf(rides, windows);
  const portrait = windows.filter(isPortrait).map((w) => w.name);
  out.push('', "## The plan's own sample of the land rules' shares: which of these rides are it", '');
  out.push(
    `The plan samples the shares of its land rules in "${rules.review.sampleLevels.raw}" (${SAMPLE_FILE}, the sentence "Sample the regular minutes of ...", which goes on "never boss arenas, lesson pauses or minutes without a carrier scheduled"). ` +
    `Of this table's ${rides.length} rides, ${sample.length} are of that sample: the rides of a portrait window (a window taller than wide: ${portrait.length === 0 ? 'none ridden here' : portrait.join(', ')}) on the levels numbered ${rules.review.sampleLevels.levels.join(', ')} of a land. ` +
    `The rows' shares hold on levels ${rules.levels.from} to ${rules.levels.to} ("${rules.levels.raw}") and are counted there, the lesson's minute apart and judged by no row (the manager's BUILD-41B, 8 (b)). ` +
    'This table counts no share and its rider steers by none: the share of files that march is read, not steered. ' +
    "A regular minute is a minute of the wave clock, which holds in a boss's warning and fight, so no minute of it is a boss arena's; the minute the land's rule first acted in (the event `landRuleMet`) is the lesson's and is named apart; the minutes with no carrier scheduled are not read by the riders.",
    '',
  );
  if (sample.length === 0) out.push('No ride of this table is of the sample.');
  else {
    const sampleHeads = ['Ride', 'Seed', 'The end', "A full run (the level's own end)", 'Minutes of the wave clock ridden', "The land's rule first acted (the lesson's minute, apart)"];
    out.push(bar(sampleHeads), bar(sampleHeads.map(() => '---')));
    for (const r of sample) {
      const waves = wavesOf(data.level(r.level).lengthS, r.waveS);
      const m = r.ruleMetS === null ? 0 : Math.floor(r.ruleMetS / S_PER_MIN);
      out.push(bar([
        `${r.level} in ${r.window}`, r.seed, endCell(r), r.end?.route === OWN_END ? 'yes' : `NO: ${endCell(r)}`, `${waves.met} of ${waves.of}`,
        r.ruleMetS === null ? 'never' : `${show(r.ruleMetS)} s, in the minute ${m}:00 to ${m + 1}:00`,
      ]));
    }
  }

  // M6: the highest count seen in each window beside its cap.
  out.push('', '## The highest count of enemies alive in each window beside its cap (M6)', '');
  const capHeads = ['Window', 'Cap row', 'Cap, ordinary', 'Cap, event', 'Most alive in any ride (every body)', 'Of them of owner boss', "The director's count, most in any ride", 'On level, at', 'Most on screen in any ride', 'Rides', "The director's count beside the caps"];
  out.push(bar(capHeads), bar(capHeads.map(() => '---')));
  for (const w of windows) {
    const mine = rides.filter((r) => r.window === w.name);
    const top = mine.reduce<LevelRide | null>((a, r) => (a === null || r.mostAlive > a.mostAlive ? r : a), null);
    const cap = data.capRow(w.capRow);
    const most = top?.mostAlive ?? 0;
    const laid = Math.max(0, ...mine.flatMap((r) => CAP_KINDS.map((kind) => r.mostDirector[kind] ?? 0)));
    out.push(bar([
      w.name, `${w.capRow} (cap_${w.capRow}, cap_event_${w.capRow})`, cap.ordinary, cap.event, most, top ? top.mostAliveBeside.ofBoss : '-',
      laid, top ? `${top.level}, ${clockText(top.mostAliveS)}` : '-',
      Math.max(0, ...mine.map((r) => r.mostOnScreen)), mine.length,
      mine.length === 0 ? '-' : laid <= cap.ordinary ? 'within the ordinary cap' : laid <= cap.event ? 'over the ordinary cap, within the event cap' : 'OVER the event cap',
    ]));
  }
  out.push(
    '',
    "By cap row, each cap beside the two highest counts under it (event: at a step with a body of an event alive, and at one with none alive while what the event left still stands over the ordinary cap, for no body is taken off the field at an event's end; ordinary: at every other step, and at one that laid a new body over the ordinary cap with no body of an event alive, but for a birth a cast had promised beside one: the lead's ruling mp236). Every body alive is the kit's letter (kit/07-QUALITY-BAR.md, M6); the director's count is the bodies of owner `enemies` that are no part, the count the director stops its arrivals by. The director's count is the one judged (the manager's BUILD-41B, 2 (b)): within its cap it holds, over it is a FAIL; every body alive is printed beside it and judged by no line:",
    '',
  );
  const lineHeads = ['Cap row', 'Cap', 'Its number', 'Every body alive, highest', 'On level, window', 'Of them of owner boss', "The director's count, highest", 'On level, window', 'Holds'];
  out.push(bar(lineHeads), bar(lineHeads.map(() => '---')));
  for (const c of capLines(rides, data)) {
    out.push(bar([
      c.row, c.kind === 'ordinary' ? `cap_${c.row}` : `cap_event_${c.row}`, c.cap, c.highest ?? 'not seen', c.level === null ? '-' : `${c.level}, ${c.window}`,
      c.ofBoss ?? '-', c.laid ?? 'not seen', c.laidLevel === null ? '-' : `${c.laidLevel}, ${c.laidWindow}`, capHolds(c),
    ]));
  }
  out.push('', 'A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.');

  // M10: the sound cues.
  out.push('', '## The sound events fired (M10)', '');
  if (!input.cues) out.push('No map of the sound cues was handed to the ride: no cue is counted.');
  else {
    const sums = cueSums(rides);
    const fired = Object.keys(sums);
    const { reachable, list } = input.cues;
    const { notReached, outside } = cueReach(sums, input.cues);
    out.push(`The map: ${input.cues.from}. ${fired.length} cues fired in ${rides.length} rides${reachable ? `, of ${reachable.length} the rules of today can fire` : ''}${list ? `, of ${list.length} in the sound list` : ''}.`, '');
    out.push(bar(['Cue', 'Fired, all rides', 'Rides it fired in']), bar(['---', '---', '---']));
    for (const cue of fired) out.push(bar([cue, sums[cue]!, rides.filter((r) => (r.cues[cue] ?? 0) > 0).length]));
    if (notReached) out.push('', `Of the cues the rules of today can fire, not reached by any ride (${notReached.length}): ${notReached.length === 0 ? 'none' : notReached.join(' ')}.`);
    if (outside) out.push('', `Fired and not named by the list (${outside.length}; there must be none): ${outside.length === 0 ? 'none' : `${outside.join(' ')}. M10 FAILS`}.`);
  }

  // The events of the rules.
  out.push('', '## The events of the rules fired', '');
  const names = [...input.eventTypes];
  for (const r of rides) for (const name of Object.keys(r.events)) if (!names.includes(name)) names.push(name);
  out.push(bar(['Event', 'Fired, all rides', 'Rides it fired in']), bar(['---', '---', '---']));
  for (const name of names) out.push(bar([name, rides.reduce((a, r) => a + (r.events[name] ?? 0), 0), rides.filter((r) => (r.events[name] ?? 0) > 0).length]));

  // Row O1042: the stays at one place inside a locked ring (the PICK at `Stand`).
  out.push('', STAND_HEAD, '');
  out.push(
    `A stay is a run of ticks of the world, a ring locked, in which the rider keeps within ${show(STAND_WITHIN_L)} L of the place the run began at; a long stay is one of ${show(STAND_LONG_S)} s (${show(ticksAtRate(STAND_LONG_S, data.stepHz))} ticks) or more. ` +
    'It is a count of how this rider rides and judges no level: a rider who stands inside a ring is a fault of the rider (bots/policy.ts), which tests/bots/round.test.ts holds against. A ride that throws counts to its throw; a ride written before this count is not counted.',
    '',
  );
  const standHeads = ['Window', 'Rides', 'Rides counted', 'Rides with a long stay', 'Long stays', 'The longest stay, ticks', 'On level, seed', 'Ticks in a locked ring'];
  out.push(bar(standHeads), bar(standHeads.map(() => '---')));
  for (const w of windows) {
    const mine = rides.filter((r) => r.window === w.name);
    const counted = mine.filter((r) => r.stand !== undefined);
    const top = counted.reduce<LevelRide | null>((a, r) => (a === null || r.stand!.longest > a.stand!.longest ? r : a), null);
    if (top === null) out.push(bar([w.name, mine.length, 0, '-', '-', '-', '-', '-']));
    else {
      out.push(bar([
        w.name, mine.length, counted.length, counted.filter((r) => r.stand!.long > 0).length, counted.reduce((n, r) => n + r.stand!.long, 0),
        top.stand!.longest, `${top.level}, seed ${top.seed}`, counted.reduce((n, r) => n + r.stand!.locked, 0),
      ]));
    }
  }
  return `${out.join('\n')}\n`;
}

/**
 * The record the Phase 2 gate reads (the tools agent's mails of Dec 3, 2026, 12:52 AM and 1:37 AM MT;
 * tools/GATE-2.md): `levels` holds every level once, its line with `end`, `ownEnd`, `named` and `error`;
 * `cues` the count of each cue fired across the rides; `cuesOutside` the cues fired that the list does not
 * name; `caps` the six caps beside the highest count. `rides` holds every ride, for a reader.
 * For the riders' command (M10, `soundSaid`): `srcTree`, the tree of src/ the rides were ridden on;
 * `cuesRead`, whether a list of the cues was handed to the ride; `cuesNotReached`; `ridesCount`.
 */
export function levelsRecordOf(result: LevelsResult, facts: { commit: string; tree: string; dataHash: string; table: string | null; srcTree?: string; cuesRead?: boolean }): string {
  const sample = planSampleOf(result.rides, result.windows);
  const rides = result.rides.map((r) => ({
    level: r.level, window: r.window, capRow: r.capRow, seed: r.seed, end: r.end?.route ?? null, waveS: r.waveS, ticks: r.ticks, steps: r.end?.steps ?? null,
    mostAlive: r.mostAlive, mostAliveS: r.mostAliveS, mostOnScreen: r.mostOnScreen, most: r.most, mostDirector: r.mostDirector, beside: r.beside, mostAliveBeside: r.mostAliveBeside, fights: r.fights, eliteSlots: r.eliteSlots, thrown: r.thrown, cues: r.cues, events: r.events,
    noEnd: reachedNoEnd(r), ruleMetS: r.ruleMetS, planSample: sample.includes(r),
  }));
  const review = views.landRuleTargets.review.sampleLevels;
  const planSample = {
    from: `${SAMPLE_FILE}: "${review.raw}"`, levels: review.levels, windows: result.windows.filter(isPortrait).map((w) => w.name),
    rides: sample.map((r) => ({ level: r.level, window: r.window, seed: r.seed, full: r.end?.route === OWN_END, waveS: r.waveS, ruleMetS: r.ruleMetS })),
  };
  return `${JSON.stringify({
    commit: facts.commit, tree: facts.tree, srcTree: facts.srcTree ?? '', dataHash: facts.dataHash, table: facts.table, pass: result.pass, levels: result.lines, cues: cueSums(result.rides),
    cuesRead: facts.cuesRead ?? result.cuesNotReached !== null, cuesOutside: result.cuesOutside, cuesNotReached: result.cuesNotReached, ridesCount: result.rides.length,
    caps: result.caps, levelsEnded: result.levelsEnded, thrown: result.thrown,
    noEnd: result.rides.filter(reachedNoEnd).map((r) => ({ level: r.level, window: r.window, seed: r.seed })), planSample, rides,
  }, null, 1)}\n`;
}

/** What the riders' command reads of the record of the levels' ride (M10). */
export interface SoundRecord {
  commit: string;
  srcTree: string;
  cues: Readonly<Record<string, number>>;
  cuesRead: boolean;
  cuesOutside: readonly string[];
  cuesNotReached: readonly string[] | null;
  ridesCount: number;
}

/** The record as the riders' command reads it; null when the text is no whole record of the levels' ride. */
export function soundRecordOf(text: string | null): SoundRecord | null {
  if (text === null) return null;
  let read: unknown;
  try {
    read = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof read !== 'object' || read === null) return null;
  const r = read as Partial<SoundRecord>;
  const words = (list: unknown): list is string[] => Array.isArray(list) && list.every((w) => typeof w === 'string');
  if (typeof r.commit !== 'string' || typeof r.srcTree !== 'string' || typeof r.cuesRead !== 'boolean' || typeof r.ridesCount !== 'number') return null;
  if (typeof r.cues !== 'object' || r.cues === null || !words(r.cuesOutside) || !(r.cuesNotReached === null || words(r.cuesNotReached))) return null;
  return { commit: r.commit, srcTree: r.srcTree, cues: r.cues, cuesRead: r.cuesRead, cuesOutside: r.cuesOutside, cuesNotReached: r.cuesNotReached, ridesCount: r.ridesCount };
}

/**
 * True when a record of the levels' ride is of this tree.
 * PICK (the lead's mail of Dec 3, 2026, 1:28 AM MT, orders the count "over the 80 rides" from `npm run bots`
 * and does not say when a record is too old to read): a record is of this tree when it was ridden on the same
 * tree of src/ (the rules and the data), as git names it; a commit that moves no file of src/ keeps it. To
 * undo: this one function.
 */
export function soundRecordFresh(record: SoundRecord | null, srcTree: string): record is SoundRecord {
  return record !== null && srcTree !== '' && record.srcTree === srcTree;
}

/**
 * M10 as the riders' command prints it (the lead's mail of Dec 3, 2026, 1:28 AM MT, order 2): the count of
 * every sound event over the rides of the levels, the events never reached by name, and a failure on an event
 * the list does not name. It fails too when there is no record, or when the ride was handed no list.
 */
export function soundSaid(record: SoundRecord | null, file = LEVELS_RECORD): { text: string; last: string; pass: boolean } {
  const head = '## The sound events fired over the rides of the levels (M10)';
  if (record === null) {
    const none = `there is no whole record of the levels' ride at ${file}`;
    return { text: `\n${head}\n\nM10 is not measured: ${none}.\n`, last: `M10 not measured: ${none}`, pass: false };
  }
  if (!record.cuesRead) {
    const none = `the ride of the levels of ${file} was handed no list of the sound cues`;
    return { text: `\n${head}\n\nM10 is not measured: ${none}.\n`, last: `M10 not measured: ${none}`, pass: false };
  }
  const fired = Object.keys(record.cues).filter((cue) => (record.cues[cue] ?? 0) > 0).sort();
  const times = fired.reduce((a, cue) => a + (record.cues[cue] ?? 0), 0);
  const out = ['', head, '', `From ${file}, the ride of the levels made on commit ${record.commit.slice(0, 9)} (${LEVELS_TABLE} is its table): ${fired.length} cues fired ${times} times in ${record.ridesCount} rides.`, ''];
  out.push(bar(['Cue', 'Fired, all rides']), bar(['---', '---']));
  for (const cue of fired) out.push(bar([cue, record.cues[cue]!]));
  const never = record.cuesNotReached;
  if (never) out.push('', `Of the cues the rules of today can fire, not reached by any ride (${never.length}): ${never.length === 0 ? 'none' : never.join(' ')}.`);
  const outside = record.cuesOutside;
  out.push('', `Fired and not named by the list (${outside.length}; there must be none): ${outside.length === 0 ? 'none' : `${outside.join(' ')}. M10 FAILS`}.`);
  const pass = outside.length === 0;
  return {
    text: `${out.join('\n')}\n`, pass,
    last: `M10: ${fired.length} cues fired in ${record.ridesCount} rides of the levels${never ? `, ${never.length} not reached` : ''}, ${outside.length} outside the list`,
  };
}

/** What is ridden, settled before the first ride: the same for every command that rides a share of it. */
export interface LevelsPlan {
  setup: LevelsSetup;
  levels: LevelId[];
  windows: RideWindow[];
  seedFrom: number;
  /** Every ride, in the table's order: level, then window, then seed. `holds`: the weapon its rider holds (the second table alone). */
  todo: { level: LevelId; window: RideWindow; seed: number; holds?: DataId }[];
}

export interface LevelsOptions {
  buildCommit?: string;
  rules?: string;
  /** Owed: the rides hold the app's view by it, and a plan without it is refused (levelsSetup). */
  windowRule: WindowRule;
  cues?: CueMap;
}

/** The plan of the rides from the command's words. */
export function levelsPlan(args: LevelsArgs, sim: SimApi, io: Pick<CommandIo, 'read'>, options: LevelsOptions): LevelsPlan {
  // A caller with no options at all (a .mjs of before) meets the words of owedRule, as one with no rule does.
  const windowRule = owedRule((options as LevelsOptions | undefined)?.windowRule, 'levelsPlan (bots/levels-ride.ts)');
  const setup = levelsSetup(sim, io, args.rider, options.cues, options.buildCommit ?? '', windowRule);
  const { data } = setup;
  const levels = levelsAsked(args, data);
  const every = rideWindows(sim, io, data, windowRule);
  const windows = args.windows === null ? every : args.windows.map((name) => {
    const found = every.find((w) => w.name === name);
    if (!found) throw new Error(`${SHOWCASE_FILE} holds no window "${name}": its windows are ${every.map((w) => w.name).join(', ')}`);
    return found;
  });
  const seedFrom = readModelSeeds(io.read(MODEL_FILE)).value.from;
  const todo: LevelsPlan['todo'] = [];
  for (const level of levels) for (const window of windows) for (let seed = seedFrom; seed < seedFrom + args.seeds; seed++) todo.push({ level, window, seed });
  return { setup, levels, windows, seedFrom, todo };
}

/** Ride a plan's rides, or the share of them a part names, in the plan's order. It goes on after a throw. */
export function levelRides(plan: LevelsPlan, part: LevelsArgs['part'], io: Pick<LevelsIo, 'progress'> = {}): LevelRide[] {
  const mine = plan.todo.filter((_, i) => part === null || i % part.of === part.index);
  const rides: LevelRide[] = [];
  for (const { level, window, seed, holds } of mine) {
    const ride = levelRide(plan.setup, level, window, seed, holds);
    rides.push(ride);
    io.progress?.(rides.length, mine.length, ride);
  }
  return rides;
}

/** The rides of the shares put back in the plan's order. Throws when a ride of the plan is missing or there twice. */
export function gatherRides(plan: LevelsPlan, shares: readonly (readonly LevelRide[])[]): LevelRide[] {
  const all = shares.flat();
  return plan.todo.map(({ level, window, seed, holds }) => {
    const found = all.filter((r) => r.level === level && r.window === window.name && r.seed === seed && r.held?.weapon === holds);
    if (found.length !== 1) throw new Error(`The shares of the rides hold ${found.length} rides of ${level} in ${window.name} on seed ${seed}${holds === undefined ? '' : ` holding ${holds}`}; one was looked for`);
    return found[0]!;
  });
}

/** The table and the counts of a plan's rides; the table is written where the words ask. */
export function levelsResult(plan: LevelsPlan, rides: LevelRide[], args: LevelsArgs, sim: Pick<SimApi, 'EVENT_TYPES'>, io: Pick<CommandIo, 'write'>, options: LevelsOptions): LevelsResult {
  const { levels, windows, seedFrom } = plan;
  const { data } = plan.setup;
  const text = printLevels({
    rides, levels, windows, data, rider: args.rider, seedFrom, seeds: args.seeds, buildCommit: options.buildCommit ?? '', rules: options.rules ?? '', eventTypes: sim.EVENT_TYPES,
    ...(options.cues ? { cues: options.cues } : {}), windowRule: options.windowRule,
    ...(plan.setup.read ? { expectedNote: expectedLandsNote(args.rider, levels, data, { read: plan.setup.read }) } : {}),
  });
  if (args.out !== null) io.write(args.out, text);
  const ofLevel = (level: LevelId) => rides.filter((r) => r.level === level);
  const levelsEnded = levels.filter((level) => ofLevel(level).length > 0 && ofLevel(level).every((r) => r.end?.route === OWN_END)).length;
  const reach = cueReach(cueSums(rides), options.cues);
  const cuesOutside = reach.outside ?? [];
  return {
    text, rides, thrown: rides.filter((r) => r.thrown !== null).length, noEnd: rides.filter(reachedNoEnd).length, windows: [...windows], levels, lines: levels.map((level) => levelLine(level, ofLevel(level), data)), levelsEnded,
    caps: capLines(rides, data), cuesOutside, cuesNotReached: reach.notReached, pass: levelsEnded === levels.length && cuesOutside.length === 0,
  };
}

/** Ride the levels and print their table. It goes on after a throw. */
export function levelsCommand(args: LevelsArgs, sim: SimApi, io: LevelsIo, options: LevelsOptions): LevelsResult {
  const plan = levelsPlan(args, sim, io, options);
  return levelsResult(plan, levelRides(plan, args.part, io), args, sim, io, options);
}
