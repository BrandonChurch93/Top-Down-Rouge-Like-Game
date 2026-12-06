// THE LIST OF WHO PLAYS EACH SETTING OF THE LEVEL UP MOMENT (kit/addenda/037, "The settings", and kit/addenda/044,
// "The settings": two new, two of 037 set anew; the lead's row of
// Dec 6, 2026, 9:58 AM MT: "each of 037's 30 settings is read by the file that plays its part, or stands in a
// list named OWED with its owner"). tests/app/hand-moment/settings-read.test.ts holds it to the files: a
// setting with neither a row here nor a row of OWED is red, and so is a row that is no longer true.
//
// HOW THE MOMENT READS A SETTING. One file reads the settings by name (READER); the files that play the parts
// are GIVEN the lengths and name each setting on the field that carries it. So a row says the file that plays
// the part, and the test holds the name in both. Who DRAWS what that file says is the row's third word: the
// drawing is not this folder's.
//
// THE LIST IS SIGNS A's (cards_chests_builder). An owner who reads a setting of OWED in a file of his own, or
// who wires the moment into the page, meets a red line here that says so: mail the row to go.

/** The one file of the moment that reads a setting by its name. */
export const READER = 'src/app/hand-moment/data.ts';
/** The player: the app's count and its gate (rules 9, 10, 12 and 13). */
const PLAYER = 'src/app/hand-moment/index.ts';
/** The words and the top strip's centre (rules 7, 11, 12 and 14). */
const STAGE = 'src/app/hand-moment/stage.ts';
/** Every other part of the entrance and of the choice, as shares of a frame (rules 11, 12, 13 and 14). */
const PARTS = 'src/app/hand-moment/parts.ts';

/** The owners, by the rows of the addendum's rule 17 and by their seats. */
const APPS = 'the apps builder (screens_app_builder)';
const HUD = 'the third screens helper (screens_helper_3)';
const EFFECTS = 'the apps builder lays it; its look is the effects painter\'s (effects_painter)';
const NO_DRAWING = 'nothing is drawn: a count of the app';

/** A setting's row: the part it times, the file that plays the part, and who draws what that file says. */
export interface Played { part: string; by: string; draws: string }

export const PLAYED: Readonly<Record<string, Played>> = {
  level_up_field_light: { part: 'the light the field keeps under the hand', by: PARTS, draws: APPS },
  level_up_dim_s: { part: 'the field\'s dim coming', by: PARTS, draws: APPS },
  level_up_ring_s: { part: 'the gold ring\'s run from the knight', by: PARTS, draws: EFFECTS },
  level_up_xp_pulse_s: { part: 'the XP bar\'s one gold pulse', by: PARTS, draws: HUD },
  level_up_heading_from_s: { part: 'the wait before the words LEVEL UP', by: STAGE, draws: APPS },
  level_up_heading_s: { part: 'the words\' drop', by: STAGE, draws: APPS },
  level_up_heading_scales: { part: 'the sizes the words pass through', by: STAGE, draws: APPS },
  level_up_sparks_from_s: { part: 'the wait before the sparks: the strike of the words (kit/addenda/044, rule 3)', by: PARTS, draws: EFFECTS },
  level_up_sparks_s: { part: 'the sparks\' life', by: PARTS, draws: EFFECTS },
  level_up_sparks_most: { part: 'the most sparks alive at once', by: PARTS, draws: EFFECTS },
  level_up_number_roll_from_s: { part: 'the wait before the level\'s figure rolls', by: PARTS, draws: HUD },
  level_up_number_roll_s: { part: 'the figure\'s roll', by: PARTS, draws: HUD },
  level_up_cards_from_s: { part: 'the wait before the first card rises', by: PARTS, draws: APPS },
  level_up_card_rise_s: { part: 'one card\'s rise', by: PARTS, draws: APPS },
  level_up_card_gap_s: { part: 'from one card\'s first step to the next\'s', by: PARTS, draws: APPS },
  level_up_tools_from_s: { part: 'the wait before the tools', by: PARTS, draws: APPS },
  level_up_tools_fade_s: { part: 'the tools\' fade in', by: PARTS, draws: APPS },
  level_up_input_opens_s: { part: 'the app\'s gate of the entrance', by: PLAYER, draws: NO_DRAWING },
  level_up_choice_pulse_s: { part: 'the chosen card\'s pulse', by: PARTS, draws: APPS },
  level_up_choice_fall_s: { part: 'the other cards falling away', by: PARTS, draws: APPS },
  level_up_choice_fly_from_s: { part: 'the wait before the icon\'s flight', by: PARTS, draws: APPS },
  level_up_choice_fly_s: { part: 'the icon\'s flight to its slot', by: PARTS, draws: APPS },
  level_up_choice_lift_from_s: { part: 'the wait before the dim lifts', by: STAGE, draws: APPS },
  level_up_choice_lift_s: { part: 'the dim\'s lift', by: STAGE, draws: APPS },
  level_up_choice_s: { part: 'from the press of a choice to the ride going on', by: PLAYER, draws: NO_DRAWING },
  level_up_chain_swap_s: { part: 'the swap of a chain\'s cards', by: PLAYER, draws: APPS },
  level_up_chain_input_opens_s: { part: 'the app\'s gate after new cards stand', by: PLAYER, draws: NO_DRAWING },
  level_up_reduce_motion_fade_s: { part: 'the calm fade of the words and the cards', by: STAGE, draws: APPS },
  level_up_reduce_motion_input_opens_s: { part: 'the app\'s gate under Reduce Motion', by: PLAYER, draws: NO_DRAWING },
  // kit/addenda/044, rules 1 and 2: the two periods of the paint, each given out as a share that goes round.
  level_up_rays_turn_s: { part: 'one whole turn of the rays behind the words', by: PARTS, draws: EFFECTS },
  level_up_pip_breath_s: { part: 'one breath of the newest pip', by: PARTS, draws: EFFECTS },
};

/** What `what` says of the one row that is no setting: the page calls the moment. */
export const WIRING = 'the wiring: a file of the page calls the moment';

/** A thing owed: what it is, the settings no file reads until it is built, and whose it is. */
export interface Owed { what: string; settings: readonly string[]; owner: string; rule: string }

export const OWED: readonly Owed[] = [
  {
    what: WIRING,
    settings: [],
    owner: APPS,
    rule: 'kit/addenda/037, rule 17, SECOND ROUND: "the moment (the cards and chests\' builder for its player beside the chest\'s, the apps builder for the wiring, the flight and the ring)"',
  },
  {
    what: 'the detail on demand: a finger\'s rest on a card or a tool before its full words open',
    settings: ['level_up_long_press_s'],
    owner: APPS,
    rule: 'kit/addenda/037, rule 4 ("the sheet over the card, wherever a finger rests on a card for `level_up_long_press_s`") and rule 17, SECOND ROUND: "the detail on demand (the apps builder)"',
  },
];
