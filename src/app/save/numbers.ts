// The one small reader of the save's settings: every one by its name from src/data, and it throws when a
// name is missing. Nothing of them is typed here. The data agent's job DATA1 brings the names that
// src/data lacks today (the two schema versions and the wallet's bound); until they land, the game's own
// call throws and names the missing setting, and the tests give this same reader the data with those
// names read from the plan's lines (tests/app/save/kit.ts).
import { settings } from '../../data/index';
import type { Setting } from '../../data/index';
import type { Json } from './json';

/** The names read, in one place. */
export const SAVE_SETTING_NAMES = {
  /** game-plan/GAME-PLAN-settings.md l.333. */
  accountVersion: 'account_schema_version',
  /** The same line. */
  runVersion: 'run_schema_version',
  /** The same file, l.332: the wrapper of the export code. */
  codeFormat: 'export_code_format',
  // PICK (game-plan/GAME-PLAN-exact-rules.md l.137, H10: the wallet's bound, which the plan gives no setting
  // name): the name asked of the data agent. If DATA1 lands it under another name, this one line changes.
  walletMax: 'wallet_gold_max',
  /** kit/addenda/012-sizes-and-lengths.md, The settings and rule 5: how long a Take over waits for the old tab. */
  takeOverReply: 'take_over_reply_s',
} as const;

/** An older account made into the next version's (exact-rules l.135, H9: "in order"). Keyed by the version it reads. */
export type Migrator = (old: { [key: string]: Json }) => { [key: string]: Json };

export interface SaveRules {
  /** The version this build writes and reads for the account, and for a saved run. */
  accountVersion: number;
  runVersion: number;
  /** The wallet stops here (exact-rules H10). */
  walletMax: number;
  /**
   * The seconds a Take over waits for the old tab before it takes the claim from it (addendum 012, rule 5);
   * null on a data set that does not hold the name: a Take over then waits for the claim itself.
   */
  takeOverReplyS: number | null;
  /** The export code's first part and the mark between its parts, from `export_code_format`. */
  codePrefix: string;
  codeMark: string;
  /** The migrators of the account and of the run's wrapper, by the version each reads. The first build has none. */
  accountMigrators: Record<number, Migrator>;
  runMigrators: Record<number, Migrator>;
}

type Source = Record<string, Setting | undefined>;

function need(source: Source, name: string): Setting {
  const s = source[name];
  if (s === undefined) throw new Error(`The save reads the setting ${name}, and src/data/settings.json does not hold it.`);
  return s;
}

function wholeNumber(source: Source, name: string): number {
  const s = need(source, name);
  if (typeof s.value !== 'number' || !Number.isInteger(s.value) || s.value < 0) {
    throw new Error(`The save reads ${name} as a whole number, and src/data/settings.json holds "${String(s.raw)}".`);
  }
  return s.value;
}

/**
 * A time in seconds, or null when the data does not hold the name.
 * PICK (addendum 012, rule 5, names `take_over_reply_s`; the data's set that holds it is not on main yet,
 * the lead's mail of Dec 3, 2026, 9:30 AM MT): a missing name is no fault here, and ./claim then waits as
 * it did before the addendum. A name that is held and is no time is a fault, as every other setting.
 * To undo when the data holds it: `need` in place of the first line.
 */
function secondsOrNull(source: Source, name: string): number | null {
  const s = source[name];
  if (s === undefined) return null;
  if (typeof s.value !== 'number' || !Number.isFinite(s.value) || s.value < 0) {
    throw new Error(`The save reads ${name} as a time in seconds, and src/data/settings.json holds "${String(s.raw)}".`);
  }
  return s.value;
}

/** The wrapper's parts: the plan writes `<prefix><mark><payload><mark><check>`, the two names in angle brackets. */
function wrapper(source: Source): { prefix: string; mark: string } {
  const name = SAVE_SETTING_NAMES.codeFormat;
  const s = need(source, name);
  const raw = typeof s.raw === 'string' ? s.raw.replace(/`/g, '').trim() : '';
  const m = /^([A-Za-z0-9]+)([^A-Za-z0-9<>])<payload>([^A-Za-z0-9<>])<check>$/.exec(raw);
  if (m === null || m[2] !== m[3]) throw new Error(`The save reads ${name} as a prefix, a payload and a check, and src/data/settings.json holds "${raw}".`);
  return { prefix: m[1]!, mark: m[2]! };
}

/** The save's settings from the data (or from a source of the same shape). Throws on the first name missing. */
export function readSaveRules(source: Source = settings as Source): SaveRules {
  const { prefix, mark } = wrapper(source);
  return {
    accountVersion: wholeNumber(source, SAVE_SETTING_NAMES.accountVersion),
    runVersion: wholeNumber(source, SAVE_SETTING_NAMES.runVersion),
    walletMax: wholeNumber(source, SAVE_SETTING_NAMES.walletMax),
    takeOverReplyS: secondsOrNull(source, SAVE_SETTING_NAMES.takeOverReply),
    codePrefix: prefix,
    codeMark: mark,
    accountMigrators: {},
    runMigrators: {},
  };
}
