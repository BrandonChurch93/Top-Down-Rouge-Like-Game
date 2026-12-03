// The one named place of the values the app needs and the data does not hold yet.
// (The stall length is no longer here: frameStallPauseS() of src/data/index.ts holds it.) OPEN: each is read from
// the data by its name and is null until the data has it; no default is typed. With null the caller takes
// the reading that needs no number, said beside each. Asked of the lead (the pipeline agent's data views).
import type { SimData } from '../sim/contract/index';

function open(data: SimData, name: string): number | null {
  try {
    const n = data.number(name as never);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

/**
 * OPEN: LR515 (h), the rest after a change of the window before it is laid again (game-plan/rulings/LR515.md
 * l.21: 200 ms). No setting holds it. Null: the window is laid again at the next step of the page.
 */
export const windowRestS = (data: SimData): number | null => open(data, 'window_change_rest_s');

/**
 * OPEN: LR515 (h), the change of a side from which Pause shows after a new layout (l.21: more than 15%).
 * No setting holds it. Null: Pause shows only when the family changed.
 */
export const windowSideChangeShare = (data: SimData): number | null => open(data, 'window_side_change_pause_share');

/**
 * OPEN: the touch stick's radius in pt for touch_stick_size (game-plan/BALANCE-feel.md l.271: medium 72.4 pt).
 * The data holds the word of the size and not its length. Null: the reach of a full lean is the family's
 * touch side (rules.json, shapes.touch_min) times the window's scale.
 */
export const touchStickRadiusPt = (data: SimData): number | null => open(data, 'touch_stick_radius_pt');
