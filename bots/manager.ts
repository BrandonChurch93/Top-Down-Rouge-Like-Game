// The manager's addendum 004 (kit/addenda/004-the-model-corrected.md, Dec 2, 2026, 6:49 PM MT; the manager
// speaks for Brandon). The plan's balance model differs from the plan's own rules in two places: it plays a
// giant at the full Boss class (the plan gives it the Boss class times giant_hp_share), and it pays a gold
// runner's purse on every level (the plan's gold runner runs only where a Plunderer does, from level 6 on).
// The corrected copy's output is the model's reading for the riders (rule 1); where a row the table prints
// differs between the two files, the plan's reading is printed beside it and marked as the plan's file.
// The corrected rows take the place of the figures of the manager's mail of 5:52 PM MT (rule 2: rulings O4
// and O8). Nothing here is a setting of the game and no rule reads it.
export const ADDENDUM = "the manager's addendum 004, Dec 2, 2026, 6:49 PM MT";

export const ADDENDUM_FILE = 'kit/addenda/004-the-model-corrected.md';

/**
 * Rule 7 of the addendum (and ruling O8): the levers of a giant's time as a middle boss, in the order the
 * manager names them. A row that reads not met is listed with them and no setting is changed.
 */
export const GIANT_LEVERS = ['giant_hp_share', 'hp_boss', 'boss_slot_mult'] as const;
