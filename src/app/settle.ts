// What a ride's end hands the save for its one receipt (game-plan/GAME-PLAN-exact-rules.md l.127, H5:
// "Commit the receipt, wallet, tallies, result, unlocks and active-run removal together"). The rules say
// how the ride ended and what it banked; the level and the mount ridden are the saved ride's own (H5:
// "`mount_used_id` from the saved ride, never the profile's current equipment").
//
// A lord's level cleared for the first time awards the lord's mount and owes its presentation (l.89, F6: "On
// the first defeat of a lord ... Next plays the mount reveal, then opens the revealed land on the World Map
// with the fog lifting"; l.127, H5: "Any new mount is in a separate `mount_awarded_id` field"; "Save the
// result navigation when earned reveals or the ending remain unseen"). The seam with the save
// (src/app/save/account.ts, `pending`): who adds a Victory adds it at the end; who has shown one takes it out.
//
// NOT DONE here, each owed with the screens that show it: the tallies (the Bestiary's counts, the records,
// the deeds), the doors of Main earned, the ending owed after the last lord (the ending and the credits of
// the finale are on no road yet, and a Victory owed that nothing can show would keep VIEW VICTORY on Main
// for good), the NEW badge of a mount won (`fresh`: no screen takes a mount out of it yet).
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
  const won = lordWon(state, end);
  return {
    level: String(start.level),
    route: end.route,
    gold: end.bankedGold,
    mountUsedId: start.loadout.mount,
    end: structuredClone(end) as unknown as Json,
    ...(won !== null && won.mount !== '' ? { mountAwardedId: won.mount } : {}),
    // A level won is a level cleared, once (the save refuses a level named twice).
    ...(end.route === CLEAR && land !== null
      ? {
        also: (draft, receipt) => {
          const done = draft.clears[land] ?? [];
          if (!done.includes(level)) draft.clears[land] = [...done, level].sort((a, b) => a - b);
          if (won === null) return;
          if (won.mount !== '' && !draft.unlocks.mounts.includes(won.mount)) draft.unlocks.mounts.push(won.mount);
          // Owed at the end of the list: the save keeps it oldest first (F6: "If several are deferred, show the oldest first").
          if ((won.mount !== '' || won.land !== '') && !draft.pending.some((e) => e.run_id === receipt.run_id)) draft.pending.push({ run_id: receipt.run_id, mount: won.mount, land: won.land, ending: false });
        },
      }
      : {}),
  };
}

/**
 * What a lord's first fall earns: his mount and the land he opens, each empty where he gives none; null where
 * the end is no first win over a lord. The lord is the state's (contract 3, B4: `stats.lordKilled`, "Whether it
 * is the first win is the account's"); the first win is the ride's own word of its level, taken from the
 * account when the ride began (`start.clearedBefore`).
 */
export function lordWon(state: State, end: RunEnd): { mount: string; land: string } | null {
  const lord = state.stats.lordKilled;
  if (end.route !== CLEAR || lord === undefined || state.meta.start.clearedBefore) return null;
  return { mount: lord.mount ?? '', land: lord.opensLand === null ? '' : landCode(lord.opensLand) ?? '' };
}
