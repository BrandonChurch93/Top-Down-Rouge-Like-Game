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
// THE ENDING (OWED O2600; l.89, F6: "On the first Dawn Archon clear, Next plays the Gryphon reveal, the ending
// and credits, then opens the fully open World Map"; "Lord replays go straight to the World Map without
// awarding the mount or auto-playing the ending again"). The lord whose first fall is followed by the ending
// is the one who opens no land: every other lord's first fall "opens the revealed land" (F6), and the data
// gives the last lord none to open (src/sim/boss/lords/numbers.ts, `lordSection`: `opensLand` null). So his
// first Clear is owed with its ending, and the road that shows it is the core's (src/app/core.ts, `ending`).
//
// THE RECORDS (OWED O2012, the app's half; `recordsOf` below): the level's Longest survived and the land's best
// lord fight, written in the same commit as the receipt on every route that ends a ride.
//
// NOT DONE here, each owed with the screens that show it: the other tallies (the Bestiary's counts, the
// deeds), the doors of Main earned, the NEW badge of a mount won (`fresh`: no screen takes a mount out of it
// yet).
import type { RunEnd, SimData, State } from '../sim/contract/index';
import { receiptOf } from '../sim/field/index';
import { landCode } from './save/index';
import type { Account, Json, Settlement } from './save/index';

/** The route of a level won, as the rules name it (src/sim/contract/types.ts, EndRoute). */
export const CLEAR: RunEnd['route'] = 'clear';

/** The settlement of an ended ride. `state` is the rules' state at the end (its `run.end` is the report). */
export function settlementOf(state: State, end: RunEnd): Settlement {
  const start = state.meta.start;
  const land = landCode(state.meta.level.land);
  const level = state.meta.level.level;
  const won = lordWon(state, end);
  const ending = endingOwed(state, end);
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
          if ((won.mount !== '' || won.land !== '' || ending) && !draft.pending.some((e) => e.run_id === receipt.run_id)) draft.pending.push({ run_id: receipt.run_id, mount: won.mount, land: won.land, ending });
        },
      }
      : {}),
  };
}

/** The route of a ride saved and left, as the rules name it: no end of a ride (exact-rules l.112). */
const LEFT: RunEnd['route'] = 'leave';

/**
 * THE RECORDS OF A RIDE'S END (OWED O2012, the app's half; the screens app builder's lot of Dec 10, 2026, 5:17 PM
 * MT; tests/app/records-written.test.ts). What the account keeps of an ended ride beside its receipt, or null
 * where the end writes none:
 *  - `records.longest`, by the level's id: "Longest survived keeps the greater of the saved best and this run's
 *    wave-clock time" (game-plan/GAME-PLAN-exact-rules.md l.99, G4), "on every terminal route" (l.101, G5; the
 *    table of the routes, l.109 to l.115: Clear, Death or Fall, End the run, Restart and Abandon each name G4;
 *    Save and leave, l.112, "no terminal records or grants"). The time is the rules' own word of the end
 *    (src/sim/field/index.ts, Receipt.waveTick: "the wave clock's tick at the end"), which stands still through
 *    a boss's warning and his fight (SCREENS-menus.md l.487: `Longest survived 15:00` beside "16:48 total").
 *  - `records.lord_best`, by the land's id: "On a terminal loss while inside a formed boss or lord ring ...
 *    Update the level's lord record only if the remaining health share is lower than the saved best, or there
 *    was no previous lord loss. A tie keeps the previous record" (l.105, G7; l.231, J25: 40%, then 22%, "the
 *    map's best becomes 22%"; then 37%, "the map record stays 22%"). The fight a loss ended in is the rules'
 *    own word too (Receipt.fight: null on Clear and outside a formed ring); the lord's is the fight whose row
 *    of the level is the lord's.
 * PICKS, each where the plan says no more, each with its undo:
 *  (a) The plan gives the stored figures no unit. `longest` is kept in the wave clock's own ticks, as the rules
 *      hold it and as the clock's words are made (src/ui/bind.ts `clockText`). To undo: one line, `wave` below.
 *  (b) `lord_best` is kept as the share of his health left, of one whole (remaining over maximum), which is what
 *      a bar's fill reads. To undo: one line, `left` below.
 *  (c) The lord's record is kept under the land's id, as the form holds it (src/app/save/account.ts,
 *      `lord_best` by a land); the plan says "the level's lord record" and a land holds one lord's level.
 *  (d) The records ride BESIDE `settlementOf` (`withRecords`) and not in its `also`: tests/app/save-wiring.test.ts
 *      (not this hand's) holds that the settlement of a ride not won names no `also`. To undo: fold this into
 *      `settlementOf` and turn that line.
 * NOT DONE: a page with no save (its account in memory holds no record of a level, src/ui/binders/g2/account.ts
 * `Kept.records`); the fight's identity and health in the account's receipt (G7), which holds the rules' RunEnd.
 */
export function recordsOf(state: State, end: RunEnd, data: SimData): ((draft: Account) => void) | null {
  if (end.route === LEFT) return null;
  const receipt = receiptOf(state);
  const level = state.meta.start.level;
  const wave = receipt?.waveTick ?? state.clock.wave;
  const land = landCode(state.meta.level.land);
  const fight = receipt?.fight ?? null;
  const lords = fight !== null && data.level(level).fights[fight.fight]?.row.lord === true;
  const left = fight !== null && lords && land !== null && fight.maxHp > 0 ? fight.hp / fight.maxHp : null;
  return (draft) => {
    const longest = draft.records.longest[level];
    if (longest === undefined || wave > longest) draft.records.longest[level] = wave;
    if (left === null || land === null) return;
    const best = draft.records.lord_best[land];
    if (best === undefined || left < best) draft.records.lord_best[land] = left;
  };
}

/** A settlement with the records of its end written in the same commit (l.127, H5: "together"). */
export function withRecords(settlement: Settlement, state: State, end: RunEnd, data: SimData): Settlement {
  const records = recordsOf(state, end, data);
  if (records === null) return settlement;
  return { ...settlement, also: (draft, receipt) => { settlement.also?.(draft, receipt); records(draft); } };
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

/**
 * Whether an end owes the campaign's ending: the first win over the lord who opens no land (l.89, F6; the
 * head of this file). A land the lord names that the data does not hold is no ending: only no land at all is.
 */
export function endingOwed(state: State, end: RunEnd): boolean {
  return lordWon(state, end) !== null && state.stats.lordKilled?.opensLand === null;
}
