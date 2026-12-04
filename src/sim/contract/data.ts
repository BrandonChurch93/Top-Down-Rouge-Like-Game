// The data reader: the type of ctx.data and the one function that builds it from src/data/. Thin: a module
// may also call the typed access of src/data/index.ts itself.
import {
  DATA_SET_HASH, PLAN_COMMIT, bossCards, catalogue, eliteTimesS, enemyCards, enemyCardsByBehaviour, firstRun, fusions, levels,
  rosters, settingColumns, settingFlag, settingNumber, settingNumbers, settingWord, settings, strings, weapons,
} from '../../data/index';
import type { Fight, LandLevel, SettingName } from '../../data/index';
import type { Ctx } from './modules';
import { stepHz } from './ticks';
import type { CapRow, CapRowName, LevelId, LevelRef, State } from './types';

/** Seconds in a minute: a unit of time, not a number of the game. */
const S_PER_MIN = 60;

/** One fight of a level, as the level's row of the plan gives it. */
export interface LevelFight {
  /** The wave clock, in seconds, at which its warning is due. */
  atS: number;
  /** The name of its card. */
  card: string;
  /** True for the last fight of the level. */
  last: boolean;
  /** The plan's own row. */
  row: Fight;
}

/** What the loop's schedule reads of a level. */
export interface LevelData {
  id: LevelId;
  land: number;
  level: number;
  /** The land's code ("LA1"). */
  landCode: string;
  /**
   * The length of the wave clock, in seconds: the Length of the level's own card where it writes one, else
   * lord_level_length_s on the level a lord fights on and level_length_s on every other (contract 3A).
   */
  lengthS: number;
  fights: LevelFight[];
  /**
   * The elite slots' times on the wave clock, in seconds: the row of elite_times_s for the level's number in
   * its land (game-plan/BALANCE.md l.313 to l.317 and l.927; eliteTimesS of src/data), the same in every land.
   * Contract 3A (the lead's order of Dec 3, 2026, 3:59 AM MT): no longer the Elites cell of the level's own
   * card, which only land 1's levels 1, 3 and 10 carry as clocks ("as level 3" on the others, none in lands 2
   * to 8), so 77 of the 80 levels held no time.
   */
  eliteTimesS: number[];
  /** The quarter marks on the wave clock, in seconds (quarter_bonus_marks). */
  quarterMarksS: number[];
  /** The plan's own row. */
  row: LandLevel;
}

export interface SimData {
  /** The hash of the data set (dataSetHash of src/data/MANIFEST.json) and the plan's commit. */
  readonly hash: string;
  readonly planCommit: string;
  /** sim_step_hz. */
  readonly stepHz: number;
  number(name: SettingName): number;
  numbers(name: SettingName): number[];
  flag(name: SettingName): boolean;
  word(name: SettingName): string;
  columns(name: SettingName): Record<string, unknown>;
  /** A switch the plan writes as on or off, whether the data holds it as yes or no or as a word. */
  on(name: SettingName): boolean;
  /** A level by its id (ruling O1). Throws on an id the data does not hold. */
  level(id: LevelId): LevelData;
  /** The cap row of a name, with its two numbers. */
  capRow(name: CapRowName): CapRow;
  /** The made data as it stands, for what has no reader here. */
  readonly tables: {
    settings: typeof settings;
    levels: typeof levels;
    rosters: typeof rosters;
    enemyCards: typeof enemyCards;
    enemyCardsByBehaviour: typeof enemyCardsByBehaviour;
    bossCards: typeof bossCards;
    weapons: typeof weapons;
    fusions: typeof fusions;
    catalogue: typeof catalogue;
    firstRun: typeof firstRun;
    strings: typeof strings;
  };
}

/** The id of a level from its two numbers. */
export function levelId(ref: LevelRef): LevelId {
  return `LA${ref.land}.${ref.level}`;
}

/** The two numbers of a level's id. Throws on text that is no level id. */
export function parseLevelId(id: string): LevelRef {
  const m = /^LA(\d+)\.(\d+)$/.exec(id);
  if (!m) throw new Error(`"${id}" is no level id: a level is the land id, a full stop and the level's number, as in LA1.1`);
  return { land: Number(m[1]), level: Number(m[2]) };
}

/**
 * A factor that multiplies nothing. PICK (game-plan/BALANCE.md l.254, "Lands 1 to 3 are 1 in every row"): the
 * data holds no cell for a land the plan's table writes no column for, so the factor of such a land is the one
 * that changes no product, held here by name and typed nowhere else.
 */
const NO_FACTOR = 1;

/**
 * What a wave enemy's damage is multiplied by on the level of the run (game-plan/BALANCE.md l.254 to l.261):
 * the land's cell of `lord_wave_dmg_land_mult` on the level a lord fights on ("Damage of wave enemies in the
 * lord level"), of `wave_dmg_land_mult` on every other ("Damage of wave enemies, levels 1 to 9"), and no
 * factor in a land the table writes no column for. The one reading of the two rows (the lead's ruling of
 * Dec 3, 2026, 5:05 PM MT on OWED O737): the rider's classDamage and the boss's rawOf both call it here. It
 * is not for a boss's or a lord's own strike, which `boss_hit_land_mult` and `lord_hit_land_mult` hold. Pure:
 * it reads `state.meta.level` and the data, and changes nothing.
 */
export function waveDamageMult(state: State, ctx: Ctx): number {
  const ref = state.meta.level;
  const lordLevel = ctx.data.level(levelId(ref)).fights.some((f) => f.row.lord === true);
  const cell = ctx.data.columns(lordLevel ? 'lord_wave_dmg_land_mult' : 'wave_dmg_land_mult')[`Land ${ref.land}`];
  return typeof cell === 'number' ? cell : NO_FACTOR;
}

/** Clocks written m:ss in a text, in seconds. */
function clocksOf(text: string): number[] {
  return [...text.matchAll(/(\d+):(\d\d)/g)].map((m) => Number(m[1]) * S_PER_MIN + Number(m[2]));
}

/**
 * The quarter marks of a level of a length. The row of quarter_bonus_marks gives one list of clocks for each
 * length of level, apart by a semicolon. PICK (game-plan/BALANCE.md, the row of quarter_bonus_marks): of the
 * lists whose every mark lies inside the level's length, the one that reaches farthest.
 */
export function quarterMarksS(lengthS: number): number[] {
  const raw = settings.quarter_bonus_marks.raw;
  if (typeof raw !== 'string') throw new Error('The setting quarter_bonus_marks is not one text');
  const lists = raw.split(';').map(clocksOf).filter((marks) => marks.length > 0 && marks.every((s) => s < lengthS));
  if (lists.length === 0) throw new Error(`The setting quarter_bonus_marks holds no marks for a level of ${lengthS} s`);
  return lists.reduce((best, marks) => (marks[marks.length - 1]! > best[best.length - 1]! ? marks : best));
}

function levelData(id: LevelId): LevelData {
  const ref = parseLevelId(id);
  const land = levels.find((l) => l.number === ref.land);
  const row = land?.levels.find((l) => l.level === ref.level);
  if (!land || !row) throw new Error(`The data holds no level ${id}`);
  const length = row.columns?.['Length'];
  // Contract 3A: a card that writes no Length (every card of lands 2 to 8) takes the plan's two settings
  // (game-plan/BALANCE.md l.924, "Length of levels 1 to 9"; l.925, "Length of level 10"): the level a lord
  // fights on is the lord's level. Before, such a level 10 was as long as a level 1, so its lord came after
  // its end and its last elite times lay past it.
  const lordLevel = row.fights.some((f) => f.lord === true);
  const lengthS = length && typeof length.value === 'number'
    ? length.value * S_PER_MIN
    : settingNumber(lordLevel ? 'lord_level_length_s' : 'level_length_s');
  const fights = row.fights.filter((f): f is Fight & { at_s: number } => typeof f.at_s === 'number');
  return {
    id,
    land: ref.land,
    level: ref.level,
    landCode: land.code ?? `LA${ref.land}`,
    lengthS,
    fights: fights.map((f, i) => ({ atS: f.at_s, card: f.cardName ?? f.who, last: i === fights.length - 1, row: f })),
    eliteTimesS: eliteTimesS(ref.level),
    quarterMarksS: quarterMarksS(lengthS),
    row,
  };
}

function capRow(name: CapRowName): CapRow {
  return { name, ordinary: settingNumber(`cap_${name}`), event: settingNumber(`cap_event_${name}`) };
}

function on(name: SettingName): boolean {
  const s = settings[name];
  if (s && typeof s.value === 'boolean') return s.value;
  const word = settingWord(name);
  if (word === 'on') return true;
  if (word === 'off') return false;
  throw new Error(`The setting ${name} is neither on nor off: "${word}"`);
}

/** The data of the rules, built from src/data/. */
export function buildData(): SimData {
  return {
    hash: DATA_SET_HASH,
    planCommit: PLAN_COMMIT,
    stepHz: stepHz(),
    number: settingNumber,
    numbers: settingNumbers,
    flag: settingFlag,
    word: settingWord,
    columns: settingColumns,
    on,
    level: levelData,
    capRow,
    tables: { settings, levels, rosters, enemyCards, enemyCardsByBehaviour, bossCards, weapons, fusions, catalogue, firstRun, strings },
  };
}
