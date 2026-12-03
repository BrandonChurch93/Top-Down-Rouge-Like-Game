// What a ride's end hands the save for its one receipt (game-plan/GAME-PLAN-exact-rules.md l.127, H5:
// "Commit the receipt, wallet, tallies, result, unlocks and active-run removal together"). The rules say
// how the ride ended and what it banked; the level and the mount ridden are the saved ride's own (H5:
// "`mount_used_id` from the saved ride, never the profile's current equipment").
//
// NOT DONE here, each owed with the screens that show it: the tallies (the Bestiary's counts, the records,
// the deeds), the doors of Main earned, a mount awarded and the earned presentations of a lord's level.
import type { RunEnd, State } from '../sim/contract/index';
import { landCode } from './save/index';
import type { Json, Settlement } from './save/index';

/** The route of a level won, as the rules name it (src/sim/contract/types.ts, EndRoute). */
export const CLEAR: RunEnd['route'] = 'clear';

/** The settlement of an ended ride. `state` is the rules' state at the end (its `run.end` is the report). */
export function settlementOf(state: State, end: RunEnd): Settlement {
  const start = state.meta.start;
  const land = landCode(state.meta.level.land);
  const level = state.meta.level.level;
  return {
    level: String(start.level),
    route: end.route,
    gold: end.bankedGold,
    mountUsedId: start.loadout.mount,
    end: structuredClone(end) as unknown as Json,
    // A level won is a level cleared, once (the save refuses a level named twice).
    ...(end.route === CLEAR && land !== null
      ? { also: (draft) => { const done = draft.clears[land] ?? []; if (!done.includes(level)) draft.clears[land] = [...done, level].sort((a, b) => a - b); } }
      : {}),
  };
}
