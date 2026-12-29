// THE KNIGHT AT A TAKE-UP FROM THE STORE: the rider's clause of row O158, its seventh (the lead's ruling ct131
// of Dec 12, 2026, 6:28 PM MT, as the contract builder gave it at 6:48 PM MT: "the knight keeps what H1 and H4
// name (health, build, position, facing, XP, gold, remaining safety time, charges); a status on him is
// dropped at a take-up from the store"; work/INTEGRATION.md, "O158, the row for the mapper", "THE KNIGHT").
// The door is the contract's `resumed` (src/sim/contract/modules.ts, `Resumable`): called by the loop's
// `resumeRide` alone, the rider's first of all (MODULE_NAMES), before the first step; `resumeSim`, a return in
// one sitting, never calls it. By the door's rules it writes the rider's own keys alone, draws no random
// number, sends no event, runs no tick and asks no checkpoint; the same save gives the same state.
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md:
//   l.125, H4: "Resume restores the saved wave clock, health, build, position, facing, XP and gold; no
//     offline simulation." Of a fight: "replay its full warning and start the same boss at full health and
//     the opening phase, not its recorded tell or old helper positions."
//   l.119, H1: "Also keep remaining live safety time ... Do not attempt to save moving attack shots or tell
//     progress for resuming combat."
//   l.265: a call or refresh does not "let a half-resumed strike hit immediately".
import type { State } from '../contract/index';

/**
 * WHAT IS DROPPED, two keys.
 * PICK (the ruling says "a status on him is dropped" and names no status; the plan lays no status of a name
 * on the knight: exact-rules l.119 and l.125 name what is kept): a status on him is what an attack laid on
 * him that no line of H1 or H4 names, and of his keys these two are that:
 *  1. `rider.carry`, a carry that stands (the door `carry`: a boss's arch took him and puts him out at
 *     another place at a later tick). It is the tell progress of a strike of a fight that H4 makes anew at
 *     its full warning; kept, step 5 would put him out at the old arch's place in the new fight, a
 *     half-resumed strike (l.265). He stays where the save holds him, which is where he was taken from:
 *     H4's "position" (a carried knight's place stands still, carriedStep). The safety the carry raised is
 *     not taken back: it is "remaining live safety time" (H1) and runs out at its own tick.
 *  2. `rider.own.words`, what he remembers of the hazards (./words.ts: the casts that are spent, the
 *     overlaps he is in, the clocks of hazards that land again). H1 saves no hazard and the other owners'
 *     doors drop every one, so the memory is of things that are no more; and a fight made anew counts its
 *     casts from the start (a cast's number is its fight's own count), so a cast of the new fight would
 *     meet the memory of an old one under its number and land no hit.
 * To undo: take the one line of either out; each stands alone.
 * WHAT IS KEPT, every other word of his, as saved.
 * PICK (H1's "remaining live safety time" names no timer): every clock of safety that runs is kept as it
 * stands: `safetyUntil` (the safety after a hit, a rise or a carry), `reviveSafetyUntil`, `contactUntil` (the
 * touch's interval, started by a hit as the safety is), `own.graceUntil` (the grace of his motion, which the
 * plan times by the safety after a hit, BALANCE-feel.md l.251) and `own.startSafe` (the start's safety,
 * addendum 042). Kept too: his health, place, last place, facing, way and speed (H4), his charges
 * (`reviveLeft`), `own.riseTick` (a Rise again whose safety starts with live play, G2), the counts of the
 * hits (`own.kinds`), what he touches (`own.bumped`: he stands where he stood; step 5 reads it anew), the
 * look back of the let-go (`own.rode`, trimmed by the rider for a pending revive) and the camera (`own.cam`: it follows the fight as it finds it on
 * the first step; the boss's door runs after this one). To undo: lay the key anew here.
 * NOT HIS: the steer and the facing told before the take-up are the loop's and the app's (the app sends a
 * steer of nought and a facing told anew at its take-up); the build, the XP and the gold are their owners'.
 */
export function resumed(state: State): void {
  const r = state.rider;
  delete r.carry;
  delete (r.own as { words?: unknown }).words;
}
