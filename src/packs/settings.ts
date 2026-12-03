// Settings with its row RESTORE PURCHASES (game-plan/PACKS.md section 7; the layouts are row LR508's): the
// Save group as it was composed with the row in it, for a family and a Text size, with the row's own state
// laid on it. The composed moments stand under src/packs/layouts/settings/ (carried by src/packs/carry.mjs),
// so that a build with `packs` off holds none of them (PACKS.md section 2, l.58). The Settings binder lays the
// rest of the screen on what this file returns; nothing here knows a setting or a row of the save.
// It types no measure: every box is a box of a composed file.
import type { PackRestoreRow, PackWhere } from '../app/doorways/pack-pages';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import type { Family } from '../ui/window-rule';
import { hasPackLayout, loadPackLayout } from './layouts';

export const SETTINGS = 'settings';
/** The composed moments of Settings with the row, by what the row shows. */
export const SETTINGS_MOMENT = {
  /** The row takes a press. */
  plain: 'packs_save',
  /** While a restore runs, the row is dimmed and takes no second press. */
  running: 'packs_restore_running',
  /** The answer stands over the row. */
  answer: 'packs_restore_answer',
  /** Opened from Pause: the row is dimmed with IMPORT SAVE CODE and DELETE SAVE, the one reason line under the last of them. */
  fromPause: 'packs_from_pause',
  /** Opened from Pause, where the list is brought to the reason line (composed for the sideways phone alone). */
  reason: 'packs_from_pause_reason',
} as const;
/** The line of the answer in the moment `answer`, by its name in the composed files. */
const ANSWER_LINE = 'line restore_answer';

export interface SettingsRowState {
  where: PackWhere;
  row: PackRestoreRow;
  /** A restore runs. */
  restoring: boolean;
  /** From Pause: the list is brought to the reason line, where a moment of that was composed. */
  reason: boolean;
}

function* each(elements: LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { yield el; if (el.children) yield* each(el.children); }
}
/** The row in a file: the one element that shows the row's words. */
function rowOf(file: LayoutFile, textKey: string): LayoutElement {
  const rows = [...each(file.elements)].filter((el) => el.text_key === textKey);
  if (rows.length !== 1) throw new Error(`The layout "${file.screen}" holds ${rows.length} elements with the words ${textKey}; one is wanted.`);
  return rows[0]!;
}

/** The composed moment that shows a state of the row. */
export function settingsMoment(state: SettingsRowState, family: Family, textPct: number): string {
  if (state.where.fromPause) {
    return state.reason && hasPackLayout(SETTINGS, SETTINGS_MOMENT.reason, family, textPct) ? SETTINGS_MOMENT.reason : SETTINGS_MOMENT.fromPause;
  }
  if (state.restoring) return SETTINGS_MOMENT.running;
  return state.row.answer !== null ? SETTINGS_MOMENT.answer : SETTINGS_MOMENT.plain;
}

/**
 * Settings' Save group with the row, for a family and a Text size. The row's control is its own text key, as
 * Main's fourth door's is. A row that is dimmed where no moment was composed for it (the read-only second
 * tab) is drawn as the composed row of the moment opened from Pause is: with that row's part and state.
 * PICK (PACKS.md l.186, "In the read-only second tab the row is dimmed with the others that act"; no moment
 * `packs_` was composed for that tab): the dimmed row of `packs_from_pause` is the row's one dimmed look.
 */
export async function bindSettings(state: SettingsRowState, family: Family, textPct: number): Promise<LayoutFile> {
  const moment = settingsMoment(state, family, textPct);
  const file = structuredClone(await loadPackLayout(SETTINGS, moment, family, textPct));
  const row = rowOf(file, state.row.textKey);
  row.control = state.row.textKey;
  if (state.row.dim && row.state === undefined) {
    const dimmed = rowOf(await loadPackLayout(SETTINGS, SETTINGS_MOMENT.fromPause, family, textPct), state.row.textKey);
    if (dimmed.part !== undefined) row.part = dimmed.part;
    if (dimmed.state !== undefined) row.state = dimmed.state;
    else row.off = true;
  }
  if (moment === SETTINGS_MOMENT.answer) {
    const line = [...each(file.elements)].find((el) => el.name === ANSWER_LINE);
    if (line === undefined) throw new Error(`The layout "${file.screen}" holds no element "${ANSWER_LINE}".`);
    line.text_key = state.row.answer!;
  }
  return file;
}
