// The troubles of the save that lay a banner on the Title and on Main (GAME-PLAN-exact-rules.md H6: another
// tab holds the game; H7: storage refuses a write). The names are those of the notices' own binder
// (src/ui/binders/save_notices.ts, TROUBLES), held equal by the tests; that binder's reducer takes a press on
// a banner's offers (its `press`: "Null for a control of the view under the notice"), so no reducer of G2
// takes them. Kept apart from that file so the Title loads nothing of the rules. Not a binder.
export const BANNERS = ['storage', 'other_tab'] as const;
export type Banner = (typeof BANNERS)[number];
