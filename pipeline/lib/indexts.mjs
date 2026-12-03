// Makes src/data/index.ts: typed access for the game code. Needs resolveJsonModule.
import { cmp } from './util.mjs';

const union = (names) => (names.length ? names.sort(cmp).map((n) => `\n  | ${JSON.stringify(n)}`).join('') : ' never');

export function makeIndexTs({ views, settings, strings, rankCards, cues, music }) {
  const kinds = [...new Set(Object.values(settings).map((s) => s.kind))];
  // A switch is on or off: the two words are the plan's own (the Values cells of its flag settings name them).
  const flagWords = { on: true, off: false };
  return `// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
// Typed access to the made data. The provenance (plan file and line of every value) is in ./provenance/
// and is not imported here, so the shipped game need not carry it.
import settingsJson from './settings.json';
import textJson from './text.json';
import soundJson from './sound.json';
import firstRunJson from './first-run.json';
import rostersJson from './rosters.json';
import levelsJson from './levels.json';
import catalogueJson from './catalogue.json';
import weaponsJson from './weapons.json';
import bossCardsJson from './boss-cards.json';
import enemyCardsJson from './enemy-cards.json';
import viewsJson from './views.json';
import manifestJson from './MANIFEST.json';

export type SettingKind =${union(kinds)};

export interface Setting {
  kind: SettingKind;
  /** The plan's own text of the value (for a table with several value columns: one text a column). */
  raw: string | Record<string, string>;
  /** The value read from that text; null when the text is not parsed. */
  value: unknown;
  parsed: boolean;
  unit?: string;
  unitInValue?: string;
  overridden?: boolean;
}

export type SettingName =${union(Object.keys(settings))};

export const settings = settingsJson as unknown as Record<SettingName, Setting>;

function fail(name: string, want: string): never {
  throw new Error('setting ' + name + ' is not ' + want + ' in src/data/settings.json');
}

/** A setting that is one number. */
export function settingNumber(name: SettingName): number {
  const s = settings[name];
  if (!s || s.kind !== 'number' || typeof s.value !== 'number') fail(name, 'a number');
  return s.value as number;
}

/** A setting that is a list of numbers (for example one value a rank). */
export function settingNumbers(name: SettingName): number[] {
  const s = settings[name];
  if (!s || s.kind !== 'list' || !Array.isArray(s.value) || s.value.some((x) => typeof x !== 'number')) fail(name, 'a list of numbers');
  return s.value as number[];
}

/** The two words of a switch of the plan (a setting of the unit "flag"), as the plan writes them. */
const FLAG_WORDS: Record<string, boolean> = ${JSON.stringify(flagWords)};

/** A setting that is yes or no, or a switch of the unit "flag" that the plan writes as a word. Throws on a third word. */
export function settingFlag(name: SettingName): boolean {
  const s = settings[name];
  if (s && s.kind === 'boolean' && typeof s.value === 'boolean') return s.value;
  if (s && s.kind === 'word' && s.unit === 'flag' && typeof s.value === 'string') {
    const flag = FLAG_WORDS[s.value];
    if (typeof flag === 'boolean') return flag;
  }
  return fail(name, 'yes or no');
}

/** A setting that is one word (an enum value). */
export function settingWord(name: SettingName): string {
  const s = settings[name];
  if (!s || (s.kind !== 'word' && s.kind !== 'words' && s.kind !== 'colour') || typeof s.value !== 'string') fail(name, 'a word');
  return s.value as string;
}

/** A setting of a table with several value columns (Rank 1 to Rank 5, Land 4 to Land 8). */
export function settingColumns(name: SettingName): Record<string, unknown> {
  const s = settings[name];
  if (!s || s.kind !== 'columns') fail(name, 'a row of columns');
  return s.value as Record<string, unknown>;
}

export type TextKey =${union(Object.keys(strings))};

/** Every string the player reads, under its key (LR76). */
export const strings = textJson.strings as unknown as Record<TextKey, string>;

export type RankCardKey =${union(Object.keys(rankCards))};

export interface RankCardLine { key: string; fills: Record<string, number | string>; from: string[]; raw: string }
export interface RankCard { weaponId: string; rank: number; lines: RankCardLine[] }
export const rankCards = textJson.rankCards as unknown as Record<RankCardKey, RankCard>;
export const placeholders = textJson.placeholders as unknown as Record<string, { longest: string }>;

export type SoundCueId =${union([...cues])};
export type MusicId =${union([...music])};
export const soundCues = soundJson.cues as unknown as Record<SoundCueId, Record<string, string | number | null>>;
export const musicList = soundJson.music as unknown as Record<MusicId, Record<string, string | number | null>>;

/** A cell of a plan table: the plan's own text, and the value where the whole cell is one. */
export interface PlanCell { raw: string; kind?: string; value?: unknown; unit?: string }
export interface PlanTable { file: string; heading: string; header: string[]; rows: Record<string, PlanCell>[] }
/** One need of the first playable run: where it stands in the plan, the settings named there, its tables. */
export interface FirstRunNeed { where: { file: string; heading: string }[]; settings: SettingName[]; tables: PlanTable[]; [more: string]: unknown }
export interface RosterField { raw: string; level?: number; times?: number; note?: string; classes?: Record<string, { class: string; note?: string }> }
export interface RosterBody { number: number; name: string; note?: string; fields: Record<string, RosterField>; lines: Record<string, { raw: string; note?: string }> }
export interface RosterLand { number: number; name: string; code: string; bodies: RosterBody[] }
/** What the first playable run needs, read from the plan by heading (pipeline/first-run.where.tsv). */
export const firstRun = firstRunJson as unknown as Record<string, FirstRunNeed>;
/** The regular enemies and named elites of every land. */
export const rosters = (rostersJson as unknown as { lands: RosterLand[] }).lands;

export interface Fight { raw: string; at_s: number | null; who: string; strongerForm: boolean; slot?: string; body?: string; role?: string; giantOf?: string[]; lord?: boolean; card?: number; cardName?: string }
export interface LandLevel { level: number; fights: Fight[]; columns?: Record<string, PlanCell> }
export interface BossCard { name: string; role?: string; giantOf?: string; settings: SettingName[]; tables: PlanTable[] }
export interface LandLevels { number: number; name: string; code?: string; bosses: Record<string, { raw: string }>[]; lord?: { name: string; attacks: { code: string; heading: string }[]; settings: SettingName[]; tables: PlanTable[] }; levels: LandLevel[] }
/** Which boss stands on which level of every land, and when. A fight's card is an index into bossCards[land.code]. */
export const levels = (levelsJson as unknown as { lands: LandLevels[] }).lands;
/** The boss and giant cards of every land, by the land's code. */
export const bossCards = bossCardsJson as unknown as Record<string, BossCard[]>;

export interface CardField { raw: string; measures: { value: number; unit: string }[]; settings: SettingName[] }
export interface EnemyCard { file: string; heading: string; section: string[]; fields: Record<string, CardField> }
/** The cards of the enemies, the elites and the lords: one field per labelled bullet, in the plan's own words. */
export const enemyCards = (enemyCardsJson as unknown as { cards: EnemyCard[] }).cards;
/** The cards of a behaviour (a body of the rosters names its behaviour): indexes into enemyCards. */
export const enemyCardsByBehaviour = (enemyCardsJson as unknown as { byBehaviour: Record<string, number[]> }).byBehaviour;

export interface CatalogueGroup { idColumn: string; header: string[]; order: string[]; items: Record<string, Record<string, PlanCell>> }
/** The catalogue by ID: every table of the catalogue file whose first column is an ID, by its heading. */
export const catalogue = (catalogueJson as unknown as { groups: Record<string, CatalogueGroup> }).groups;
export interface WeaponData { armoury: Record<string, string>; number?: number; store?: Record<string, PlanCell>; headings?: string[]; settings?: SettingName[]; tables?: PlanTable[] }
export interface FusionData { armoury: Record<string, string>; parents: string[]; headings?: string[]; settings?: SettingName[]; tables?: PlanTable[] }
/** The 18 weapons and the fusions, each with its own section of the weapons file. */
export const weapons = (weaponsJson as unknown as { weapons: Record<string, WeaponData> }).weapons;
export const fusions = (weaponsJson as unknown as { fusions: Record<string, FusionData> }).fusions;

// The views: values the settings hold only as text, or that stand in the plan's prose, each in a typed shape.
// The setting's own entry stays as it is; the plan file and line of a view are in ./provenance/views.json.
export interface TimesByLevels { label: string; levels: number[]; times_s: number[]; marked: Record<string, number> }
export interface TimesByLength { label: string; levelLength_s: number; times_s: number[] }
export type CardWeightWord =${union([...views.cardWeights.order])};
export interface Views {
  bossTimes: { setting: SettingName; rows: TimesByLevels[] };
  eliteTimes: { setting: SettingName; rows: TimesByLevels[] };
  quarterBonusMarks: { setting: SettingName; rows: TimesByLength[] };
  goldRunnerTimes: { setting: SettingName; rows: TimesByLength[] };
  cardWeights: { setting: SettingName; order: CardWeightWord[]; weights: Record<CardWeightWord, number>; inBrackets: Partial<Record<CardWeightWord, { words: string; weight: number }>> };
  gamblersBonesChestShift: { setting: SettingName; perRank: { points: number; fromItems: number; toItems: number }[]; example: { rank: number; odds: number[] } };
  frameStallPause: { value_s: number; raw: string; readFromProse: boolean };
}
export const views = viewsJson as unknown as Views;

function rowOfLevel(view: 'bossTimes' | 'eliteTimes', level: number): TimesByLevels {
  const row = views[view].rows.find((r) => r.levels.includes(level));
  if (!row) throw new Error('the setting ' + views[view].setting + ' holds no times for level ' + level);
  return row;
}
function rowOfLength(view: 'quarterBonusMarks' | 'goldRunnerTimes', levelLengthS: number): TimesByLength {
  const row = views[view].rows.find((r) => r.levelLength_s === levelLengthS);
  if (!row) throw new Error('the setting ' + views[view].setting + ' holds no times for a level of ' + levelLengthS + ' s');
  return row;
}
/** boss_times_s: when the bosses of a level come, in whole seconds, by the level's number (1 to 10). */
export function bossTimesS(level: number): number[] { return [...rowOfLevel('bossTimes', level).times_s]; }
/** boss_times_s: the times of that level the plan marks with a word (the lord's), by that word. */
export function bossTimeMarks(level: number): Record<string, number> { return { ...rowOfLevel('bossTimes', level).marked }; }
/** elite_times_s: when the elites of a level come, in whole seconds, by the level's number (1 to 10). */
export function eliteTimesS(level: number): number[] { return [...rowOfLevel('eliteTimes', level).times_s]; }
/** quarter_bonus_marks: the three marks on the wave clock of a level of that length, in whole seconds. */
export function quarterBonusMarksS(levelLengthS: number): number[] { return [...rowOfLength('quarterBonusMarks', levelLengthS).times_s]; }
/** ev_gold_runner_times_s: when the gold runners of a level of that length come, in whole seconds. */
export function goldRunnerTimesS(levelLengthS: number): number[] { return [...rowOfLength('goldRunnerTimes', levelLengthS).times_s]; }
/** card_weights: the weight of each kind of card by the plan's own words; a weight in brackets stands with its words. */
export const cardWeights = views.cardWeights;
/** gamblers_bones_chest_shift: the points moved per rank, and the odds the plan names for one rank. */
export const gamblersBonesChestShift = views.gamblersBonesChestShift;
/** The frame stall after which the page pauses, in seconds. Read from the plan's prose: no setting holds it. */
export function frameStallPauseS(): number { return views.frameStallPause.value_s; }

/** The hash of the whole data set. A replay file names it. */
export const DATA_SET_HASH: string = manifestJson.dataSetHash;
export const PLAN_COMMIT: string = manifestJson.planCommit;
`;
}
