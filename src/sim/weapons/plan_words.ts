// The numbers of the weapons that stand only in the plan's words, by the names of the data's views (ruling
// O9: such a number is read only through proseNumber). This file names which of the views the weapons read,
// and reads them through the data and through nothing else. No number of the game is typed here.
import { proseNumber, proseNumbers } from '../../data/index';

/** The views of one number the weapons read (game-plan/BALANCE-weapons.md l.130, l.134, l.622, l.948). */
export type PlanWord =
  | 'w_pyre_ring_from_L'
  | 'w_pyre_second_ring_after_s'
  | 'w_snares_armed_after_s'
  | 'w_snares_line_first_L'
  | 'w_snares_line_gap_L'
  | 'w_snares_ring_L_evolved'
  | 'w_snares_pull_s_evolved'
  | 'w_mire_place_gap_radii';

/** The views of several numbers the weapons read (l.134: "at 45, 135, 225 and 315 deg from the facing"). */
export type PlanWords = 'w_snares_ring_deg_evolved';

/** A number of a weapon that the plan gives in words only, by the name of its view. */
export function planWord(name: PlanWord): number {
  return proseNumber(name);
}

/** The numbers of a weapon that the plan gives in words only, in their written order. */
export function planWords(name: PlanWords): number[] {
  return proseNumbers(name);
}
