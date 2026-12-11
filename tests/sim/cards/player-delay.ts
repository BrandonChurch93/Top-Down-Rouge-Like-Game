// THE PLAYER'S CARD INPUT DELAY, AS THE TESTS OF FAULT 46 GIVE IT TO THE RULES (row O3146 of work/OWED.md, found
// by floor reader 7; the lead's order cch193 of Dec 11, 2026, 10:27 AM MT: "a new hand, a reroll, a refill and
// a chests choice each open their guard by the players value, at each of the plans four values").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.58, the row `card_input_delay_s` of the player's settings, default
// 0.35, choices "0.00, 0.20, 0.35, 0.50", "Guard delay after a hand opens, rerolls or refills before a card
// commit is accepted"; l.18, "Every setting takes effect immediately without restarting a run";
// game-plan/GAME-PLAN-exact-rules.md l.29, B5: "Each new hand, reroll and refill resets the `card_input_delay_s`
// guard and needs release plus a new press."
//
// No number of the game is typed here: the values are the plan's own row, read from the carried table
// src/data/plan-tables/GAME-PLAN-settings.json, and the default is the one src/data/settings.json holds.
import { settingNumber } from '../../../src/data/index';
import type { InputBody, PlayerOptions } from '../../../src/sim/contract/index';
import { planTable } from './helpers';

/** The setting, by the plan's own name. */
export const SETTING = 'card_input_delay_s';
/** The data's number: what a run that gave none rides on. */
export const BY_DATA = settingNumber(SETTING);

/** The plan's own names of the two columns read (the master table of the player's settings, l.26). */
const COLUMN = { setting: 'Setting name', choices: 'Range or choices' } as const;

/** The values the plan's row lets the player choose, in its order, as numbers of seconds. */
export function planValues(): number[] {
  const table = planTable('GAME-PLAN-settings', (t) => t.header.includes(COLUMN.setting) && t.header.includes(COLUMN.choices));
  const row = table.rows.find((cells) => (cells[table.header.indexOf(COLUMN.setting)] ?? '').replace(/`/g, '').trim() === SETTING);
  if (row === undefined) throw new Error(`The plan's table of settings holds no row ${SETTING}`);
  const values = (row[table.header.indexOf(COLUMN.choices)] ?? '').split(',').map((word) => Number(word.trim()));
  if (values.length === 0 || values.some((v) => !Number.isFinite(v))) throw new Error(`The choices of ${SETTING} are not numbers: ${row.join(' | ')}`);
  return values;
}

/**
 * THE SEAM, the one place of these tests that names the player's number as the rules are given it. The
 * contract holds no key for it on main 567ee9a4 (PlayerOptions of src/sim/contract/types.ts: `reduceMotion`,
 * `quickChests`); the contract's builder adds it with the one reader (his ct102). Until his head stands this
 * key is the test's own word and the cast lets it through; it is turned to his key here, in this line, and the
 * cast goes with it.
 */
const KEY = 'cardInputDelayS';

/** The player's options of a run whose player chose this value: for RunStart.options and for `setOptions`. */
export const chosen = (seconds: number): PlayerOptions => ({ [KEY]: seconds }) as unknown as PlayerOptions;
/** The logged input of a player who changes the value inside a run. */
export const changed = (seconds: number): InputBody => ({ type: 'options', [KEY]: seconds }) as unknown as InputBody;
