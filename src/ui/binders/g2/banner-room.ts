// THE ROOM UNDER THE SAVE'S BANNER, ON THE PANELS OF A RIDE (the keeper's rows O3033 and O2870 (b), and the
// Pause's half of O3019; the lead's sb43: the banner's law, src/ui/save-banner.ts, "ruled to stay as built for
// the round, the room under it owed by the composer of those panels").
//
// THE FAULT. The Pause is composed in the middle of its design box, with no room kept for the banner of rule BN
// (game-plan/SCREENS-menus.md l.511; LR365: "stands at the top of the design box, outside the prompt"). A file
// that holds no banner is given one by the banner's law, in the place of its form, and that place met the
// panel's crest in every window, the panel's frame, and the head's word on the sideways phone.
//
// THE CURE is composed files, not a move in the game: each carried moment of a screen of `ROOMED` is composed
// a second and a third time, for each trouble that has a banner, with the banner in it and the panel laid in
// the room under it by its own module's give-way order (pipeline/compose/banner_room.py; the files
// `<the banner's form>_<the moment>_not_approved` of src/ui/layouts/<screen>/). Such a file holds the kit's
// `banner.save` itself, so the banner's law leaves it as it is (its way OWN). Here is only which file a screen
// under a trouble is laid from, before its binder is called: the binders are the screens' own, and bind these
// files as they bind the calm ones.
//
// THE PROMPTS OVER THE PAUSE (the Leave prompt, End the run, Restart) hold the Pause whole under their dim
// layer. Left as composed for a calm page they would show the Pause back in its calm place and the banner in the
// place of its form the moment one opened: both would hop. So each is composed again over the Pause as it stands
// in the room under the banner, the banner where the Pause holds it (banner_room.py `over_pause`). Under the
// storage's banner a prompt opens from the Pause; on a page that lost the profile to another page none opens
// (row O2870 (a), (c)), but one that stood open stays and shuts onto the Pause of that room.
//
// THE VICTORY AND THE DEFEAT (row O3042 and the Victory's half of O3019) stand in `ROOMED` too: their files of
// that room are composed by the planning's own module, handed the lower room (pipeline/compose/moments/
// victory.py, defeat.py), and their lists are laid by their binder in it as in the calm room
// (src/ui/binders/results.ts `sumOutside`, `restWhole`).
//
// No word and no number of the game is typed here: the moments are named of the files' own names.
import type { LayoutFile } from '../../layouts';
import type { Banner } from './trouble';

/** The screens whose carried moments are composed again under each banner (src/ui/layouts/CARRY.json `build`): the Pause, then the prompts over it. */
export const ROOMED = ['pause', 'leave_prompt', 'end_run_confirm', 'restart_confirm', 'victory', 'defeat'] as const;
/**
 * A VIEW THAT IS COMPOSED AGAIN ONLY WHERE NOTHING OF IT GIVES THE BANNER ITS ROOM (the keeper's row O3467; the
 * lead's sb94 (5)(c), way 1). The Upgrades: where a list stands the banner is laid over it (./column-banner.ts,
 * row O3466) or under the header by the banner's law; where the forge holds every purchase on the page at once
 * and no list scrolls (the computer at the first Text size) neither has a way, and each carried moment is
 * composed once more under each banner, for those windows alone, by the planning's own module handed the page
 * begun under the banner (pipeline/compose/moments/upgrades.py `roomed`). Such a screen is laid from the room's
 * file where one is carried for the window, and as before everywhere else: `ROOMED` is not its list, because a
 * screen of `ROOMED` holds the room's file in every window.
 * PICK O3467-2 (rule BN, game-plan/SCREENS-menus.md l.511, names no file): the room's file is asked for by the
 * same name and the same way as a panel's of a ride. Undo: take the screen out of this list.
 * THE STORE (the keeper's row O3561): where a card of the stock is taller than what a banner leaves of the
 * stock's window (the sideways phone at the first Text size under the storage's banner) the hand that lays the
 * banner over the list lays none (./column-banner.ts, PICK O3466-3), and each such moment is composed once more
 * under that banner with the stock begun lower, at every Text size (pipeline/compose/moments/store.py
 * `columned`). The Store is laid from that file where one is carried for the window and the trouble, and as
 * before everywhere else.
 * PICK O3561-1 (rule BN, the same line, is silent on a list whose one row is taller than what the banner
 * leaves; the lead's g2s199 of Dec 13, 2026: a WORKING PICK, a builder's form): the Store is of this list.
 * Undo: take `store` out of this list (and `columned` out of that file's `more`, with the names it made).
 */
export const ROOMED_WHERE_BARE = ['upgrades', 'store'] as const;
/**
 * The two words of the Pause's key legend beside the key that leaves (row O3076; pipeline/compose/legend.py): on the
 * Pause alone its own RESUME; under a prompt over it the prompts' own Cancel, which is what that key does there
 * (the control each of the three prompts' files names so, by its word's key).
 */
export const LEGEND_RESUME = 'run.pause.resume';
export const LEGEND_CANCEL = 'run.pause.leave_cancel';
/** The name of a banner's form in the composed files (research/round7/compose/dk/chrome.py `_BANNERS`), by its trouble. */
export const BANNER_FORM: Readonly<Record<Banner, string>> = { storage: 'cannot_save', other_tab: 'other_tab' };
/** How a moment composed by the build and not yet approved ends its name (pipeline/compose/README.md). */
const NOT_APPROVED = '_not_approved';

/**
 * The moment of a screen composed with the room under a trouble's banner, by the calm moment's name. A calm
 * moment that is the build's own and says so in its name (row O3043: the Stats tab with the caps) keeps that
 * one saying: the name is not ended twice.
 */
export const roomedMoment = (moment: string, trouble: Banner): string => `${BANNER_FORM[trouble]}_${moment.endsWith(NOT_APPROVED) ? moment.slice(0, -NOT_APPROVED.length) : moment}${NOT_APPROVED}`;

/**
 * The room a moment's name says it was composed for (the keeper's row O3331): the trouble whose banner it stands
 * under and the name between the two ends `roomedMoment` writes; null of a calm moment. The name between is the
 * calm moment's where that one is the planning's (a road's moment, src/ui/flow.ts); a moment of the build's own
 * has lost its own ending there (`roomedMoment` ends a name once).
 */
export function roomOfMoment(moment: string): { trouble: Banner; calm: string } | null {
  for (const trouble of Object.keys(BANNER_FORM) as Banner[]) {
    const head = `${BANNER_FORM[trouble]}_`;
    if (moment.startsWith(head) && moment.endsWith(NOT_APPROVED) && moment.length > head.length + NOT_APPROVED.length) return { trouble, calm: moment.slice(head.length, -NOT_APPROVED.length) };
  }
  return null;
}

/** A screen's file and the way to its siblings, as its binder is to be given them. */
export interface Roomed { file: LayoutFile; sibling: (moment: string) => LayoutFile | null }

/**
 * The file a screen is laid from under a trouble, and its siblings: the calm file and its siblings where no
 * trouble stands, where the screen is of neither `ROOMED` nor `ROOMED_WHERE_BARE`, and where no file with the room is carried for the
 * moment (`sibling` then answers null; the banner's law lays the banner on the calm file as before). Under a
 * trouble the siblings handed answer as the page's and are this file's own (`underTrouble`, below). A sibling
 * asked for by the binder is the one composed with the same room, where there is one, so that a row taken
 * from another moment's file is the row of the panel as it stands under the banner.
 * `sibling` is the page's own (src/app/game.ts): null where the screen holds no such moment or while its file
 * has not come; the page lays the screen again when it has.
 */
export function roomUnderBanner(screen: string, file: LayoutFile, moment: string | null, trouble: Banner | null, sibling: (moment: string) => LayoutFile | null): Roomed {
  if (trouble === null) return { file, sibling };
  if (!([...ROOMED, ...ROOMED_WHERE_BARE] as readonly string[]).includes(screen)) return { file, sibling: troubled(sibling, trouble) };
  const held = sibling(roomedMoment(moment ?? screen, trouble));
  if (held === null) return { file, sibling: troubled(sibling, trouble) };
  return { file: held, sibling: troubled((from) => sibling(roomedMoment(from, trouble)) ?? sibling(from), trouble) };
}

/**
 * A BINDER IS TOLD THAT A TROUBLE STANDS BY THE SIBLINGS IT IS GIVEN (the keeper's row O3360). The banner's law
 * (src/ui/save-banner.ts, way 2) lays the banner under a view's header after the binder, and the list under
 * the header gives it the room; a binder that has taken the same room for a thing of its own (the wallet's pill
 * on a line of its own under the header, ./wallet.ts) leaves the law none, and the banner is then not laid
 * (MEASURED Dec 12, 2026, tests/ui/binders/wallet-own-line.test.ts before this stood: 110 of 253 of a file, a
 * gold and a trouble on the upright phone). PICK: the banner of rule BN outranks; under a trouble the binder
 * keeps that room. A binder's context names no trouble (src/ui/bind.ts is the app builder's), and the one thing
 * this file hands the page for the binder beside the file is `sibling`: under a trouble it is this file's own,
 * answering as the page's does, and `underTrouble` knows it. The page's own `sibling` is never marked.
 */
const TROUBLED = new WeakMap<(moment: string) => LayoutFile | null, Banner>();
function troubled(sibling: (moment: string) => LayoutFile | null, trouble: Banner): (moment: string) => LayoutFile | null {
  const own = (moment: string): LayoutFile | null => sibling(moment);
  TROUBLED.set(own, trouble);
  return own;
}
/**
 * The trouble a binder's `sibling` was handed under (`roomUnderBanner`), or null of the page's own (the keeper's
 * row O3465): a binder that lays the banner itself, where the banner's law has no way (the World Map,
 * ./map-banner.ts), reads here which banner it is.
 */
export const troubleOf = (sibling: ((moment: string) => LayoutFile | null) | undefined): Banner | null => (sibling === undefined ? null : TROUBLED.get(sibling) ?? null);
/** Whether a binder's `sibling` is the one handed under a trouble of the save (`roomUnderBanner`): the banner's law will lay a banner after it. */
export const underTrouble = (sibling: ((moment: string) => LayoutFile | null) | undefined): boolean => troubleOf(sibling) !== null;
