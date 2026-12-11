// THE FORMS OF THE SETTINGS' SAVE GROUP OUTSIDE A PAUSED RUN, AS THE CORE ASKS OF THEM (the keeper's rows O2799
// and O2812; the app's builder's word of Dec 10, 2026, 5:36 PM MT: "The line that opens a form is in the save
// places of core.ts (settingsMoment, exported) ... you lay the call over it").
//
// The second screens' helper names the form composed for each way the save stands
// (src/ui/binders/g2/save-forms.ts, `saveForm`: a ride kept or none, a trouble's banner or none, the code just
// copied or not). The core opens the form of the way that stands (src/app/core.ts, `saveForm`), and asks three
// things more of the forms a window's family holds, answered here from the helper's own call over every way, so
// that no name of a form is typed in the app:
// - which moments are forms of the group at all (the save's standing changes with no press: one of them showing
//   gives way to the form of the way that stands now; `sync`);
// - which of them hold the tip of the code copied (`Core.tipLeaves`: a tip is put away when its list is moved,
//   the keeper's row O2852);
// - which of them stand under a trouble's banner (the banner's offers take their press there, `actInMenu`).
// Pure: no state. No number of the game stands here.
import { saveForm, tipStands } from '../ui/binders/g2/save-forms';
import type { SaveStands } from '../ui/binders/g2/save-forms';
import { BANNERS } from '../ui/binders/g2/trouble';
import type { Banner } from '../ui/binders/g2/trouble';

/** Every way the save stands on a page, outside a paused run. */
const WAYS: readonly SaveStands[] = [true, false].flatMap((kept) => [undefined, ...BANNERS].flatMap((trouble) => [false, true].map((copied) => ({ kept, ...(trouble === undefined ? {} : { trouble }), copied }))));
/** The forms, each once, that the moments held name for the ways given. */
const formsOf = (ways: readonly SaveStands[], held: readonly string[]): string[] => [...new Set(ways.map((way) => saveForm(way, held)).filter((form): form is string => form !== null))];

/** Every form of the group among the moments a window's family holds, the plain group among them. */
export const groupForms = (held: readonly string[]): string[] => formsOf(WAYS, held);
/** The forms that hold the tip of the code copied. */
export const tipForms = (held: readonly string[]): string[] => formsOf(WAYS.filter(tipStands), held);
/** The forms that stand under a trouble's banner. */
export const bannerForms = (banner: Banner, held: readonly string[]): string[] => formsOf(WAYS.filter((way) => way.trouble === banner), held);
