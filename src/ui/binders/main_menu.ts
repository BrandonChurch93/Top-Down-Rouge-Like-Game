// The Main menu: the wallet, the level that is open and the two doors that are earned, from a view of the
// account; and its reducer (src/ui/road.ts): each door an `open` naming its screen. Where the road holds no
// view of the screen the file stands as composed. The gear is the app's (it opens the Settings); the Resume
// card tells the ride kept where the view holds it, laid by the Resume panel's own hands
// (src/ui/binders/resume_panel.ts `show`: the land's picture, its level, its clock, the build strip); a
// banner's offers are the notices' reducer's (src/ui/binders/save_notices.ts).
import { levels } from '../../data/index';
import { stepHz } from '../../sim/contract/ticks';
import { clockText, count, each, named, setText, setVars } from '../bind';
import type { BindContext, Binder } from '../bind';
import { controlId } from '../compose';
import type { LayoutElement, LayoutFile } from '../layouts';
import { LINE_HEIGHT, lineCount, saidBy, wordWidth } from '../own-words';
import { sizeAt } from '../text-size';
import type { Step } from '../road';
import { TABS } from './codex_armoury';
import type { Kept } from './g2/account';
import { clearsOf, hasRun, levelName, openLevel, rideOf } from './g2/account';
import type { SavedRun } from './fixtures/account';
import { UNREADABLE, show as showCard } from './resume_panel';
import { OPENS } from './g2/deeds';
import type { Banner } from './g2/trouble';
import { MOUNTS } from './stable';
import { holdsNew } from './store';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { pointed } from './g2/pointed';

export const screens = ['main_menu'] as const;

/**
 * The doors that are locked until earned, by the end of their text key (game-plan/GAME-PLAN-exact-rules.md
 * l.145, I3: "Show Codex locked with the first boss kill condition and Stable locked with the first mutation
 * condition until earned"). Each one's lock line is its key and `_lock`.
 */
export const EARNED = ['stable', 'codex'] as const;
export type Door = (typeof EARNED)[number];
export const doorKey = (door: Door): string => `menu.main.${door}`;
export const lockKey = (door: Door): string => `${doorKey(door)}_lock`;

/** What Main reads of the account, and the lock tip that is open. */
export interface MainView {
  gold: number;
  /** The level to win next: the line under LEVEL SELECT. */
  open: { land: string; level: number };
  /** Whether a ride is saved: the Resume card stands. */
  run: boolean;
  /**
   * THE RECORD OF THE OPEN LEVEL (row O3220; game-plan/GAME-PLAN-text.md l.346, `menu.main.longest`, "Best time on an
   * uncleared level; left off until a run on that level has ended"; game-plan/SCREENS-menus.md l.191, "Use the same
   * words wherever the menu repeats a stage record"): the longest a ride of the open level stood, in the wave clock's
   * ticks. Not named: no ride on it has ended, or the level is won (LR14: "do not show a best time").
   */
  longest?: number;
  /**
   * The ride saved is one this build cannot read (GAME-PLAN-exact-rules.md l.135, H9; game-plan/SCREENS-menus.md
   * l.578, LR390 with LR490 N15: it "keeps its Resume card where it was, drawn dark: the heading `RESUME`, the
   * `warning` icon and the reason line; no land, level, clock or build strip ... `LEVEL SELECT` on Main lead[s]").
   * The account says it by the Resume panel's own word for such a ride (`UNREADABLE`) as the ride kept. Not named:
   * the ride is one the build reads, or none.
   */
  unread?: true;
  /** The doors earned. */
  doors: readonly Door[];
  /** The locked door whose lock tip is open (game-plan/SCREENS-menus.md l.576, LR243: one at a time). */
  tip: Door | null;
  /**
   * The oldest earned presentation not yet seen, where there is one: VIEW VICTORY stands
   * (GAME-PLAN-exact-rules.md l.89, F6: "Main shows View victory for an unfinished presentation ... If
   * several are deferred, show the oldest first"). Not named: none is owed.
   */
  victory?: Pending;
  /**
   * Whether the Store holds a new thing: the gold `NEW` stands over STORE while it does (game-plan/SCREENS-menus.md
   * l.113; LEAD-RULINGS.md LR430 (2), (3)). Not named (a view made by hand): the file's own badge stands as composed.
   */
  fresh?: boolean;
  /**
   * The Stable holds a new mount (row O2722; LEAD-RULINGS.md LR430 (2): the badge stands "on Main's entry to that
   * screen"; (3): "Each clears when nothing under it is new"): the gold `NEW` stands over STABLE while it does and
   * STABLE is earned (`wearsStable`). Named only where it does, so a view of no new mount is the view it was.
   */
  freshStable?: true;
  /** The trouble of the save whose banner lies on Main, given by the app (not of the account). Not named: none. */
  trouble?: Banner;
  /** The ride kept, where the account hands it whole: the Resume card tells it. Not named: the card stands as its file composes it. */
  ride?: SavedRun;
  /**
   * The receipt of a ride just abandoned, laid on the view by the app when ABANDON is confirmed from Resume
   * (game-plan/SCREENS-menus.md l.579: "Confirm from Resume goes to Main with the receipt"). It stands in the
   * room the Resume card left until the player leaves Main (LEAD-RULINGS.md LR385). Not named: none.
   */
  receipt?: Receipt;
  /**
   * A notice of the packs owed to a screen of the menus, laid on the view by the app when Main is the first
   * menu screen after a run (game-plan/PACKS.md l.170: "The notices of states 8 and 10 stand on the first menu
   * screen after the run"). It stands until the next press on Main. Not named: none.
   */
  notice?: Said;
}
/** A notice of the packs: the key of its line and its blanks (src/app/doorways/pack-pages.ts, `PackNotice`). */
export interface Said { key: string; vars: Record<string, string> }
/** A receipt: the key of its line (game-plan/GAME-PLAN-text.md, `menu.abandon.receipt`) and the gold kept. */
export interface Receipt { key: string; amount: number }
/** The line of an abandoned ride's receipt. */
export const ABANDONED = 'menu.abandon.receipt';
/**
 * The receipt a view shows, or null. None beside a ride kept (the card stands in its room), and none where
 * nothing was kept (the lead's sa20 (2), Dec 9, 2026: "no line where nothing was kept; at 0 gold Main shows no
 * receipt").
 */
export const receiptOf = (view: MainView): Receipt | null => (!view.run && view.receipt !== undefined && view.receipt.amount > 0 ? view.receipt : null);
/** A view as Main is left: the lock tip shut, the receipt gone (LR385: it "stays until the player leaves Main") and the packs' notice told. */
export function leftMain(view: MainView): MainView {
  const { receipt: _gone, notice: _told, ...rest } = view;
  return { ...rest, tip: null };
}
/** One entry of the account's `pending`, as the save keeps it. */
export type Pending = NonNullable<Kept['pending']>[number];

export const LEVEL_SELECT = 'level_select';
export const RESUME_CARD = 'resume_card';
/** The heading of the Resume card, by its key in the data's text: the dark card of a ride that cannot be read holds it as its own word. */
const RESUME_HEAD = 'menu.title.resume';
export const UPGRADES = 'menu.main.upgrades';
export const STORE = 'menu.main.store';
export const VIEW_VICTORY = 'menu.main.view_victory';

/** The end of a moment's name where the lock tip of each door is open (the planning's two: `locked_row_tooltip`, `locked_row_tooltip_codex`). */
const TIP_END: Record<Door, '' | '_codex'> = { stable: '', codex: '_codex' };
/** The trouble under which Main is read-only (exact rules H6; LR500, which changes LR410: the read-only Main under a banner). */
export const READ_ONLY: Banner = 'other_tab';
/**
 * What the read-only Main does not open: the composed `second_tab` dims the first four and leaves the Stable
 * and the Codex open. PICK (exact rules H6 names "starting, resuming, buying ..." and not the reveal; F6: the
 * presentation's Next "plays the mount reveal, then opens the revealed land"): VIEW VICTORY is shut with them,
 * for seeing the presentation through changes the profile, which a read-only tab cannot write; the build's
 * composed `other_tab_view_victory_not_approved` shows it disabled.
 */
export const SHUT_READ_ONLY: readonly string[] = [RESUME_CARD, LEVEL_SELECT, UPGRADES, STORE, VIEW_VICTORY];
export const readOnly = (view: MainView): boolean => view.trouble === READ_ONLY;
/** The trouble whose banner tells that nothing is being saved (exact rules H7); Main stays whole under it. */
export const UNSAVED: Banner = 'storage';

/** The moments of Main a view asks for. Those named not approved are the build's own composed files (pipeline/compose/layouts/main_menu/): Brandon has not seen them. */
/**
 * The build's copy of the planning's `view_victory` (pipeline/compose/moments/main_menu.py, not approved): the
 * same page, the seal of VIEW VICTORY named by the kit's row, which the painter draws. The planning's own
 * names it by the path of a file of the kit, which the game does not hold. PICK of the lead (10:41 AM MT, Dec
 * 3, 2026, by G's mail of 10:42): the build's copy is shown in the planning's place; the planning's stays as it is.
 */
export const VICTORY_BUILT = 'view_victory_not_approved';
/** How a moment composed by the build and not yet approved ends its name (pipeline/compose/README.md). */
const NOT_APPROVED = '_not_approved';
/**
 * How the moment of Main that says the record of the open level ends its name (row O3220;
 * pipeline/compose/moments/main_menu.py, `LONGEST`: every carried moment of Main composed once more with LEVEL
 * SELECT's second line, the build's own, not approved), and that moment by the one that says none. The planning's
 * `view_victory` has its twin under the name of the build's copy of it.
 */
export const WITH_RECORD = `_longest${NOT_APPROVED}`;
export const RECORD = 'menu.main.longest';
export function withRecord(calm: string): MainMoment {
  return `${calm.endsWith(NOT_APPROVED) ? calm.slice(0, -NOT_APPROVED.length) : calm}${WITH_RECORD}`;
}
/**
 * The heads of the files that hold the card of a ride kept, by the card (the gold card of a ride the build
 * reads, the dark card of one it cannot: row O2618) and by the save's trouble (none, the storage banner, the
 * other tab's). Each names the file of the card alone (`CARD_FILE`) and, with a lock tip open, the build's own
 * file of the card and the tip together (row O2838; pipeline/compose/moments/main_menu.py, not approved).
 */
type CardHead = 'saved' | 'cannot_save_saved' | 'second_tab' | 'saved_unreadable' | 'cannot_save_unreadable' | 'other_tab_unreadable';
/**
 * The heads of the files that hold VIEW VICTORY, by the save's trouble (none, the storage banner, the other
 * tab's). With a lock tip open each names the build's own file of VIEW VICTORY and the tip together (the keeper's
 * row of rev 278, thing (a); pipeline/compose/moments/main_menu.py, not approved).
 */
type VictoryHead = 'view_victory' | 'cannot_save_view_victory' | 'other_tab_view_victory';
const CARD_FILE: Readonly<Record<CardHead, Calm>> = {
  saved: 'saved', cannot_save_saved: 'cannot_save_saved_not_approved', second_tab: 'second_tab',
  saved_unreadable: 'saved_unreadable', cannot_save_unreadable: 'cannot_save_unreadable_not_approved', other_tab_unreadable: 'other_tab_unreadable_not_approved',
};
export type MainMoment = Calm | `${string}${typeof WITH_RECORD}`;
type Calm =
  | 'saved' | 'second_tab' | 'cannot_save_saved_not_approved'
  | 'saved_unreadable' | 'cannot_save_unreadable_not_approved' | 'other_tab_unreadable_not_approved'
  | `${CardHead}_tooltip${'' | '_codex'}_not_approved`
  | `${VictoryHead}_tooltip${'' | '_codex'}_not_approved`
  | 'view_victory' | typeof VICTORY_BUILT | `locked_row_tooltip${'' | '_codex'}` | 'early_locked'
  | 'other_tab_not_approved' | `other_tab_tooltip${'' | '_codex'}_not_approved` | 'other_tab_view_victory_not_approved'
  | 'cannot_save_not_approved' | `cannot_save_tooltip${'' | '_codex'}_not_approved` | 'cannot_save_view_victory_not_approved'
  | 'early_new_not_approved' | `tooltip${'' | '_codex'}_new_not_approved`
  | 'cannot_save_new_not_approved' | `cannot_save_tooltip${'' | '_codex'}_new_not_approved`;
/**
 * The file of a Main at rest (no Resume card, no VIEW VICTORY) that wears the gold `NEW` over STORE, by the file
 * that shows the same without it (row O2418; pipeline/compose/moments/main_menu.py, not approved): the build's
 * own, composed with the room the badge stands in. The Resume card's files and VIEW VICTORY's hold the badge
 * themselves; under the other tab's banner STORE takes no press and no file wears one (PICK, LR430 (2), "Main's
 * entry to that screen": a door that does not open is no entry; the planning's module lays none there).
 */
export const WITH_NEW: Readonly<Partial<Record<Calm, Calm>>> = {
  early_locked: 'early_new_not_approved',
  locked_row_tooltip: 'tooltip_new_not_approved',
  locked_row_tooltip_codex: 'tooltip_codex_new_not_approved',
  cannot_save_not_approved: 'cannot_save_new_not_approved',
  cannot_save_tooltip_not_approved: 'cannot_save_tooltip_new_not_approved',
  cannot_save_tooltip_codex_not_approved: 'cannot_save_tooltip_codex_new_not_approved',
};

/**
 * The composed moment of a view. With a ride saved the Resume card stands: read-only under the other tab's
 * banner, whole under the storage banner. With none saved, under each banner and under none: VIEW VICTORY
 * where a presentation is owed, else a lock tip that is open, else the menu alone. A banner and what else
 * Main shows stand together, so no order between them is picked. A lock tip that is open stands beside the
 * Resume card too, the gold card and the dark one, under each banner and under none (row O2838;
 * game-plan/SCREENS-menus.md l.576 and exact rules I3 except no Main that holds a ride): the build's own files,
 * not approved. So it stands beside VIEW VICTORY, under each banner and under none (the keeper's row of rev 278,
 * thing (a); the same two lines except no Main with a show owed): the build's own files, not approved. NOT
 * SHOWN, for no file of Main is composed with it: VIEW VICTORY beside the Resume card. A
 * receipt of an abandoned ride stands on the Resume card's file, in the card's room (`layReceipt`), with the
 * lock tip that file holds, and what is not shown beside the card is not shown beside it. Where the planning's `view_victory` is
 * asked for and `moments`, the moments the screen holds in this window, has the build's copy of it
 * (`VICTORY_BUILT`), the copy is taken in its place. While the Store holds a new thing (`fresh`), a Main at
 * rest is the file composed with the gold `NEW` over STORE (`WITH_NEW`).
 */
export function momentOf(view: MainView, moments: readonly string[] = []): MainMoment {
  const calm = calmOf(view, moments);
  // The record of the open level: the same moment composed with LEVEL SELECT's second line; where the window is
  // told to hold no such file, the file without it (no line is laid where no room is composed).
  // PICK (rule 24, mine; PACKS.md l.170 gives the packs' notice its place, "the first menu screen after the run",
  // and GAME-PLAN-text.md l.346 lets the record be "left off"): while the packs' notice stands the record waits
  // for the press that puts the notice away. The notice is laid in what room a file leaves (`layNotice`), and
  // under the line the column is higher: MEASURED Dec 11, 2026, on the upright phone at the widest text, under
  // the storage banner with a ride kept, the file with the line leaves the longest pack's name no room off a
  // control, and the notice was not laid at all (one file of the 360 with no lock tip, one notice of its six).
  const told = view.longest === undefined || view.notice !== undefined ? undefined : withRecord(calm);
  return told === undefined || (moments.length > 0 && !moments.includes(told)) ? calm : told;
}
function calmOf(view: MainView, moments: readonly string[]): Calm {
  const of = listed(view);
  if (of === 'view_victory') return moments.includes(VICTORY_BUILT) ? VICTORY_BUILT : of;
  // While the Store holds a new thing or the Stable a new mount, the file composed with the badge and its room
  // (the room lies over the whole row of the doors, STABLE's as STORE's); where the window is told
  // to hold no such file, the file without it (no badge is laid where no room is composed).
  const worn = view.fresh === true || wearsStable(view) ? WITH_NEW[of] : undefined;
  return worn === undefined || (moments.length > 0 && !moments.includes(worn)) ? of : worn;
}
function listed(view: MainView): Calm {
  // A ride the build cannot read: the dark card's own files (row O2618). The planning composes it under no banner
  // (`saved_unreadable`); under each banner the build's own, not approved (pipeline/compose/moments/main_menu.py).
  // PICK (rule 24; no file composes VIEW VICTORY beside the dark card): as beside the gold card, it is not shown.
  // A receipt stands in the Resume card's room on the card's own file, so that nothing else moves (LR385).
  const tip = view.tip === null ? null : TIP_END[view.tip];
  const card: CardHead | null = view.run && view.unread === true
    ? (readOnly(view) ? 'other_tab_unreadable' : view.trouble === UNSAVED ? 'cannot_save_unreadable' : 'saved_unreadable')
    : view.run || receiptOf(view) !== null ? (readOnly(view) ? 'second_tab' : view.trouble === UNSAVED ? 'cannot_save_saved' : 'saved') : null;
  // The card and an open lock tip together: the build's own file of the two (row O2838).
  if (card !== null) return tip !== null ? `${card}_tooltip${tip}_not_approved` : CARD_FILE[card];
  // VIEW VICTORY and an open lock tip together: the build's own file of the two (rev 278 (a)).
  if (view.victory !== undefined && tip !== null) return `${readOnly(view) ? 'other_tab_view_victory' : view.trouble === UNSAVED ? 'cannot_save_view_victory' : 'view_victory'}_tooltip${tip}_not_approved`;
  if (readOnly(view)) return view.victory !== undefined ? 'other_tab_view_victory_not_approved' : tip !== null ? `other_tab_tooltip${tip}_not_approved` : 'other_tab_not_approved';
  if (view.trouble === UNSAVED) return view.victory !== undefined ? 'cannot_save_view_victory_not_approved' : tip !== null ? `cannot_save_tooltip${tip}_not_approved` : 'cannot_save_not_approved';
  return view.victory !== undefined ? 'view_victory' : tip !== null ? `locked_row_tooltip${tip}` : 'early_locked';
}

/**
 * Lay a view over a copy of a file of Main: the wallet, the open level, and each earned door open or locked
 * (a locked door keeps its place and its word and wears the lock: the state the composed locked door has),
 * and on the Resume card the ride kept: its land and that land's picture, its level, its clock, what it carries.
 * The lock tip, VIEW VICTORY and the banner are the file's own: `momentOf` names the file that holds them.
 */
export function show(elements: LayoutElement[], view: MainView, from?: Pick<BindContext, 'file' | 'sibling'>): void {
  // The dark card of a ride the build cannot read takes the press of the Resume card (LR390: "it can be pressed and
  // can take the focus"): the composed file names it by words of its own, so its control is told here, before
  // anything of the page is laid by the column it stands in.
  if (view.unread === true) for (const el of each(elements)) if (el.role !== undefined && (el.children ?? []).some((kid) => kid.text_key === RESUME_HEAD)) el.control = RESUME_CARD;
  const receipt = receiptOf(view);
  if (receipt !== null) layReceipt(elements, receipt, view, from);
  if (view.notice !== undefined) layNotice(elements, view.notice, from);
  setText(named(elements, 'wallet'), count(view.gold));
  const land = levels.find((l) => l.code === view.open.land);
  if (land !== undefined) setVars(elements, 'menu.main.land_line', { land: land.name, level: view.open.level });
  // The record of the open level, where the file holds its line (`momentOf`).
  if (view.longest !== undefined) setVars(elements, RECORD, { clock: clockText(view.longest) });
  for (const el of each(elements)) {
    const door = EARNED.find((d) => el.text_key === doorKey(d));
    if (door === undefined) continue;
    if (view.doors.includes(door)) delete el.state; else el.state = 'locked';
  }
  // STABLE's badge is laid from STORE's before STORE's is taken off: the file composes the one.
  if (wearsStable(view)) layStableBadge(elements);
  if (view.fresh === false) clearBadge(elements);
  // The Resume card, where the file holds one: the ride kept, by the hands that lay it on the Resume panel.
  if (view.run && view.ride !== undefined) showCard(elements, { wallet: view.gold, open: view.open, run: view.ride });
}


/** The gold `NEW` over STORE, by its word's key in the data's text. */
const NEW = 'menu.main.new';
const isStore = (el: LayoutElement): boolean => el.text_key === STORE;
const isBadge = (el: LayoutElement): boolean => el.text_key === NEW;
/** The door of the Stable among Main's earned doors. */
const STABLE: Door = 'stable';
/** Whether STABLE wears the gold `NEW`: the Stable holds a new mount and its door is earned (a door that does not open is no entry). */
export const wearsStable = (view: MainView): boolean => view.freshStable === true && view.doors.includes(STABLE);
/** Whether two boxes on the page share ground. */
const crossed = (a: number[], b: number[]): boolean =>
  Math.min(a[X]! + a[W]!, b[X]! + b[W]!) > Math.max(a[X]!, b[X]!) + HAIR && Math.min(a[Y]! + a[H]!, b[Y]! + b[H]!) > Math.max(a[Y]!, b[Y]!) + HAIR;
/** The list that holds an element, and its place there. */
function placeOf(list: LayoutElement[], is: (el: LayoutElement) => boolean): { list: LayoutElement[]; at: number } | null {
  for (let at = 0; at < list.length; at += 1) {
    if (is(list[at]!)) return { list, at };
    const under = placeOf(list[at]!.children ?? [], is);
    if (under !== null) return under;
  }
  return null;
}
/**
 * THE GOLD `NEW` OVER STABLE (row O2722, piece C; LR430 (2)). The planning composes the badge over STORE alone;
 * the room it stands in lies over the whole row of the doors, and STABLE stands in that row.
 * PICK O2722-1 (game-plan/LEAD-RULINGS.md l.553, LR430 (2): "on a tab that holds one (at the tab's top right
 * corner, never over its label), and on Main's entry to that screen": that it stands there, and not where): a copy
 * of the file's own badge, on STABLE as the file lays it on STORE: the door and its badge a pair in the door's
 * box, the badge as large, as high over the door's top and as far in from the door's right side. Laid only on a
 * file that holds the badge (so its room) and STABLE bare. To undo: `show` does not call this and `momentOf` asks
 * `view.fresh` alone.
 * PICK O2722-2 (game-plan/SCREENS-menus.md l.576: "where the tooltip above and below the entry would both cover a
 * control, as on the upright phone, the same line stands as a notice plate": it speaks of a control, and of a
 * badge under the tip neither it nor LR430 says a word): where the lock tip open in the file would lie on the
 * badge (the sideways phone, the tip over CODEX), the badge is not laid while that tip is open; the next tap
 * puts the tip away (LR243) and the badge stands again. Why: the composer keeps a lock tip clear of a badge
 * by laying the tip in the room beside it (pipeline/compose/moments/main_menu.py, `lock_tip_`, the pick of row
 * O2418), and a binder lays no tip: its words are the library's to break. Since row O3742 the composer keeps the
 * tip clear of STABLE's place too (the same file, `place`), so no carried file yields here; the line stays as the
 * guard of a file that does not keep clear, held by a made case (tests/ui/binders/main-new-over-stable.test.ts,
 * 2b). To undo: take the lines of `tip` out.
 */
function layStableBadge(elements: LayoutElement[]): void {
  const pair = placeOf(elements, (el) => (el.children ?? []).some(isStore) && (el.children ?? []).some(isBadge));
  const at = placeOf(elements, (el) => el.text_key === doorKey(STABLE));
  if (pair === null || at === null) return;
  const kids = pair.list[pair.at]!.children!, [store, badge, door] = [kids.find(isStore)!, kids.find(isBadge)!, at.list[at.at]!];
  if (store.box === undefined || badge.box === undefined || door.box === undefined) return;
  const inset = store.box[W]! - (badge.box[X]! + badge.box[W]!);
  const [stands, tip] = [boxOnPage(elements, (el) => el === door), boxOnPage(elements, (el) => (el.children ?? []).some(isLockLine)) ?? boxOnPage(elements, isLockLine)];
  if (stands === null) return;
  const mine = [stands[X]! + door.box[W]! - inset - badge.box[W]!, stands[Y]! + badge.box[Y]!, badge.box[W]!, badge.box[H]!];
  if (tip !== null && crossed(mine, tip)) return;
  at.list[at.at] = {
    name: pair.list[pair.at]!.name.replace(store.name, door.name),
    box: [...door.box],
    children: [
      { ...door, box: [store.box[X]!, store.box[Y]!, door.box[W]!, door.box[H]!] },
      { ...structuredClone(badge), box: [door.box[W]! - inset - badge.box[W]!, badge.box[Y]!, badge.box[W]!, badge.box[H]!] },
    ],
  };
}
/**
 * THE GOLD `NEW` OVER STORE (row O2418; game-plan/SCREENS-menus.md l.113: "gold `NEW` over Store ... `NEW` is
 * earned, not a sale tag"; LEAD-RULINGS.md LR430: "(2) The gold `badge` ... stands ... on Main's entry to that
 * screen. (3) Each clears when nothing under it is new"). The badge and the room over the doors' row it stands
 * in are a composed file's own (`momentOf` names the file: on the computer and the iPad STORE's row stands lower
 * by the badge's rise, on the upright phone UPGRADES higher), so none is laid here: a badge laid on a file
 * composed without it would stand on UPGRADES. Here it is only taken off, where nothing is new and the file
 * holds one (the Resume card's file and VIEW VICTORY's, which the planning composes with it): the pair of the
 * door and its badge gives its box back to the door.
 * PICK (rule 24; no file of the Resume card or of VIEW VICTORY is composed without the badge): the room the file
 * keeps over the doors' row stays, so nothing else of the page moves when the badge clears.
 */
export function clearBadge(list: LayoutElement[]): boolean {
  for (let at = 0; at < list.length; at += 1) {
    const el = list[at]!, kids = el.children ?? [];
    const door = kids.find(isStore);
    if (door !== undefined && kids.some(isBadge)) {
      list[at] = { ...door, ...(el.box === undefined ? {} : { box: [...el.box] }) };
      return true;
    }
    if (clearBadge(kids)) return true;
  }
  return false;
}

const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** The composed boxes stand on halves of a unit of the layout (src/ui/own-words.ts, HALF). */
const HALF = 2;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
const halfUp = (n: number): number => Math.ceil(n * HALF - HAIR) / HALF;
const halfDown = (n: number): number => Math.floor(n * HALF + HAIR) / HALF;
const halfNear = (n: number): number => Math.round(n * HALF) / HALF;
/** The name of the receipt's plate on the page (no word a player reads). */
const RECEIPT = 'receipt';
/** The moment of a lock tip open on a Main at rest: the file that holds Main's own notice in each window. */
const NOTICE_FILE: MainMoment = `locked_row_tooltip${TIP_END[EARNED[0]]}`;
const isLockLine = (el: LayoutElement): boolean => EARNED.some((d) => el.text_key === lockKey(d));
const controlled = (el: LayoutElement, control: string): boolean => el.role !== undefined && controlId(el, 0) === control;
/** The room a word keeps free at its two ends (`pad`), as the composer reads it (src/ui/compose.ts). */
const padsOf = (el: LayoutElement): number => (Array.isArray(el.pad) ? (el.pad[0] ?? 0) + (el.pad[1] ?? el.pad[0] ?? 0) : (el.pad ?? 0) * HALF);

/**
 * Main's own notice as a file composes it for a lock tip: the plate, its words, and what the plate keeps at
 * each end of the words' box. On the upright phone the words stand on a plate of the kit with its two studs
 * (`plate.notice`); in the other windows the words wear their plate themselves (`tooltip`, in a holder with
 * its pointer, which a receipt has no use for: it points at nothing).
 */
interface Notice { plate: LayoutElement; word: LayoutElement; left: number; right: number }
function noticeOf(elements: LayoutElement[]): Notice | null {
  for (const holder of each(elements)) {
    const word = (holder.children ?? []).find(isLockLine);
    if (word === undefined || word.box === undefined) continue;
    if (holder.part !== undefined && holder.box !== undefined) return { plate: holder, word, left: word.box[X]!, right: holder.box[W]! - word.box[X]! - word.box[W]! };
    return word.part === undefined ? null : { plate: word, word, left: 0, right: 0 };
  }
  return null;
}

/**
 * THE RECEIPT OF AN ABANDONED RIDE (game-plan/SCREENS-menus.md l.483 and l.579; LEAD-RULINGS.md LR385: the line
 * "stands in the room the Resume card has just left, so nothing else moves, and stays until the player leaves
 * Main. It is not a passing notice: it is the receipt of a thing the player just chose, and it covers nothing").
 * The view stands on the Resume card's file (`momentOf`); here the card goes and the line stands in its room.
 * No file of Main is composed with the line, so it is laid from what the files do compose:
 *  - PICK (rule 24; no plan line names what the line wears, and bare words on the painting are held by no
 *    plate's face): it wears MAIN'S OWN NOTICE of the same window and Text size, the plate of the lock tip
 *    (the sibling `locked_row_tooltip`): one look for what Main tells its player, and every measure the file's;
 *  - the plate is as wide as the line and what the model keeps at the words' ends, never wider than the card's
 *    room, where the line stands on as many lines as it needs at its full size (GAME-PLAN-text.md l.34, "never
 *    smaller type"), broken at the sentence's end; as high as its lines and what the model keeps over its own;
 *    a stud keeps its distance from its end and stands at the middle of the plate's height;
 *  - PICK (the lock notice of the upright phone stands over LEVEL SELECT by the gap the card keeps to it): the
 *    plate stands at the FOOT of the card's room, on the room's middle, so it reads with the menu under it;
 *  - PICK (a Main with no ride has its one gold control in LEVEL SELECT; on the card's file the card was it):
 *    LEVEL SELECT wears what it wears on the Main of no ride under the same banner, in its own place.
 * Where the model has not come (the page lays the screen again when it has) the card's room stands empty.
 */
function layReceipt(elements: LayoutElement[], receipt: Receipt, view: MainView, from?: Pick<BindContext, 'file' | 'sibling'>): void {
  // The card, or what holds it and its lines where it is dead (the read-only Main's file).
  const at = elements.findIndex((top) => [...each([top])].some((el) => controlled(el, RESUME_CARD)));
  const room = at < 0 ? undefined : elements[at]!.box;
  if (room === undefined) return;
  const model = noticeOf(from?.sibling?.(NOTICE_FILE)?.elements ?? []);
  const plate = model === null || from === undefined ? null : linePlate(model, { key: receipt.key, vars: { amount: count(receipt.amount) } }, room, from.file, RECEIPT);
  if (plate === null) elements.splice(at, 1); else elements[at] = plate;
  // LEVEL SELECT as the Main of no ride wears it, where its box is the same.
  const { victory: _owed, ...plain } = leftMain(view);
  const noRide = listed({ ...plain, run: false });
  const bare = from?.sibling?.(view.longest === undefined ? noRide : withRecord(noRide))?.elements.find((el) => controlled(el, LEVEL_SELECT));
  const select = elements.findIndex((el) => controlled(el, LEVEL_SELECT));
  const mine = select < 0 ? undefined : elements[select]!.box;
  if (bare?.box === undefined || mine === undefined || bare.box[W] !== mine[W] || bare.box[H] !== mine[H]) return;
  elements[select] = { ...structuredClone(bare), box: [...mine] };
}

/** A line's plate at the foot of a room (the receipt's in the card's room): a copy of the model, fitted to the line it shows, under the name given. */
function linePlate(model: Notice, told: Said, room: number[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, name: string): LayoutElement | null {
  const { plate: of, word: wordOf, left, right } = model;
  if (of.box === undefined || wordOf.box === undefined) return null;
  const word: LayoutElement = { ...structuredClone(wordOf), text_key: told.key, vars: { ...told.vars } };
  delete word.text;
  const size = sizeAt(wordOf, file);
  const line = size * (wordOf.line_height ?? LINE_HEIGHT);
  const pads = padsOf(wordOf);
  const [said, sample] = [saidBy(word), saidBy(wordOf)];
  const [one, was] = [wordWidth(word, file), lineCount(sample, wordOf.style, size, wordOf.box[W]! - pads)];
  // The model's own measures until the widths' table has come (src/ui/own-words.ts `widthsOwed`: the page lays the screen again).
  let [wide, high, lines] = [of.box[W]!, of.box[H]!, wordOf.lines ?? 1];
  if (one !== null && was !== null) {
    wide = Math.min(halfUp(one + pads) + left + right, room[W]!);
    lines = lineCount(said, word.style, size, wide - left - right - pads) ?? 1;
    high = halfUp(lines * line + halfDown(of.box[H]! - was * line));
  }
  const box = [halfNear(room[X]! + (room[W]! - wide) / HALF), room[Y]! + room[H]! - high, wide, high];
  const grown = high - of.box[H]!;
  word.lines = lines;
  if (lines > 1 && word.break === undefined) word.break = 'sentence';
  if (of === wordOf) return { ...word, name, box };
  word.name = word.name.replace(of.name, name);
  word.box = [left, wordOf.box[Y]!, wide - left - right, wordOf.box[H]! + grown];
  const kids = (of.children ?? []).map((kid): LayoutElement => {
    if (kid === wordOf) return word;
    const copy = structuredClone(kid);
    copy.name = copy.name.replace(of.name, name);
    if (copy.box === undefined) return copy;
    // What stands past the plate's middle keeps its distance from the far end; every such part stands at the middle of the plate's height.
    const far = copy.box[X]! + copy.box[W]! / HALF > of.box![W]! / HALF;
    copy.box = [far ? wide - (of.box![W]! - copy.box[X]!) : copy.box[X]!, grown === 0 ? copy.box[Y]! : halfNear((high - copy.box[H]!) / HALF), copy.box[W]!, copy.box[H]!];
    return copy;
  });
  const out: LayoutElement = { ...structuredClone(of), name, box, children: kids };
  delete (out as { note?: string }).note;
  return out;
}

/** The title's lettering, by its word's key in the data's text. */
const LOGO = 'menu.title.logo';
/** The name of the packs' notice's plate on the page (no word a player reads). */
const PACK_NOTICE = 'pack notice';
/** An element's box on the page, wherever it is held (a held element's box is told from its holder's corner); null where none is such. */
function boxOnPage(elements: LayoutElement[], is: (el: LayoutElement) => boolean, left = 0, top = 0): number[] | null {
  for (const el of elements) {
    if (el.box === undefined) continue;
    const [x, y] = [left + el.box[X]!, top + el.box[Y]!];
    if (is(el)) return [x, y, el.box[W]!, el.box[H]!];
    const held = boxOnPage(el.children ?? [], is, x, y);
    if (held !== null) return held;
  }
  return null;
}
/**
 * An element's box IN SIGHT on the page: its own box, or, where it is held by a list that scrolls (`clip`: the
 * column of the sideways phone at the wider texts, under the dark card of a ride that cannot be read), the box of
 * that list: what stands in it is in sight inside its box alone, wherever it is scrolled to.
 */
function sightOnPage(elements: LayoutElement[], is: (el: LayoutElement) => boolean, left = 0, top = 0): number[] | null {
  for (const el of elements) {
    if (el.box === undefined) continue;
    const [x, y] = [left + el.box[X]!, top + el.box[Y]!];
    if (is(el)) return [x, y, el.box[W]!, el.box[H]!];
    const held = sightOnPage(el.children ?? [], is, x, y);
    if (held !== null) return el.clip === undefined ? held : [x, y, el.box[W]!, el.box[H]!];
  }
  return null;
}
/**
 * A thing's whole reach on the page: its box and whatever of its own stands out of it (the NEW badge over the top
 * of its door). A list that scrolls shows nothing out of its box.
 */
function reachOnPage(el: LayoutElement, left = 0, top = 0): number[] {
  const [x, y] = [left + el.box![X]!, top + el.box![Y]!];
  const ends = [x, y, x + el.box![W]!, y + el.box![H]!];
  if (el.clip === undefined) for (const kid of el.children ?? []) {
    if (kid.box === undefined || kid.hidden === true) continue;
    const [kx, ky, kw, kh] = reachOnPage(kid, x, y);
    [ends[X], ends[Y], ends[W], ends[H]] = [Math.min(ends[X]!, kx!), Math.min(ends[Y]!, ky!), Math.max(ends[W]!, kx! + kw!), Math.max(ends[H]!, ky! + kh!)];
  }
  return [ends[X]!, ends[Y]!, ends[W]! - ends[X]!, ends[H]! - ends[Y]!];
}
/** The controls of Main's own column, from its top: the Resume card, VIEW VICTORY, LEVEL SELECT. */
const COLUMN: readonly string[] = [RESUME_CARD, VIEW_VICTORY, LEVEL_SELECT];
/** The top of Main's column in a file: the highest of the three that stand in it, or the receipt's plate where it stands over them. */
function columnTop(elements: LayoutElement[]): number[] | null {
  const boxes = [...COLUMN.map((control) => sightOnPage(elements, (el) => controlled(el, control))), sightOnPage(elements, (el) => el.name === RECEIPT)].filter((box): box is number[] => box !== null);
  return boxes.length === 0 ? null : boxes.reduce((top, box) => (box[Y]! < top[Y]! ? box : top));
}
/** Every control's box in sight on the page (a held control's box is told from its holder's corner); a list that scrolls and holds a control is one box, its own. */
function controlBoxes(elements: LayoutElement[], left = 0, top = 0): number[][] {
  return elements.flatMap((el) => {
    if (el.box === undefined) return [];
    const [x, y] = [left + el.box[X]!, top + el.box[Y]!];
    const held = controlBoxes(el.children ?? [], x, y);
    if (el.clip !== undefined && held.length > 0) return [[x, y, el.box[W]!, el.box[H]!]];
    return [...(el.role === undefined ? [] : [[x, y, el.box[W]!, el.box[H]!]]), ...held];
  });
}

/**
 * THE PACKS' NOTICE ON MAIN (game-plan/PACKS.md l.170: "The notices of states 8 and 10 stand on the first menu
 * screen after the run. They never stand over a run or over a pause"; l.154 and l.159: "One notice"; row O206
 * of work/OWED.md). The app lays it on the view when a run is left for Main (src/app/core.ts `leaveRun`); it
 * stands until the next press on Main (`press`, `leftMain`). No file of Main is composed with it, so, as the
 * receipt, it is laid from what the files do compose:
 *  - PICK (no plan line names what the notice wears on Main; the receipt's pick above): MAIN'S OWN NOTICE of
 *    the same window and Text size, the plate of the lock tip (the sibling `locked_row_tooltip`), fitted to
 *    its words by the receipt's own hand (`linePlate`): as wide as its words, never wider than the room of
 *    its place, on as many lines as it needs at its full size, and without the tip's pointer (it points at nothing);
 *  - WHAT IT MAY COVER (the lead's notice of Dec 10, 2026, 9:50 AM MT: it lay over the title's lettering and
 *    over the rider's picture under a taller column; the planning lets Main's lock notice cover "art or
 *    lettering and never a control"). PICK (rule 24, mine): it stands on the painting alone wherever the page
 *    holds a room for it: over no control ever, over no word, not on the lettering, not on the rider's picture.
 *    Four steps, the first that holds: (a) the first of the NAMED PLACES below that covers nothing; (b) the
 *    FREE ROOM of the page nearest the column: a place for a plate of a named place's size inside the page's
 *    margins, the column's step from every thing of the page; (c) where the page holds no such room (the
 *    phones under the Resume card, MEASURED by tests/ui/binders/main-pack-notice.test.ts with a judge of its
 *    own), the named place that covers least: the rider's picture before the lettering, the lettering before
 *    any other thing, and the least of it; (d) where no named place holds at all (each lies on a control or
 *    past a margin), the room of the page that covers least, the column's step from every control and word
 *    where one is such, the nearest the column of those;
 *  - THE NAMED PLACES, UPRIGHT PHONE. PICK (the composed proposal of the lock tip there: "over the stack of
 *    controls, its foot S.gap above the stack's top, centred on the column"): where Main's notice is a plate
 *    of the kit over the column, over the top of THIS file's column (the Resume card, VIEW VICTORY or LEVEL
 *    SELECT, whichever is highest, or the receipt's plate), by the tip's own gap, growing up: as wide as the
 *    tip's plate, then as the column, then as the page's widest thing (fewer lines, a lower plate); then, at
 *    each of those widths, at the middle of the room between the column and the thing next over it;
 *  - THE NAMED PLACES, THE OTHER WINDOWS, in their order, each as wide as the tip's plate and then wider
 *    (PICK, rule 24, mine; no plan line): UNDER the column, where Main's lock tip stands under its door, on
 *    the column's middle, under the lowest control that stands over or under the column, by the step the
 *    column keeps between LEVEL SELECT and UPGRADES, growing down, never wider than the column; OVER the
 *    column's top by the same step, on the column's middle, growing up (over the receipt's plate, in the room
 *    the Resume card has left); BESIDE THE COLUMN'S FOOT, past its end by the same step, its foot on the foot
 *    of that lowest control, growing up (under the rider on the computer and the iPad), then as wide as the
 *    page leaves there; BESIDE THE TOP of the column (the patch's place), its foot on the foot of the column's
 *    highest control, growing up, then as wide as the page leaves there;
 *  - THE PAGE'S MARGINS (PICK, mine): what the page's highest thing keeps from its top, kept from its foot
 *    alike, or what its lowest control keeps from the foot where that is less; its two ends are the ends of
 *    its things. The painting's own words (the stand-in's "ART OWED", until the art has come: the page takes
 *    them out after this hand, src/app/title-art.ts) are held as a thing of the page;
 *  - A COLUMN THAT SCROLLS (the sideways phone at the wider texts, under the dark card of a ride that cannot be
 *    read: the file holds its column in a list with `clip`). PICK (rule 24, mine): the list is one thing of the
 *    page by its own box, a control: the column's top, its foot and LEVEL SELECT's place are the list's, and
 *    no place lies on it, wherever it is scrolled to (`sightOnPage`, `controlBoxes`); the place beside the
 *    column's top stands by the foot of what the list shows of its highest control at its top;
 *  - PICK (LR243 lets one tip stand at a time): a press on Main puts the notice away, so a lock tip and the
 *    notice never stand together.
 * Where the model has not come, or the file holds no such column, nothing is laid.
 */
function layNotice(elements: LayoutElement[], said: Said, from?: Pick<BindContext, 'file' | 'sibling'>): void {
  const tipped = from?.sibling?.(NOTICE_FILE)?.elements ?? [];
  const model = noticeOf(tipped);
  const tip = boxOnPage(tipped, (el) => el === model?.plate);
  if (model === null || tip === null || from === undefined) return;
  const overColumn = model.plate !== model.word;
  const selectIn = (of: LayoutElement[]): number[] | null => sightOnPage(of, (el) => controlled(el, LEVEL_SELECT));
  const [top, select, controls, page] = [columnTop(elements), selectIn(elements), controlBoxes(elements), elements[0]?.box];
  if (top === null || select === null || page === undefined) return;
  const on = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
  // What the page holds over its painting, each by its whole reach (its box and what of its own stands out of it): the title's lettering, the pictures (the rider's), and every other thing (a word, a plate, a banner).
  // The painting's own words (the stand-in's, until its art has come) are held as things too: the page reads the file after this hand.
  const held = [...(elements[0]?.children ?? []), ...elements.slice(1)].filter((el) => el.box !== undefined && el.hidden !== true);
  const boxesOf = (is: (el: LayoutElement) => boolean): number[][] => held.filter(is).map((el) => reachOnPage(el));
  const [lettering, pictures, others] = [boxesOf((el) => el.text_key === LOGO), boxesOf((el) => el.picture !== undefined), boxesOf((el) => el.text_key !== LOGO && el.picture === undefined)];
  // The page's own margins: what its highest thing keeps from its top, kept from its foot alike (or what its lowest control keeps, where that is less); its two ends are the ends of its things.
  const ends = [...controls, ...lettering, ...others];
  const kept = Math.min(...ends.map((box) => box[Y]!));
  const [left, right, floor] = [Math.min(...ends.map((box) => box[X]!)), Math.max(...ends.map((box) => box[X]! + box[W]!)), Math.max(page[H]! - kept, ...controls.map((box) => box[Y]! + box[H]!))];
  /** What a plate would cover there, [the kind (nothing, the rider's picture, the lettering, another thing), how much of it]; null on a control or past a margin. */
  const covers = (box: number[]): [number, number] | null => {
    if (controls.some((c) => on(c, box)) || box[X]! < left - HAIR || box[X]! + box[W]! > right + HAIR || box[Y]! < kept - HAIR || box[Y]! + box[H]! > floor + HAIR) return null;
    const lapped = (b: number[]): number => Math.max(0, Math.min(b[X]! + b[W]!, box[X]! + box[W]!) - Math.max(b[X]!, box[X]!)) * Math.max(0, Math.min(b[Y]! + b[H]!, box[Y]! + box[H]!) - Math.max(b[Y]!, box[Y]!));
    return [pictures, lettering, others].reduce<[number, number]>((most, boxes, kind) => { const much = boxes.reduce((sum, b) => sum + lapped(b), 0); return much > 0 ? [kind + 1, much] : most; }, [0, 0]);
  };
  /** A plate in a room `wide` from `x`, on the room's middle or at its near end, its foot on `edge` (growing up) or its top (growing down). */
  const lay = (x: number, wide: number, edge: number, down = false, near = false): LayoutElement | null => {
    const made = linePlate(model, said, [x, edge - tip[H]!, wide, tip[H]!], from.file, PACK_NOTICE);
    if (made === null || made.box === undefined) return null;
    if (down) made.box[Y] = edge;
    if (near) made.box[X] = x;
    return made;
  };
  /**
   * The place of the notice: the first of the named places that covers nothing; else the free room of the page
   * nearest the column, a `gap` from every thing; else the named place that covers least.
   */
  const stand = (places: (LayoutElement | null)[], column: number[], gap: number): void => {
    const named = places.filter((plate): plate is LayoutElement => plate !== null).map((plate) => ({ plate, covered: covers(plate.box!) })).filter((place): place is { plate: LayoutElement; covered: [number, number] } => place.covered !== null);
    const free = named.find((place) => place.covered[0] === 0);
    if (free !== undefined) { elements.push(free.plate); return; }
    const solid = [...controls, ...pictures, ...lettering, ...others];
    const nearOf = (of: number[][]) => (box: number[]): boolean => of.some((b) => on([b[X]! - gap + HAIR, b[Y]! - gap + HAIR, b[W]! + (gap - HAIR) * HALF, b[H]! + (gap - HAIR) * HALF], box));
    const near = nearOf(solid);
    const far = (box: number[]): number => Math.max(0, column[X]! - box[X]! - box[W]!, box[X]! - column[X]! - column[W]!) + Math.max(0, column[Y]! - box[Y]! - box[H]!, box[Y]! - column[Y]! - column[H]!);
    /** Every room of the page for a plate of a named place's size: against a thing or a margin, at each of its sides. */
    const rooms = function* (): Generator<{ plate: LayoutElement; at: number[] }> {
      const sized = new Set<string>();
      for (const plate of places) {
        if (plate === null) continue;
        const [wide, high] = [plate.box![W]!, plate.box![H]!];
        if (sized.has(`${wide} ${high}`)) continue;
        sized.add(`${wide} ${high}`);
        const xs = [left, right - wide, ...solid.flatMap((b) => [b[X]! + b[W]! + gap, b[X]! - gap - wide])];
        const ys = [kept, floor - high, ...solid.flatMap((b) => [b[Y]! + b[H]! + gap, b[Y]! - gap - high])];
        for (const y of ys) for (const x of xs) yield { plate, at: [x, y, wide, high] };
      }
    };
    let best: { plate: LayoutElement; at: number[]; far: number } | null = null;
    for (const { plate, at } of rooms()) {
      if (covers(at) === null || near(at)) continue;
      if (best === null || far(at) < best.far - HAIR) best = { plate, at, far: far(at) };
    }
    if (best !== null) { best.plate.box = best.at; elements.push(best.plate); return; }
    const least = named.reduce<(typeof named)[number] | null>((low, place) => (low === null || place.covered[0] < low.covered[0] || (place.covered[0] === low.covered[0] && place.covered[1] < low.covered[1] - HAIR) ? place : low), null);
    if (least !== null) { elements.push(least.plate); return; }
    // No named place holds (each lies on a control or past a margin: a column that scrolls, under a banner, at the widest text):
    // the room of the page that covers least, a `gap` from every control and word where one is such, the nearest the column of those.
    const things = nearOf([...controls, ...lettering, ...others]);
    let last: { plate: LayoutElement; at: number[]; rank: number[] } | null = null;
    for (const { plate, at } of rooms()) {
      const covered = covers(at);
      if (covered === null) continue;
      const rank = [Number(things(at)), covered[0], covered[1], far(at)];
      // The first measure of the four that differs tells which is the lesser.
      const was = last?.rank ?? rank;
      const turn = rank.findIndex((much, i) => Math.abs(much - was[i]!) > HAIR);
      if (last === null || rank[turn]! < was[turn]!) last = { plate, at, rank };
    }
    if (last !== null) { last.plate.box = last.at; elements.push(last.plate); }
  };
  // The step the column keeps between LEVEL SELECT and UPGRADES, by their own boxes (in a list that scrolls the two move as one).
  const [first, next] = [LEVEL_SELECT, UPGRADES].map((control) => boxOnPage(elements, (el) => controlled(el, control)));
  if (first === null || first === undefined || next === null || next === undefined) return;
  const step = next[Y]! - first[Y]! - first[H]!;
  const across = (box: number[]): boolean => box[X]! < select[X]! + select[W]! && select[X]! < box[X]! + box[W]!;
  const low = Math.max(...controls.filter(across).map((box) => box[Y]! + box[H]!));
  const column = [select[X]!, top[Y]!, select[W]!, low - top[Y]!];
  if (overColumn) {
    const [by, was] = [columnTop(tipped), selectIn(tipped)];
    if (by === null || was === null) return;
    // As wide as the tip's plate; then as wide as the column, then as the page between the ends of its widest thing (fewer lines, a lower plate).
    const widest = elements.slice(1).map((el) => el.box).filter((box): box is number[] => box !== undefined).reduce((most, box) => (box[W]! > most[W]! ? box : most), select);
    const rooms = [[tip[X]! + select[X]! - was[X]!, tip[W]!], [select[X]!, select[W]!], [widest[X]!, widest[W]!]];
    const foot = tip[Y]! + tip[H]! + top[Y]! - by[Y]!;
    // Over the column's top by the tip's own gap; then at the middle of the room between the column and the thing next over it.
    const over = Math.max(...[...lettering, ...others, ...controls].map((box) => box[Y]! + box[H]!).filter((end) => end <= top[Y]!), kept);
    const middle = (made: LayoutElement | null): LayoutElement | null => {
      if (made?.box === undefined) return null;
      made.box[Y] = halfNear(over + (top[Y]! - over - made.box[H]!) / HALF);
      return made.box[Y]! < over ? null : made;
    };
    stand([...rooms.map(([x, wide]) => lay(x!, wide!, foot)), ...rooms.map(([x, wide]) => middle(lay(x!, wide!, foot)))], column, step);
    return;
  }
  // The foot of the column's highest control: in a list that scrolls, of what the list shows of it at its top.
  const head = COLUMN.map((control) => boxOnPage(elements, (el) => controlled(el, control))).filter((box): box is number[] => box !== null).reduce<number[] | null>((high, box) => (high === null || box[Y]! < high[Y]! ? box : high), null);
  const headFoot = head === null ? top[Y]! + top[H]! : Math.min(Math.max(head[Y]! + head[H]!, top[Y]!), top[Y]! + top[H]!);
  const widths = [...new Set([Math.min(tip[W]!, select[W]!), select[W]!])];
  const mid = (wide: number): number => select[X]! + (select[W]! - wide) / HALF;
  const past = select[X]! + select[W]! + step;
  stand([
    // Under the column: under the lowest control that stands over or under it, on its middle, growing down.
    ...widths.map((wide) => lay(mid(wide), wide, low + step, true)),
    // Over the column's top (over the receipt's plate, in the card's room): growing up.
    ...widths.map((wide) => lay(mid(wide), wide, top[Y]! - step)),
    // Beside the column's foot, past its end: its foot on the foot of that lowest control, growing up; then as wide as the page leaves past the column.
    ...[tip[W]!, right - past].map((wide) => lay(past, wide, low, false, true)),
    // Beside the top of the column: its foot on the foot of the column's highest control, growing up; then as wide as the page leaves there.
    ...[tip[W]!, right - top[X]! - top[W]! - step].map((wide) => lay(top[X]! + top[W]! + step, wide, headFoot, false, true)),
  ], column, step);
}

const laid: Binder = (elements, ctx) => {
  const view = viewIn<MainView>(ctx);
  if (view !== undefined) show(elements, view, ctx);
};
/** The binder the page calls: what `laid` lays, and the wallet's pill as wide as the gold it shows (./g2/wallet.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
export const bind: Binder = pointed(walleted(laid));

/**
 * The view of an account. The doors earned are the account's `doors` (the save's own key: see
 * src/ui/binders/g2/account.ts); a tip that was open stays open while its door is locked; a trouble the
 * app laid on the view stays, and so does the receipt of a ride just abandoned (a view made anew, with no
 * `was`, holds none: Main was left). PICK (GAME-PLAN-exact-rules.md l.89, F6, "show the oldest first", and the
 * save names no order of `pending`): the first entry of the list is read as the oldest.
 */
/**
 * The record Main says of the open level: the longest a ride of it stood, where the save keeps one and the level is
 * not won (the level to win next is won only where every level is: `openLevel`). The save keeps it in seconds
 * (src/app/settle.ts); the view holds the clock's ticks.
 */
function longestOf(account: Kept): number | undefined {
  const open = openLevel(account);
  if (clearsOf(account, open.land).includes(open.level)) return undefined;
  const seconds = account.records.longest?.[levelName(open.land, open.level)];
  return seconds === undefined ? undefined : Math.round(seconds * stepHz());
}
export function viewOf(account: Kept, was?: MainView): MainView {
  const doors = EARNED.filter((d) => (account.doors ?? []).includes(d));
  const tip = was?.tip ?? null;
  const victory = (account.pending ?? [])[0];
  return {
    gold: account.gold, open: openLevel(account), run: hasRun(account) === true, doors, tip: tip !== null && !doors.includes(tip) ? tip : null,
    ...(longestOf(account) === undefined ? {} : { longest: longestOf(account)! }),
    ...(account.run === UNREADABLE ? { unread: true as const } : {}),
    ...(victory === undefined ? {} : { victory }), ...(was?.trouble === undefined ? {} : { trouble: was.trouble }),
    fresh: holdsNew(account),
    ...(MOUNTS.some((m) => (account.fresh ?? []).includes(m.id)) ? { freshStable: true as const } : {}),
    ...(rideOf(account) === undefined ? {} : { ride: rideOf(account)! }),
    // The receipt of a ride just abandoned stays while Main stands (LR385); none beside a ride kept, none of nothing kept.
    ...(was === undefined || hasRun(account) === true || receiptOf({ ...was, run: false }) === null ? {} : { receipt: was.receipt! }),
    // The packs' notice stays while Main stands and no press was taken (PACKS.md l.170).
    ...(was?.notice === undefined ? {} : { notice: was.notice }),
  };
}

/** The screen a door opens. PICK (SCREENS-menus.md l.586, "Codex from Main; its tabs are siblings", names no tab the Codex opens on): the first tab of the Codex's own list. */
const BEHIND: Record<Door, string> = { stable: OPENS.stable, codex: Object.values(TABS)[0]! };

/**
 * A press (SCREENS-menus.md l.576: "Level Select opens World Map. Store, Stable, Codex, Upgrades and
 * Settings open from their entries"). A locked door opens its lock tip and nothing else; the tip closes on
 * the next press (l.587: "closes on the next tap or by Back, Escape or B"). PICK (l.587 does not say
 * whether the tap that closes the tip is also taken by what it lands on; the composed proposal of
 * `early_locked`: "Any tap, on the tooltip too, or a move of the focus puts it away; a tap on it presses
 * nothing under it"): a press on a control puts the tip away and is taken; a press on the locked door whose
 * tip is open only closes it. Back with a tip open closes it; else Main is left (to the Title).
 * VIEW VICTORY opens the Victory `with` the presentation owed (l.576: "returns to the oldest deferred earned
 * presentation via its saved Victory"). Read-only, under the other tab's banner, what the composed moments
 * dim (SHUT_READ_ONLY) takes no press. A banner's offers are not taken here: the notices' reducer takes them.
 */
export function press(view: MainView, control: string): Step<MainView> | null {
  // A step that stays on Main shuts the tip and puts the packs' notice away; one that opens another screen leaves Main, and the receipt goes (LR385).
  const { notice: _told, ...rest } = view;
  const stays: MainView = { ...rest, tip: null };
  const shut = leftMain(view);
  if (control === 'back') return view.tip !== null ? { kind: 'stay', view: stays } : null;
  const door = EARNED.find((d) => control === doorKey(d));
  if (door !== undefined) {
    if (view.doors.includes(door)) return { kind: 'open', view: shut, screen: BEHIND[door] };
    return { kind: 'stay', view: { ...stays, tip: view.tip === door ? null : door } };
  }
  if (readOnly(view) && SHUT_READ_ONLY.includes(control)) return null;
  if (control === VIEW_VICTORY) return view.victory !== undefined ? { kind: 'open', view: shut, screen: OPENS.victory, with: { presentation: view.victory } } : null;
  if (control === LEVEL_SELECT) return { kind: 'open', view: shut, screen: OPENS.map };
  if (control === UPGRADES) return { kind: 'open', view: shut, screen: OPENS.upgrades };
  if (control === STORE) return { kind: 'open', view: shut, screen: OPENS.store };
  if (control === RESUME_CARD) return view.run ? { kind: 'open', view: shut, screen: OPENS.resume } : null;
  return null;
}
