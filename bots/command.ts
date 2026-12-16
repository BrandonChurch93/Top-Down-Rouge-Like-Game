// The command of the riders: `node bots/run.mjs --level LA1.1 --seeds N [--seed-from K] [--rider none|expected|all] [--model-way]`.
// It plays every seed of every rider to an end through the loop of the rules, by logged inputs only, writes
// each run's replay file and prints the table. All reading and writing of files goes through `io`, which
// bots/run.mjs gives; nothing here reads the machine.
import type * as SimModule from '../src/sim/index';
import type { CapRowName, InputBody, LevelId, Modules, ReplayFile, RunStart, SimData, SimEvent, State, ViewSize } from '../src/sim/contract/index';
import { BALANCE_FILE, BUILD_FILE, CORRECTED_OUTPUT_FILE, FEEL_FILE, MODEL_FILE, MODEL_OUTPUT_FILE, RIDER_NAMES, SYSTEMS_FILE, readBuyOrder, readCardScore, readModelOutput, readModelSeeds, readPickupShare, readRecipes, readTopHudShare } from './plan';
import { readTargetsMore } from './bands';
import { barViewOf, owedRule } from './bar-view';
import type { BarKind, BarRule } from './bar-view';
import type { LevelFacts, RiderName } from './plan';
import { playRun } from './play';
import type { RunRecord, SimLike } from './play';
import { RIDER_NOTE, RIDES_WITH, makeMind } from './policy';
import { expectedGoldOf, ownsRevive, ranksBought, riderStart } from './riders';
import { NOT_THE_PLANS_EXPECTED, NO_CELL_NOTE, harmNotes, holdsElites, printTable, show, withoutElites } from './table';
import type { RiderRuns, TableInput } from './table';

/** The folder of the replay files: under out/work/, which git ignores. */
export const REPLAY_FOLDER = 'out/work/bots';

/** The window the riders play in: the wide screen of config/showcase.json, which takes the Computer cap row (map 5.4, 6.3). */
export const SHOWCASE_FILE = 'config/showcase.json';
export const CAP_ROW: CapRowName = 'computer';
/** The window's name in `windows` of config/showcase.json. */
export const WINDOW_NAME = 'wide';
/** What the lead named as coming and not yet in the rules a table of this build runs on: said in the table's head. */
export const PENDING_NOTE = "In the rules of this table when the line of the rules below shows main f4cdce11 or later (the lead's mails of Dec 2, 2026, 8:51 PM and 9:28 PM MT; trial t14): the field camera (B CAMERA 3 d78f899 and 4 fc82daf, B FIELD 2 85a7fec), and the boss's way-out mend (J WAY OUT 2e8c95c), which moves the check of the giant's Rally at the wall (STATED by the manager, not run here: it passes from 3.18 L where it passed from 2.79 L), so the giant's and the last boss's rows may have moved with it. The top HUD strip is the block as composed with the boss's bar (the manager's ruling of Dec 2, 2026, 9:16 PM MT).";

export interface Args {
  level: LevelId;
  /** Null: the model's own count for a cell. */
  seeds: number | null;
  riders: RiderName[];
  modelWay: boolean;
  /** A file to write the table to as well, from the repo's root; null for none. */
  out: string | null;
  /** Compare the table made with the committed one (bots/out/<level>.md): the gate's reading of M5. */
  check: boolean;
  /**
   * `--unlock ITEM`, once an item: the items put into the pool of every start (`RunStart.poolUnlocks`), so that a
   * ride can be dealt a found weapon (the lead's mail of Dec 3, 2026, 4:12 PM MT). Absent unless asked: the
   * riders start as a new save's first Ride, and no ride of the gate holds it (it is refused beside --check).
   */
  unlock?: string[];
  /**
   * `--seed-from K`: the first seed each rider rides, in place of the model's first (bots/plan.ts,
   * readModelSeeds): the rides are of seeds K to K + N - 1 and the table's head says so; nothing else moves (row
   * O2938 of work/OWED.md, the riders' table of a level the lead names, floor reader 1 the hand; his word of
   * Dec 10, 2026, 10:39 PM MT: "riding seeds K to K+N-1 of each rider, the head saying the seeds, nothing else
   * moving"). Absent unless asked: every committed table and every ride of the gate is of the model's seeds,
   * and the word is refused beside --check and without a level.
   */
  seedFrom?: number;
}

/**
 * What the command rides when no level and no count is named: what the Phase 1 gate names (the lead's ruling of
 * Dec 2, 2026, 9:34 PM MT, (b); the level id by ruling O1). PICK (the gate's count stands in no setting): the
 * two are typed here as names of the gate, no number of the game.
 */
export const GATE_LEVEL: LevelId = 'LA1.1';
export const GATE_SEEDS = 20;
/** The committed table of a level, and the record of a run the gate reads. */
export const tablePath = (level: LevelId): string => `bots/out/${level}.md`;
export const runRecordPath = (level: LevelId): string => `${REPLAY_FOLDER}/${level}/run.json`;

/** The words after the command, read. Throws with the usage on a word it does not know. */
export function parseArgs(argv: readonly string[]): Args {
  const usage = 'Usage: node bots/run.mjs [--level LA1.1 --seeds N] [--seed-from K] [--rider none|expected|all] [--model-way] [--unlock ITEM] [--out FILE] [--check]';
  let level: LevelId | null = null;
  const args: Args = { level: 'LA0.0', seeds: null, riders: [...RIDER_NAMES], modelWay: false, out: null, check: false };
  for (let i = 0; i < argv.length; i++) {
    const word = argv[i]!;
    const value = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${word} needs a value. ${usage}`);
      return v;
    };
    if (word === '--level') {
      const v = value();
      if (!/^LA\d+\.\d+$/.test(v)) throw new Error(`--level takes a level id such as LA1.1, not "${v}". ${usage}`);
      level = v as LevelId;
    }
    else if (word === '--seeds') {
      const v = value();
      if (!/^[1-9]\d*$/.test(v)) throw new Error(`--seeds takes a whole number above 0, not "${v}". ${usage}`);
      args.seeds = Number(v);
    } else if (word === '--seed-from') {
      const v = value();
      if (!/^(0|[1-9]\d*)$/.test(v)) throw new Error(`--seed-from takes a whole number, 0 or above, not "${v}". ${usage}`);
      args.seedFrom = Number(v);
    } else if (word === '--rider') {
      const v = value();
      if (!(RIDER_NAMES as readonly string[]).includes(v)) throw new Error(`--rider takes none, expected or all, not "${v}". ${usage}`);
      args.riders = [v as RiderName];
    } else if (word === '--model-way') args.modelWay = true;
    else if (word === '--unlock') {
      const v = value();
      if (!/^[a-z][a-z0-9_]*$/.test(v)) throw new Error(`--unlock takes the id of an item such as iron_snares, not "${v}". ${usage}`);
      if (!args.unlock?.includes(v)) args.unlock = [...(args.unlock ?? []), v];
    } else if (word === '--out') args.out = value();
    else if (word === '--check') args.check = true;
    else throw new Error(`"${word}" is no word of this command. ${usage}`);
  }
  if (args.check && args.unlock) throw new Error(`--unlock is no ride of the gate: it does not go with --check. ${usage}`);
  if (args.check && args.seedFrom !== undefined) throw new Error(`--seed-from rides other seeds than the committed table's: it does not go with --check. ${usage}`);
  // Neither a level nor a count named: the gate's ride.
  if (level === null && args.seeds === null && args.seedFrom === undefined) return { ...args, level: GATE_LEVEL, seeds: GATE_SEEDS };
  if (level === null) throw new Error(`--level is needed. ${usage}`);
  return { ...args, level };
}

export interface CommandIo {
  /** The text of a file, by its path from the repo's root. */
  read(file: string): string;
  /** Write a file by its path from the repo's root, making its folders. */
  write(file: string, text: string): void;
  /** Called after each run, for a line of progress. */
  progress?(done: number, total: number, record: RunRecord | null): void;
}

/** What the command needs of src/sim/index.ts. `createSim` is the loop's; it is absent until the loop is merged. */
export interface SimApi {
  buildData: typeof SimModule.buildData;
  buildModules(): Modules;
  viewOf: typeof SimModule.viewOf;
  EVENT_TYPES: readonly string[];
  /** The stand-in modules of the contract and the modules' names, to say which rules under the riders are stand-ins. */
  stubModules(): Modules;
  MODULE_NAMES: readonly (keyof Modules)[];
  /** The loop's replay check: plays a file headless and compares every checkpoint and the end (M4). */
  checkReplay?: (file: ReplayFile, modules: Modules, options?: { data?: SimData }) => { equal: boolean; checkpoints: number; matched: number };
  createSim?: (start: RunStart, seed: number, capRow: CapRowName, modules: Modules, options?: { data?: SimData; buildCommit?: string }) => {
    readonly state: State;
    step(inputs?: readonly InputBody[]): { worldTick: boolean; events: SimEvent[] };
    replay(): ReplayFile;
  };
}

/** What a script must know of a level, from the data. */
export function levelFactsOf(levelId: LevelId, data: SimData): LevelFacts {
  const level = data.level(levelId);
  const last = level.fights[level.fights.length - 1];
  const first = level.fights.length > 1 ? level.fights[0] : undefined;
  // PICK (the data gives a fight no flag for "giant"). kit/addenda/004-the-model-corrected.md, rule 3: the giant fights are the rows whose role begins with Giant
  // (the data keeps such a row with the role it is a giant of, `giantOf`, and its words `who`).
  const giantMiddle = first !== undefined && (first.row.giantOf !== undefined || first.row.who.startsWith('Giant'));
  const firstFightS = level.fights[0]?.atS;
  return { land: level.land, level: level.level, lengthS: level.lengthS, fights: level.fights.length, lord: last?.row.lord === true, giantMiddle, ...(firstFightS === undefined ? {} : { firstFightS }) };
}

/** The weapons' data ids by their shown names, from the catalogue. */
export function weaponIdsByName(data: SimData): Record<string, string> {
  const group = data.tables.catalogue['Armoury and build IDs'];
  if (!group) throw new Error('The catalogue has no group "Armoury and build IDs"');
  const out: Record<string, string> = {};
  for (const [id, item] of Object.entries(group.items)) {
    const shown = (item as Record<string, { raw?: string } | undefined>)['Shown name']?.raw;
    if (shown !== undefined) out[shown] = id;
  }
  return out;
}

export interface CommandResult {
  /** The table as text. */
  text: string;
  /** One line for each run that did not reach an end without error. Empty when the command passes. */
  failures: string[];
  runs: number;
  /** One line for each ride, in the order played: how it ended, or the error that ended it. */
  rides: Ride[];
}

/** One ride as the gate reads it (out/work/bots/<level>/run.json). */
export interface Ride {
  rider: string;
  seed: number;
  /** The route of its end; null when it reached none. */
  end: string | null;
  steps: number;
  /** The hash of the state at its end; '' when the sim gives none. */
  hash: string;
  error: string | null;
  /**
   * The wave clock at its end, in seconds, and the gold it banked (RunRecord.waveS, goldBanked of bots/play.ts):
   * what the table gives in its medians alone, here for each ride (floor reader 1's word of Dec 10, 2026,
   * 10:39 PM MT, met on row O2964). On a ride that reached an end only: a ride that threw holds neither.
   */
  waveS?: number;
  goldBanked?: number;
}

/** The record of a run for the gate: which commit and tree, which data, every ride, and the table compared with. */
export function runRecordOf(result: CommandResult, facts: { commit: string; tree: string; dataHash: string; table: string }): string {
  return `${JSON.stringify({ commit: facts.commit, tree: facts.tree, dataHash: facts.dataHash, rides: result.rides, table: facts.table }, null, 1)}\n`;
}

/**
 * PICK (the lead's ruling of Dec 2, 2026, 9:34 PM MT, (b), says "compares" and not what of): a table's text with every commit taken out of it: a short or whole commit hash after a word ("build 21b770a",
 * "main 616a045b", "rider 9d89f6e"). Nothing else is taken out: the data set's hash and every reading stay, so
 * two tables are equal here only when they are of the same data and say the same of every ride. (The table
 * reads no clock, so it names no date of its own making; the dates in its notes are words of the code.)
 */
export function comparable(text: string): string[] {
  return text.split('\n').map((line) => line.replace(/\b([A-Za-z]+) [0-9a-f]{7,40}\b/g, '$1 <commit>').trimEnd());
}

/**
 * True when the committed table was made before the section of the elites was written (the manager's mail of
 * Dec 2, 2026, 10:43 PM MT, part 3) and the made one holds it: the two are then compared with the section left
 * out of the made one, and the command says so. A committed table that holds the section is compared whole.
 */
export function elitesApart(made: string, committed: string): boolean {
  return holdsElites(made) && !holdsElites(committed);
}

/**
 * The first line at which two tables differ, commits apart; null when they are equal. The line is counted in
 * the made table as it is compared (without the section of the elites, when `elitesApart`).
 */
export function tableDifference(made: string, committed: string): { line: number; made: string; committed: string } | null {
  const a = elitesApart(made, committed) ? withoutElites(comparable(made)) : comparable(made);
  const b = comparable(committed);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) return { line: i + 1, made: a[i] ?? '(no line)', committed: b[i] ?? '(no line)' };
  }
  return null;
}

/** The data set's hash as a table's head names it (bots/table.ts: "data <hash>"): the word and a sha256 in hex. Not a number of the game: the length of a sha256's hex. */
const DATA_HASH = /\bdata ([0-9a-f]{64})\b/;
const DATA_HASHES = new RegExp(DATA_HASH.source, 'g');

/**
 * The data set's hash a table's head names ("data <hash>", bots/table.ts), or null where the text names none.
 * The lead's word of Dec 5, 2026, 3:39 AM MT: one test holds the committed table's data-set line to the tree's
 * (tests/bots/table-data.test.ts), since the gate's M5 finds a table of another data set only after 60 rides.
 */
export function tableDataOf(text: string): string | null {
  return DATA_HASH.exec(text)?.[1] ?? null;
}
/** How much of a differing line is shown, and how much of it before the first character that differs (the print's own shape, no number of the game). */
const SHOWN_CHARS = 200;
const SHOWN_BEFORE = 40;

/** A line at which two tables differ, commits apart. `dataAlone`: the two are equal but for the data set's hash. */
export interface TableLine {
  line: number;
  made: string;
  committed: string;
  dataAlone: boolean;
}

/** What differs between a made table and the committed one, commits apart. */
export interface TableDifferences {
  /** Every line at which the two differ, in the table's order (counted as tableDifference counts). */
  lines: TableLine[];
  /** The data set's hash of each, where each names one and the two are not the same; else null. `line`: where the made table names it. */
  data: { line: number; made: string; committed: string } | null;
}

/**
 * EVERY line at which two tables differ, commits apart, with the data set's hash named apart (the lead's order
 * of Dec 5, 2026, 1:06 AM MT, row O1376: "names EVERY differing line ... with the data hash of line 3 named
 * apart, so that a red M5 says at once whether it is the data set alone"). The lines are compared as
 * tableDifference compares them; a line is `dataAlone` when it is equal once the hash is left out of both.
 */
export function tableDifferences(made: string, committed: string): TableDifferences {
  const a = elitesApart(made, committed) ? withoutElites(comparable(made)) : comparable(made);
  const b = comparable(committed);
  const lines: TableLine[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const [x, y] = [a[i], b[i]];
    if (x === y) continue;
    const dataAlone = x !== undefined && y !== undefined && x.replace(DATA_HASHES, 'data') === y.replace(DATA_HASHES, 'data');
    lines.push({ line: i + 1, made: x ?? '(no line)', committed: y ?? '(no line)', dataAlone });
  }
  const named = (of: string[]) => {
    const at = of.findIndex((line) => DATA_HASH.test(line));
    return at < 0 ? null : { line: at + 1, hash: DATA_HASH.exec(of[at]!)![1]! };
  };
  const [mine, theirs] = [named(a), named(b)];
  const data = mine && theirs && mine.hash !== theirs.hash ? { line: mine.line, made: mine.hash, committed: theirs.hash } : null;
  return { lines, data };
}

/** Line numbers in words, a run of neighbours as one: "3, 193 to 195". */
export function lineList(lines: readonly number[]): string {
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    let j = i;
    while (j + 1 < lines.length && lines[j + 1] === lines[j]! + 1) j++;
    out.push(j === i ? `${lines[i]}` : `${lines[i]} to ${lines[j]}`);
    i = j;
  }
  return out.join(', ');
}

/** The two texts of a differing line, each cut to the same span round the first character that differs. */
export function shownPair(made: string, committed: string): { made: string; committed: string } {
  let first = 0;
  while (first < made.length && first < committed.length && made[first] === committed[first]) first++;
  const from = Math.max(0, first - SHOWN_BEFORE);
  const cut = (text: string) => `${from > 0 ? '...' : ''}${text.slice(from, from + SHOWN_CHARS)}${text.length > from + SHOWN_CHARS ? '...' : ''}`;
  return { made: cut(made), committed: cut(committed) };
}

/** What --check says of the made table against the committed one. */
export interface TableCheck {
  pass: boolean;
  /** The words for the command's last line (the gate reads that line alone, tools/gate.mjs, lastLineOf). */
  said: string;
  /** A line for every differing line, to print before the last line; empty when the tables are equal. */
  detail: string[];
}

/**
 * The made table against the committed one (`null`: there is none), commits apart. A red names in its last
 * line how many lines differ and which, whether the data set is another and whether anything differs beside
 * it, and the first differing line's two texts; `detail` holds the two texts of every differing line.
 */
export function tableCheck(made: string, committed: string | null, table: string): TableCheck {
  if (committed === null) return { pass: false, said: `there is no committed table ${table} to compare with`, detail: [] };
  const { lines, data } = tableDifferences(made, committed);
  if (lines.length === 0) {
    return { pass: true, said: `the table equals ${table}, commits apart${elitesApart(made, committed) ? ' and the section of the elites apart, which the committed table was made before' : ''}`, detail: [] };
  }
  const count = (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`;
  const text = (l: TableLine) => {
    const shown = shownPair(l.made, l.committed);
    return `made "${shown.made}" against committed "${shown.committed}"`;
  };
  const beside = lines.filter((l) => !l.dataAlone);
  const alone = lines.filter((l) => l.dataAlone);
  const dataSaid = data
    ? `the data set is another (line ${data.line}: made data ${data.made} against committed data ${data.committed})`
    : 'the data set is the same or not named in both';
  const detail = lines.map((l) => `bots: the table differs at line ${l.line}${l.dataAlone ? " (the data set's hash alone)" : ''}: ${text(l)}`);
  const said = beside.length === 0
    ? `the table differs from ${table} by the data set alone, commits apart: ${dataSaid}; ${count(alone.length)} (${lineList(alone.map((l) => l.line))}) differ by its hash and every other line is equal`
    : `the table differs from ${table} at ${count(beside.length)} beside the data set's hash, commits apart: ${dataSaid}; the lines: ${lineList(beside.map((l) => l.line))}; the first, line ${beside[0]!.line}: ${text(beside[0]!)}`;
  return { pass: false, said, detail };
}

/** PICK (the gate names out/work/bots/<level>/<rider>/seed-<n>.json and no place for the model's way): its rides lie in <rider>.model-way beside. */
export function replayPath(level: LevelId, rider: RiderName, modelWay: boolean, seed: number): string {
  return `${REPLAY_FOLDER}/${level}/${rider}${modelWay ? '.model-way' : ''}/seed-${seed}.json`;
}

/**
 * Play the riders and print the table. `buildCommit` is the commit of the build, '' when not known; `rules`
 * is a line for the table's head saying which main and which commit of each module it ran on.
 */
/**
 * The top HUD strip as the app composes it (work/CAMERA.md, G and H): the share of the window's height, from the
 * pure function of src/ui/ the command's caller hands in, with a word on where it is from. `viewOf` is the
 * window's whole view as the app hands it to the rules (the app's windowView, the one call its start and its
 * every input `view` are made by): the ground, the strip of a kind of the boss's bar (no kind named: the plain
 * bar's) and the HUD's parts over the field. `bar` is the app's rule of which kind a run is told and when
 * (bots/bar-view.ts). Both are owed (the lead's order of Dec 5, 2026, 1:24 AM MT): with the two a ride holds
 * the view the app tells; a strip without them is refused (startWindow), where before the view fell without a
 * word to the ground and the share alone.
 */
export interface HudStrip {
  shareOf(windowName: string, size: { width: number; height: number }): number;
  viewOf(windowName: string, size: { width: number; height: number }, data: SimData, kind?: BarKind): ViewSize;
  bar: BarRule;
  from: string;
}

/**
 * PICK (the plan names no window and no cap row for the riders): the wide window of config/showcase.json with
 * its top HUD strip at the first Text size, on the cap row Computer.
 */
export function startWindow(_sim: unknown, io: Pick<CommandIo, 'read'>, data: SimData, strip: HudStrip) {
  // `_sim` keeps the place it had (the contract's viewOf made the view that is refused now), so that a caller
  // of before meets the words of owedRule and no other throw.
  const rule = owedRule(strip, 'startWindow (bots/command.ts)');
  const wide = (JSON.parse(io.read(SHOWCASE_FILE)) as { windows: Record<string, { width: number; height: number }> }).windows[WINDOW_NAME]!;
  /** The plan's share for the window's shape: printed beside the app's, and no view is made of it. */
  const hud = readTopHudShare(io.read(FEEL_FILE), wide.width / wide.height);
  const share = rule.shareOf(WINDOW_NAME, wide);
  /** The window's view under a kind of bar: the app's whole view. */
  const viewOfKind = (kind?: BarKind): ViewSize => rule.viewOf(WINDOW_NAME, wide, data, kind);
  return { view: viewOfKind(), share, hud, viewOfKind };
}

/**
 * A start with the items of `--unlock` in its pool beside what it held; the start itself when none is asked.
 * A find the level lends is lent no more once it is among them (game-plan/GAME-PLAN-exact-rules.md l.75, E5:
 * "Before purchase, every later Ride on this reveal level lends it again").
 */
export function withUnlocks(start: RunStart, unlock: readonly string[] | undefined): RunStart {
  if (!unlock || unlock.length === 0) return start;
  const poolUnlocks = [...start.poolUnlocks, ...unlock.filter((item) => !start.poolUnlocks.includes(item))];
  return { ...start, poolUnlocks, loan: start.loan !== null && poolUnlocks.includes(start.loan) ? null : start.loan };
}

/** The line a table of `--unlock` carries in its head; '' for a table of the riders' own starts. */
export function unlockNote(unlock: readonly string[] | undefined): string {
  if (!unlock || unlock.length === 0) return '';
  return `NO RIDE OF THE GATE: every start of this table holds in its pool (RunStart.poolUnlocks, the word --unlock) ${unlock.join(', ')}; a new save's first Ride holds none of them.`;
}

export function runCommand(args: Args, sim: SimApi, io: CommandIo, buildCommit: string, rules: string, strip: HudStrip): CommandResult {
  if (!sim.createSim) throw new Error('src/sim/index.ts gives no createSim: the loop of the rules (src/sim/loop/) is not on this branch yet');
  const createSim = sim.createSim;
  const data = sim.buildData();
  const known = Object.values(weaponIdsByName(data));
  for (const item of args.unlock ?? []) if (!known.includes(item)) throw new Error(`--unlock: "${item}" is no id of the catalogue's group of the armoury (${known.join(', ')})`);
  const level = levelFactsOf(args.level, data);
  const balanceText = io.read(BALANCE_FILE);
  const modelText = io.read(MODEL_FILE);
  // Every band form of the plan's table is read (bots/bands.ts): a level whose rows the first reader refuses is ridden too.
  const targets = readTargetsMore(balanceText, level);
  // The model's reading for the riders is the corrected copy's output; the plan's own is printed beside a row that differs.
  const correctedText = io.read(CORRECTED_OUTPUT_FILE);
  const model = readModelOutput(correctedText, level);
  // The gold the expected rider comes into the level's land with (bots/riders.ts, expectedGoldOf; bots/plan.ts, readLandArrival, the PICK there): nothing at the first land.
  const { arrival, gold: expectedGold } = expectedGoldOf(correctedText, modelText, data, level.land);
  const plan = readModelOutput(io.read(MODEL_OUTPUT_FILE), level);
  const score = readCardScore(modelText).value;
  const modelSeeds = readModelSeeds(modelText).value;
  const recipes = readRecipes(io.read(SYSTEMS_FILE), io.read(BUILD_FILE), weaponIdsByName(data)).value;
  // The window's view with its top HUD strip (work/CAMERA.md): the app's whole view of the window, and the share
  // of the height the app's own function measures on the composed HUD. A strip without the app's view is refused.
  const { share, hud, viewOfKind } = startWindow(sim, io, data, strip);
  // The view the app tells (bots/bar-view.ts): the start holds the strip of the level's first bar, and each run
  // is told the next kind's as the app's step() tells it.
  const barView = barViewOf(strip.bar, data, args.level, viewOfKind);
  const view = barView.start;
  const seeds = args.seeds ?? modelSeeds.seeds;
  // The first seed of each rider: the model's, or the one --seed-from names (Args.seedFrom).
  const seedFrom = args.seedFrom ?? modelSeeds.from;
  const aliveAtS = model.opening?.value.alive.map((a) => a.atS) ?? [];
  const ways = args.modelWay ? [false, true] : [false];
  const total = ways.length * args.riders.length * seeds;
  const failures: string[] = [];
  const replays: string[] = [];
  const runs: RiderRuns[] = [];
  let done = 0;
  // PICK (no line of the plan): two riders whose starts are equal ride the same runs (on a new save the expected rider has banked nothing
  // and holds no rank, as the model's own cell says): a run is played once and counted for each.
  const played = new Map<string, RunRecord>();
  const hashes = new Map<string, string>();
  const rides: Ride[] = [];
  const same: string[] = [];
  for (const modelWay of ways) {
    for (const rider of args.riders) {
      const records: RunRecord[] = [];
      const start = withUnlocks(riderStart(rider, { level: args.level, view, modelWay, data, ...(rider === 'expected' ? expectedGold : {}) }), args.unlock);
      const startKey = JSON.stringify(start);
      let reused = 0;
      const riderWords = `${rider}${modelWay ? '.model-way' : ''}`;
      for (let seed = seedFrom; seed < seedFrom + seeds; seed++) {
        let record: RunRecord | null = played.get(`${startKey}|${seed}`) ?? null;
        if (record) {
          records.push(record);
          io.write(replayPath(args.level, rider, modelWay, seed), `${JSON.stringify(record.replay)}\n`);
          rides.push({ rider: riderWords, seed, end: record.route, steps: record.steps, hash: hashes.get(`${startKey}|${seed}`) ?? '', error: null, waveS: record.waveS, goldBanked: record.goldBanked });
          reused++;
          done++;
          io.progress?.(done, total, record);
          continue;
        }
        try {
          const run: SimLike = createSim(structuredClone(start), seed, CAP_ROW, sim.buildModules(), { data, buildCommit });
          const mind = makeMind({ ...RIDES_WITH, data, seed, score, recipes, modelWay, lord: level.lord });
          const tell = barView.teller();
          record = playRun(run, mind, { data, aliveAtS, tell });
          records.push(record);
          played.set(`${startKey}|${seed}`, record);
          const hash = run.hash?.() ?? '';
          hashes.set(`${startKey}|${seed}`, hash);
          rides.push({ rider: riderWords, seed, end: record.route, steps: record.steps, hash, error: null, waveS: record.waveS, goldBanked: record.goldBanked });
          io.write(replayPath(args.level, rider, modelWay, seed), `${JSON.stringify(record.replay)}\n`);
          // PICK (work/PHASE-1-MAP.md 5.4 says "a sample of the replays" and not which): the first run of each rider is played again from its file.
          if (seed === seedFrom && sim.checkReplay) {
            const check = sim.checkReplay(record.replay, sim.buildModules(), { data });
            replays.push(`${rider}${modelWay ? ", the model's way" : ''}, seed ${seed}: ${check.equal ? 'equal' : 'NOT EQUAL'} at ${check.matched} of ${check.checkpoints} checkpoints and at the end`);
            if (!check.equal) {
              const words = `the replay of the run is not equal to the run (${check.matched} of ${check.checkpoints} checkpoints)`;
              failures.push(`${rider}${modelWay ? ", the model's way" : ''}, seed ${seed}: ${words}`);
              rides[rides.length - 1]!.error = words;
            }
          }
        } catch (error) {
          const words = error instanceof Error ? error.message : String(error);
          failures.push(`${rider}${modelWay ? ", the model's way" : ''}, seed ${seed}: ${words}`);
          rides.push({ rider: riderWords, seed, end: null, steps: 0, hash: '', error: words });
        }
        done++;
        io.progress?.(done, total, record);
      }
      if (reused > 0) same.push(`${rider}${modelWay ? ", the model's way" : ''}`);
      runs.push({ rider, modelWay, records });
    }
  }
  const real = sim.buildModules();
  const stubs = sim.stubModules();
  const standIns = sim.MODULE_NAMES.filter((name) => real[name] === stubs[name]);
  const sameNote = same.length === 0 ? '' : ` The start of ${same.join(' and of ')} equals that of a rider played before it (on a new save the expected rider holds no rank, as the model's own cell reads): its rows are of the same runs, played once.`;
  const viewNote = `The window: ${show(view.w)} by ${show(view.h)} L (the ${WINDOW_NAME} window of ${SHOWCASE_FILE}), its top HUD strip ${show(share * 100, '%')} of the height (${strip.from}; the plan's share is ${show(hud.value * 100, '%')}, ${hud.file} l.${hud.line}), so hudTop ${show(view.hudTop ?? 0)} L in the start.`;
  const unlocked = unlockNote(args.unlock);
  const harm = harmNotes([{ id: args.level, fights: data.level(args.level).fights }]).join('\n\n');
  // A level the model prints no cell for is ridden and says so once, here (bots/plan.ts, ModelOutput.cells, the PICK there).
  const cellNote = model.cells !== null ? '' : `${NO_CELL_NOTE} (${CORRECTED_OUTPUT_FILE} l.${model.cellsLine}, the head of its table of cells): the model's column of every table below says so, the bands are the plan's (${BALANCE_FILE}) and the riders' rows are whole.`;
  // PICK (game-plan/BALANCE.md l.39 has the expected rider spend his share "of all gold earned so far", and no
  // line of the plan says what a level ridden alone has earned before it; bots/riders.ts, expectedRanks):
  // this command starts him at every level of a land with the gold the land is come to with (bots/plan.ts,
  // readLandArrival: nothing at the first land, the model's gold of the land before at a later one), and from a
  // land's second level on the table says that he is not the plan's rider, who has the gold of that land's
  // levels before it too. The campaign (bots/campaign.mjs) rides him with the gold he banked on them.
  // To undo: hand no `banked` to riderStart above.
  const landRow = data.tables.levels.find((l) => l.number === level.land);
  const isFirst = landRow?.levels[0]?.level === level.level;
  const ridesExpected = args.riders.includes('expected');
  const bought = ranksBought(arrival.banked * data.number('upgrade_spend_share'), arrival.after === null ? [] : readBuyOrder(modelText).value);
  const comesWith = arrival.after === null
    ? ''
    : `The rider expected comes to this land with ${show(arrival.banked)} gold banked: the gold the model's campaign has banked by the end of land ${arrival.after} (${arrival.file} l.${arrival.line}), the corrected copy, and not gold the riders banked (${BALANCE_FILE} l.39: the expected rider is the rider of the model's campaign). Its share buys him ${bought.count} ranks; the Revive is ${ownsRevive(arrival.banked, data) ? 'owned' : 'not owned'}.`;
  const notPlans = isFirst
    ? ''
    : `The rider expected is ${NOT_THE_PLANS_EXPECTED} on this level: the plan's has spent his share of the gold earned on the levels before it (${BALANCE_FILE} l.39), and this command starts him ${arrival.after === null ? "on a new save, with nothing banked and no rank. His rows here are the rider none's, under another name" : "with the gold of the land's start alone, and nothing of this land's levels before this one"}; the campaign (bots/campaign.mjs) rides him with his gold.`;
  const expectedNote = ridesExpected ? [comesWith, notPlans].filter((n) => n !== '').join(' ') : '';
  const more = [cellNote, expectedNote].filter((n) => n !== '').map((n) => `${n}\n\n`).join('');
  const note = `${unlocked ? `${unlocked}\n\n` : ''}${more}${RIDER_NOTE}\n\n${harm}\n\n${viewNote}\n\n${PENDING_NOTE}\n\n` + (standIns.length === 0
    ? `The rules under the riders: every module of src/sim/ is the real one.${rules ? ` ${rules}` : ''}${sameNote}`
    : `STAND-IN RULES: ${standIns.length} of the ${sim.MODULE_NAMES.length} modules of src/sim/ are the contract's stubs in this build (${standIns.join(', ')}). The riders' readings below are of those stand-ins, not of the game, and no row of them says anything of the balance.`);
  const input: TableInput = {
    levelId: args.level, level, fights: data.level(args.level).fights, seedFrom, seeds, dataHash: data.hash, buildCommit,
    capRow: data.capRow(CAP_ROW), targets, model, plan, balanceText, runs, note, gemCap: data.number('gem_merge_over'), pickupShare: readPickupShare(modelText, balanceText),
  };
  let text = printTable(input, sim.EVENT_TYPES);
  if (replays.length > 0) text += `\n## Replays played again from their files (the first seed of each rider)\n\n${replays.map((r) => `- ${r}`).join('\n')}\n`;
  if (failures.length > 0) text += `\n## Runs that did not reach an end without error (${failures.length} of ${total})\n\n${failures.map((f) => `- ${f}`).join('\n')}\n`;
  if (args.out !== null) io.write(args.out, text);
  return { text, failures, runs: total, rides };
}
