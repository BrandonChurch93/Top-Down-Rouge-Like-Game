// THE LENGTHS OF THE LEVEL UP MOMENT, READ OFF THE SETTINGS BY NAME (kit/addenda/037, "The settings"; the
// pipeline's row DV71 laid the thirty `level_up_*` in the data). The one place of the moment that reads a
// setting: the player (./index.ts) and the stage (./stage.ts) are GIVEN what this reads, so a test hands them
// any lengths it likes and the app hands them these. Each asking reads anew and gives a thing of its own.
import { settingNumber, settingNumbers } from '../../data/index';
import type { MomentData } from './index';
import type { PartsData } from './parts';
import type { StageData } from './stage';

/**
 * The lengths the player holds the rules by (rules 10, 12 and 13), and the rules' own guard of the hand.
 * `guardS`: the guard as the rules count it for the ride that stands, the player's Card input delay (fault 46,
 * the keeper's row O3146; the rules' `optionNumber`), handed by the app (src/app/core.ts); where none is
 * handed, the data's start value, which is what the rules count where the player gave none.
 */
export function momentData(guardS: number = settingNumber('card_input_delay_s')): MomentData {
  return {
    inputOpensS: settingNumber('level_up_input_opens_s'),
    reduceMotionInputOpensS: settingNumber('level_up_reduce_motion_input_opens_s'),
    choiceS: settingNumber('level_up_choice_s'),
    chainSwapS: settingNumber('level_up_chain_swap_s'),
    chainInputOpensS: settingNumber('level_up_chain_input_opens_s'),
    guardS,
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

/** The length a finger rests on a card or a tool before its full words open (kit/addenda/037, rule 4). */
export interface RestData { longPressS: number }
export function restData(): RestData { return { longPressS: settingNumber('level_up_long_press_s') }; }

/** The lengths every other part of the moment moves by (rules 11 to 14), over the stage's own. */
export function partsData(): PartsData {
  return {
    ...stageData(),
    fieldLight: settingNumber('level_up_field_light'),
    dimS: settingNumber('level_up_dim_s'),
    ringS: settingNumber('level_up_ring_s'),
    xpPulseS: settingNumber('level_up_xp_pulse_s'),
    sparksFromS: settingNumber('level_up_sparks_from_s'),
    sparksS: settingNumber('level_up_sparks_s'),
    sparksMost: settingNumber('level_up_sparks_most'),
    numberRollFromS: settingNumber('level_up_number_roll_from_s'),
    numberRollS: settingNumber('level_up_number_roll_s'),
    cardsFromS: settingNumber('level_up_cards_from_s'),
    cardRiseS: settingNumber('level_up_card_rise_s'),
    cardGapS: settingNumber('level_up_card_gap_s'),
    toolsFromS: settingNumber('level_up_tools_from_s'),
    toolsFadeS: settingNumber('level_up_tools_fade_s'),
    choicePulseS: settingNumber('level_up_choice_pulse_s'),
    choiceFallS: settingNumber('level_up_choice_fall_s'),
    choiceFlyFromS: settingNumber('level_up_choice_fly_from_s'),
    choiceFlyS: settingNumber('level_up_choice_fly_s'),
    raysTurnS: settingNumber('level_up_rays_turn_s'),
    pipBreathS: settingNumber('level_up_pip_breath_s'),
  };
}
