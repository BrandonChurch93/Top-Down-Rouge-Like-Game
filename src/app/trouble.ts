// The trouble of the save as the screens show it (game-plan/GAME-PLAN-exact-rules.md l.129, H6: another page
// holds the profile; l.131, H7: storage refuses). The save says how it stands (./save/saves, SaveStatus); the
// Title's and Main's views carry the banner's name (src/ui/binders/g2/trouble.ts), and a press on a banner's
// offer is the notices' reducer's (src/ui/binders/save_notices.ts). This file is the table between them.
import type { Banner } from '../ui/binders/g2/trouble';
import type { Ground, Trouble } from '../ui/binders/save_notices';
import type { LocalAccount, SaveStatus } from './save/index';

/** The banner of each way the save stands; none while it saves. */
const BANNER_OF: Readonly<Record<SaveStatus, Banner | undefined>> = { saved: undefined, cannotSave: 'storage', elsewhere: 'other_tab' };
export const bannerOf = (status: SaveStatus): Banner | undefined => BANNER_OF[status];
/**
 * The banner of a page that plays on beside a store this build cannot read (`unreadOf`): the save writes
 * nothing over that store, so where it names no trouble of its own the banner is the storage's
 * (game-plan/SCREENS-menus.md l.550: "Playing on puts the banner of rule BN on every menu"; the save's own
 * word stays `saved` there, src/app/save/saves.ts, `held`).
 */
export const bannerBeside = (status: SaveStatus): Banner | undefined => BANNER_OF[status] ?? BANNER_OF.cannotSave;

/**
 * THE STORE THIS BUILD CANNOT READ (game-plan/GAME-PLAN-exact-rules.md l.135, H9; game-plan/SCREENS-menus.md
 * l.550; the keeper's row O3100): what the save says of the store at launch (./save/saves, LocalAccount), as the
 * trouble of the notices whose full view opens before the Title, or null for a store the page reads, a first
 * launch, and a store that did not answer (that one is the storage's banner by the save's own standing).
 * PICK (the plan names two views, "too new, or broken"): an older save that no migrator brings to this build
 * is told by the save as one that does not read, and has the view of the broken one.
 * To undo: a word of its own in `LocalAccount` (./save/saves) where `readAccount` finds no migrator
 * (./save/account), and its row below.
 */
const UNREAD_OF: Readonly<Partial<Record<LocalAccount, Trouble>>> = { newer: 'newer', invalid: 'damaged' };
export const unreadOf = (local: LocalAccount): Trouble | null => UNREAD_OF[local] ?? null;
/** The ground that view lies on: it stands before the Title, and has the one composed form. */
export const RECOVERY_GROUND: Ground = 'title';
/**
 * The deeds the view's offers ask (src/ui/binders/save_notices.ts, ASKS; tests/app/unread-save-road.test.ts
 * holds the two equal): the export of what can be read, and playing on in memory. Its third offer opens the
 * two-step Delete and asks no deed of its own.
 */
export const RECOVERY_DEED = { exportCode: 'export', playUnsaved: 'play_unsaved' } as const;
/**
 * THE WORDS THE VIEW ANSWERS A PRESS ON ITS EXPORT WITH (the keeper's row O3134; the lead's ruling sb59 (2) of
 * Dec 11, 2026, 8:00 AM MT: "the press on EXPORT CODE is answered in words on the view (the line of
 * menu.save.export_done where a code was made, one new sentence where nothing reads ...)"): the keys of the two
 * answers. `made` is the plan's line after an Export (game-plan/GAME-PLAN-text.md l.383); `none` is a marked
 * pick of the data (pipeline/words.picks.tsv), working words until approved.
 */
export const RECOVERY_ANSWER = { made: 'menu.save.export_done', none: 'menu.save.export_none' } as const;

/** The screens a banner lies on, by the ground the notices name them with. */
export const GROUND_OF: Readonly<Record<string, Ground>> = { title: 'title', main_menu: 'main' };

/**
 * The ground a press on a banner's offer is told with on a screen that carries the banner in no view of its
 * own (`Core.banner`: every screen that is no live play carries it). The notices' grounds say which composed
 * form a notice has; what an offer asks is the trouble's alone (src/ui/binders/save_notices.ts, `press` reads
 * no ground). The Settings are told by their own; every other such screen by Main's.
 */
export const SETTINGS_GROUND: Ground = 'settings';
export const NO_GROUND: Ground = 'main';

/** A view with the banner that stands now, in place of the one it carried. */
export function laid<V>(view: V, banner: Banner | undefined): V {
  if (view === null || typeof view !== 'object') return view;
  const { trouble: _was, ...rest } = view as V & { trouble?: Banner };
  void _was;
  return (banner === undefined ? rest : { ...rest, trouble: banner }) as V;
}
/** The banner a view carries. */
export const carried = (view: unknown): Banner | undefined => (view !== null && typeof view === 'object' ? (view as { trouble?: Banner }).trouble : undefined);

/**
 * The deeds a banner's offers ask (src/ui/binders/save_notices.ts, ASKS; tests/app/trouble.test.ts holds the two
 * equal). `loadSaved` is the return to the saved profile, the storage banner's in its changed state alone
 * (`CHANGED_OFFERS` there; exact rules l.131, H7; the lead's ruling sb47).
 */
export const NOTICE_DEED = { retry: 'retry_save', exportCode: 'export', takeOver: 'take_over', loadSaved: 'load_saved' } as const;
