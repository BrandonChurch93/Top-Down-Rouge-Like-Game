// THE SAVE CODES A PLAY REVIEW'S BLOCK CARRIES (kit/08-BUILD-ORDER.md l.39: "the save codes that open what that
// review covers: at the least a new save, and a save with everything of that review open. One line for each
// code says what it opens. He takes a code in by the game's own import"), and the third of Play review 2 (the
// keeper's row O3461; the lead's kp100 (f) of Dec 12, 2026, 8:24 PM MT): the same save with the Revive bought.
//
// No part of the game: the page asks for nothing here (kit/08-BUILD-ORDER.md l.39: "The live build holds no
// hidden menu and nothing a visitor cannot see"). Each code is the save's own export (src/app/save/saves.ts
// `exportCode`) of a profile the save itself made on a store in memory: a first launch, then changed through the
// save's own door (`changeAccount`) with the data's own ids. None is kept as text, so a code is never older than
// the build that prints it. tests/app/save/review-codes.test.ts takes each in by the game's own Import and
// prints the three with their lines.
//
// PICKS (each one line to undo; named to the lead at the hand-in):
// A. THE REVIEW'S LAND is the first land of the data (kit/08-BUILD-ORDER.md l.35: "The first finished land").
//    Undo: `LAND`.
// B. EVERYTHING OPEN is every level of that land open to ride ("every level of the land can be played to its
//    end in live, the lord's level included", l.35): each level before its last cleared (a level opens when the
//    level before is won), the last NOT cleared, so that no land beyond the review is opened and no lord stands
//    beaten that he did not beat; the two doors of Main that are earned (game-plan/GAME-PLAN-exact-rules.md l.145,
//    I3; src/ui/binders/main_menu.ts `EARNED`) open, as they are for a player who has won those levels; and one
//    ride begun, so that the Title is a returning player's and leads to Main (a profile that never rode has RIDE
//    alone, which rides the first level). Nothing else is given: no gold, no receipt, no record, no mount, no
//    weapon; what a win pays is the settlement's and is not made up here. Undo: `open`.
// C. THE REVIVE BOUGHT is the one single purchase of the data's table from which a ride's start reads its
//    Revive (src/app/bought.ts `boughtOf`), laid in the profile's `purchases` as a buy lays it; no gold is
//    taken, for the profile holds none. Undo: `revive`.
// D. THE LINES are plain words of this file, with the land's name and the count of its levels read from the
//    data. Undo: `LINES`.
import { boughtOf } from '../../../src/app/bought';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { Account } from '../../../src/app/save/index';
import { dataTableIds } from '../../../src/data/index';
import { emptyKept, LANDS_KEPT } from '../../../src/ui/binders/g2/account';
import { EARNED } from '../../../src/ui/binders/main_menu';

/** The three codes of Play review 2, in the order the block carries them. */
export const REVIEW_CODES = ['new', 'open', 'open_revive'] as const;
export type ReviewCodeId = (typeof REVIEW_CODES)[number];
export interface ReviewCode { id: ReviewCodeId; opens: string; code: string }

/** PICK A. */
export const LAND = LANDS_KEPT[0]!;
/** A profile that has begun a ride: the returning player's Title (src/app/core.ts, `ONE_RIDE`). A count, no number of the game. */
const BEGUN = 1;

/** The single purchase a ride's start reads its Revive from: the one id of the data's table that `boughtOf` answers so. */
export function reviveSingle(): string {
  const gives = dataTableIds('upgradeSingles').filter((id) => boughtOf({ ...emptyKept(), purchases: [id] }).purchases.revive);
  if (gives.length !== 1) throw new Error(`The data's single purchases that give a ride its Revive are ${gives.length}, not one: ${gives.join(', ')}`);
  return gives[0]!;
}

/** PICK B. */
const open = (draft: Account): void => {
  draft.clears[LAND.code] = LAND.levels.map((l) => l.level).slice(0, -1);
  draft.doors = [...EARNED];
  draft.rides = BEGUN;
};
/** PICK C. */
const revive = (draft: Account): void => { draft.purchases.push(reviveSingle()); };

/** A profile of a first launch on a store of its own, changed through the save's own door, as the save's own code. */
async function codeOf(...changes: ((draft: Account) => void)[]): Promise<string> {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  for (const change of changes) {
    const answer = await saves.changeAccount(change);
    if (!answer.saved) throw new Error('The save refused a change of a review\'s profile.');
  }
  return saves.exportCode();
}

/** The codes of Play review 2 with the line of each, made now by the save's own export. */
export async function reviewCodes(): Promise<ReviewCode[]> {
  // PICK D.
  const LINES: Record<ReviewCodeId, string> = {
    new: 'A new save: nothing earned, and RIDE begins the first ride.',
    open: `Everything of this review open: each of the ${LAND.levels.length} levels of ${LAND.name} can be ridden, the lord's level too (every level before the last is marked cleared, and the two locked doors of the Main menu are open; no gold and nothing else is given).`,
    open_revive: 'The same save with the Revive bought: each ride starts with its one Revive.',
  };
  const codes: Record<ReviewCodeId, string> = { new: await codeOf(), open: await codeOf(open), open_revive: await codeOf(open, revive) };
  return REVIEW_CODES.map((id) => ({ id, opens: LINES[id], code: codes[id] }));
}
