// THE LENGTHS OF THE LEVEL UP MOMENT, READ OFF THE SETTINGS BY NAME (kit/addenda/037, "The settings"; the
// pipeline's row DV71 laid the thirty `level_up_*` in the data). The one place of the moment that reads a
// setting: the player (./index.ts) and the stage (./stage.ts) are GIVEN what this reads, so a test hands them
// any lengths it likes and the app hands them these. Each asking reads anew and gives a thing of its own.
import { settingNumber, settingNumbers } from '../../data/index';
import type { MomentData } from './index';
import type { StageData } from './stage';

/** The lengths the player holds the rules by (rules 10, 12 and 13), and the rules' own guard of the hand. */
export function momentData(): MomentData {
  return {
    inputOpensS: settingNumber('level_up_input_opens_s'),
    reduceMotionInputOpensS: settingNumber('level_up_reduce_motion_input_opens_s'),
    choiceS: settingNumber('level_up_choice_s'),
    chainSwapS: settingNumber('level_up_chain_swap_s'),
    chainInputOpensS: settingNumber('level_up_chain_input_opens_s'),
    guardS: settingNumber('card_input_delay_s'),
  };
}

/** The lengths the words and the strip's centre move by (rules 7, 11, 12 and 14). */
export function stageData(): StageData {
  return {
    headingFromS: settingNumber('level_up_heading_from_s'),
    headingS: settingNumber('level_up_heading_s'),
    headingScales: [...settingNumbers('level_up_heading_scales')],
    reduceMotionFadeS: settingNumber('level_up_reduce_motion_fade_s'),
    choiceLiftFromS: settingNumber('level_up_choice_lift_from_s'),
    choiceLiftS: settingNumber('level_up_choice_lift_s'),
  };
}
