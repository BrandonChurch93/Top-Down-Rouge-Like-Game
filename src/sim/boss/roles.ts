// The roles of the kit that the frame of src/sim/boss/index.ts plays through the seam of role.ts: the
// Skylord, the Warlord and the Runner, each with the signature of every land (a file a land,
// <role>-la<land>.ts; a role picks by the fight's land, role.ts, seamsOf), and the Marksman and the Bombardier
// with the signature of each land whose hand is in (since hook 5 each of the eight lands of both; a land not
// handed would play the plain kit).
// Two tests read the folder and hold the table against it:
// tests/sim/boss/roles-wired.test.ts (the roles': in a fight of a land its role reads that file's seams and
// no other's) and tests/sim/boss/roles-table.test.ts (a signature file handed to no role is red).
// The frame hands in its own hand (Frame: the way-out
// check, the damage of a class, a helper on its mark) and reads here which role a row of the level's fights
// names. A role not listed here is not built: the frame throws for its fight.
//
// No number of the game is typed here.
import { bombardier } from './bombardier';
import { holdStill } from './bombardier-la1';
import { backdraftBloom } from './bombardier-la2';
import { falseMoorings } from './bombardier-la3';
import { chainBlast } from './bombardier-la4';
import { iceSpikeBoxIn } from './bombardier-la5';
import { crossfire } from './bombardier-la6';
import { trampleTheBuds } from './bombardier-la7';
import { snagTheChain } from './bombardier-la8';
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
import { crankWind } from './marksman-la1';
import { thornStakes } from './marksman-la2';
import { acidBackwash } from './marksman-la3';
import { sunMirrorFlank } from './marksman-la4';
import { wallShatterRicochet } from './marksman-la5';
import { slagFusedGroove } from './marksman-la6';
import { followHerThrough } from './marksman-la7';
import { fixedAngles } from './marksman-la8';
import type { Frame, Role, RoleName } from './role';
import { runner } from './runner';
import { headOff } from './runner-la1';
import { brambleCutoff } from './runner-la2';
import { committedLanding } from './runner-la3';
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
import { interruptibleFrostBreath } from './skylord-la5';
import { shatterTheHotSlab } from './skylord-la6';
import { lostInTheDust } from './skylord-la7';
import { keepTheHead } from './skylord-la8';
import { warlord } from './warlord';
import { strikeTheStandard } from './warlord-la1';
import { brokenHuntCount } from './warlord-la2';
import { emptyBankClapper } from './warlord-la3';
import { outriderFork } from './warlord-la4';
import { platformCrew } from './warlord-la5';
import { emptyTheBanner } from './warlord-la6';
import { betweenTheStilts } from './warlord-la7';
import { breakTheSquare } from './warlord-la8';

/** The roles built, by the word the level's row gives them, on a frame's hand. */
export function rolesOn(frame: Frame): Partial<Record<RoleName, Role>> {
  return {
    Skylord: skylord(frame, [stoneOnStone(), bareWingVolley(), feedingReach(), buckTheDowndraft(), interruptibleFrostBreath(), shatterTheHotSlab(), lostInTheDust(), keepTheHead()]),
    Warlord: warlord(frame, [strikeTheStandard(), brokenHuntCount(), emptyBankClapper(), outriderFork(), platformCrew(), emptyTheBanner(), betweenTheStilts(), breakTheSquare()]),
    Runner: runner(frame, [headOff(), brambleCutoff(), committedLanding(), sandPlungeCollapse(), cutLoose(), moltenTrail(), pinTheShadow(), rails()]),
    Marksman: marksman(frame, [crankWind(), thornStakes(), acidBackwash(), sunMirrorFlank(), wallShatterRicochet(), slagFusedGroove(), followHerThrough(), fixedAngles()]),
    Bombardier: bombardier(frame, [holdStill(), backdraftBloom(), falseMoorings(), chainBlast(), iceSpikeBoxIn(), crossfire(), trampleTheBuds(frame), snagTheChain()]),
  };
}

/**
 * The signatures of the Breaker that are built, a land each (breaker.ts): the frame plays the Breaker's kit
 * itself and asks these at its seams. A land not listed plays the plain kit.
 */
export function breakerSigns(): BreakerSignature[] {
  return [wrongFoot(), crossedGraft(), bellsideSinkhole(), venomSpray(), twoHeadQuarrel(), crackedStepPlates(), standingStone(), looseDrum()];
}
