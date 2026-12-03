// The roles of the kit that the frame of src/sim/boss/index.ts plays through the seam of role.ts: the
// Skylord, the Warlord and the Runner, each with its land 1 signature, the Warlord with its land 8 signature
// too (Break the Square, handed alone ahead of the others on the lead's ruling of Dec 3, 2026, 2:14 PM MT;
// tests/sim/boss/roles-square.test.ts is red without it), and the Marksman and the Bombardier with their
// plain kits (the bosses' second hand). The signatures of lands 2 to 8 that are not handed here are in no
// ride yet: they ride as one set with their test. The frame hands in its own hand (Frame: the way-out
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
import { skylord } from './skylord';
import { stoneOnStone } from './skylord-la1';
import { warlord } from './warlord';
import { strikeTheStandard } from './warlord-la1';
import { breakTheSquare } from './warlord-la8';

/** The roles built, by the word the level's row gives them, on a frame's hand. */
export function rolesOn(frame: Frame): Partial<Record<RoleName, Role>> {
  return {
    Skylord: skylord(frame, [stoneOnStone()]),
    Warlord: warlord(frame, [strikeTheStandard(), breakTheSquare()]),
    Runner: runner(frame, [headOff()]),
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
