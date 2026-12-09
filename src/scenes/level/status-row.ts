// THE ROW OF A BODY'S STATUS MARKS, the scene's words of it (the lead's order of Dec 8, 2026, 8:57 AM MT, the
// keeper's row O2055; the plan: game-plan/GAME-PLAN-systems.md l.182, "Icons sit in a short row above the
// foe and under a boss's bar"). The scene lists ONE item of the kind `status` for a living body that shows
// any of the five (bleed, burn, chill, rot, shock) in Enemy.shown; the marks' painter answers it
// (src/world/marks/status.ts, layStatusRow). model.ts lists it (list, the rows); here is its look.
//
// THE LOOK (the lead's ruling of Dec 8, 2026, 9:20 AM MT: "The look as the words in the row's order with one
// space between, 31 looks: YES"): the body's words of the five in the row's one order, the rules' own
// (src/sim/weapons/frame.ts, ROW_STATUSES: the order of the contract's SHOWN_STATUSES), STATUS_ROW_BETWEEN
// between two of them and nothing before or after. The register finds a look whole (src/world/index.ts,
// lookFor), so a painter names each look of STATUS_ROW_LOOKS it answers; the scene lists no other.
// The other way, one look and the words in a field of their own, needs a field the contract does not hold.
// To undo: one look in the place of statusRowLook's answer, and the words where the contract's keeper lays them.
import type { Enemy, Tick } from '../../sim/contract/index';
import { ROW_STATUSES, statusRow } from '../../sim/weapons/frame';
import type { RowStatus } from '../../sim/weapons/frame';

/** What stands between two words of a row's look. */
export const STATUS_ROW_BETWEEN = ' ';

/** The word of the five whose stacks the row tells (GAME-PLAN-systems.md l.175: "a snowflake with stack pips for Chill"). */
const STACKED = 'chill' satisfies RowStatus;

/**
 * Every look of a row by the set of its words: the bit `i` is the word `i` of ROW_STATUSES. Made once, so
 * that a picture makes no word anew. The first, of no word, is no look.
 */
const LOOKS: readonly string[] = /* @__PURE__ */ (() => {
  const looks: string[] = [];
  // Bound: two to the count of the row's words.
  for (let set = 0; set < 1 << ROW_STATUSES.length; set++) looks.push(ROW_STATUSES.filter((_, i) => (set & (1 << i)) !== 0).join(STATUS_ROW_BETWEEN));
  return looks;
})();

/** Every look a row can have: each set of the five but the empty one. */
export const STATUS_ROW_LOOKS: readonly string[] = /* @__PURE__ */ (() => LOOKS.slice(1))();

/**
 * The look of the row of a body that shows `shown` (Enemy.shown): its words of the five, in the row's order
 * whatever order it shows them in; '' where it shows none of them, and no row is listed.
 */
export function statusRowLook(shown: readonly string[] | undefined): string {
  if (shown === undefined) return '';
  let set = 0;
  for (let i = 0; i < ROW_STATUSES.length; i++) if (shown.includes(ROW_STATUSES[i]!)) set |= 1 << i;
  return LOOKS[set]!;
}

/**
 * The stacks of Chill that stand on a body at the tick of the state drawn, as the rules' reader says them
 * (src/sim/weapons/frame.ts, statusRow: "A READ ALONE: it writes nothing on the body and nothing in the
 * state"); none where the body does not show Chill, and the reader is not asked.
 */
export function statusRowStacks(e: Enemy, now: Tick): number {
  return e.shown !== undefined && e.shown.includes(STACKED) ? statusRow(e, now).chill : 0;
}
