// The campaign of the expected rider, `node bots/campaign.mjs [--land N] [--to LA1.4] [--seeds N] [--jobs N] [--out FILE] [--after RECORD]`
// (game-plan/BALANCE.md l.39: "The expected rider is not guessed: the model plays the 80 levels in order and,
// before every attempt, spends 75% of all gold earned so far on upgrades. Its ranks are whatever that gold
// buys"). The levels of a land are ridden in order through the loop of the rules by the rider of
// bots/policy.ts; before every attempt the gold banked so far buys his ranks in the model's buy order
// (bots/riders.ts: campaign, expectedRanks, ownsRevive). The table says, a level a line: the gold he comes with,
// the ranks it buys, how the first attempt went beside the model's rate and the plan's line, and what he held
// when each fight began.
//
// It rides every level of the data, also one the model prints no cell for (levels 2 to 4 and 6 to 9 of a land:
// bots/run.mjs refuses those, its table reads a cell): it reads the plan's target row of the clear rate and the
// model's campaign row, which every level has. No lever is named here and no number of the plan moves by it.
// No clock of the machine is read here; the command reads the wall time outside.
//
// A land past the first is come to with the model's gold (bots/plan.ts, readLandArrival) unless `--after RECORD`
// names the record of the riders' own campaign of the land before: then it is come to with the gold that record
// banked by its last level (ownArrivalOf; row O2416 of work/OWED.md), and the head says both golds.
import { levelId } from '../src/sim/contract/index';
import type { LevelId, RunStart, SimData, State, ViewSize } from '../src/sim/contract/index';
import { barViewOf } from './bar-view';
import type { Teller } from './bar-view';
import { CAP_ROW, GATE_SEEDS, REPLAY_FOLDER, levelFactsOf, startWindow, weaponIdsByName } from './command';
import type { CommandIo, HudStrip, SimApi } from './command';
import { BALANCE_FILE, BUILD_FILE, CORRECTED_OUTPUT_FILE, MODEL_FILE, MODEL_OUTPUT_FILE, SYSTEMS_FILE, S_PER_MIN, modelLevelColumn, readBuyOrder, readCampaignRule, readCardScore, readLandArrival, readModelCampaign, readModelOutput, readModelSeeds, readRecipes } from './plan';
import type { CampaignRule, CardScore, Cited, LandArrival, LevelFacts, ModelCampaign, ModelOutput, TargetRow } from './plan';
import { readTargetsMore } from './bands';
import { playRun } from './play';
import type { AttackCount, SimLike } from './play';
import { ATTACK_KINDS, RIDES_WITH, makeMind } from './policy';
import type { AttackKind } from './policy';
import { campaign, ownsRevive, ranksBought, riderStart } from './riders';
import type { Campaign, CampaignRide } from './riders';
import { median, rateInterval, readLr93 } from './stats';
import { attackCells, attacksOf, harmNotes, show } from './table';

/** Where the campaign's record and the shares of an attempt are written: under out/, never committed. */
export const CAMPAIGN_FOLDER = `${REPLAY_FOLDER}/campaign`;
export const CAMPAIGN_RECORD = `${CAMPAIGN_FOLDER}/campaign.json`;
export const CAMPAIGN_USAGE = 'Usage: node bots/campaign.mjs [--land N] [--to LA1.4] [--seeds N] [--jobs N] [--out FILE] [--keep YYYY-MM-DD] [--after RECORD]';
/** The folder of the records that are kept in the repo (the lead's ruling of Dec 7, 2026, 1:23 AM MT): records, not fixtures; no test and no code reads one. */
export const KEPT_FOLDER = 'bots/records';
/** How many letters of a hash a name or a head prints (git's own short form of a commit in this repo's tables). */
const SHORT = 8;
/**
 * The name of a campaign's record kept in the repo: the land, the first letters of the data set (as many as
 * the tables' heads print of a commit) and the day, which is a word of the command and is never read from the
 * machine.
 */
export function keptRecordOf(land: number, dataHash: string, day: string): string {
  return `${KEPT_FOLDER}/campaign-la${land}-${dataHash.slice(0, SHORT)}-${day}.json`;
}

/** One attempt asked of a command that plays a share of its rides (the command starts such commands itself). */
export interface AttemptAsk {
  level: LevelId;
  attempt: number;
  banked: number;
  rodeBefore: boolean;
}

export interface CampaignArgs {
  /** The land ridden; null for the first land of the data. */
  land: number | null;
  /** The last level ridden; null for every level of the land. */
  to: LevelId | null;
  /** The rides of an attempt. */
  seeds: number;
  out: string | null;
  jobs: number | null;
  /** `--keep YYYY-MM-DD`: the record is written under bots/records/ as well, by the name of keptRecordOf with this day; null: under out/ alone. */
  keep: string | null;
  /** `--after RECORD`: the record of the riders' own campaign of the land before (a path from the repo's root); null: the land is come to with the model's gold. */
  after: string | null;
  /** `--play LEVEL --attempt K --banked G [--rode-before] --part I/N`: one share of one attempt, to a file. */
  play: AttemptAsk | null;
  part: { index: number; of: number } | null;
}

export function parseCampaignArgs(argv: readonly string[]): CampaignArgs {
  // PICK (the plan names no count of seeds for a ride of the riders; the model's campaign rides 40 an attempt,
  // balance_model.py, `def campaign`): an attempt rides the gate's count (bots/command.ts, GATE_SEEDS) unless
  // --seeds names another; the table's head says the count. To undo: the default here.
  const args: CampaignArgs = { land: null, to: null, seeds: GATE_SEEDS, out: null, jobs: null, keep: null, after: null, play: null, part: null };
  let attempt: number | null = null;
  let banked: number | null = null;
  let rodeBefore = false;
  let level: LevelId | null = null;
  for (let i = 0; i < argv.length; i++) {
    const word = argv[i]!;
    const value = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${word} needs a value. ${CAMPAIGN_USAGE}`);
      return v;
    };
    const whole = (from: number) => {
      const v = value();
      if (!/^\d+$/.test(v) || Number(v) < from) throw new Error(`${word} takes a whole number from ${from}, not "${v}". ${CAMPAIGN_USAGE}`);
      return Number(v);
    };
    const levelWord = () => {
      const v = value();
      if (!/^LA\d+\.\d+$/.test(v)) throw new Error(`${word} takes a level id such as LA1.4, not "${v}". ${CAMPAIGN_USAGE}`);
      return v as LevelId;
    };
    if (word === '--land') args.land = whole(1);
    else if (word === '--to') args.to = levelWord();
    else if (word === '--seeds') args.seeds = whole(1);
    else if (word === '--jobs') args.jobs = whole(1);
    else if (word === '--out') args.out = value();
    else if (word === '--keep') {
      const v = value();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error(`--keep takes a day such as 2026-12-07, not "${v}". ${CAMPAIGN_USAGE}`);
      args.keep = v;
    }
    else if (word === '--after') args.after = value();
    else if (word === '--play') level = levelWord();
    else if (word === '--attempt') attempt = whole(0);
    else if (word === '--banked') {
      const v = value();
      banked = Number(v);
      if (!Number.isFinite(banked) || banked < 0) throw new Error(`--banked takes a sum of gold, not "${v}". ${CAMPAIGN_USAGE}`);
    } else if (word === '--rode-before') rodeBefore = true;
    else if (word === '--part') {
      const m = /^(\d+)\/(\d+)$/.exec(value());
      if (!m || Number(m[1]) >= Number(m[2])) throw new Error(`--part takes a share such as 0/4. ${CAMPAIGN_USAGE}`);
      args.part = { index: Number(m[1]), of: Number(m[2]) };
    } else throw new Error(`"${word}" is no word of this command. ${CAMPAIGN_USAGE}`);
  }
  if (level !== null) {
    if (attempt === null || banked === null || args.part === null) throw new Error(`--play goes with --attempt, --banked and --part. ${CAMPAIGN_USAGE}`);
    args.play = { level, attempt, banked, rodeBefore };
  } else if (attempt !== null || banked !== null || rodeBefore || args.part !== null) throw new Error(`--attempt, --banked, --rode-before and --part go with --play. ${CAMPAIGN_USAGE}`);
  return args;
}

/** What the campaign reads once: the data, the plan's files and the app's view. */
export interface CampaignSetup {
  args: CampaignArgs;
  data: SimData;
  land: number;
  levels: LevelId[];
  score: CardScore;
  recipes: Record<string, string>;
  order: Cited<string[]>;
  rule: Cited<CampaignRule>;
  /** The gold the land is come to with: nothing at the first land; at a later one the model's (bots/plan.ts, readLandArrival) or, after a record of the riders' own, theirs (ownArrivalOf). */
  arrival: CampaignArrival;
  /** The first seed of the model's cells: the first seed of the first attempt. */
  seedsFrom: number;
  sim: SimApi;
  io: CommandIo;
  strip: HudStrip;
  buildCommit: string;
}

/** The gold a land's campaign is come to with, and whose it is. */
export interface CampaignArrival extends LandArrival {
  /** The record of the riders' own campaign of the land before that the gold is read from; null: the gold is the model's, or the land is the first. */
  own: { seeds: number; commit: string; tree: string } | null;
}

/** What a record of a campaign holds that the land after it reads (campaignRecordOf). */
interface RecordRead {
  commit?: unknown;
  tree?: unknown;
  dataHash?: unknown;
  land?: unknown;
  seeds?: unknown;
  arrival?: { own?: unknown } | null;
  campaign?: { levels?: { level?: unknown }[]; banked?: unknown };
}

/**
 * The gold a land is come to with when the riders' own campaign of the land before is ridden (row O2416 of
 * work/OWED.md; game-plan/BALANCE.md l.39, "the model plays the 80 levels in order and, before every attempt,
 * spends 75% of all gold earned so far on upgrades"): the gold the record of that campaign banked by its last
 * level. The record is refused when it is not the land before's, not of this data set, not ridden to the
 * land's end, or itself come to with the model's gold: the chain is the riders' own from the first land on.
 * PICK (no line of the plan says how the riders' campaign goes from land to land; BALANCE.md l.39 has one
 * campaign of 80 levels in order): the lands are ridden a command each, and each reads the record of the one
 * before it. The trees the lands were ridden on are not held equal here: the head names the record's commit. To
 * undo: ride without `--after`, and the land is come to with the model's gold as before.
 */
export function ownArrivalOf(recordText: string, file: string, data: SimData, land: number): CampaignArrival {
  const lands = data.tables.levels;
  const at = lands.findIndex((l) => l.number === land);
  if (at < 0) throw new Error(`The data holds no land ${land}: it holds ${lands.map((l) => l.number).join(', ')}`);
  if (at === 0) throw new Error(`--after ${file}: land ${land} is the first land of the data and is come to with nothing. ${CAMPAIGN_USAGE}`);
  const before = lands[at - 1]!;
  let record: RecordRead;
  try {
    record = JSON.parse(recordText) as RecordRead;
  } catch (error) {
    throw new Error(`${file} is no record of a campaign: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (record === null || typeof record !== 'object' || typeof record.land !== 'number') throw new Error(`${file} is no record of a campaign: it names no land`);
  if (record.land !== before.number) throw new Error(`${file} is the record of the campaign of land ${record.land}: land ${land} is come to after land ${before.number}`);
  if (record.dataHash !== data.hash) throw new Error(`${file} was ridden on the data set ${String(record.dataHash)}, not on this one (${data.hash})`);
  const ridden = (record.campaign?.levels ?? []).map((l) => l.level);
  const owed = before.levels.map((l) => levelId({ land: before.number, level: l.level }));
  if (ridden.length !== owed.length || owed.some((id, i) => ridden[i] !== id)) throw new Error(`${file}: land ${before.number} is not ridden to its end there (${ridden.length} of ${owed.length} levels)`);
  if (at > 1 && !record.arrival?.own) throw new Error(`${file}: land ${before.number} was itself come to with the model's gold there, not with the riders' own: ride it with --after the record of the land before it`);
  const banked = record.campaign?.banked;
  if (typeof banked !== 'number' || !Number.isFinite(banked) || banked < 0) throw new Error(`${file} holds no gold banked after its last level`);
  if (typeof record.seeds !== 'number') throw new Error(`${file} names no count of rides an attempt`);
  return { banked, after: before.number, file, line: 0, own: { seeds: record.seeds, commit: String(record.commit ?? ''), tree: String(record.tree ?? '') } };
}

export function campaignSetup(args: CampaignArgs, sim: SimApi, io: CommandIo, buildCommit: string, strip: HudStrip): CampaignSetup {
  if (!sim.createSim) throw new Error('src/sim/index.ts has no createSim: the loop is not in this tree');
  const data = sim.buildData();
  const lands = data.tables.levels;
  const landRow = args.land === null ? lands[0] : lands.find((l) => l.number === args.land);
  if (!landRow) throw new Error(`The data holds no land ${args.land}: it holds ${lands.map((l) => l.number).join(', ')}`);
  let levels = landRow.levels.map((l) => levelId({ land: landRow.number, level: l.level }));
  if (args.to !== null) {
    const last = levels.indexOf(args.to);
    if (last < 0) throw new Error(`--to ${args.to} is no level of land ${landRow.number}: ${levels.join(', ')}`);
    levels = levels.slice(0, last + 1);
  }
  const modelText = io.read(MODEL_FILE);
  return {
    args,
    data,
    land: landRow.number,
    levels,
    score: readCardScore(modelText).value,
    recipes: readRecipes(io.read(SYSTEMS_FILE), io.read(BUILD_FILE), weaponIdsByName(data)).value,
    order: readBuyOrder(modelText),
    rule: readCampaignRule(modelText),
    arrival: args.after === null ? { ...readLandArrival(io.read(CORRECTED_OUTPUT_FILE), CORRECTED_OUTPUT_FILE, lands.map((l) => l.number), landRow.number), own: null } : ownArrivalOf(io.read(args.after), args.after, data, landRow.number),
    seedsFrom: readModelSeeds(modelText).value.from,
    sim,
    io,
    strip,
    buildCommit,
  };
}

/**
 * The seeds of an attempt.
 * PICK (the model rides each attempt of its campaign on seeds of its own, balance_model.py `def campaign`,
 * "seed0=7000 + land * 1000 + level * 50 + k"; the rides of the riders start at the first seed of the model's
 * cells, bots/command.ts): attempt k of a level rides the k-th run of `seeds` seeds from that first seed, so
 * that the first attempt rides the seeds the table of the level rides (bots/run.mjs) and no later attempt
 * rides a seed again. To undo: the model's own seeds here.
 */
export function attemptSeeds(setup: Pick<CampaignSetup, 'args' | 'seedsFrom'>, attempt: number): number[] {
  return Array.from({ length: setup.args.seeds }, (_, i) => setup.seedsFrom + attempt * setup.args.seeds + i);
}

/** What the rider held when a fight began: the moment its warning took the wave clock. */
export interface FightSight {
  level: number;
  kills: number;
  weapons: { item: string; rank: number }[];
}

/** One ride of an attempt. */
export interface AttemptRide extends CampaignRide {
  seed: number;
  route: string;
  steps: number;
  waveS: number;
  runLevel: number;
  kills: number;
  /** In fight order, for each fight that began. */
  fights: FightSight[];
  /**
   * The attacks he met, by kind, as the ride itself counts them (bots/play.ts, `attacks`): what the table's
   * section of the attacks reads, and the record keeps (row O3436). Absent in a ride that was made without
   * the count (a made-up ride of a test): the section then counts the ride out and says so.
   */
  attacks?: Record<AttackKind, AttackCount>;
}

/**
 * Says of each fight that began since he last said so what he holds now: that is what he came to it with. A
 * fight is said once, and what he gains after it began is not written back into its sight. A ride that falls
 * before the first fight says none (tests/bots/campaign.test.ts tests what a sight holds on a laid state, so
 * that no test holds as a figure that one live ride comes to a fight).
 */
export function sightFights(fights: FightSight[], state: Pick<State, 'stats' | 'xp' | 'build'>): void {
  while (fights.length < state.stats.bossStartTicks.length) fights.push({ level: state.xp.level, kills: state.stats.kills, weapons: state.build.weapons.map((w) => ({ item: w.item, rank: w.rank })) });
}

/** The start of the expected rider on a level with this much banked, under a view the caller took at the app's door. */
function startUnder(setup: CampaignSetup, level: LevelId, banked: number, rodeBefore: boolean, view: ViewSize): RunStart {
  return riderStart('expected', { level, view, modelWay: false, data: setup.data, banked, buyOrder: setup.order.value, rodeBefore });
}

/** The start of the expected rider on a level with this much banked: the app's view of the wide window under the level's first bar. */
export function attemptStart(setup: CampaignSetup, level: LevelId, banked: number, rodeBefore: boolean): { start: RunStart; teller(): Teller } {
  const { viewOfKind } = startWindow(setup.sim, setup.io, setup.data, setup.strip);
  const barView = barViewOf(setup.strip.bar, setup.data, level, viewOfKind);
  return { start: startUnder(setup, level, banked, rodeBefore, barView.start), teller: () => barView.teller() };
}

/**
 * The rides of one attempt, or of one share of them (the seeds whose place in the attempt falls to the share).
 * The sim is made in the block that goes through the app's door (barViewOf): the view its start holds and the
 * views it is told are the app's own, and a reader of this block alone sees so (the guard of the rides made
 * outside the players' way, tests/sim/cards/outside-rides.test.ts, reads the block that makes the sim).
 */
export function playAttempt(setup: CampaignSetup, ask: AttemptAsk, part: { index: number; of: number } | null = null): AttemptRide[] {
  const { viewOfKind } = startWindow(setup.sim, setup.io, setup.data, setup.strip);
  const barView = barViewOf(setup.strip.bar, setup.data, ask.level, viewOfKind);
  const start = startUnder(setup, ask.level, ask.banked, ask.rodeBefore, barView.start);
  const teller = () => barView.teller();
  const lord = levelFactsOf(ask.level, setup.data).lord;
  const rides: AttemptRide[] = [];
  attemptSeeds(setup, ask.attempt).forEach((seed, i) => {
    if (part !== null && i % part.of !== part.index) return;
    try {
      const run: SimLike = setup.sim.createSim!(structuredClone(start), seed, CAP_ROW, setup.sim.buildModules(), { data: setup.data, buildCommit: setup.buildCommit });
      const mind = makeMind({ ...RIDES_WITH, data: setup.data, seed, score: setup.score, recipes: setup.recipes, modelWay: false, lord });
      const tell = teller();
      const fights: FightSight[] = [];
      const record = playRun(run, mind, {
        data: setup.data,
        aliveAtS: [],
        tell: (state) => {
          // A fight began since the last step: what he holds now is what he came to it with.
          sightFights(fights, state);
          return tell(state);
        },
      });
      rides.push({ seed, route: record.route, cleared: record.cleared, goldBanked: record.goldBanked, steps: record.steps, waveS: record.waveS, runLevel: record.runLevel, kills: record.kills, fights, attacks: record.attacks });
    } catch (error) {
      throw new Error(`${ask.level}, attempt ${ask.attempt + 1}, seed ${seed}: ${error instanceof Error ? error.message : String(error)}`);
    }
    setup.io.progress?.(rides.length, setup.args.seeds, null);
  });
  return rides;
}

/** The rides of every attempt of a campaign, in the order played. */
export interface CampaignResult {
  campaign: Campaign;
  /** By level, then by attempt. */
  rides: Record<string, AttemptRide[][]>;
}

/** The campaign ridden: `rideAttempt` plays an attempt's rides (here in this command, or side by side by the caller). */
export async function rideCampaign(setup: CampaignSetup, rideAttempt: (ask: AttemptAsk) => AttemptRide[] | Promise<AttemptRide[]> = (ask) => playAttempt(setup, ask)): Promise<CampaignResult> {
  const rides: Record<string, AttemptRide[][]> = {};
  // A land past the first is come to by a save that rode the lands before it.
  let rodeBefore = setup.arrival.after !== null;
  const result = await campaign(setup.levels, setup.rule.value, async (level, attempt, banked) => {
    const played = [...(await rideAttempt({ level, attempt, banked, rodeBefore }))].sort((a, b) => a.seed - b.seed);
    if (played.length !== setup.args.seeds) throw new Error(`${level}, attempt ${attempt + 1}: ${played.length} rides came back of ${setup.args.seeds}`);
    (rides[level] ??= [])[attempt] = played;
    rodeBefore = true;
    return played;
  }, setup.arrival.banked);
  return { campaign: result, rides };
}

// ---------------------------------------------------------------------------------------------------
// The table

const bar = (cells: (string | number)[]): string => `| ${cells.join(' | ')} |`;
const PERCENT = 100;

/** A share of rides as the table words it: the share, the count, and the 95% interval of that count of rides. */
export function shareWords(hits: number, n: number): string {
  const interval = rateInterval(hits, n);
  return `${show((hits / n) * PERCENT, '%')} (${hits} of ${n} rides${interval ? `, 95% ${show(interval.lo * PERCENT)} to ${show(interval.hi * PERCENT)}` : ''})`;
}

/** The plan's row of the clear rate that holds for a level and gives the expected rider a band with an edge. */
export function clearRowOf(balanceText: string, level: LevelFacts): TargetRow | null {
  return readTargetsMore(balanceText, level).find((r) => r.measure === 'clearRate' && r.holds && r.bands.expected.kind === 'range') ?? null;
}

/** True for a band the plan words of a mean of levels ("for the land mean of levels 5 to 9"): a single level is reported beside it. */
export const ofLandMean = (row: TargetRow): boolean => /\bland mean\b/.test(row.bands.expected.text);

const ranksWords = (ranks: Record<string, number>, order: readonly string[]): string => {
  const held = order.filter((kind) => (ranks[kind] ?? 0) > 0);
  return held.length === 0 ? 'none' : held.map((kind) => `${kind.replace(/^up_/, '')} ${ranks[kind]}`).join(', ');
};

/**
 * What a head says of the gold a land past the first is come to with: the model's (bots/plan.ts,
 * readLandArrival, the PICK there) or, after a record of the riders' own campaign of the land before, theirs
 * with the model's beside it (`model`: the model's gold of the same arrival).
 */
export function arrivalWords(arrival: CampaignArrival, model: LandArrival): string {
  if (arrival.own !== null) {
    return `The land is come to with ${show(arrival.banked)} gold banked: the gold the riders' own campaign banked by the end of land ${arrival.after} (the record ${arrival.file}, ${arrival.own.seeds} rides an attempt, ridden on commit ${arrival.own.commit === '' ? 'not named' : arrival.own.commit}), and not the model's: the model's campaign has banked ${show(model.banked)} by then (${model.file} l.${model.line}), the corrected copy.`;
  }
  return `The land is come to with ${show(arrival.banked)} gold banked: the gold the model's campaign has banked by the end of land ${arrival.after} (${arrival.file} l.${arrival.line}), the corrected copy, and not gold the riders banked (${BALANCE_FILE} l.39: the expected rider is the rider of the model's campaign; the riders' own campaign of the lands before is ridden with \`--after RECORD\` alone).`;
}

/** The head of the table's section of the attacks. */
export const ATTACKS_HEAD = 'Attacks met and really avoided on the first attempts, by kind (ruling O10; row O3436)';
/** The name of the section's rows of all the levels together. */
export const ALL_LEVELS = 'All levels ridden';

/**
 * The section of the attacks: for the rides of the first attempt of each level, and of all the levels together,
 * the attacks met by kind, how many a minute, and the share really avoided beside the model's dodge share.
 * PICK (NO PLAN LINE; the keeper's order of Dec 13, 2026, 2:31 AM MT on row O3436 of work/OWED.md asks "the
 * attacks met and the share avoided by kind" and names no attempt and no clock): the rides of the first
 * attempts alone are counted, as the level's row counts its clears, and a minute is one of the wave clock of
 * the rides counted, which holds in a boss's warning and in his fight (bots/play.ts, `waveS`).
 * To undo: hand every attempt's rides here, or take the column of the minute out.
 */
export function attackSection(levels: readonly { level: LevelId; lord: boolean; first: readonly AttemptRide[] }[], share: ModelOutput['dodge']): string[] {
  const out = [
    '', `## ${ATTACKS_HEAD}`, '',
    `An attack met is one that would have landed as the rider saw it; really avoided is the share of those after which no hit of the kind landed, counted as the table of a level counts them (bots/table.ts, attackCells; bots/play.ts, \`attacks\`). A minute is one of the wave clock of the rides counted, which holds in a boss's warning and in his fight. The model prints its dodge share of the kind (${CORRECTED_OUTPUT_FILE} l.${share.line}) and no count of attacks met to lay beside the riders'.`,
    '',
    bar(['Level', 'Kind', 'Rides counted', 'Minutes of the wave clock', 'Attacks met', 'Met a minute', 'Reacted to in time', 'Hits landed', 'Really avoided (95% interval)', "The model's share"]),
    bar(Array.from({ length: 10 }, () => '---')),
  ];
  const rows = (name: string, lord: boolean, rides: readonly AttemptRide[]): void => {
    const counts = rides.flatMap((r) => (r.attacks === undefined ? [] : [{ attacks: r.attacks, waveS: r.waveS }]));
    const minutes = counts.reduce((sum, r) => sum + r.waveS, 0) / S_PER_MIN;
    for (const kind of ATTACK_KINDS) {
      const [met, reacted, landed, avoided] = attackCells(attacksOf(counts.map((r) => r.attacks), kind));
      const model = kind === 'boss' && lord ? `${share.value.boss} (a lord: ${share.value.lord})` : String(share.value[kind]);
      out.push(bar([name, kind, `${counts.length} of ${rides.length}`, show(minutes), met, minutes > 0 ? show(met / minutes) : '-', reacted, landed, avoided, model]));
    }
  };
  for (const l of levels) rows(l.level, l.lord, l.first);
  rows(ALL_LEVELS, levels.some((l) => l.lord), levels.flatMap((l) => l.first));
  return out;
}

/** The table of a campaign. */
export function campaignText(setup: CampaignSetup, result: CampaignResult, rules: string): string {
  const { data, io, order, rule } = setup;
  const balanceText = io.read(BALANCE_FILE);
  // The model's reading for the riders is the corrected copy's output; the plan's own is printed beside a cell that differs (ruling O15, as bots/table.ts).
  const model: Cited<ModelCampaign> = readModelCampaign(io.read(CORRECTED_OUTPUT_FILE), CORRECTED_OUTPUT_FILE, setup.land);
  const plan: Cited<ModelCampaign> = readModelCampaign(io.read(MODEL_OUTPUT_FILE), MODEL_OUTPUT_FILE, setup.land);
  const share = data.number('upgrade_spend_share');
  const out: string[] = [
    `# Dusk Knight, the campaign of the expected rider: land ${setup.land}, ${setup.levels[0]} to ${setup.levels[setup.levels.length - 1]}`,
    '',
    `The levels ridden in order through the loop of the rules by the rider of bots/policy.ts in the wide window, ${setup.args.seeds} rides an attempt (attempt k rides the k-th run of ${setup.args.seeds} seeds from seed ${setup.seedsFrom}). Before every attempt ${show(share * PERCENT, '%')} of all gold banked so far buys ranks in the model's buy order (${order.file} l.${order.line}: ${order.value.map((k) => k.replace(/^up_/, '')).join(', ')}), the rest is kept, and the Revive is owned from the attempt at which the kept gold reaches its price (${BALANCE_FILE} l.39). A level is ridden again by the share of the riders still stuck on it while that share is over ${rule.value.stuckShare}, at most ${rule.value.maxAttempts} times (${rule.file} l.${rule.line}); an attempt adds its share times the mean gold its rides banked.`,
    '',
    `Data set ${data.hash}, build ${setup.buildCommit}. ${rules}`,
    '',
    ...(setup.arrival.after === null ? [] : [`${arrivalWords(setup.arrival, readLandArrival(io.read(CORRECTED_OUTPUT_FILE), CORRECTED_OUTPUT_FILE, data.tables.levels.map((l) => l.number), setup.land))} The gold of the levels after the first is that gold and what the riders banked on the levels of this land before them.`, '']),
    ...harmNotes(setup.levels.map((id) => ({ id, fights: data.level(id).fights }))).flatMap((line) => [line, '']),
    `The model's campaign row of the land, the corrected copy (${model.file} l.${model.line}, ${model.value.seeds} seeds an attempt): ${model.value.ranksOnArrival} ranks on arrival, ${show(model.value.goldByLandEnd)} gold banked by the land's end; the plan's file (${plan.file} l.${plan.line}): ${plan.value.ranksOnArrival} ranks, ${show(plan.value.goldByLandEnd)} gold. The word of a row is LR93's, by the share itself; the 95% interval beside a share says how much ${setup.args.seeds} rides can show. No lever is named here.`,
    '',
    bar(['Level', 'Gold banked on arrival', 'Ranks on arrival', 'Revive', 'First attempt: clears', "The model's first attempt, corrected copy", "The plan's line, expected rider", 'Word', 'Attempts ridden', 'Share still stuck', 'At each fight of the first attempt: level, weapons held, kills (medians of the rides that came to it)']),
    bar(Array.from({ length: 11 }, () => '---')),
  ];
  const means = new Map<TargetRow['line'], { row: TargetRow; hits: number; n: number; levels: LevelId[] }>();
  for (const l of result.campaign.levels) {
    const facts = levelFactsOf(l.level, data);
    const first = result.rides[l.level]![0]!;
    const hits = first.filter((r) => r.cleared).length;
    const bought = ranksBought(l.bankedOnArrival * share, order.value);
    const row = clearRowOf(balanceText, facts);
    let line = '-';
    let word = 'no band of the plan';
    if (row) {
      line = `${row.bands.expected.text} (l.${row.line})`;
      if (ofLandMean(row)) {
        word = 'reported beside the land mean';
        const mean = means.get(row.line) ?? { row, hits: 0, n: 0, levels: [] };
        mean.hits += hits;
        mean.n += first.length;
        mean.levels.push(l.level);
        means.set(row.line, mean);
      } else {
        const interval = rateInterval(hits, first.length);
        word = readLr93((hits / first.length) * PERCENT, interval && { lo: interval.lo * PERCENT, hi: interval.hi * PERCENT }, row.bands.expected);
      }
    }
    const modelPct = model.value.firstAttemptPct[modelLevelColumn(facts)];
    const planPct = plan.value.firstAttemptPct[modelLevelColumn(facts)];
    const fights = Array.from({ length: facts.fights }, (_, i) => {
      const came = first.map((r) => r.fights[i]).filter((f): f is FightSight => f !== undefined);
      if (came.length === 0) return `fight ${i + 1}: no ride came to it`;
      return `fight ${i + 1} (${came.length} rides): level ${show(median(came.map((f) => f.level)))}, ${show(median(came.map((f) => f.weapons.length)))} weapons, ${show(median(came.map((f) => f.kills)))} kills`;
    });
    out.push(bar([
      l.level,
      show(l.bankedOnArrival),
      `${bought.count} (${ranksWords(bought.ranks, order.value)}); ${show(bought.spent)} spent`,
      ownsRevive(l.bankedOnArrival, data) ? 'owned' : 'no',
      shareWords(hits, first.length),
      modelPct === undefined ? '-' : `${show(modelPct, '%')}${planPct === modelPct ? '' : `; the plan's file: ${show(planPct ?? null, '%')}`}`,
      line,
      word,
      l.attempts.map((a) => `${a.attempt + 1}: share ${show(a.share * PERCENT, '%')}, ${shareWords(Math.round(a.clearRate * a.rides), a.rides)}, mean banked ${show(a.meanBanked)}`).join('; '),
      show(l.stuck * PERCENT, '%'),
      fights.join('; '),
    ]));
  }
  out.push('', `Gold banked after ${setup.levels[setup.levels.length - 1]}: ${show(result.campaign.banked)}.`);
  for (const mean of means.values()) {
    // PICK (game-plan/BALANCE.md l.47 words the band of a land mean and not how a mean of rides is judged): the
    // rides of the first attempts of its levels are counted together (each level rides the same count, so the
    // share of them all is the mean of the levels' shares), with the interval of that count of rides.
    // To undo: judge each level alone, in the row above.
    const interval = rateInterval(mean.hits, mean.n);
    const word = readLr93((mean.hits / mean.n) * PERCENT, interval && { lo: interval.lo * PERCENT, hi: interval.hi * PERCENT }, mean.row.bands.expected);
    out.push('', `${mean.row.name} (${BALANCE_FILE} l.${mean.row.line}), the levels ridden of them (${mean.levels.join(', ')}), first attempts together: ${shareWords(mean.hits, mean.n)}; the plan: ${mean.row.bands.expected.text}: ${word}.`);
  }
  const firsts = result.campaign.levels.map((l) => ({ level: l.level, lord: levelFactsOf(l.level, data).lord, first: result.rides[l.level]![0]! }));
  // The model's dodge shares stand in its first lines, the same for every level: read once, for the first level ridden.
  if (firsts.length > 0) out.push(...attackSection(firsts, readModelOutput(io.read(CORRECTED_OUTPUT_FILE), levelFactsOf(firsts[0]!.level, data)).dodge));
  return `${out.join('\n')}\n`;
}

/** The record of a campaign under out/: every ride of every attempt, and the gold the land was come to with (the land after it reads both: ownArrivalOf). */
export function campaignRecordOf(setup: CampaignSetup, result: CampaignResult, facts: { commit: string; tree: string; table: string | null }): string {
  return `${JSON.stringify({ commit: facts.commit, tree: facts.tree, dataHash: setup.data.hash, land: setup.land, seeds: setup.args.seeds, table: facts.table, arrival: setup.arrival, campaign: result.campaign, rides: result.rides }, null, 1)}\n`;
}
