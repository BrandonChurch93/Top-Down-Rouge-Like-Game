// The Main menu: the wallet, the level that is open and the two doors that are earned, from a view of the
// account; and its reducer (src/ui/road.ts): each door an `open` naming its screen. Where the road holds no
// view of the screen the file stands as composed. The gear is the app's (it opens the Settings); the Resume
// card's lines are the Resume panel's to lay (src/ui/binders/resume_panel.ts, the run save's reader).
import { levels } from '../../data/index';
import { count, each, named, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import type { Step } from '../road';
import { TABS } from './codex_armoury';
import type { Kept } from './g2/account';
import { hasRun, openLevel } from './g2/account';
import { OPENS } from './g2/deeds';
import { viewIn } from './g2/view';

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
  /** The doors earned. */
  doors: readonly Door[];
  /** The locked door whose lock tip is open (game-plan/SCREENS-menus.md l.576, LR243: one at a time). */
  tip: Door | null;
}

export const LEVEL_SELECT = 'level_select';
export const RESUME_CARD = 'resume_card';
export const UPGRADES = 'menu.main.upgrades';
export const STORE = 'menu.main.store';

/** The composed moment of a view: with a ride saved the Resume card stands. */
export const momentOf = (view: MainView): 'saved' | 'early_locked' => (view.run ? 'saved' : 'early_locked');

/**
 * Lay a view over a copy of a file of Main: the wallet, the open level, and each earned door open or locked
 * (a locked door keeps its place and its word and wears the lock: the state the composed locked door has).
 * NOT SHOWN: the lock tip (no file of Main is composed with the `tooltip` part or the notice plate of
 * l.576; the view holds which is open, for the app or a composed form to show).
 */
export function show(elements: LayoutElement[], view: MainView): void {
  setText(named(elements, 'wallet'), count(view.gold));
  const land = levels.find((l) => l.code === view.open.land);
  if (land !== undefined) setVars(elements, 'menu.main.land_line', { land: land.name, level: view.open.level });
  for (const el of each(elements)) {
    const door = EARNED.find((d) => el.text_key === doorKey(d));
    if (door === undefined) continue;
    if (view.doors.includes(door)) delete el.state; else el.state = 'locked';
  }
}

export const bind: Binder = (elements, ctx) => {
  const view = viewIn<MainView>(ctx);
  if (view !== undefined) show(elements, view);
};

/**
 * The view of an account. The doors earned are the account's `doors` (a HOLE of the save: see
 * src/ui/binders/g2/account.ts); a tip that was open stays open while its door is locked.
 */
export function viewOf(account: Kept, was?: MainView): MainView {
  const doors = EARNED.filter((d) => (account.doors ?? []).includes(d));
  const tip = was?.tip ?? null;
  return { gold: account.gold, open: openLevel(account), run: hasRun(account) === true, doors, tip: tip !== null && !doors.includes(tip) ? tip : null };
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
 */
export function press(view: MainView, control: string): Step<MainView> | null {
  const shut: MainView = { ...view, tip: null };
  if (control === 'back') return view.tip !== null ? { kind: 'stay', view: shut } : null;
  const door = EARNED.find((d) => control === doorKey(d));
  if (door !== undefined) {
    if (view.doors.includes(door)) return { kind: 'open', view: shut, screen: BEHIND[door] };
    return { kind: 'stay', view: { ...view, tip: view.tip === door ? null : door } };
  }
  if (control === LEVEL_SELECT) return { kind: 'open', view: shut, screen: OPENS.map };
  if (control === UPGRADES) return { kind: 'open', view: shut, screen: OPENS.upgrades };
  if (control === STORE) return { kind: 'open', view: shut, screen: OPENS.store };
  if (control === RESUME_CARD) return view.run ? { kind: 'open', view: shut, screen: OPENS.resume } : null;
  return null;
}
