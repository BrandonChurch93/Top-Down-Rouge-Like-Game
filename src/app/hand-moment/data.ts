// THE LENGTHS OF THE LEVEL UP MOMENT, READ OFF THE SETTINGS BY NAME (kit/addenda/037, "The settings"; the
// pipeline's row DV71 laid the thirty `level_up_*` in the data). The one place of the moment that reads a
// setting: the player (./index.ts) and the stage (./stage.ts) are GIVEN what this reads.
//
// STAND-IN (RED FIRST): no setting is read yet. The build follows in the next rev.
import type { MomentData } from './index';
import type { StageData } from './stage';

const NONE = 0;

/** The lengths the player holds the rules by. */
export function momentData(): MomentData {
  return { inputOpensS: NONE, reduceMotionInputOpensS: NONE, choiceS: NONE, chainSwapS: NONE, chainInputOpensS: NONE, guardS: NONE };
}

/** The lengths the words and the strip's centre move by. */
export function stageData(): StageData {
  return { headingFromS: NONE, headingS: NONE, headingScales: [], reduceMotionFadeS: NONE, choiceLiftFromS: NONE, choiceLiftS: NONE };
}
