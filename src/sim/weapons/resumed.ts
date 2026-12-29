// O158, CLAUSE 6, THE WEAPONS: A RIDE TAKEN UP FROM THE STORE LAYS ITS FIELD ANEW (the contract's door
// `Resumable.resumed`, src/sim/contract/modules.ts; the loop's `resumeRide`, src/sim/loop/sim.ts; the row
// "O158, the row for the mapper" of work/INTEGRATION.md, its clause 6: "every shape under way is dropped and
// its cooldown begins anew; a cooldown that was running stands as saved ... A pool that lingers goes too").
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.125 (H4): "Resume restores the saved wave clock, health,
// build, position, facing, XP and gold; no offline simulation ... Respawn them with their matching saved type
// and current health".
//
// WHAT THE DOOR DOES, in the weapons' own keys alone (state.shapes, each carried slot's `own`, and the
// weapons' bag that is no slot's, state.build.own):
//   (1) every shape listed is dropped: state.shapes is empty and no shape keeps its id (build.own.shapeIds);
//       the count of the ids given (build.own.shapeNext) stands, so that no id of the run is given twice;
//   (2) in every carried slot's own, every key goes but the CLOCKS AND COUNTS named in RESUME_KEPT: a shot in
//       flight, a blast on its way, a ring, a sweep, a wave, a snare on the ground, a pool that lingers, a
//       mark on a body, the list of the bodies an attack has taken, the flags of an attack's wind-up;
//   (3) a slot one of whose shapes was listed in the save is told that its cooldown begins anew: the tick of
//       the take-up is written under ANEW beside every clock of `cycle` it keeps, and `cycle` (frame.ts), at
//       its next call, counts the row's whole period from that tick; a slot none of whose shapes was listed
//       keeps its clock as saved;
//   (4) of the mount's lines (mutation.ts; their bags in state.build.own) the trail that lingers goes, with
//       the place of its last stamp; their clocks and their ledgers stand as saved.
// It reads no ctx, draws from no stream, sends no event, runs no tick; the same save gives the same state.
//
// PICK (the row, "every shape under way"; it names no way to tell a shape under way from one that stands):
// a slot is under way when ANY shape of it is listed in the save. So a weapon whose shape always stands
// (censer.ts, spiked_flail.ts, a shield that is armed) begins its clock anew at every take-up: at most one
// period of its row, once a take-up. To undo: the test `under.has(at)` below.
// PICK (the row names a shape; the seven files whose first shape is born a wind-up after the attack's
// start say none in it): an attack in its wind-up with no shape listed is dropped with its flags, and its
// cooldown, which runs from the attack's start (frame.ts, cycle: "start to start"), stands as saved.
// PICK (H4, "Resume restores ... build"; GAME-PLAN-exact-rules.md l.119, H1, the charges): what stands as
// saved beside the clocks of `cycle` is each weapon's own clock or count, by name in RESUME_KEPT.
// CLOCKS THAT CANNOT BE READ AS A COOLDOWN OF `cycle`, named for the row: storm_falcons.ts and the flock of
// the_wild_hunt.ts (the round's clock `roundAt`, `round`, `next`: the dives under way go, the round stands as
// saved); spiked_flail.ts and comet_flail.ts (the ball's angle and the turn since the last hurl: no cooldown,
// they stand as saved); the re-hit gate of a ball (spiked_flail.ts, `gate`: by ball and foe) is no clock of
// the weapon but of a pass over a body, and goes with the pass.
import type { Json, JsonObject, State } from '../contract/index';
import { ANEW } from './frame';

/**
 * The keys of a slot's own that stand as saved: the clocks and the counts. Names, no number of the game.
 *  - frame.ts, cycle: `nextAt` (the cooldown), `attackNo` (the count of the attacks), `named` (the count of
 *    the names given, nameOf), ANEW (a take-up's own mark, until `cycle` reads it);
 *  - censer.ts: `paid` (the ledger of the heal's cap, by tick);
 *  - spiked_flail.ts: `angle`; comet_flail.ts: `turned`;
 *  - iron_bulwark.ts and unbroken_charge.ts: `blockAt`, `blocks`, `charges`, `recharge` (H1 and H4: the
 *    charges are kept);
 *  - knight_lance.ts and unbroken_charge.ts: `couchFrom`, `couchHeading`, `couchTold`, `rideFrom` (how long
 *    he has ridden straight: his own ride, which H4 keeps with his position and facing);
 *  - storm_falcons.ts: `birds`, `round`, `roundAt`, `roundPeriod`, `next`.
 */
export const RESUME_KEPT: readonly string[] = [
  'nextAt', 'attackNo', 'named', ANEW,
  'paid',
  'angle', 'turned',
  'blockAt', 'blocks', 'charges', 'recharge',
  'couchFrom', 'couchHeading', 'couchTold', 'rideFrom',
  'birds', 'round', 'roundAt', 'roundPeriod', 'next',
];

/** The keys of a slot's own that are a bag of a second clock of the weapon, kept by the same rule: cathedral_of_dawn.ts `star`, the_wild_hunt.ts `flock`. */
export const RESUME_NESTED: readonly string[] = ['star', 'flock'];

/** The keys of a line's bag in state.build.own that go: the trail that lingers and the place of its last stamp (mutation.ts). */
export const RESUME_LINES_DROPPED: readonly string[] = ['trail', 'last'];

const isBag = (v: Json | undefined): v is JsonObject => typeof v === 'object' && v !== null && !Array.isArray(v);

/** One bag laid anew in place: the kept keys stand, the rest goes; `anewFrom` is written beside a clock of `cycle`. */
function layAnew(own: JsonObject, anewFrom: number | undefined): void {
  for (const name of Object.keys(own)) {
    const v = own[name];
    if (RESUME_NESTED.includes(name) && isBag(v)) layAnew(v, anewFrom);
    else if (!RESUME_KEPT.includes(name)) delete own[name];
  }
  if (anewFrom !== undefined && typeof own['nextAt'] === 'number') own[ANEW] = anewFrom;
}

/** The weapons' clause of a take-up from the store (the head of this file). */
export function resumeWeapons(state: State): void {
  const now = state.clock.tick;
  const under = new Set(state.shapes.map((s) => s.slot));
  // PICK (the lead's, row O158: his record, the block of Dec 7, 2026, 3:24 AM MT; his pr246 of Dec 13, 2026,
  // 12:30 AM MT): a pool lying on the ground is a shape under way of its weapon; it goes at a take-up with
  // the shots in flight, and its weapon's cooldown begins anew. The plan names the shots
  // (game-plan/GAME-PLAN-exact-rules.md l.225, J19: "no old projectile") and names no pool. To undo: keep a
  // pool's shapes in the list here and its key `pools` in RESUME_KEPT, and turn
  // tests/sim/contract/shapes-one-reader.test.ts and tests/sim/weapons/resumed.test.ts with it.
  state.shapes = [];
  delete state.build.own['shapeIds'];
  state.build.weapons.forEach((slot, at) => layAnew(slot.own, under.has(at) ? now : undefined));
  for (const bag of Object.values(state.build.own)) {
    if (isBag(bag)) for (const name of RESUME_LINES_DROPPED) delete bag[name];
  }
}
