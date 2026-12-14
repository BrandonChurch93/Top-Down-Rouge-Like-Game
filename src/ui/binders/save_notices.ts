// The binder of the storage and tab notices: which notice a trouble shows on which view, and the menu's own
// values under the one that lies on the Main Menu. The notices' words are fixed (GAME-PLAN-text.md
// `menu.save.*`; game-plan/SCREENS-menus.md l.14; exact rules H6, H7, H9).
// See src/ui/bind.ts for a binder's shape.
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { saveA } from './fixtures/account';
import { UNREADABLE, show as showResume } from './resume_panel';
import type { ResumeView } from './resume_panel';
import { viewIn } from './g2/view';
import { layOwnPointedRules } from '../own-rules';
import type { Step } from '../road';
import { sayAnswer } from '../view-answer';

export const screens = ['save_notices'] as const;

/**
 * What is wrong: storage refuses a write (H7), another tab holds the game (H6), the save is of a newer
 * version or is damaged (H9, LR409), or a controller was unplugged on a menu (nothing new is drawn there).
 */
export const TROUBLES = ['storage', 'other_tab', 'newer', 'damaged', 'controller_lost'] as const;
export type Trouble = (typeof TROUBLES)[number];
/** The view the notice lies on. */
export const GROUNDS = ['title', 'main', 'settings'] as const;
export type Ground = (typeof GROUNDS)[number];

const MOMENTS: Record<Trouble, Partial<Record<Ground, string>> | string> = {
  storage: { title: 'cannot_save_first_launch', settings: 'cannot_save_banner' },
  other_tab: { main: 'other_tab_read_only', settings: 'other_tab' },
  newer: 'incompatible',
  damaged: 'unreadable',
  controller_lost: 'controller_lost_menu',
};
/**
 * The moment a trouble has on a view, or null where the lists compose none (the storage banner on the Main
 * Menu, the other tab's notice on the Title): the banner has a layout only on the views named here.
 */
export function noticeMoment(trouble: Trouble, ground: Ground): string | null {
  const of = MOMENTS[trouble];
  return typeof of === 'string' ? of : of[ground] ?? null;
}

/** The key each trouble's notice says, and the keys of what it offers. */
export const SAYS: Record<Trouble, string | null> = {
  storage: 'menu.save.cannot_save', other_tab: 'menu.save.other_tab', newer: 'menu.save.incompatible', damaged: 'menu.save.unreadable', controller_lost: null,
};
export const OFFERS: Record<Trouble, readonly string[]> = {
  storage: ['menu.save.retry', 'menu.save.export_btn'],
  other_tab: ['menu.save.take_over'],
  newer: ['menu.save.export_code', 'menu.save.play_unsaved', 'menu.save.delete_btn'],
  damaged: ['menu.save.export_code', 'menu.save.play_unsaved', 'menu.save.delete_btn'],
  controller_lost: [],
};
/**
 * The storage banner where a Retry found the stored profile changed while this page could not save (exact rules
 * H7, l.131; the lead's ruling sb47 of Dec 11, 2026, with the keeper's rows O2851 and O2978): its one sentence
 * and its two ways on, Export code first and the return to the saved profile after it. Retry save is none of
 * them. The words are marked picks of the data (pipeline/words.picks.tsv), working words until approved.
 */
export const CHANGED_SAYS = 'menu.save.changed';
export const CHANGED_OFFERS = ['menu.save.export_btn', 'menu.save.load_saved'] as const;

/** Lay the menu's own values under a notice: the wallet, the open level and the saved run's card, where the file holds them. */
export function show(elements: LayoutElement[], menu: ResumeView): void {
  showResume(elements, menu);
}

/**
 * The menu shown under a notice until the save exists. PICK (research/round7/compose/list/SCREENS-menus.md
 * l.111, "Save A (early Keep): wallet 1,997, Keep Levels 1 to 3 cleared, Level 4 open, read-only").
 */
export function shownView(): ResumeView {
  const a = saveA();
  return { wallet: a.wallet, open: a.open, run: a.run ?? UNREADABLE };
}

export const bind: Binder = (elements, ctx) => {
  // The view the road hands (the menu's own, behind the notice), or Save A where it hands none (the keeper's row O2687).
  show(elements, viewIn<ResumeView>(ctx) ?? shownView());
  sayAnswer(elements, [SAYS.newer, SAYS.damaged], ctx.view);
  // Every stand-in of the pointed rule that is this screen's own is laid from the kit (src/ui/pointed-rule.ts:
  // arm, star, arm mirrored in the rule's own box), after the view; a rule of the screen copied behind it stays
  // as that screen's own binder leaves it (src/ui/own-rules.ts).
  layOwnPointedRules(elements);
};

/** What a notice is: the trouble, and the view it lies on. */
export interface NoticeView {
  trouble: Trouble; ground: Ground;
  /** The storage banner alone: the stored profile changed while this page could not save (`CHANGED_OFFERS`). */
  changed?: boolean;
}
export const DELETE_SAVE = 'delete_save';
export const TITLE = 'title';
/** What each offer of a notice asks: a deed of the save and what follows, or the screen it opens. */
const ASKS: Readonly<Record<string, { deed: string; then: 'stay' | { screen: string } } | { open: string; with: unknown }>> = {
  'menu.save.retry': { deed: 'retry_save', then: 'stay' },
  'menu.save.export_btn': { deed: 'export', then: 'stay' },
  'menu.save.export_code': { deed: 'export', then: 'stay' },
  'menu.save.take_over': { deed: 'take_over', then: 'stay' },
  'menu.save.load_saved': { deed: 'load_saved', then: 'stay' },
  'menu.save.play_unsaved': { deed: 'play_unsaved', then: { screen: TITLE } },
  'menu.save.delete_btn': { open: DELETE_SAVE, with: { step: 'first' } },
};
/**
 * A press on a notice (src/ui/road.ts; exact rules H6, H7, H9 with LR409): one of the offers of its trouble.
 * Null for a control of the view under the notice: that view's own reducer takes it.
 */
export function press(view: NoticeView, control: string): Step<NoticeView> | null {
  const offers: readonly string[] = view.trouble === 'storage' && view.changed === true ? CHANGED_OFFERS : OFFERS[view.trouble];
  const ask = offers.includes(control) ? ASKS[control] : undefined;
  if (ask === undefined) return null;
  return 'open' in ask ? { kind: 'open', view, screen: ask.open, with: ask.with } : { kind: 'deed', view, deed: { type: ask.deed }, then: ask.then };
}
