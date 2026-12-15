// THE BANNER OF A STORE THAT REFUSES, OVER THE LEAVE PROMPT (row O2619; the keeper's rev 239; lent by the
// screens' app builder, Dec 10, 2026, 1:04 PM MT, his yes to these lines 1:39 PM MT).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.103, G6: "If that write fails, stay frozen on the Leave screen
// with the failure banner and a route back to Pause; do not claim the run is saved or discard it." l.131, H7:
// "On failure keep a persistent `Progress cannot be saved` banner ... The banner has no X: it stays while the
// condition holds and goes when a save succeeds. Over a prompt it stands outside the prompt, and it is not
// drawn over live play (LR408). ... Offer Retry save." game-plan/LEAD-RULINGS.md l.488, LR365: "the `Progress
// cannot be saved` banner with `Retry save` ... stands at the top of the design box, outside the prompt, in the
// place it holds on every screen; focus stays where it was ... `Cancel` is the route back to Pause." l.447,
// rule BN: "It stands at the top of the design box, across its width: directly under the header bar where the
// view has one, over the sky on the Title and on Main."
//
// NO NEW FORM IS DRAWN AND NO NUMBER IS TYPED. The banner is the kit's own composed one: the element of the
// part `banner.save` of src/ui/layouts/save_notices/cannot_save_first_launch_<family>[_t125|_t150].json (the
// banner at the top of the design box, where no header bar stands), of the window's own family and Text size,
// with its words, its icon and its two buttons as composed. It is laid LAST on the Leave prompt as the prompt's
// binder left it: over the prompt's dim layer, in its own box, the prompt not moved. A ride holds the file
// already (src/app/forms.ts `RIDE_SCREENS` holds every form of `save_notices`).
//
// PICKS (each one line here to undo):
// 1. WHEN IT STANDS (l.103, G6, "If that write fails", against l.131, H7, "it stays while the condition
//    holds"): while the Leave prompt shows and the save says its store refuses (`Core.saveStands`), so before
//    Save and leave is pressed too where the store refused the Pause's own checkpoint, and gone at the first
//    laying after a write succeeds. Undo: a word of the core for a press that was refused, asked in
//    `bannerStands`.
// 2. THE FORM (rule BN names the place and no file for a prompt): the Title's first-launch banner, the one of
//    the notices' two composed banners that stands at the top of the design box (the other, `cannot_save_banner`,
//    stands under the Settings' header bar). Undo: `BANNER_FORM`.
//    IT GIVES WAY where the file laid holds a banner of its own: the Leave prompt composed for the room under the
//    save's banner (row O3033, `cannot_save_leave_prompt_not_approved`) holds the part `banner.save` already,
//    where the Pause's own stands, and one banner stands, the file's (the screens' app builder's word of Dec 12,
//    2026, 1:53 PM MT; a WORKING PICK). Where the file laid holds none this pick stands. Undo: the second line of
//    `underBanner`.
// 3. ITS OFFERS (LR365 names Retry save; rule BN's banner holds Retry save and Export code): both stand and both
//    work, as on the Title and on Main, by the notices' own reducer (src/ui/binders/save_notices.ts `press`) and
//    the core's own `offered`. Undo for one: leave its element out in `bannerIn`.
// NOT DONE HERE: the banner over the End the run confirm, the Restart confirm and the Pause (H7 names "a
// prompt"; the row lent is the Leave prompt's), and the banner of a page that reads only (H6) over any of them.
import type { NoticeView } from '../ui/binders/save_notices';
import { press as pressNotice } from '../ui/binders/save_notices';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import type { Step } from '../ui/road';
import type { SaveStatus } from './save/index';
import { bannerOf } from './trouble';

/** The Leave prompt, by its screen's id (src/ui/binders/pause.ts `screens`). */
export const LEAVE_PROMPT = 'leave_prompt';
/** The composed form the banner is taken from (PICK 2), and the part of the banner in it. */
export const BANNER_FORM = { id: 'save_notices', moment: 'cannot_save_first_launch' } as const;
export const BANNER_PART = 'banner.save';
/** The trouble the banner says (src/ui/binders/save_notices.ts `TROUBLES`), and the ground its form lies on. */
const VIEW: NoticeView = { trouble: 'storage', ground: 'title' };

/** The banner stands: the Leave prompt shows and the save says its store refuses (PICK 1). */
export function bannerStands(screen: string, saveStands: string | null): boolean {
  return screen === LEAVE_PROMPT && saveStands !== null && bannerOf(saveStands as SaveStatus) === VIEW.trouble;
}

/** The banner of a composed form, a copy with all it holds; null where the form holds none. */
export function bannerIn(form: LayoutFile): LayoutElement | null {
  const banner = form.elements.find((el) => el.part === BANNER_PART);
  return banner === undefined ? null : structuredClone(banner);
}

/**
 * A screen as laid, under the banner where it stands: the same file where it does not. `form` gives a composed
 * file of the window's family and Text size by its screen and moment, or null while it has not come: null is
 * then answered, and the screen is not laid until it has (src/app/game.ts, as for a sibling's file). The file
 * given is never changed.
 */
export function underBanner(screen: string, saveStands: string | null, laid: LayoutFile, form: (id: string, moment: string) => LayoutFile | null): LayoutFile | null {
  if (!bannerStands(screen, saveStands)) return laid;
  if (laid.elements.some((el) => el.part === BANNER_PART)) return laid;
  const held = form(BANNER_FORM.id, BANNER_FORM.moment);
  if (held === null) return null;
  const banner = bannerIn(held);
  return banner === null ? laid : { ...laid, elements: [...laid.elements, banner] };
}

/**
 * A press on the Leave prompt that is one of the banner's offers, as the notices' reducer answers it (PICK 3);
 * null for every other control, and where no banner stands.
 */
export function leaveOffer(saveStands: string | null, control: string): Step<NoticeView> | null {
  return bannerStands(LEAVE_PROMPT, saveStands) ? pressNotice(VIEW, control) : null;
}
