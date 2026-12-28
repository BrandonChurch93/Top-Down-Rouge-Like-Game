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
// THE TALLIES (OWED O354; l.99, G4; l.101, G5: "Record actual kills, Bestiary, Longest survived ... on every
// terminal route"; l.224, J18: "Both record the wave time, true kills"; l.127, H5: committed with the receipt).
//  - LONGEST SURVIVED (G4: "keeps the greater of the saved best and this run's wave-clock time"): the level's
//    record rises where the ride's wave clock is past it; a tie keeps what stood. PICK, THE UNIT (the plan says
//    "time" and names no unit; the save takes any amount, src/app/save/account.ts): SECONDS of the wave clock,
//    the rules' ticks over the step rate, so that the record means the same in a build whose step rate is
//    another. The other reading (the rules' ticks, whole) would move with the rate. A ride that survived no
//    time writes none. Kept on a Clear too (G5, "every terminal route"); that the map shows Cleared in its
//    place after the first clear is the map's (G4).
//  - THE BESTIARY (G4: "Enemy types recorded in the Bestiary add one slain count per true kill"; "Boss helper
//    deaths count ... not lifetime kills, Bestiary"; "a Runner escape increments ... not its slain count"): the true kills by
//    body. The rules' state holds no kill by body (src/sim/contract/types.ts, `Stats`), so the page counts them
//    from the events as they are told (src/app/core.ts, `slay`) and hands the count here (the save's `RideTallies`,
//    which rides in the ride's record so that a ride taken up again keeps it: src/app/save/run-save.ts); a
//    body the Bestiary does not record is counted nowhere.
//
//  - THE LORD'S BEST OF A LOST FIGHT (l.105, G7: "Update the level's lord record only if the remaining health
//    share is lower than the saved best, or there was no previous lord loss. A tie keeps the previous record";
//    "Nothing is paid for this fight record"): the fight of the loss is the rules' (src/sim/field/index.ts,
//    `Receipt.fight`: a loss inside a formed ring, never a Clear, never the warning), so a ride saved inside
//    the ring and abandoned has it too (G6; the "paused checkpoint" of G7). It is a lord's where the level's
//    row says so of that fight. The save keeps it by LAND (src/app/save/account.ts, `records.lord_best`: a
//    land has one lord, on one level).
//    PICK (the plan says "remaining health share" and no unit): the record is the SHARE, the health left over
//    the health whole, from 0 to 1, as the receipt's own bar reads it (src/ui/binders/results.ts). To undo:
//    one line here and the map's reader.
//
// THE DEEDS' PROGRESS AND THEIR GRANTS (OWED O2722; l.101, G5) are laid last, by src/app/deeds.ts, on the
// account as the lines below leave it, and the ride's EVIDENCE for the deeds that count over all rides (the
// forms made, the rises) is handed to the save for the receipt.
//
// The NEW mark of a mount
// won is written here (`fresh`); no screen shows it on a mount or takes it out yet (the Stable's, its binder's
// owner's). The doors of Main earned are the core's (`earnDoors`).
import { buildData, stepHz } from '../sim/contract/index';
import type { RunEnd, State } from '../sim/contract/index';
import { receiptOf } from '../sim/field/index';
import { CLEAR, layDeeds } from './deeds';
import { knownIds, landCode } from './save/index';
import type { Account, Json, Receipt, RideTallies, Settlement } from './save/index';

/** The route of a level won, as the rules name it (its one home is src/app/deeds.ts, whose receipts read it too). */
export { CLEAR };

/**
 * The settlement of an ended ride. `state` is the rules' state at the end (its `run.end` is the report);
 * `tallies` what the page counted of the ride, none where it counted nothing.
 */
export function settlementOf(state: State, end: RunEnd, tallies?: RideTallies): Settlement {
  const start = state.meta.start;
  const land = landCode(state.meta.level.land);
  const level = state.meta.level.level;
  const won = lordWon(state, end);
  const ending = endingOwed(state, end);
  const lost = lordLost(state);
  /** The tallies, the clear, the mount won and the presentation owed. */
  const lay = (draft: Account, receipt: Receipt): void => {
    // The tallies, on every terminal route (G5).
    const name = String(start.level), survived = state.clock.wave / stepHz();
    if (knownIds().levels.has(name) && survived > (draft.records.longest[name] ?? 0)) draft.records.longest[name] = survived;
    for (const [body, count] of Object.entries(tallies?.slain ?? {})) {
      if (knownIds().bestiary.has(body) && count > 0) draft.records.bestiary[body] = (draft.records.bestiary[body] ?? 0) + count;
    }
    for (const [body, count] of Object.entries(tallies?.escaped ?? {})) {
      if (!knownIds().bestiary.has(body) || count <= 0) continue;
      const escaped = draft.records.escaped ??= {};
      escaped[body] = (escaped[body] ?? 0) + count;
    }
    // The lord's best of a lost fight: the lesser share alone, a tie keeps (G7).
    if (lost !== null && land !== null && knownIds().lands.has(land) && lost < (draft.records.lord_best[land] ?? Infinity)) draft.records.lord_best[land] = lost;
    // A level won is a level cleared, once (the save refuses a level named twice).
    if (end.route !== CLEAR || land === null) return;
    const done = draft.clears[land] ?? [];
    if (!done.includes(level)) draft.clears[land] = [...done, level].sort((a, b) => a - b);
    if (won === null) return;
    // A mount won is NEW from the win (LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it); one the profile
    // holds is not won again (l.89, F6), so its mark, once taken out by the screen that showed it, stays out.
    if (won.mount !== '' && !draft.unlocks.mounts.includes(won.mount)) {
      draft.unlocks.mounts.push(won.mount);
      if (!draft.fresh.includes(won.mount)) draft.fresh.push(won.mount);
    }
    // Owed at the end of the list: the save keeps it oldest first (F6: "If several are deferred, show the oldest first").
    if ((won.mount !== '' || won.land !== '' || ending) && !draft.pending.some((e) => e.run_id === receipt.run_id)) draft.pending.push({ run_id: receipt.run_id, mount: won.mount, land: won.land, ending });
  };
  // The ride's every true kill (G4); a count of before that key holds the kills by body alone, and they stand for it.
  const kills = tallies?.kills ?? Object.values(tallies?.slain ?? {}).reduce((sum, count) => sum + count, 0);
  // Voluntary losses have no result page. Keep the field's exact G7 snapshot
  // in the receipt before the paused ride is discarded or restarted.
  const showsResult = end.route === CLEAR || end.route === 'death';
  const fight = showsResult ? null : receiptOf(state)?.fight;
  return {
    level: String(start.level),
    route: end.route,
    showsResult,
    gold: end.bankedGold,
    mountUsedId: start.loadout.mount,
    end: structuredClone(fight ? { ...end, fight } : end) as unknown as Json,
    ...(won !== null && won.mount !== '' ? { mountAwardedId: won.mount } : {}),
    // The ride's evidence for the deeds that count over all rides, on every route (catalogue l.156); a ride with none says so.
    evidence: { evolved: [...(tallies?.evolved ?? [])], fused: [...(tallies?.fused ?? [])], rises: state.stats.rises ?? 0 },
    also: (draft, receipt) => {
      lay(draft, receipt);
      // The deeds last: they read the tallies, the clears and the receipts as this settlement leaves them (G5).
      layDeeds(draft, { state, won: end.route === CLEAR, kills });
    },
  };
}

let data: ReturnType<typeof buildData> | null = null;

/**
 * The share of a lord's health left where the ride was lost inside his ring (l.105, G7; the head of this file);
 * null where the rules name no fight of the loss, or the fight is no lord's by the level's row.
 */
export function lordLost(state: State): number | null {
  const fight = receiptOf(state)?.fight ?? null;
  if (fight === null || !(fight.maxHp > 0)) return null;
  data ??= buildData();
  if (data.level(state.meta.start.level).fights[fight.fight]?.row.lord !== true) return null;
  return fight.hp / fight.maxHp;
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
