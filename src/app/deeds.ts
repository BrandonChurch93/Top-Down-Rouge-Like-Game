// THE DEEDS' PROGRESS AND THEIR GRANTS AT A SETTLEMENT (OWED O2722; game-plan/GAME-PLAN-exact-rules.md l.101,
// G5: "Record actual kills, Bestiary, Longest survived, triggered deed progress and completed achievement
// grants ... on every terminal route"; "Reaching a goal that says Win still requires Clear; choosing Fall, End
// the run, Restart or Abandon cannot grant it"; "Award achievements from committed events only, grant once, and
// never on a preview; at settlement grant their configured rewards separately from the run gold share or
// survival bonuses"). What each deed counts is its row's own "Count test" in the achievements' table
// (game-plan/GAME-PLAN-catalogue.md l.158 to l.168); the table below has one row a deed of the data and can
// have no other (the compiler holds both against src/data/tables.ts), so no deed's name stands here that the
// data does not hold, and a deed the plan adds is a red of the compiler until it has its row.
//
// WHERE: in the settlement's own commit (l.127, H5: "Commit the receipt, wallet, tallies, result, unlocks ...
// together"), after the tallies, the clear and the receipt are laid on the account (src/app/settle.ts), so a
// deed that counts what the account holds reads it as this ride leaves it. A ride settled once is counted once
// (the save pays a run id once: src/app/save/saves.ts, `settle`).
//
// PICKS, each where the plan names no way:
//  1. A COUNT IS KEPT PAST ITS TARGET (catalogue l.156: "cap any displayed count at the target while retaining
//     the underlying tally"); who shows it caps it (src/ui/binders/store.ts, `deedDone`).
//  2. A COUNT HELD IS NEVER LOWERED. Three deeds count what the account itself keeps (the Bestiary's bodies
//     slain, the levels cleared, the mounts of the lords' Clear receipts): each is counted anew from the
//     account, and where the account tells less than the count held (a code may carry such an account) the
//     count held stands.
//  3. ALL SIX ABLAZE reads the build's stages as the ride ended (game-plan/BALANCE-build.md l.212: "Update
//     highest reached count when a transformation is committed; save once under exact rules G5"; "No clear
//     requirement unless the task explicitly says Win"): the rules raise a line's stage and never lower it
//     (src/sim/weapons/recipes.ts, the one writer of `build.mutation`), so the end holds the ride's highest. A
//     line is whole at the last stage its row of the data's table names.
//  4. UNSCATHED is a yes or no (catalogue l.170: "shown as zero or one clear"): the yes is the deed's own target.
//  5. THE GRANT (G5: "completed achievement grants"; the Store reads a deed's thing as owned from the count
//     alone, src/ui/binders/store.ts, `stateOf`): at the settlement where a count first reaches its target the
//     deed's thing joins the account's looks (`unlocks.cosmetics`), once, so the grant is recorded as G5 asks
//     and stands whatever a target is tuned to later; and the THING is NEW by its own id (LEAD-RULINGS.md LR430
//     (1) as LR511 (17)(ae) amends it: "revealed, won or granted"), the id the Store's tile and Main's badge
//     read (store.ts, `isNew`). A count at its target before this settlement grants nothing again. Nothing of
//     the wallet moves (G5: "separately from the run gold share").
//
//  6. THE THREE THAT COUNT DIFFERENT IDS OVER ALL RIDES (Forge Master, Bound in Union, the Unbroken Oath) read
//     the EVIDENCE the receipts keep (catalogue l.156: "Treat an ID set as a distinct count, not the number of
//     events. Add committed run evidence at settlement, once per run receipt"; src/app/save/account.ts,
//     Evidence): the weapons evolved and the fusions made, as the page heard the rules tell them
//     (src/app/core.ts, `slay`), and the ride's rises (the rules' own `stats.rises`). The account keeps one
//     count a deed and no list of ids, and the rules' report of an end names none of the three; so the receipt
//     is where a second ride's id is told from a first's. A name the data does not hold is not counted (a
//     weapon of the save's known weapons, a fusion of the data's fusions). THE LORD of the Unbroken Oath is
//     told by the receipt's own level: the data gives each land one lord's level and names its fight by no
//     name of his own ("the land's lord"), so a lord's level cleared is its land's lord beaten. It counts on
//     a Clear receipt whose evidence says no rise; a receipt of before the key holds no evidence and counts
//     for none of the three.
//
// NOT BUILT here: the count on Results "on change" is the Results' own.
// NOT DONE, no line asks it: a page with no save settles nothing, so it counts no deed.
import { dataTableHas, dataTableIds, dataTableRow, fusions } from '../data/index';
import type { DataTableId } from '../data/index';
import { buildData } from '../sim/contract/index';
import type { LevelId, RunEnd, State } from '../sim/contract/index';
import { ITEMS, deedTarget } from '../ui/binders/store';
import { knownIds } from './save/index';
import type { Account } from './save/index';

/** The route of a level won, as the rules name it (src/sim/contract/types.ts, EndRoute). */
export const CLEAR: RunEnd['route'] = 'clear';

type Deed = DataTableId<'achievements'>;

/** What a settlement tells the deeds of its ride: the rules' state at the end, whether the end is a Clear, and the ride's true kills (G4). */
export interface DeedRide { state: State; won: boolean; kills: number }

/** What the receipts of an account tell the deeds, read once a settlement (`keptOf`). */
interface Kept { ridden: Set<string>; evolved: Set<string>; fused: Set<string>; unrisen: Set<string> }

/** The count of a deed after a ride: `held` is the count before it, `draft` the account as the settlement leaves it, `target` the deed's own, `kept` what its receipts tell. */
type Count = (held: number, ride: DeedRide, draft: Account, target: number, kept: Kept) => number;

let data: ReturnType<typeof buildData> | null = null;

/** The lines of the mutations that stand at their last stage in a build (pick 3). */
function linesWhole(state: State): number {
  const whole = new Set<string>();
  for (const [element, stage] of Object.entries(state.build.mutation)) {
    const line = element.toLowerCase();
    if (!dataTableHas('mutations', line)) continue;
    const stages = dataTableRow('mutations', line).stages ?? [];
    if (stages.length > 0 && stage >= Math.max(...stages.map((s) => s.stage))) whole.add(line);
  }
  return whole.size;
}

/**
 * What the receipts of an account tell the deeds, in one reading:
 *  - `ridden`: the different mounts of the Stable's roster ridden on the committed Clear receipts of lords'
 *    levels (G5: "Rider of Every Beast uses the distinct `mount_used_id` values in the committed lord-level
 *    Clear receipts"; "a mount awarded that ride never counts unless it is actually ridden"). A lord's level
 *    is one whose own list of fights holds a lord's (the level's row of the data);
 *  - `evolved`, `fused`: the different weapons evolved and fusions made, of every route (pick 6);
 *  - `unrisen`: the different lords' levels cleared with no rise, each its land's lord (pick 6).
 */
function keptOf(draft: Account): Kept {
  data ??= buildData();
  const kept: Kept = { ridden: new Set(), evolved: new Set(), fused: new Set(), unrisen: new Set() };
  for (const receipt of Object.values(draft.receipts)) {
    const told = receipt.evidence;
    for (const id of told?.evolved ?? []) if (knownIds().weapons.has(id)) kept.evolved.add(id);
    for (const id of told?.fused ?? []) if (Object.hasOwn(fusions, id)) kept.fused.add(id);
    if (receipt.route !== CLEAR || !knownIds().levels.has(receipt.level)) continue;
    if (!data.level(receipt.level as LevelId).fights.some((fight) => fight.row.lord === true)) continue;
    if (knownIds().mounts.has(receipt.mount_used_id)) kept.ridden.add(receipt.mount_used_id);
    if (told !== undefined && told.rises === 0) kept.unrisen.add(receipt.level);
  }
  return kept;
}

/** What each deed counts (the head of this file). */
const COUNT: Record<Deed, Count> = {
  // "Lifetime true rider kills under G4 through the terminal tick. Boss helpers, scripted clears and escapes do not add."
  achievement_slayer_of_hosts: (held, ride) => held + ride.kills,
  // "Count different Bestiary body IDs with a true kill under G4."
  achievement_keeper_of_the_bestiary: (held, _ride, draft) => Math.max(held, Object.entries(draft.records.bestiary).filter(([body, slain]) => knownIds().bestiary.has(body) && slain > 0).length),
  // "Count different campaign level IDs with a Clear receipt."
  achievement_dawnbringer: (held, _ride, draft) => Math.max(held, Object.values(draft.clears).reduce((sum, levels) => sum + new Set(levels).size, 0)),
  // "At least one Clear receipt with zero hits taken in that run".
  achievement_unscathed: (held, ride, _draft, target) => (ride.won && ride.state.stats.hitsTaken === 0 ? Math.max(held, target) : held),
  // "Highest number of different element lines at stage 3 together in one settled run."
  achievement_all_six_ablaze: (held, ride) => Math.max(held, linesWhole(ride.state)),
  // "Count distinct `mount_used_id` values on committed level 10 Clear receipts across all lands."
  achievement_rider_of_every_beast: (held, _ride, _draft, _target, kept) => Math.max(held, kept.ridden.size),
  // "Count different base weapon IDs evolved through committed chest collections. A fusion alone is not an evolution."
  achievement_forge_master: (held, _ride, _draft, _target, kept) => Math.max(held, kept.evolved.size),
  // "Count different fusion IDs made through committed chest collections."
  achievement_bound_in_union: (held, _ride, _draft, _target, kept) => Math.max(held, kept.fused.size),
  // "Count different lord body IDs beaten on a Clear receipt with zero Revive uses in that run."
  achievement_unbroken_oath: (held, _ride, _draft, _target, kept) => Math.max(held, kept.unrisen.size),
};

/** The thing a deed gives, as the Store reads the data (src/ui/binders/store.ts, a lock of the kind `deed`); null where the save knows no such look. */
function thingOf(deed: Deed): string | null {
  const thing = ITEMS.find((item) => item.lock.kind === 'deed' && item.lock.deed === deed)?.id;
  return thing !== undefined && [...knownIds().cosmetics.values()].some((looks) => looks.has(thing)) ? thing : null;
}

/**
 * Lay the deeds' progress of one settled ride on the account, and grant what the ride completed (the head
 * of this file). Called once a settlement, after its tallies, its clear and its receipt are laid.
 */
export function layDeeds(draft: Account, ride: DeedRide): void {
  const kept = keptOf(draft);
  for (const deed of dataTableIds('achievements')) {
    const target = deedTarget(deed);
    const held = draft.records.achievements[deed] ?? 0;
    const now = COUNT[deed](held, ride, draft, target ?? held, kept);
    if (now > held) draft.records.achievements[deed] = now;
    if (target === null || held >= target || now < target) continue;
    const thing = thingOf(deed);
    if (thing === null) continue;
    if (!draft.unlocks.cosmetics.includes(thing)) draft.unlocks.cosmetics.push(thing);
    if (!draft.fresh.includes(thing)) draft.fresh.push(thing);
  }
}
