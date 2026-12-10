// The readers of the plan for the riders' table (work/PHASE-1-MAP.md, 5.3 and 5.4): the bands of
// game-plan/BALANCE.md, section 1, the model's readings of game-plan/model/balance_model_output.txt, the
// plan's own levers of "Targets met or not", and the card score of game-plan/model/balance_model.py. Every
// value is read from the text with its line; none is typed here (rule 5 of the brief). The functions take the
// text of a file, so that a test may hand them the file as it stands.
import type { Edges } from './stats';

/** Seconds in a minute: a unit of time, not a number of the game. */
export const S_PER_MIN = 60;

/** A value read from a file of the plan, with the line it stands on (from 1). */
export interface Cited<T> {
  value: T;
  file: string;
  line: number;
}

// ---------------------------------------------------------------------------------------------------
// Tables written with bars

export interface TextTable {
  /** The line of the header (from 1). */
  headerLine: number;
  header: string[];
  rows: { line: number; cells: string[] }[];
}

function cellsOf(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
}

/** Every bar table of a text, in order, each row with its line. */
export function tablesOf(text: string): TextTable[] {
  const lines = text.split('\n');
  const out: TextTable[] = [];
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!lines[i]!.trim().startsWith('|') || !/^\|\s*:?-{3}/.test(lines[i + 1]!.trim())) continue;
    const table: TextTable = { headerLine: i + 1, header: cellsOf(lines[i]!), rows: [] };
    let j = i + 2;
    for (; j < lines.length && lines[j]!.trim().startsWith('|'); j++) table.rows.push({ line: j + 1, cells: cellsOf(lines[j]!) });
    out.push(table);
    i = j - 1;
  }
  return out;
}

function tableWith(text: string, file: string, ...headers: string[]): TextTable {
  const found = tablesOf(text).filter((t) => headers.every((h) => t.header.some((c) => c.startsWith(h))));
  if (found.length !== 1) throw new Error(`${file}: ${found.length} tables have the columns ${headers.join(', ')}; one was looked for`);
  return found[0]!;
}

function column(table: TextTable, file: string, name: string): number {
  const i = table.header.findIndex((c) => c.startsWith(name));
  if (i < 0) throw new Error(`${file} l.${table.headerLine}: the table has no column "${name}"`);
  return i;
}

// ---------------------------------------------------------------------------------------------------
// The riders and the measures

/** The three riders of BALANCE.md, section 1, by the names the model prints. */
export const RIDER_NAMES = ['none', 'expected', 'all'] as const;
export type RiderName = (typeof RIDER_NAMES)[number];

/** The column of the targets table that holds each rider's band. */
const RIDER_COLUMN: Record<RiderName, string> = { none: 'No upgrades', expected: 'Expected', all: 'All upgrades' };

/** What a target row measures: the key by which the riders' runs and the model's columns are found. */
export type Measure =
  | 'clearRate' | 'lostPerMin' | 'worstMinute' | 'firstEvolutionMin' | 'cards' | 'chests' | 'bossMiddleS'
  | 'bossLastS' | 'lordS' | 'firstCardS' | 'firstChestS' | 'fullBuild';

/** The start of each target's name in the table of section 1, by which its measure is known. */
const MEASURE_OF: [RegExp, Measure][] = [
  [/^Clear rate/, 'clearRate'],
  [/^Health lost per minute/, 'lostPerMin'],
  [/^Worst single minute/, 'worstMinute'],
  [/^Minute of first evolution/, 'firstEvolutionMin'],
  [/^Cards per/, 'cards'],
  [/^Chests per clear/, 'chests'],
  [/^Boss kill time, middle boss/, 'bossMiddleS'],
  [/^Boss kill time, last boss/, 'bossLastS'],
  [/^Lord kill time/, 'lordS'],
  [/^First level-up card/, 'firstCardS'],
  [/^First chest/, 'firstChestS'],
  [/^Full .*build/, 'fullBuild'],
];

/** What a script must know of a level to pick its rows and bands. */
export interface LevelFacts {
  land: number;
  level: number;
  /** The length of the wave clock in seconds. */
  lengthS: number;
  /** How many fights the level has, and whether its last is a lord. */
  fights: number;
  lord: boolean;
  /** Whether the level's first fight, when it has more than one, is a giant (a role that begins with Giant). */
  giantMiddle: boolean;
  /** The wave clock of the level's first fight, in seconds (the data's at_s); absent for a level with no fight. */
  firstFightS?: number;
}

/** The count words the plan writes in "two-boss level". Words of English, not numbers of the game. */
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];

/** A band as the plan writes it, read into its edges. */
export interface Band extends Edges {
  /** `range` has edges; `never` means no run may show it; `about` has no edge in the plan; `none` is an empty cell. */
  kind: 'range' | 'never' | 'about' | 'none';
  unit: '%' | 's' | 'min' | '';
  /** The words of the plan for this rider on this level. */
  text: string;
}

const NO_BAND: Band = { kind: 'none', unit: '', text: '', lo: null, hi: null, loOpen: false, hiOpen: false };

/** The part of a cell that speaks of this land ("Land 1: ... Later lands: ..."). */
function landClause(cell: string, land: number): string {
  if (!/\bLand \d+:/i.test(cell) && !/later lands/i.test(cell)) return cell;
  const parts = cell.split(/(?<=[.;])\s+/).map((p) => p.replace(/[.;]$/, '').trim());
  const own = parts.find((p) => new RegExp(`^Land ${land}:`, 'i').test(p));
  if (own) return own.replace(/^Land \d+:\s*/i, '');
  const later = parts.find((p) => /^later lands/i.test(p));
  return later ? later.replace(/^later lands:?\s*/i, '') : '';
}

/** One cell of the targets table as a band, for a level. */
export function parseBand(cell: string, level: LevelFacts): Band {
  const text = landClause(cell.trim(), level.land).trim();
  if (text === '') return NO_BAND;
  const band = (lo: number | null, hi: number | null, unit: Band['unit'], hiOpen = false): Band => ({ kind: 'range', unit, text, lo, hi, loOpen: false, hiOpen });
  if (/^never\b/i.test(text)) return { ...NO_BAND, kind: 'never', text };
  if (/^about\b/i.test(text)) return { ...NO_BAND, kind: 'about', text };
  let m: RegExpExecArray | null;
  const byFights = [...text.matchAll(/(\d+) \((\w+)-boss level\)/g)];
  if (byFights.length > 0) {
    const own = byFights.find((x) => x[2] === COUNT_WORDS[level.fights]);
    if (!own) throw new Error(`The band "${text}" names no level of ${level.fights} fights`);
    return band(Number(own[1]), Number(own[1]), '');
  }
  if ((m = /(\d+):(\d\d) to (\d+):(\d\d)/.exec(text))) return band(Number(m[1]) + Number(m[2]) / S_PER_MIN, Number(m[3]) + Number(m[4]) / S_PER_MIN, 'min');
  if ((m = /^(\d+(?:\.\d+)?)% or more/.exec(text))) return band(Number(m[1]), null, '%');
  if ((m = /^(\d+(?:\.\d+)?)% or less/.exec(text))) return band(null, Number(m[1]), '%');
  if ((m = /^under (\d+(?:\.\d+)?)%/.exec(text))) return band(null, Number(m[1]), '%', true);
  if ((m = /^(?:median )?(\d+(?:\.\d+)?) to (\d+(?:\.\d+)?)(%| s\b)?/.exec(text))) return band(Number(m[1]), Number(m[2]), m[3] === '%' ? '%' : m[3] ? 's' : '');
  throw new Error(`The band "${text}" is in no form this reader knows`);
}

/** The row of the last boss of a level, by the words its name opens with (BALANCE.md l.57). */
const LAST_BOSS_ROW = /^Boss kill time, last boss/;

/** Whether a target row holds for a level, from the words of its name (map 5.3: the others print as "not this level"). */
export function rowHolds(name: string, level: LevelFacts): boolean {
  let m: RegExpExecArray | null;
  // PICK (game-plan/BALANCE.md l.57, "Boss kill time, last boss of a level", and l.58, "Lord kill time", do not
  // say which of them a lord's level answers with its last fight): the lord's fight is read under the lord's
  // own row, and the row of the last boss is not that level's, so one fight is judged against one band. To
  // undo: take this line out (the fight is then read under both).
  if (LAST_BOSS_ROW.test(name)) return !level.lord;
  if (/\blord\b/i.test(name)) return level.lord;
  if ((m = /levels (\d+) to (\d+)/.exec(name))) return level.level >= Number(m[1]) && level.level <= Number(m[2]);
  if ((m = /level (\d+) of a land/.exec(name))) return level.level === Number(m[1]);
  if ((m = /(\d+) minute/.exec(name))) return level.lengthS === Number(m[1]) * S_PER_MIN;
  return true;
}

/** One row of the targets table of BALANCE.md, section 1, for a level. */
export interface TargetRow {
  name: string;
  file: string;
  line: number;
  /** Null when no measure of the riders answers it. */
  measure: Measure | null;
  holds: boolean;
  bands: Record<RiderName, Band>;
}

export const BALANCE_FILE = 'game-plan/BALANCE.md';
/** The plan's own model output. */
export const MODEL_OUTPUT_FILE = 'game-plan/model/balance_model_output.txt';
/**
 * The corrected copy's output: the model's reading for the riders (kit/addenda/004-the-model-corrected.md,
 * rule 1). Its layout is the plan's line for line up to `Settings used:`, so one reader reads both.
 */
export const CORRECTED_OUTPUT_FILE = 'research/round8/model/balance_model_corrected_output.txt';
export const MODEL_FILE = 'game-plan/model/balance_model.py';

/** The targets table of BALANCE.md, section 1, read for a level. */
export function readTargets(balanceText: string, level: LevelFacts): TargetRow[] {
  const table = tableWith(balanceText, BALANCE_FILE, 'Target', 'No upgrades', 'Expected', 'All upgrades', 'Why');
  const col = (rider: RiderName) => column(table, BALANCE_FILE, RIDER_COLUMN[rider]);
  return table.rows.map((row) => {
    const name = row.cells[0]!;
    const measure = MEASURE_OF.find(([re]) => re.test(name))?.[1] ?? null;
    const holds = rowHolds(name, level);
    const cell = (rider: RiderName): string => {
      const own = row.cells[col(rider)] ?? '';
      // "same" stands for the cell to its left (the Expected band).
      return /^same$/i.test(own.trim()) ? (row.cells[col('expected')] ?? '') : own;
    };
    const bands = Object.fromEntries(RIDER_NAMES.map((r) => [r, holds ? parseBand(cell(r), level) : NO_BAND])) as Record<RiderName, Band>;
    return { name, file: BALANCE_FILE, line: row.line, measure, holds, bands };
  });
}

// ---------------------------------------------------------------------------------------------------
// The model's readings

/** The model's reading of one measure for one rider: the number it prints, the words around it, its seeds and its line. */
export interface ModelReading {
  value: number | null;
  /** The cell as printed. */
  text: string;
  seeds: number | null;
  file: string;
  line: number;
}

/** The model's row of one cell (a land, a level, a rider), every column by its header. */
export interface ModelCell {
  rider: RiderName;
  line: number;
  seeds: number;
  cells: Record<string, string>;
}

const num = (text: string): number | null => {
  const m = /-?\d[\d,]*(?:\.\d+)?/.exec(text);
  return m ? Number(m[0].replace(/,/g, '')) : null;
};

const clock = (text: string): number => {
  const m = /(\d+):(\d\d)/.exec(text);
  if (!m) throw new Error(`"${text}" is no clock`);
  return Number(m[1]) * S_PER_MIN + Number(m[2]);
};

/** The line (from 1) of the first line of a text that matches, and the match. */
function lineOf(text: string, re: RegExp, file: string): { line: number; match: RegExpExecArray; text: string } {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const match = re.exec(lines[i]!);
    if (match) return { line: i + 1, match, text: lines[i]! };
  }
  throw new Error(`${file}: no line matches ${re}`);
}

/** What the model's column of a table says of a level the model prints no cell for. Words of the table, no number. */
export const NO_CELL = 'no cell of the model for this level';

/** The model's printed output, read for one level. */
export interface ModelOutput {
  /**
   * The model's row of each rider; null where the model prints no cell for the level.
   * PICK (game-plan/BALANCE.md l.520 to l.522 name the model's cells and give no rule for a level without one; the lead's
   * order of Dec 9, 2026, 1:51 PM MT asks a table of every level of a land): such a level is ridden and its
   * table printed with the riders' rows whole, the model's column saying NO_CELL. Before, the reader threw and
   * the command refused the level. To undo: throw here again where no rider has a row.
   */
  cells: Record<RiderName, ModelCell> | null;
  /** The line of the header of the model's cells table: what a reading of a level with no cell cites. */
  cellsLine: number;
  /** The dodge shares of the model's first lines, by kind. */
  dodge: Cited<{ contact: number; tell: number; boss: number; lord: number }>;
  /** Rider level by minute (the median of all runs, an ended run counting as 0), expected rider. Null where the model prints no cell. */
  levelByMinute: Cited<number[]> | null;
  /** Kills on the HUD at each whole minute from 1:00 (the median of clearing runs), expected rider. Null where the model prints no cell. */
  killsByMinute: Cited<number[]> | null;
  /** The opening minute: the first card, and the bodies alive (least, median, most) at each clock in seconds. Null off land 1 level 1. */
  opening: Cited<{ seeds: number; firstCardS: number; firstCardLoS: number; firstCardHiS: number; alive: { atS: number; least: number; median: number; most: number }[] }> | null;
  /** The first chest of the same runs, in seconds. */
  firstChest: Cited<{ earliestS: number; medianS: number; latestS: number }> | null;
}

/** The model's output file, read for a level. */
export function readModelOutput(text: string, level: LevelFacts): ModelOutput {
  const file = MODEL_OUTPUT_FILE;
  const table = tableWith(text, file, 'Land', 'Level', 'Rider', 'Clear rate');
  const seedsLine = text.split('\n')[table.headerLine - 2] ?? '';
  const seeds = /(\d+) seeds each/.exec(seedsLine);
  if (!seeds) throw new Error(`${file} l.${table.headerLine - 1}: the line above the cells table names no seed count`);
  const landCol = column(table, file, 'Land');
  const levelCol = column(table, file, 'Level');
  const riderCol = column(table, file, 'Rider');
  // A level the model prints no cell for has no row of any rider (ModelOutput.cells, the PICK there); a level
  // with a row for one rider and none for another is a broken file and throws as before.
  const ofLevel = table.rows.filter((r) => Number(r.cells[landCol]) === level.land && Number(r.cells[levelCol]) === level.level);
  let cells: Record<RiderName, ModelCell> | null = null;
  if (ofLevel.length > 0) {
    cells = {} as Record<RiderName, ModelCell>;
    for (const rider of RIDER_NAMES) {
      const row = ofLevel.find((r) => r.cells[riderCol] === rider);
      if (!row) throw new Error(`${file}: the cells table has no row for land ${level.land}, level ${level.level}, rider ${rider}`);
      cells[rider] = { rider, line: row.line, seeds: Number(seeds[1]), cells: Object.fromEntries(table.header.map((h, i) => [h, row.cells[i] ?? ''])) };
    }
  }

  const d = lineOf(text, /contact (\d+(?:\.\d+)?), tells (\d+(?:\.\d+)?), bosses (\d+(?:\.\d+)?), lords (\d+(?:\.\d+)?)/, file);
  const dodge = { value: { contact: Number(d.match[1]), tell: Number(d.match[2]), boss: Number(d.match[3]), lord: Number(d.match[4]) }, file, line: d.line };

  const cellName = `L${level.land} level ${level.level}`;
  const byMinute = (first: string): Cited<number[]> | null => {
    if (cells === null) return null;
    const t = tablesOf(text).find((x) => x.header[0] === 'Cell' && x.header[1] === first);
    const row = t?.rows.find((r) => r.cells[0] === cellName);
    if (!t || !row) throw new Error(`${file}: no by-minute table starting at ${first} holds the cell ${cellName}`);
    const minutes = t.header.map((h, i) => ({ h, i })).filter(({ h }) => /^\d+:\d\d$/.test(h) && clock(h) <= level.lengthS);
    return { value: minutes.map(({ i }) => num(row.cells[i]!) ?? 0), file, line: row.line };
  };

  let opening: ModelOutput['opening'] = null;
  let firstChest: ModelOutput['firstChest'] = null;
  const o = text.split('\n').findIndex((l) => new RegExp(`^Opening minute, land ${level.land} level ${level.level},`).test(l));
  if (o >= 0) {
    const line = text.split('\n')[o]!;
    const head = /(\d+) seeds: first card at (\d+) s median \((\d+) to (\d+) s\)/.exec(line);
    if (!head) throw new Error(`${file} l.${o + 1}: the opening minute is in no form this reader knows`);
    const alive = [...line.matchAll(/(\d+:\d\d) (\d+) \/ (\d+) \/ (\d+)/g)].map((m) => ({ atS: clock(m[1]!), least: Number(m[2]), median: Number(m[3]), most: Number(m[4]) }));
    opening = { value: { seeds: Number(head[1]), firstCardS: Number(head[2]), firstCardLoS: Number(head[3]), firstCardHiS: Number(head[4]), alive }, file, line: o + 1 };
    const chestLine = text.split('\n')[o + 1] ?? '';
    const c = /earliest (\d+:\d\d), median (\d+:\d\d), latest (\d+:\d\d)/.exec(chestLine);
    if (c) firstChest = { value: { earliestS: clock(c[1]!), medianS: clock(c[2]!), latestS: clock(c[3]!) }, file, line: o + 2 };
  }
  return { cells, cellsLine: table.headerLine, dodge, levelByMinute: byMinute('0:00'), killsByMinute: byMinute('1:00'), opening, firstChest };
}

/** The column of the model's cells table that answers a measure. */
const MODEL_COLUMN: Partial<Record<Measure, string>> = {
  clearRate: 'Clear rate',
  lostPerMin: 'Health lost per min',
  worstMinute: 'Worst minute',
  firstEvolutionMin: 'First evolution min',
  cards: 'Cards',
  chests: 'Chests',
  bossMiddleS: 'Boss kill s',
  bossLastS: 'Boss kill s',
  lordS: 'Boss kill s',
  fullBuild: 'Rank points',
};

function cellOf(cell: ModelCell, start: string): string {
  const key = Object.keys(cell.cells).find((h) => h.startsWith(start));
  if (key === undefined) throw new Error(`The model's cells table has no column "${start}"`);
  return cell.cells[key]!;
}

/** The model's reading of a measure for a rider on the level. The opening minute's rows are the no-upgrades rider's and are given for all three. */
export function modelReading(model: ModelOutput, measure: Measure, rider: RiderName, level: LevelFacts): ModelReading {
  const file = MODEL_OUTPUT_FILE;
  if (model.cells === null) return { value: null, text: NO_CELL, seeds: null, file, line: model.cellsLine };
  const cell = model.cells[rider];
  if (measure === 'firstCardS') {
    if (!model.opening) return { value: null, text: 'not printed', seeds: null, file, line: cell.line };
    return { value: model.opening.value.firstCardS, text: `${model.opening.value.firstCardS} s`, seeds: model.opening.value.seeds, file, line: model.opening.line };
  }
  if (measure === 'firstChestS') {
    if (!model.firstChest || !model.opening) return { value: null, text: 'not printed', seeds: null, file, line: cell.line };
    return { value: model.firstChest.value.medianS, text: `${model.firstChest.value.medianS} s`, seeds: model.opening.value.seeds, file, line: model.firstChest.line };
  }
  const text = cellOf(cell, MODEL_COLUMN[measure]!);
  if (measure === 'bossMiddleS' || measure === 'bossLastS' || measure === 'lordS') {
    // The column lists the fights in order; a level's last fight is the last it has (a lord's level's is the lord's), its first the middle boss (map 5.3).
    const parts = text.split(',').map((p) => p.trim());
    const own = parts[measure === 'bossMiddleS' ? 0 : level.fights - 1] ?? '-';
    return { value: num(own), text: own === '-' ? '-' : `${own} s`, seeds: cell.seeds, file, line: cell.line };
  }
  return { value: num(text), text, seeds: cell.seeds, file, line: cell.line };
}

/** The gold the model prints for a rider on the level: banked on a clear and on a defeat (null where it prints a dash). */
export function modelGold(model: ModelOutput, rider: RiderName): { clear: number | null; defeat: number | null; line: number; seeds: number | null } {
  if (model.cells === null) return { clear: null, defeat: null, line: model.cellsLine, seeds: null };
  const cell = model.cells[rider];
  return { clear: num(cellOf(cell, 'Gold on clear')), defeat: num(cellOf(cell, 'Gold on defeat')), line: cell.line, seeds: cell.seeds };
}

// ---------------------------------------------------------------------------------------------------
// The plan's levers ("Targets met or not", BALANCE.md section 10)

/** The words by which a row of "Targets met or not" names a measure and a rider. */
const VERDICT_MEASURE: Record<Measure, RegExp> = {
  clearRate: /clear rate|Level 1 of a land|Land 1 level 1/i,
  lostPerMin: /health lost/i,
  worstMinute: /worst minute/i,
  firstEvolutionMin: /first evolution/i,
  cards: /\bcards\b/i,
  chests: /\bchests\b/i,
  bossMiddleS: /middle boss/i,
  bossLastS: /last boss/i,
  lordS: /lord kill time/i,
  firstCardS: /first card/i,
  firstChestS: /first chest/i,
  fullBuild: /full build/i,
};
const VERDICT_RIDER: Record<RiderName, RegExp> = { none: /no[- ]upgrades/i, expected: /expected/i, all: /all[- ]upgrades/i };

/**
 * PICK (game-plan/BALANCE.md, "Targets met or not", is prose and no table of levers): the settings the plan names as levers for a measure and a rider are the names in backticks of the verdict cell
 * of the row of "Targets met or not" that speaks of them. A lever the plan ties to another land ("(land 8)") is
 * left out. A row that names no rider is read for the expected rider (the plan tuned for him alone, LR93).
 */
export function readLevers(balanceText: string, measure: Measure, rider: RiderName, level: LevelFacts): Cited<string[]> | null {
  const table = tableWith(balanceText, BALANCE_FILE, 'Target', 'Result', 'Met or not');
  const anyRider = (name: string) => RIDER_NAMES.some((r) => VERDICT_RIDER[r].test(name));
  const rows = table.rows.filter((r) => VERDICT_MEASURE[measure].test(r.cells[0]!));
  const row = rows.find((r) => VERDICT_RIDER[rider].test(r.cells[0]!)) ?? (rider === 'expected' ? rows.find((r) => !anyRider(r.cells[0]!)) : undefined);
  if (!row) return null;
  const verdict = row.cells[2] ?? '';
  const levers: string[] = [];
  for (const m of verdict.matchAll(/`(\w+)`(?: \(land (\d+)[^)]*\))?/g)) {
    if (m[2] !== undefined && Number(m[2]) !== level.land) continue;
    if (!levers.includes(m[1]!)) levers.push(m[1]!);
  }
  return { value: levers, file: BALANCE_FILE, line: row.line };
}

// ---------------------------------------------------------------------------------------------------
// The model's score of a card (balance_model.py, Build.score)

/** The model's fixed score of an offer (map 5.2): new weapons first up to a count, then ranks, recipe relics before other relics. */
export interface CardScore {
  /** A rank of a carried weapon: this plus its rank now, and this more when its recipe relic is carried. */
  weaponRankBase: number;
  weaponRankRecipeBonus: number;
  /** A new weapon: `newWeaponEarly` while fewer than `newWeaponUntil` weapons are carried, else `newWeaponLate`. */
  newWeaponEarly: number;
  newWeaponUntil: number;
  newWeaponLate: number;
  /** A new relic: the recipe relic of a carried weapon, or another. */
  newRelicRecipe: number;
  newRelicOther: number;
  /** A rank of a carried relic. */
  relicRank: number;
}

/** The score read from the model's code, with the line of `def score`. */
export function readCardScore(modelText: string): Cited<CardScore> {
  const lines = modelText.split('\n');
  const start = lines.findIndex((l) => /^\s+def score\(self, o\):/.test(l));
  if (start < 0) throw new Error(`${MODEL_FILE}: no "def score(self, o)"`);
  let end = start + 1;
  while (end < lines.length && !/^\s+def /.test(lines[end]!)) end++;
  const body = lines.slice(start, end).join('\n');
  const need = (re: RegExp): RegExpExecArray => {
    const m = re.exec(body);
    if (!m) throw new Error(`${MODEL_FILE} l.${start + 1}: the score has no part ${re}`);
    return m;
  };
  const rank = need(/if t == "wr":[\s\S]*?s = (\d+) \+ w\[1\][\s\S]*?s \+= (\d+)/);
  const fresh = need(/if t == "wn":\s*return (\d+) if len\(self\.weapons\) < (\d+) else (\d+)/);
  const relic = need(/if t == "rn":\s*return (\d+) if i in rec else (\d+)/);
  const relicRank = need(/if t == "rr":\s*return (\d+)/);
  return {
    value: {
      weaponRankBase: Number(rank[1]), weaponRankRecipeBonus: Number(rank[2]),
      newWeaponEarly: Number(fresh[1]), newWeaponUntil: Number(fresh[2]), newWeaponLate: Number(fresh[3]),
      newRelicRecipe: Number(relic[1]), newRelicOther: Number(relic[2]), relicRank: Number(relicRank[1]),
    },
    file: MODEL_FILE,
    line: start + 1,
  };
}

/** How many seeds the model plays a cell with, and from which seed (balance_model.py, `def cell`). */
export function readModelSeeds(modelText: string): Cited<{ seeds: number; from: number }> {
  const found = lineOf(modelText, /^def cell\(.*\bn=(\d+), seed0=(\d+)/, MODEL_FILE);
  return { value: { seeds: Number(found.match[1]), from: Number(found.match[2]) }, file: MODEL_FILE, line: found.line };
}

// ---------------------------------------------------------------------------------------------------
// The expected rider's campaign: the order he buys ranks in, and how long a level is ridden again

/**
 * The order the model's expected rider buys his ranks in (balance_model.py, UPGRADE_BUY_ORDER: one rank of each
 * kind in turn, `ranks_from_total`), as the data's ids of the kinds (the settings up_<kind>).
 */
export function readBuyOrder(modelText: string): Cited<string[]> {
  const lines = modelText.split('\n');
  const start = lines.findIndex((l) => /^UPGRADE_BUY_ORDER = \[/.test(l));
  if (start < 0) throw new Error(`${MODEL_FILE}: no "UPGRADE_BUY_ORDER = ["`);
  let end = start;
  while (end < lines.length && !lines[end]!.includes(']')) end++;
  const kinds = [...lines.slice(start, end + 1).join(' ').matchAll(/"(\w+)"/g)].map((m) => `up_${m[1]}`);
  if (kinds.length === 0 || new Set(kinds).size !== kinds.length) throw new Error(`${MODEL_FILE} l.${start + 1}: the buy order names no kind, or one twice`);
  return { value: kinds, file: MODEL_FILE, line: start + 1 };
}

/** The two bounds of the model's campaign (balance_model.py, `def campaign`). */
export interface CampaignRule {
  /** A level is ridden again while more than this share of the riders is still stuck on it. */
  stuckShare: number;
  /** And never more often than this. */
  maxAttempts: number;
}

/** The bounds of the model's campaign: "while mass > S and k < max_attempts", and the max_attempts of its `def`. */
export function readCampaignRule(modelText: string): Cited<CampaignRule> {
  const def = lineOf(modelText, /^def campaign\(.*\bmax_attempts=(\d+)/, MODEL_FILE);
  const loop = lineOf(modelText, /^\s+while mass > (\d+(?:\.\d+)?) and k < max_attempts:/, MODEL_FILE);
  return { value: { stuckShare: Number(loop.match[1]), maxAttempts: Number(def.match[1]) }, file: MODEL_FILE, line: loop.line };
}

/** The model's campaign row of a land (balance_model_output.txt, "Campaign, expected rider"). */
export interface ModelCampaign {
  /** The seeds of each attempt of the model's campaign. */
  seeds: number;
  ranksOnArrival: number;
  /** The first-attempt clear rate in %, by the header of its column: L1 and on, and Lord. */
  firstAttemptPct: Record<string, number>;
  goldByLandEnd: number;
}

/** The header of the lord's column in the model's campaign table. */
export const MODEL_LORD_COLUMN = 'Lord';
/** The header of a level's column in the model's campaign table: L<level>, and Lord for the lord's level. */
export const modelLevelColumn = (level: LevelFacts): string => (level.lord ? MODEL_LORD_COLUMN : `L${level.level}`);

/** The model's campaign row of a land, from an output of the model. */
export function readModelCampaign(text: string, file: string, land: number): Cited<ModelCampaign> {
  const table = tableWith(text, file, 'Land', 'Ranks on arrival', MODEL_LORD_COLUMN, 'Gold banked by land end');
  const seeds = /(\d+) seeds per attempt/.exec(text.split('\n')[table.headerLine - 2] ?? '');
  if (!seeds) throw new Error(`${file} l.${table.headerLine - 1}: the line above the campaign table names no seed count`);
  const row = table.rows.find((r) => Number(r.cells[column(table, file, 'Land')]) === land);
  if (!row) throw new Error(`${file} l.${table.headerLine}: the campaign table has no row for land ${land}`);
  const whole = (name: string): number => {
    const n = Number((row.cells[column(table, file, name)] ?? '').replace(/,/g, ''));
    if (!Number.isFinite(n)) throw new Error(`${file} l.${row.line}: the cell "${name}" is no number`);
    return n;
  };
  const firstAttemptPct: Record<string, number> = {};
  table.header.forEach((h, i) => {
    if (/^L\d+$/.test(h) || h === MODEL_LORD_COLUMN) firstAttemptPct[h] = Number(row.cells[i]);
  });
  return { value: { seeds: Number(seeds[1]), ranksOnArrival: whole('Ranks on arrival'), firstAttemptPct, goldByLandEnd: whole('Gold banked by land end') }, file, line: row.line };
}

/** The gold the expected rider comes into a land with, and where it is read. */
export interface LandArrival {
  banked: number;
  /** The land whose end the gold is of: null at the first land of the data, which is come to with nothing. */
  after: number | null;
  file: string;
  line: number;
}

/**
 * The gold the expected rider has banked when he comes to the first level of a land, from an output of the model.
 * PICK (game-plan/BALANCE.md l.39, "the model plays the 80 levels in order and, before every attempt, spends 75%
 * of all gold earned so far on upgrades", makes the expected rider the rider of the model's campaign; no line
 * says with what gold a land ridden without the lands before it is come to): it is the gold the model's
 * campaign has banked by the end of the land before ("Gold banked by land end" of its campaign table), the one
 * gold on arrival the model prints, until the riders' own campaign of the lands before is ridden. Its share
 * buys the count the same table prints as "Ranks on arrival" (tests/bots/arrival.test.ts). To undo: give
 * `banked: 0, after: null` for every land.
 */
export function readLandArrival(text: string, file: string, lands: readonly number[], land: number): LandArrival {
  const at = lands.indexOf(land);
  if (at < 0) throw new Error(`The data holds no land ${land}: it holds ${lands.join(', ')}`);
  if (at === 0) return { banked: 0, after: null, file, line: 0 };
  const after = lands[at - 1]!;
  const before = readModelCampaign(text, file, after);
  return { banked: before.value.goldByLandEnd, after, file, line: before.line };
}

// ---------------------------------------------------------------------------------------------------
// The recipes: which relic opens which weapon's evolution

export const SYSTEMS_FILE = 'game-plan/GAME-PLAN-systems.md';
export const BUILD_FILE = 'game-plan/BALANCE-build.md';

/**
 * The recipe relic of each weapon, by data ids: the weapons table of GAME-PLAN-systems.md, section 4 (its
 * columns Weapon and Relic, by shown names), the relics table of BALANCE-build.md (the setting name is the
 * relic's data id) and the shown names of the catalogue (the Base ID is the weapon's data id).
 */
export function readRecipes(systemsText: string, buildText: string, weaponIdByName: Record<string, string>): Cited<Record<string, string>> {
  const weapons = tableWith(systemsText, SYSTEMS_FILE, 'Weapon', 'Relic', 'Evolved form');
  const relics = tableWith(buildText, BUILD_FILE, 'Setting / relic', 'Rank 1');
  const relicIdByName: Record<string, string> = {};
  for (const row of relics.rows) {
    const m = /^`(\w+)` \/ (.+)$/.exec(row.cells[0]!);
    if (m) relicIdByName[m[2]!.trim()] = m[1]!;
  }
  const w = column(weapons, SYSTEMS_FILE, 'Weapon');
  const r = column(weapons, SYSTEMS_FILE, 'Relic');
  const out: Record<string, string> = {};
  for (const row of weapons.rows) {
    const weapon = weaponIdByName[row.cells[w]!];
    const relic = relicIdByName[row.cells[r]!];
    if (weapon === undefined) throw new Error(`${SYSTEMS_FILE} l.${row.line}: the catalogue has no weapon shown as "${row.cells[w]}"`);
    if (relic === undefined) throw new Error(`${SYSTEMS_FILE} l.${row.line}: ${BUILD_FILE} has no relic shown as "${row.cells[r]}"`);
    out[weapon] = relic;
  }
  return { value: out, file: SYSTEMS_FILE, line: weapons.headerLine };
}

// ---------------------------------------------------------------------------------------------------
// The window's top HUD strip (work/CAMERA.md: the riders start from the window's view with its hudTop)

export const FEEL_FILE = 'game-plan/BALANCE-feel.md';

/**
 * The top HUD share of the window whose aspect is nearest the one asked for, from the plan's table of device
 * shapes (BALANCE-feel.md, the columns Aspect and Top HUD share), as a share of the height.
 * The riders do not ride this share: the command rides the window as the app sends it, the block composed
 * with the boss's bar, from src/ui/hud-top.ts hudTopShareOf (bots/run.mjs hands it in; the manager's ruling of
 * Dec 2, 2026, 9:16 PM MT, work/CAMERA.md, last section). The plan's share is read to be printed beside it in
 * the table's head, and it stands for the strip only where the command is called without that function (a
 * test on the doubles).
 */
export function readTopHudShare(feelText: string, aspect: number): Cited<number> {
  const table = tableWith(feelText, FEEL_FILE, 'Device shape', 'Aspect', 'Top HUD share');
  const a = column(table, FEEL_FILE, 'Aspect');
  const h = column(table, FEEL_FILE, 'Top HUD share');
  let best: { line: number; share: number; off: number } | null = null;
  for (const row of table.rows) {
    const at = Number(row.cells[a]);
    const pct = /^(\d+(?:\.\d+)?)%$/.exec(row.cells[h] ?? '');
    if (!Number.isFinite(at) || !pct) throw new Error(`${FEEL_FILE} l.${row.line}: the row gives no aspect or no top HUD share`);
    const off = Math.abs(at - aspect);
    if (best === null || off < best.off) best = { line: row.line, share: Number(pct[1]) / 100, off };
  }
  if (best === null) throw new Error(`${FEEL_FILE} l.${table.headerLine}: the table of device shapes has no row`);
  return { value: best.share, file: FEEL_FILE, line: best.line };
}

// ---------------------------------------------------------------------------------------------------
// The share of the gems the model's rider collects

/**
 * The model's base pickup share: the share of the gems a rider with no upgrades collects (balance_model.py,
 * BASE_PICKUP_SHARE; BALANCE.md, the row "Base pickup share (model only)"). `planLine` is the row of BALANCE.md,
 * which must say the same number.
 */
export function readPickupShare(modelText: string, balanceText: string): Cited<number> & { planLine: number } {
  const found = lineOf(modelText, /\bBASE_PICKUP_SHARE=(\d+(?:\.\d+)?)/, MODEL_FILE);
  const row = lineOf(balanceText, /^\|\s*Base pickup share[^|]*\|\s*(\d+(?:\.\d+)?)%/, BALANCE_FILE);
  const value = Number(found.match[1]);
  if (Math.round(value * 100) !== Math.round(Number(row.match[1]))) throw new Error(`${MODEL_FILE} l.${found.line} says ${value} and ${BALANCE_FILE} l.${row.line} says ${row.match[1]}%`);
  return { value, file: MODEL_FILE, line: found.line, planLine: row.line };
}
