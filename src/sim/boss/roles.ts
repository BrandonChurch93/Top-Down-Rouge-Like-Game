// The roles of the kit that the frame of src/sim/boss/index.ts plays through the seam of role.ts: the
// Skylord, the Warlord and the Runner, each with the signature of every land that is built (a file a land,
// <role>-la<land>.ts; a role picks by the fight's land, role.ts, seamsOf), and the Marksman and the Bombardier
// with their plain kits (the bosses' second hand). tests/sim/boss/roles-table.test.ts reads the folder: a
// signature file handed to no role here is red there, unless it is on that test's list of the not handed.
//
// NOT HANDED on Dec 3, 2026, four files, each built by its owner and each red on the roles' M9 once it is in
// the table (tests/sim/boss/m9-roles.test.ts holds a card's marks against the plan's list, and was measured
// with land 1 alone until this table): skylord-la5 (S3 is not told under its card), skylord-la8 (S1 is not
// told under its card), warlord-la6 (W1 lays marks where its line names none) and runner-la3 (R3 lays a
// circle beside its lane). Whether the signature or the list gives way is its owner's and the manager's;
// until then the land plays its role's plain kit, as it did before this table. The frame hands in its own hand (Frame: the way-out
// check, the damage of a class, a helper on its mark) and reads here which role a row of the level's fights
// names. A role not listed here is not built: the frame throws for its fight.
//
// No number of the game is typed here.
import { bombardier } from './bombardier';
import type { BreakerSignature } from './breaker';
import { wrongFoot } from './breaker-la1';
import { crossedGraft } from './breaker-la2';
import { bellsideSinkhole } from './breaker-la3';
import { venomSpray } from './breaker-la4';
import { twoHeadQuarrel } from './breaker-la5';
import { crackedStepPlates } from './breaker-la6';
import { standingStone } from './breaker-la7';
import { looseDrum } from './breaker-la8';
import { marksman } from './marksman';
import type { Frame, Role, RoleName } from './role';
import { runner } from './runner';
import { headOff } from './runner-la1';
import { brambleCutoff } from './runner-la2';
import { sandPlungeCollapse } from './runner-la4';
import { cutLoose } from './runner-la5';
import { moltenTrail } from './runner-la6';
import { pinTheShadow } from './runner-la7';
import { rails } from './runner-la8';
import { skylord } from './skylord';
import { stoneOnStone } from './skylord-la1';
import { bareWingVolley } from './skylord-la2';
import { feedingReach } from './skylord-la3';
import { buckTheDowndraft } from './skylord-la4';
import { shatterTheHotSlab } from './skylord-la6';
import { lostInTheDust } from './skylord-la7';
import { warlord } from './warlord';
import { strikeTheStandard } from './warlord-la1';
import { brokenHuntCount } from './warlord-la2';
import { emptyBankClapper } from './warlord-la3';
import { outriderFork } from './warlord-la4';
import { platformCrew } from './warlord-la5';
import { betweenTheStilts } from './warlord-la7';
import { breakTheSquare } from './warlord-la8';

/** The roles built, by the word the level's row gives them, on a frame's hand. */
export function rolesOn(frame: Frame): Partial<Record<RoleName, Role>> {
  return {
    Skylord: skylord(frame, [stoneOnStone(), bareWingVolley(), feedingReach(), buckTheDowndraft(), shatterTheHotSlab(), lostInTheDust()]),
    Warlord: warlord(frame, [strikeTheStandard(), brokenHuntCount(), emptyBankClapper(), outriderFork(), platformCrew(), betweenTheStilts(), breakTheSquare()]),
    Runner: runner(frame, [headOff(), brambleCutoff(), sandPlungeCollapse(), cutLoose(), moltenTrail(), pinTheShadow(), rails()]),
    Marksman: marksman(frame),
    Bombardier: bombardier(frame),
  };
}

/**
 * The signatures of the Breaker that are built, a land each (breaker.ts): the frame plays the Breaker's kit
 * itself and asks these at its seams. A land not listed plays the plain kit.
 */
export function breakerSigns(): BreakerSignature[] {
  return [wrongFoot(), crossedGraft(), bellsideSinkhole(), venomSpray(), twoHeadQuarrel(), crackedStepPlates(), standingStone(), looseDrum()];
}
