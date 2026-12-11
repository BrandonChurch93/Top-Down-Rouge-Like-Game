// The trouble of the save as the screens show it (game-plan/GAME-PLAN-exact-rules.md l.129, H6: another page
// holds the profile; l.131, H7: storage refuses). The save says how it stands (./save/saves, SaveStatus); the
// Title's and Main's views carry the banner's name (src/ui/binders/g2/trouble.ts), and a press on a banner's
// offer is the notices' reducer's (src/ui/binders/save_notices.ts). This file is the table between them.
import type { Banner } from '../ui/binders/g2/trouble';
import type { Ground } from '../ui/binders/save_notices';
import type { SaveStatus } from './save/index';

/** The banner of each way the save stands; none while it saves. */
const BANNER_OF: Readonly<Record<SaveStatus, Banner | undefined>> = { saved: undefined, cannotSave: 'storage', elsewhere: 'other_tab' };
export const bannerOf = (status: SaveStatus): Banner | undefined => BANNER_OF[status];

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
