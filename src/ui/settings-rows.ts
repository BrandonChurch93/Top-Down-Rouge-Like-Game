// The rows of the Settings screen, read from the plan's master table of the player's settings
// (game-plan/GAME-PLAN-settings.md l.26, the table L26: Group, Name on screen, Setting name, Default, Range
// or choices, Unit, ...). A row is a range (a slider: least, most, step), a list of choices in the plan's
// order (a stepper; a flag is the choice of two that a toggle shows), or neither (the tapped row that opens
// the key view, the hidden language row). No number is typed: each is read from the table's own words, and
// the default is the one src/data/settings.json holds.
import { planTable, settings } from '../data/index';
import type { SettingName } from '../data/index';

/** The id of the master table in the plan's file: the line of its header. */
const TABLE = 'L26';
/** The plan's own names of the columns read. */
const COLUMN = { group: 'Group', setting: 'Setting name', choices: 'Range or choices', unit: 'Unit' } as const;
/** The plan's unit of a setting that is on or off. */
const FLAG = 'flag';
/** The plan's form of a range: "0 to 100, step 5", "0.05 to 0.30, step 0.01". */
const RANGE = /^(\d+(?:\.\d+)?) to (\d+(?:\.\d+)?), step (\d+(?:\.\d+)?)$/;
/** One choice as the plan writes it: a word or a number, with or without the plan's code marks. */
const CHOICE = /^`?([\w.]+)`?$/;

interface RowBase { setting: string; group: string; unit: string; default: string | number }
/** A slider. `decimals` is how many the plan writes the step with: the form its value is shown in. */
export interface RangeRow extends RowBase { kind: 'range'; least: number; most: number; step: number; decimals: number }
/** A stepper; `flag` where the two choices are on and off, which a toggle shows. The choices are the plan's own words, in its order. */
export interface ChoiceRow extends RowBase { kind: 'choice'; choices: string[]; flag: boolean }
/** A row that holds no value a control of the list changes. */
export interface OtherRow extends RowBase { kind: 'other' }
export type SettingRow = RangeRow | ChoiceRow | OtherRow;

const bare = (cell: string): string => cell.replace(/`/g, '').trim();
const decimalsOf = (text: string): number => (text.includes('.') ? text.length - text.indexOf('.') - 1 : 0);

function read(): SettingRow[] {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.id === TABLE);
  if (table === undefined) return [];
  const at = (name: string): number => table.header.indexOf(name);
  return table.rows.map((cells): SettingRow => {
    const setting = bare(cells[at(COLUMN.setting)] ?? ''), written = (cells[at(COLUMN.choices)] ?? '').trim();
    const held = settings[setting as SettingName]?.value;
    const base: RowBase = { setting, group: cells[at(COLUMN.group)] ?? '', unit: bare(cells[at(COLUMN.unit)] ?? ''), default: typeof held === 'number' || typeof held === 'string' ? held : '' };
    const range = RANGE.exec(written);
    if (range !== null) return { ...base, kind: 'range', least: Number(range[1]), most: Number(range[2]), step: Number(range[3]), decimals: decimalsOf(range[3]!) };
    const parts = written.split(',').map((p) => CHOICE.exec(p.trim()));
    if (parts.length > 1 && parts.every((p) => p !== null)) return { ...base, kind: 'choice', choices: parts.map((p) => p![1]!), flag: base.unit === FLAG };
    return { ...base, kind: 'other' };
  });
}

let rows: SettingRow[] | null = null;
/** Every row of the plan's table, in its order. */
export function settingRows(): SettingRow[] { return (rows ??= read()); }
export const settingRow = (setting: string): SettingRow | null => settingRows().find((r) => r.setting === setting) ?? null;

/** Whether a value is a choice as the plan writes it: by its words, or by its number (the plan's "0.00" is the value 0). */
export function isChoice(choice: string, value: string | number): boolean {
  return String(value) === choice || (choice !== '' && String(value) !== '' && Number(choice) === Number(value));
}
/** Where a value stands among a row's choices; -1 where it is none of them. */
export const choiceAt = (row: ChoiceRow, value: string | number): number => row.choices.findIndex((c) => isChoice(c, value));
/** A choice as a value of the setting: a number where the plan writes one. */
export const choiceValue = (choice: string): string | number => (Number.isFinite(Number(choice)) ? Number(choice) : choice);
/** A flag's two words, on first: the plan's order of every flag's choices. */
export function flagWords(): [string, string] {
  const flag = settingRows().find((r): r is ChoiceRow => r.kind === 'choice' && r.flag);
  return [flag?.choices[0] ?? '', flag?.choices[1] ?? ''];
}

/** A value of a range on its steps and inside its ends, to the step's decimals. */
export function onStep(row: RangeRow, value: number): number {
  const steps = Math.round((row.most - row.least) / row.step);
  const at = Math.max(0, Math.min(steps, Math.round((value - row.least) / row.step)));
  return Number((row.least + at * row.step).toFixed(row.decimals));
}
/** The share of a range a value stands at, none to all. */
export const shareOf = (row: RangeRow, value: number): number => (onStep(row, value) - row.least) / (row.most - row.least);
/** The value of a range at a share along it. */
export const atShare = (row: RangeRow, along: number): number => onStep(row, row.least + Math.max(0, Math.min(1, along)) * (row.most - row.least));
