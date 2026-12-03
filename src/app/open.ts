// The values of the window rule and of the touch stick that no setting holds: the data reads them from the
// plan's own words as views (src/data/views.ts), and the app reads them here by their names.
import { settingWord } from '../data/settings';
import { proseNumber, touchStickRadiusPt as radiusOfSize } from '../data/views';
import type { TouchStickSizeWord } from '../data/views';

const MS_PER_S = 1000;
const PCT = 100;

/** LR515 (h): the rest after a change of the window before it is laid again, in seconds (game-plan/rulings/LR515.md l.21). */
export const windowRestS = (): number => proseNumber('window_rest_ms') / MS_PER_S;

/** LR515 (h): the change of a side, as a share of it, from which Pause shows after the new layout (l.21). */
export const windowSideChangeShare = (): number => proseNumber('window_side_change_pct') / PCT;

/** The touch stick's radius in pt for the size the setting touch_stick_size names (game-plan/BALANCE-feel.md l.271). */
export const touchStickRadiusPt = (): number => radiusOfSize(settingWord('touch_stick_size') as TouchStickSizeWord);
