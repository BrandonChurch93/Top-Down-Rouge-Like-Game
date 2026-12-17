// Which player settings travel with the account and which stay on the device, and what each may hold:
// read from the plan's master settings table as src/data carries it (game-plan/GAME-PLAN-settings.md
// l.24 to l.59, the columns "Setting name", "Default", "Range or choices", "Unit" and "Where saved"). No
// setting, no choice and no bound is typed here.
import { planTable, settingFlag, settings } from '../../data/index';
import type { Setting } from '../../data/index';
import { isObject } from './json';
import type { Json } from './json';

export type SettingValue = boolean | number | string | { [action: string]: Json };

export interface SettingRule {
  name: string;
  /** True for "Account save" (it travels in the export code); false for "Device local" (it never does, l.22). */
  portable: boolean;
  unit: string;
  /** The plan's default, in the form the save holds. */
  initial: SettingValue;
  /**
   * For a setting of choices that stays on the device: the table's own default where a line of
   * pipeline/OVERRIDES.tsv turned the start (the made data marks the setting `overridden`) and the start
   * is another; left out for every other setting. The device's settings in their first form hold this
   * value kept, not chosen
   * (kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-weapons-from-the-first-ride.md, rule 6;
   * ./saves, DEVICE_FORM).
   */
  planned?: number | string;
  /** Whether the save may hold this value. */
  allows(value: unknown): boolean;
}

const COLUMN = { name: 'Setting name', planned: 'Default', choices: 'Range or choices', unit: 'Unit', where: 'Where saved' } as const;
/** The words of the column "Where saved" and of the column "Unit" that this file reads. */
const WHERE_ACCOUNT = 'Account save';
const WHERE_DEVICE = 'Device local';
const UNIT_FLAG = 'flag';
const UNIT_MAP = 'map';
/** A step of the table is met within this share of itself (0.14 + 0.01 is not 0.15 to the last bit). */
const STEP_SLACK = 1e-6;

const NUMBER = '-?\\d+(?:\\.\\d+)?';
const RANGE = new RegExp(`^(${NUMBER}) to (${NUMBER}), step (${NUMBER})$`);
const PLAIN_LIST = new RegExp(`^${NUMBER}(?:, ${NUMBER})*$`);

function fail(name: string, why: string): never {
  throw new Error(`The settings table's row ${name}: ${why}.`);
}

/** A choice as the save holds it: a number where the plan writes one, else the word. */
function choice(text: string): number | string {
  return new RegExp(`^${NUMBER}$`).test(text) ? Number(text) : text;
}

function ruleOf(name: string, choices: string, unit: string, where: string, planned: string): SettingRule {
  const portable = where === WHERE_ACCOUNT ? true : where === WHERE_DEVICE ? false : fail(name, `"${where}" is neither ${WHERE_ACCOUNT} nor ${WHERE_DEVICE}`);
  const setting = (settings as Record<string, Setting | undefined>)[name];
  if (setting === undefined) fail(name, 'src/data/settings.json does not hold the setting');
  const value = setting.value;
  const base = { name, portable, unit };

  // PICK (game-plan/model/check_settings.py l.366, the sample account: `"show_mount_health_bar": true`): a
  // switch of the unit "flag" is held as true or false, as the plan's own sample holds it, not as the
  // words `on` and `off` of the table.
  if (unit === UNIT_FLAG) return { ...base, initial: settingFlag(name as Parameters<typeof settingFlag>[0]), allows: (v) => typeof v === 'boolean' };

  // PICK (GAME-PLAN-settings.md l.55, `key_bindings`, default `defaults`, unit `map`, whose view Section 4
  // owns): the save holds the word of the default, or a map from an action to its keys; the view that
  // edits it checks the keys themselves.
  if (unit === UNIT_MAP) {
    if (typeof value !== 'string') fail(name, 'the default of a map is its word');
    const keysOk = (v: Json): boolean => typeof v === 'string' || (Array.isArray(v) && v.every((k) => typeof k === 'string'));
    return { ...base, initial: value, allows: (v) => v === value || (isObject(v) && Object.values(v).every(keysOk)) };
  }

  const ticked = [...choices.matchAll(/`([^`]+)`/g)].map((m) => choice(m[1]!));
  if (ticked.length > 0) {
    if (!ticked.includes(value as number | string)) fail(name, `the default "${String(value)}" is none of its choices`);
    const was = choice(planned);
    const turned = !portable && setting.overridden === true && was !== value;
    return { ...base, initial: value as number | string, allows: (v) => (typeof v === 'number' || typeof v === 'string') && ticked.includes(v), ...(turned ? { planned: was } : {}) };
  }

  const range = RANGE.exec(choices);
  if (range !== null) {
    const [from, to, step] = [Number(range[1]), Number(range[2]), Number(range[3])];
    const allows = (v: unknown): boolean => {
      if (typeof v !== 'number' || !Number.isFinite(v) || v < from || v > to) return false;
      const steps = (v - from) / step;
      return Math.abs(steps - Math.round(steps)) <= STEP_SLACK;
    };
    if (typeof value !== 'number' || !allows(value)) fail(name, `the default "${String(value)}" is not in its range`);
    return { ...base, initial: value, allows };
  }

  if (PLAIN_LIST.test(choices)) {
    const list = choices.split(', ').map(Number);
    if (typeof value !== 'number' || !list.includes(value)) fail(name, `the default "${String(value)}" is none of its choices`);
    return { ...base, initial: value, allows: (v) => typeof v === 'number' && list.includes(v) };
  }
  return fail(name, `"${choices}" is read neither as choices nor as a range`);
}

let made: SettingRule[] | null = null;

/** Every player setting of the master table, in the table's order. */
export function settingRules(): SettingRule[] {
  if (made !== null) return made;
  const wanted = Object.values(COLUMN);
  const table = planTable('GAME-PLAN-settings').tables.find((t) => wanted.every((c) => t.header.includes(c)));
  if (table === undefined) throw new Error(`The plan's settings file holds no table with the columns ${wanted.join(', ')}.`);
  const at = (c: string): number => table.header.indexOf(c);
  made = table.rows.map((row) => {
    const cell = (c: string): string => (row[at(c)] ?? '').trim();
    return ruleOf(cell(COLUMN.name).replace(/`/g, ''), cell(COLUMN.choices), cell(COLUMN.unit), cell(COLUMN.where), cell(COLUMN.planned));
  });
  return made;
}

/** The settings that travel with the account, or those that stay on the device, each at the plan's default. */
export function initialSettings(portable: boolean): Record<string, SettingValue> {
  const out: Record<string, SettingValue> = {};
  for (const rule of settingRules()) if (rule.portable === portable) out[rule.name] = rule.initial;
  return out;
}

/** Why a map of settings may not be saved; null when it may. Every key is a setting of that place, every value one it allows. */
export function settingsFault(value: unknown, portable: boolean): string | null {
  if (!isObject(value)) return 'settings is not an object';
  const rules = new Map(settingRules().filter((r) => r.portable === portable).map((r) => [r.name, r]));
  for (const [key, v] of Object.entries(value)) {
    const rule = rules.get(key);
    if (rule === undefined) return `the setting ${key} is unknown or does not travel`;
    if (!rule.allows(v)) return `the setting ${key} may not hold ${JSON.stringify(v)}`;
  }
  return null;
}

/** The settings whose value is a map from an action to its keys (the plan's unit `map`; l.55, `key_bindings`). */
export const keyMapRules = (): SettingRule[] => settingRules().filter((rule) => rule.unit === UNIT_MAP);
