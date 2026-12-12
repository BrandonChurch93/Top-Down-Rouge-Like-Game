// What a key, a button of a controller or a tap means, before it becomes an input of the rules: one small
// set of intents, the same for the three devices, and how each is taken on the screen that shows.
// The bindings are game-plan/GAME-PLAN-settings.md l.276 to l.295 (the default map), read by ./keyboard and
// ./gamepad from what the app holds of the keys the player set (Remap keys, l.303; `Core.bindings`).
import { LIVE_SCREENS } from '../../ui/flow';
import type { ScreenNow } from '../../ui/flow';
import { LAND_REFUSED } from '../../ui/land-refused';
import { TABS as CODEX_TABS } from '../../ui/binders/codex_armoury';
import { TURN } from '../../ui/binders/g2/turn';
import { START as LAND_START, screens as LAND_SCREENS, press as landPress } from '../../ui/binders/land_view';
import type { LandView } from '../../ui/binders/land_view';
import { screens as OUTFITTER_SCREENS } from '../../ui/binders/outfitter';
import type { OutfitView } from '../../ui/binders/outfitter';
import { screens as REMAP_SCREENS } from '../../ui/binders/remap_keys';
import type { RemapView } from '../../ui/binders/remap_keys';
import { settingControl } from '../../ui/binders/settings';
import { screens as STORE_SCREENS, tabControl } from '../../ui/binders/store';
import type { StoreView } from '../../ui/binders/store';
import { STEPPER_ENDS } from '../../ui/compose';
import { settingRows } from '../../ui/settings-rows';
import { BACK, SETTINGS, SETTINGS_TAB } from '../core';
import type { Core, Taken } from '../core';

export type Intent =
  | { kind: 'confirm' }
  | { kind: 'back' }
  | { kind: 'pause' }
  /** `across`: the press was Left or Right (a slider in focus takes it, game-plan/GAME-PLAN-settings.md l.297). */
  | { kind: 'focus'; step: 1 | -1; across?: boolean }
  | { kind: 'quick'; position: number }
  | { kind: 'reroll' | 'banish' | 'hold' | 'skip' }
  | { kind: 'tab'; step: 1 | -1 }
  /** A step of the figure's turn on its plinth, -1 to the left and 1 to the right (game-plan/GAME-PLAN-settings.md l.264, l.265). */
  | { kind: 'turn'; step: 1 | -1 }
  /** A key or a button pressed while a slot of Remap keys listens, by the word of its cap (game-plan/GAME-PLAN-settings.md l.306). */
  | { kind: 'heard'; key: string }
  /**
   * Open Settings (game-plan/GAME-PLAN-settings.md l.291, the Title and Main: "`G` opens Settings", "`Menu` opens
   * Settings"). `pause`: the button is Pause's too (the plan's own `Menu`, l.266): where no gear takes a press
   * it is the Pause's.
   */
  | { kind: 'settings'; pause?: boolean };

/** `role`: the role its element has in the file laid (src/ui/compose.ts, `Control.role`): a tab is told by it. */
export interface ControlLike { id: string; enabled: boolean; aside?: boolean; role?: string }

/**
 * The lists' places once the list of the control in focus has been moved to show it whole (a control's `list`
 * and `reach`, src/ui/compose.ts), or null where nothing moves: the control stands whole, or is in no list.
 * LEAD-RULINGS.md LR363: a list longer than its box scrolls; the keys and the pad have no wheel, so the focus moves it.
 */
export function listsFor(on: { list?: string; reach?: number } | undefined, at: Readonly<Record<string, number>>): Record<string, number> | null {
  return on?.list === undefined || on.reach === undefined ? null : { ...at, [on.list]: on.reach };
}

/**
 * One of each control: a control a layout gives two places to press (the World Map's land: its plaque and its
 * flag, src/ui/binders/world_map.ts) is one stop of the focus and one row of the page's list, at the first
 * of its places that takes a press, else its first. The pointer presses every place (src/app/game.ts, under).
 */
export function oneEach<C extends { id: string; enabled: boolean; unseen?: boolean }>(controls: readonly C[]): C[] {
  const takes = (c: C): boolean => c.enabled && c.unseen !== true;
  const by = new Map<string, C>();
  for (const c of controls) {
    const was = by.get(c.id);
    if (was === undefined || (!takes(was) && takes(c))) by.set(c.id, c);
  }
  return [...by.values()];
}

/** The focus of the keys and the controller: the id of a control of the screen showing. */
export class Focus {
  private id: string | null = null;
  private screen = '';
  // The lead's ruling of Dec 4, 2026, 6:56 PM MT, (2): "after BACK the keys' focus returns to the control that
  // was pressed". On both doors of today that control is its screen's first stop, where the focus falls
  // anyway; the rule is kept by itself, for a press that is not one.
  /** The last press on a control, and the screen it stood on. */
  private pressed: { screen: string; id: string } | null = null;
  /** While the view of a land that did not load stands: the press that led to it. */
  private back: { screen: string; id: string } | null = null;
  /**
   * What on() would answer now, and nothing stored: the control a Confirm would land on. For a reader that must
   * not move the focus (Game.focus(), the proof's reading): on() is called at a picture and at a press only.
   */
  peek(screen: ScreenNow, controls: readonly ControlLike[]): string | null {
    const live = controls.filter((c) => c.enabled && c.id !== 'pause');
    // PICK (game-plan/SCREENS-menus.md l.580: a land of the World Map, locked or not, is picked on the map and the
    // map stays; no line says where the focus stands after a press that changes the moment of a screen and
    // leaves the screen; the lead's YES of Dec 3, 2026, 4:12 PM MT): a new screen takes its first control that
    // takes a press; a new moment of the same screen keeps the control if it still takes a press, else the
    // first. The capture's follower keeps the same rule (src/capture; tests/capture/playproof.test.ts asks this
    // Focus which rule it keeps).
    // After the view of a land that did not load: the control that was pressed, where its screen stands again.
    const back = this.back;
    if (back !== null && screen.id === back.screen && live.some((c) => c.id === back.id)) return back.id;
    const kept = screen.id === this.screen && this.id !== null && live.some((c) => c.id === this.id);
    // PICK (game-plan/SCREENS-menus.md l.578, "`MAIN MENU` on the Title and `LEVEL SELECT` on Main lead and hold the
    // focus"; no line names where the focus first lands on the other screens): on a new screen the focus lands on
    // its first control that is not of the header (Back, the gear, a panel's X), so Confirm never leaves by Back.
    return kept ? this.id : (live.find((c) => c.aside !== true) ?? live[0])?.id ?? null;
  }
  /** The control in focus: kept while the screen stands, through its moments; on a new screen, the first control that takes a press. */
  on(screen: ScreenNow, controls: readonly ControlLike[]): string | null {
    const id = this.peek(screen, controls);
    this.sees(screen);
    this.id = id;
    this.screen = screen.id;
    return this.id;
  }
  /**
   * A press on a control of the screen showing, by any device: the last one is kept, for the way back from the
   * view of a land that did not load. A press on that view is not the press that led to it.
   */
  press(screen: ScreenNow, id: string): void {
    if (screen.id !== LAND_REFUSED) this.pressed = { screen: screen.id, id };
  }
  /**
   * The screen that stands, told at every picture whichever device leads (the keys' own readings tell it too).
   * The view of a land that did not load keeps the press that led to it; the first screen after the view, if
   * it is the screen of that press, has its focus on the control pressed; and nothing of it is kept after.
   */
  sees(screen: ScreenNow): void {
    if (screen.id === LAND_REFUSED) { this.back = this.pressed; return; }
    if (this.back === null) return;
    if (screen.id === this.back.screen) { this.id = this.back.id; this.screen = screen.id; }
    this.back = null;
  }
  move(screen: ScreenNow, controls: readonly ControlLike[], step: 1 | -1): boolean {
    // One stop for a control, however many places it is pressed at: a step by the id's place in the list would
    // else land on the second place of the same control and never leave it.
    const live = oneEach(controls.filter((c) => c.enabled && c.id !== 'pause'));
    const now = this.on(screen, controls);
    if (now === null || live.length < 2) return false;
    const i = live.findIndex((c) => c.id === now);
    this.id = live[(i + step + live.length) % live.length]!.id;
    return true;
  }
}

/** The controls of the Settings' sliders: the rows of the plan's table that are ranges. */
const sliderIds = (): string[] => settingRows().filter((r) => r.kind === 'range').map((r) => settingControl(r.setting));

const HAND = ['level_up', 'banish_confirm'];
const PROMPTS = ['leave_prompt', 'end_run_confirm', 'restart_confirm'];
const LIVE = LIVE_SCREENS;

/**
 * True while a slot of Remap keys listens (src/ui/binders/remap_keys.ts, `RemapView.listening`: "while it is
 * set the capture prompt is up and the inputs hand the next key to `heard`"): the ground of the next key is the
 * slot's (./keyboard, `listen`).
 */
export function listens(core: Core): boolean {
  if (!REMAP_SCREENS.some((id) => id === core.screen().id)) return false;
  return ((core.view() as RemapView | undefined)?.listening ?? null) !== null;
}
const PAUSE = 'pause';
/** The role of a tab in a composed file (src/ui/compose.ts, `Control.role`). */
const TAB_ROLE = 'tab';
/** The screens whose tabs open a stock of the Store's kind: the view names the tab open (`StoreView.tab`, `OutfitView.tab`). */
const STOCK_SCREENS: readonly string[] = [...STORE_SCREENS, ...OUTFITTER_SCREENS];
/**
 * The screens whose tabs Previous tab and Next tab switch (game-plan/GAME-PLAN-settings.md l.294: the Store's
 * and the Outfitter's; l.296: the Codex's three; l.297: the Settings'; l.288: the Pause's two). The page tells
 * the controller's reader so (./gamepad, `PadReader.read`, `onPause`): there the shoulders are the tabs' and
 * not the hand's Hold and Skip. The Loadout and the Stable, which l.294 names beside the Store, hold no tab in
 * any composed file (tests/app/tabs-played.test.ts), and l.294 itself counts the tabs of two screens: they are none.
 */
export function tabbed(screen: string): boolean {
  return screen === PAUSE || screen === SETTINGS || STOCK_SCREENS.includes(screen) || Object.values(CODEX_TABS).includes(screen);
}
/** The control of the tab that is open on a screen of the Store's kind or of the Codex; undefined on every other screen. */
function openTab(core: Core, screen: ScreenNow): string | undefined {
  if (STOCK_SCREENS.includes(screen.id)) {
    const tab = (core.view() as StoreView | OutfitView | undefined)?.tab;
    return tab === undefined ? undefined : tabControl(tab);
  }
  return Object.entries(CODEX_TABS).find(([, id]) => id === screen.id)?.[0];
}

/**
 * THE LEVEL A CONTROL OF THE LAND VIEW IS THE SEAL OF, by the binder's own word (src/ui/binders/land_view.ts
 * `press`: a press of a seal stays on the Land view and names its level); null for every other control and on
 * every other screen.
 */
function sealIn(core: Core, screen: ScreenNow, id: string): number | null {
  if (!LAND_SCREENS.some((land) => land === screen.id)) return null;
  const view = core.view() as LandView | undefined;
  const step = view === undefined ? null : landPress(view, id);
  return step !== null && step.kind === 'stay' ? step.view.level : null;
}
/**
 * THE LEVEL IN FOCUS IS THE LEVEL PICKED (row O3261 of work/OWED.md; the lead's ruling fr7r7 of Dec 11, 2026,
 * 7:44 PM MT, as floor reader 7's tests/app/land-level-panel-follows-the-focus.test.ts writes it: "with keys or
 * a controller the thing in focus IS the selected thing and the detail area shows it, open or locked"): the
 * seal of the Land view the focus has come to stand on is pressed as a tap presses it ("Tap and click pick as
 * today"), so the level panel tells that level. Nothing where the focus stands on a control that is no seal
 * ("On a tab, on the action or on Back the detail keeps the thing last in focus"), on the seal of the level
 * picked already, or on another screen (the World Map's land tip is a head of its own).
 * NOT HERE: where the focus first lands as the Land view opens (row O3007), and the focus thrown off a locked
 * seal while its picture waits (row O3099): both stand as they stood.
 */
function pickInFocus(core: Core, screen: ScreenNow, id: string | null): void {
  const level = id === null ? null : sealIn(core, screen, id);
  if (level !== null && level !== (core.view() as LandView).level) core.act(id!);
}

/** Take an intent on the screen showing. Returns what it became. */
export function takeIntent(core: Core, focus: Focus, controls: readonly ControlLike[], intent: Intent): Taken {
  const screen = core.screen();
  const has = (id: string): boolean => controls.some((c) => c.id === id && c.enabled);
  switch (intent.kind) {
    case 'confirm': {
      const id = focus.on(screen, controls);
      if (id === null) return 'none';
      focus.press(screen, id);
      // THE DEED OF THE SEAL IN FOCUS (the same ruling: "Confirm on the thing in focus does its deed ...; on a
      // locked thing it opens nothing"; game-plan/GAME-PLAN-settings.md l.292, the World Map's row, Realm and
      // Land: "`Enter`/`Space` opens or starts", "`A` opens or starts"; game-plan/SCREENS-menus.md l.581: "Start
      // opens Loadout for the chosen unlocked level. A locked level shows `Win the level before` in the level
      // panel, in place of `START`"): the seal of the level picked is that level, and Confirm on it is the press
      // on START where START takes one, and nothing on a locked level. Without it the levels between the land's
      // first and its last could not be started by the keys alone: the focus on its way from a seal to START
      // passes the seals between, and each is picked as it is passed.
      // PICK (the ruling says nothing of a seal in focus that is NOT the level picked: the first landing, row
      // O3007; a level picked by a pointer while the focus stood elsewhere): Confirm picks it, as before.
      const level = sealIn(core, screen, id);
      if (level !== null && level === (core.view() as LandView).level) return has(LAND_START) ? core.act(LAND_START) : 'none';
      return core.act(id);
    }
    case 'focus': {
      // GAME-PLAN-settings.md l.297: "`Left`/`Right` adjust sliders in single-press steps"; the D-pad's too.
      const on = intent.across === true ? focus.peek(screen, controls) : null;
      if (on !== null && sliderIds().includes(on)) return core.act(`${on}:${STEPPER_ENDS[intent.step > 0 ? 1 : 0]}`);
      if (!focus.move(screen, controls, intent.step)) return 'none';
      pickInFocus(core, screen, focus.peek(screen, controls));
      return 'screen';
    }
    case 'quick': return HAND.includes(screen.id) ? core.act(`card:${intent.position}`) : 'none';
    case 'reroll':
      if (screen.id === 'chest') return core.act('run.chest.redraw');
      return screen.id === 'level_up' ? core.act('run.card.tool_reroll') : 'none';
    case 'banish': return HAND.includes(screen.id) ? core.act('run.card.tool_banish') : 'none';
    case 'hold': return screen.id === 'level_up' ? core.act('run.card.tool_hold') : 'none';
    case 'skip':
      // The chest's reveal, and the reveal of the change it made (SCREENS-run.md l.633, l.677): the one Skip.
      if (screen.id === 'chest' || screen.id === 'evolution' || screen.id === 'fusion') return core.act('run.chest.skip');
      return screen.id === 'level_up' ? core.act('run.card.tool_skip') : 'none';
    case 'tab':
      // GAME-PLAN-settings.md l.297: "`Q`/`E` switch category", "`LB`/`RB` ... switch category": the tab beside the one shown, and no way round.
      if (screen.id === SETTINGS) {
        const tabs = controls.filter((c) => SETTINGS_TAB.test(c.id));
        const now = tabs.findIndex((c) => { const group = SETTINGS_TAB.exec(c.id)![1]!; return screen.moment === group || screen.moment?.startsWith(`${group}_`) === true; });
        const to = now < 0 ? undefined : tabs[now + intent.step];
        return to === undefined || !to.enabled ? 'none' : core.act(to.id);
      }
      if (screen.id === PAUSE) return core.act(intent.step > 0 ? 'run.pause.tab_stats' : 'run.pause.tab_build');
      {
        // l.294 ("`Q` (previous tab), `E` (next tab), or click tab", "`LB` (previous tab), `RB` (next tab)") and
        // l.296 ("`Q`/`E` switch tab", "`LB`/`RB` switch tab"): the key and the shoulder are the tap on the tab
        // beside the one open, in the order the file lays them, where the screen shows it and it takes a press.
        // PICK (l.294 and l.296 name the switch and neither an end nor a focus): no way round, as on the
        // Settings (l.297, above); the focus stays where it is, the press being on no control in focus.
        const open = openTab(core, screen);
        if (open === undefined) return 'none';
        const tabs = oneEach(controls.filter((c) => c.role === TAB_ROLE));
        const now = tabs.findIndex((c) => c.id === open);
        const to = now < 0 ? undefined : tabs[now + intent.step];
        return to === undefined || !to.enabled ? 'none' : core.act(to.id);
      }
    case 'turn': {
      // GAME-PLAN-settings.md l.295, "Store, Outfitter, Loadout, Stable | Turn the plinth": the key and the
      // trigger are the tap on the curved arrow of that way, where the screen shows it and it takes a press
      // (src/ui/binders/g2/turn.ts); on every other screen, and where nothing stands on the plinth, nothing.
      // PICK (GAME-PLAN-settings.md l.295 names the step and no focus): the focus stays where it is, the
      // press being on no control in focus.
      const arrow = intent.step > 0 ? TURN.right : TURN.left;
      return has(arrow) ? core.act(arrow) : 'none';
    }
    // l.306: the key is the slot's that listens; with no slot listening it is nobody's.
    case 'heard': return listens(core) ? core.heard(intent.key) : 'none';
    case 'settings':
      // l.291: the key and the button are the tap on the gear, where the screen shows it and it takes a press (the
      // Title and Main; src/app/core.ts opens the Settings from those two alone). Elsewhere a button that is
      // Pause's too is the Pause's, and a key or a button that is Open Settings' alone is nothing.
      // PICK (l.291 names the deed and no focus): the focus stays where it is, as for the turn.
      if (has(SETTINGS)) return core.act(SETTINGS);
      return intent.pause === true ? takeIntent(core, focus, controls, { kind: 'pause' }) : 'none';
    case 'pause':
    case 'back':
      // Esc or P, Menu or B: Pause from live play; resume from Pause; cancel from its prompts; nothing on a hand or a chest (LR28).
      if (LIVE.includes(screen.id)) return intent.kind === 'pause' && has('pause') ? core.act('pause') : 'none';
      if (screen.id === 'pause') return core.act('run.pause.resume');
      if (PROMPTS.includes(screen.id)) return core.act('run.pause.leave_cancel');
      // On a screen of the menus the key, the button and the Back arrow take one route (game-plan/SCREENS-menus.md l.571).
      return core.act(BACK);
    default: return 'none';
  }
}
