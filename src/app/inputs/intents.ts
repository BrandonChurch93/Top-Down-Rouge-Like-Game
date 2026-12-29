// What a key, a button of a controller or a tap means, before it becomes an input of the rules: one small
// set of intents, the same for the three devices, and how each is taken on the screen that shows.
// The bindings are game-plan/GAME-PLAN-settings.md l.276 to l.295 (the default map), read by ./keyboard and
// ./gamepad from what the app holds of the keys the player set (Remap keys, l.303; `Core.bindings`).
import { LIVE_SCREENS } from '../../ui/flow';
import type { ScreenNow } from '../../ui/flow';
import { LAND_REFUSED } from '../../ui/land-refused';
import { screens as ABANDON_SCREENS } from '../../ui/binders/abandon_confirm';
import { CONFIRM as PROMPT_BUY, screens as BUY_SCREENS, momentOf as buyMomentOf } from '../../ui/binders/buy_confirm';
import { TABS as CODEX_TABS, screens as ARMOURY_SCREENS, entryControl, linkOf as armouryLinkOf, press as armouryPress, sectionOf } from '../../ui/binders/codex_armoury';
import type { ArmouryView } from '../../ui/binders/codex_armoury';
import { screens as BESTIARY_SCREENS } from '../../ui/binders/codex_bestiary';
import { screens as DELETE_SCREENS } from '../../ui/binders/delete_save';
import { screens as IMPORT_SCREENS } from '../../ui/binders/import_save';
import { TURN } from '../../ui/binders/g2/turn';
import { START as LAND_START, screens as LAND_SCREENS, press as landPress } from '../../ui/binders/land_view';
import type { LandView } from '../../ui/binders/land_view';
import { RIDE_OUT, screens as LOADOUT_SCREENS, tileControl as loadoutTile, type LoadoutView } from '../../ui/binders/loadout';
import { EQUIP as LOOK_EQUIP, lookControl, looksOf, pickedOf as lookPickedOf, screens as OUTFITTER_SCREENS } from '../../ui/binders/outfitter';
import type { OutfitView } from '../../ui/binders/outfitter';
import { DEVICES as REMAP_DEVICES, isSlot as isRemapSlot, screens as REMAP_SCREENS } from '../../ui/binders/remap_keys';
import type { Device, RemapView } from '../../ui/binders/remap_keys';
import { screens as REFUND_SCREENS } from '../../ui/binders/refund_confirm';
import { CANCEL as DISCARD_CANCEL, RESUME, focusName, screens as RESUME_SCREENS } from '../../ui/binders/resume_panel';
import type { ResumeView } from '../../ui/binders/resume_panel';
import { settingControl } from '../../ui/binders/settings';
import { screens as STABLE_SCREENS } from '../../ui/binders/stable';
import { BUY as STORE_BUY, ITEMS as STORE_ITEMS, pickedOf as stockPickedOf, screens as STORE_SCREENS, stockOf, tabControl, tileControl } from '../../ui/binders/store';
import type { StoreView } from '../../ui/binders/store';
import { BUY as FORGE_BUY, KINDS as FORGE_KINDS, REFUND as FORGE_REFUND, SINGLES as FORGE_SINGLES, newSaveView as newForge, rowControl as forgeRow, screens as UPGRADES_SCREENS } from '../../ui/binders/upgrades';
import type { ForgeView } from '../../ui/binders/upgrades';
import { ENTER as MAP_ENTER, LANDS, landControl, screens as MAP_SCREENS } from '../../ui/binders/world_map';
import { STEPPER_ENDS } from '../../ui/compose';
import { settingRows } from '../../ui/settings-rows';
import { BACK, SETTINGS, SETTINGS_TAB } from '../core';
import type { Core, Taken } from '../core';

type Said =
  | { kind: 'confirm' }
  /**
   * `pauses`: the phone's Back (src/app/game.ts, the phone's doorway), which on the ride opens the Pause and
   * off it is Back (`takeIntent`).
   */
  | { kind: 'back'; pauses?: true }
  | { kind: 'pause' }
  /**
   * `across`: the press was Left or Right (a slider in focus takes it, game-plan/GAME-PLAN-settings.md l.297).
   * `stops`: the press was a key of a Move row (./keyboard), which moves the stops of the World Map and of the
   * view of a land and nothing else (l.292, "Arrows/`WASD` move stops"; `takeIntent`).
   * `tab`: the key was Tab (./keyboard): it keeps the list's order where an arrow steps by the rows of a grid
   * (`takeIntent`, the Store's grid, the row O3024).
   */
  | { kind: 'focus'; step: 1 | -1; across?: boolean; stops?: true; tab?: true }
  | { kind: 'quick'; position: number }
  | { kind: 'reroll' | 'banish' | 'hold' | 'skip' }
  | { kind: 'tab'; step: 1 | -1 }
  /** A step of the figure's turn on its plinth, -1 to the left and 1 to the right (game-plan/GAME-PLAN-settings.md l.264, l.265). */
  | { kind: 'turn'; step: 1 | -1 }
  /**
   * A page of the list, -1 up and 1 down (game-plan/GAME-PLAN-settings.md l.296, the Codex's three: "Arrows/
   * `PageUp`/`PageDown` scroll"; the keeper's row O3110, floor reader 7's fault 40). The keys' file says it for
   * Page Up and Page Down on the ground of a page (./keyboard, `keyIntent`); which screen pages, which list and
   * how far are told below (`pageStep`, `pageList`, `pagedTo`); the page stands the list (src/app/game.ts).
   * `takeIntent` takes nothing by it. To undo: this kind, the three functions and their uses.
   */
  | { kind: 'scroll'; step: 1 | -1 }
  /**
   * A key or a button pressed while a slot of Remap keys listens, by the word of its cap (game-plan/GAME-PLAN-settings.md l.306).
   * `from`: the device it was pressed on; absent, the keyboard. The word alone does not say it: `X` is a key and a button.
   */
  | { kind: 'heard'; key: string; from?: Device }
  /**
   * A key pressed while a slot of Remap keys listens that no slot takes (./keyboard, `keyIntent`): the prompt
   * stays open and answers it in a manner a player sees (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT,
   * (4), "A KEY THE PROMPT DOES NOT TAKE IS NOT MET WITH SILENCE"; the keeper's rows O3109 and O3117). The
   * kind is the keys' half; what the view shows for it is the view's. `takeIntent` takes nothing by it.
   */
  | { kind: 'refused' }
  /**
   * Open Settings (game-plan/GAME-PLAN-settings.md l.291, the Title and Main: "`G` opens Settings", "`Menu` opens
   * Settings"). `pause`: the button is Pause's too (the plan's own `Menu`, l.266): where no gear takes a press
   * it is the Pause's.
   */
  | { kind: 'settings'; pause?: boolean };
/**
 * `confirms`: the press was made on Space, Confirm's own second key (game-plan/GAME-PLAN-settings.md l.256,
 * "`Enter` / `Space`"), which a row holds (./keyboard, `keyIntent`; the lead's correction fr7zc of Dec 11, 2026,
 * 6:33 AM MT: "a key that a row holds plays that row on the screens where that row is read, before Confirm;
 * elsewhere Space confirms as ever"). On a screen that does not read the row the press is Confirm: that half
 * is the taker's (`takeIntent`; tests/app/space-row-or-confirm.test.ts).
 * `moves`: the press was made on an arrow that a row holds, and the way that arrow moves the focus (l.281,
 * l.291; floor reader 7's fault 43, O3135; the lead's ruling fr7zf of Dec 11, 2026, 7:33 AM MT: "a key that a
 * row holds plays that row on the screens where that row is read, before the screens own use of that key, be
 * it Confirm for Space or the focus for an arrow. Elsewhere the key does what it did"). On a screen that does
 * not read the row the press moves the focus that way: the taker's half (tests/app/arrow-row-or-focus.test.ts).
 */
export type Intent = Said & { confirms?: true; moves?: { step: 1 | -1; across?: true } };

/**
 * `role`: the role its element has in the file laid (src/ui/compose.ts, `Control.role`): a tab is told by it.
 * `picked`: the control is drawn as the one picked of its kind (src/ui/compose.ts, `Control.picked`): the tab that is open.
 * `drawn`: where the control is drawn (src/ui/compose.ts, `Control.drawn`): a grid's rows and columns are told by it.
 */
export interface ControlLike { id: string; enabled: boolean; aside?: boolean; role?: string; picked?: boolean; brings?: string; drawn?: { x: number; y: number; width?: number; height?: number } }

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

const SAVE_RETRY = 'menu.save.retry';

/** The focus of the keys and the controller: the id of a control of the screen showing. */
export class Focus {
  private recipe: { fusion: string; parent: string } | null = null;

  inspectParent(fusion: string, parent: string): void {
    this.recipe = { fusion, parent };
    this.stand(entryControl(parent));
  }

  returnFusion(chosen: string | undefined): string | null {
    const recipe = this.recipe;
    this.recipe = null;
    return recipe && chosen === recipe.parent && this.id === entryControl(chosen) ? entryControl(recipe.fusion) : null;
  }
  private forgeRetryShown = false;
  private id: string | null = null;
  private screen = '';
  // The lead's ruling of Dec 4, 2026, 6:56 PM MT, (2): "after BACK the keys' focus returns to the control that
  // was pressed". On both doors of today that control is its screen's first stop, where the focus falls
  // anyway; the rule is kept by itself, for a press that is not one.
  /**
   * The last press on a control, and the screen it stood on. `stood`: no press on it, the control the focus
   * stood on when a key or a button that is no control's opened a screen (`opens`).
   */
  private pressed: { screen: string; id: string; stood?: boolean; buy?: string } | null = null;
  private landHandoff: string | null = null;
  /** While the view of a land that did not load stands: the press that led to it. */
  private back: { screen: string; id: string } | null = null;
  /**
   * The control a prompt took the focus from: the slot of Remap keys that was in focus when its capture prompt
   * came up over it (still drawn, taking no press). Kept while its screen stands, until the focus is back on it.
   */
  private left: { screen: string; id: string } | null = null;
  /**
   * The presses that opened another screen (`into`) and have the focus back when their own stands again: a
   * row of the Settings, and the control that opened the Settings; each kept until its screen stands again,
   * the last one last (the gear of Main, then the row of the Settings that opened Remap keys): see `leaves`.
   * `fresh`: the last press has had no picture since, so the screen that stands next is the one it led to.
   * `stood`: the screen of the last picture.
   */
  private opened: readonly { screen: string; id: string; into: string; buy?: string }[] = [];
  /**
   * The controls pressed on a screen of deeds (`DEED_SCREENS`), by any device, each once and the last one last:
   * the tile or row picked, then the button of the deed. Kept while that screen stands, and while it lies under
   * a screen a press on it opened (the Buy and the Refund prompts); dropped with it, and by Back. See `thing`.
   */
  private deeds: { screen: string; ids: readonly string[] } | null = null;
  /**
   * The tile whose page took the place of its grid (`PAGE_IN_PLACE`): the control pressed last, gone with its
   * list at the picture after the press. Kept while its screen stands, until the focus is back on it or the
   * player presses another control than Back. See `peek`.
   */
  private tile: { screen: string; id: string } | null = null;
  /**
   * The control the focus stood on when the CONTROLLER LOST prompt came up over its screen. Kept while the
   * prompt stands, until the screen under it stands again with a control in focus. See `peek`.
   */
  private under: { screen: string; id: string } | null = null;
  /**
   * The tab that Previous tab or Next tab opened (`tabOpened`), and the screens it is a tab of: kept until the
   * picture that draws it open has been read, a step of the focus, a press, or another screen. See `peek`.
   */
  private tabTo: { shell: string; id: string } | null = null;
  private fresh = false;
  private stood = '';
  private storeRetryShown = false;
  /**
   * What on() would answer now, and nothing stored: the control a Confirm would land on. For a reader that must
   * not move the focus (Game.focus(), the proof's reading): on() is called at a picture and at a press only.
   */
  peek(screen: ScreenNow, controls: readonly ControlLike[]): string | null {
    const live = controls.filter((c) => c.enabled && c.id !== 'pause');
    // ON THE WORLD MAP THE LAND IN FOCUS IS THE LAND PICKED (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM
    // MT, (a): "With keys or a controller the focus moves over the lands and the land in focus is the land
    // picked ... a tap or a click on a plaque still only picks ... the ring lies on plaques alone. My YES of
    // Dec 3, 4:12 PM ... is withdrawn"; game-plan/GAME-PLAN-settings.md l.292; floor reader 7's failing test
    // tests/app/map-enter-opens-land-in-focus.test.ts). While the map stands the focus is on the plaque the
    // composed map marks as picked (src/ui/compose.ts, `Control.picked`), whoever picked it: the keys (the
    // stops of `takeIntent`), a tap, or the map itself as it opens. Read before every other rule: no press on
    // ENTER or on Back takes the ring off the plaques. To undo: these two lines out (the first landing of the
    // map, below, stands without them).
    const plaque = MAP_SCREENS.some((id) => id === screen.id) ? live.find((c) => c.picked === true && c.aside !== true) : undefined;
    if (plaque !== undefined) return plaque.id;
    // Tabbing through stock to reach Retry selects other weapons. Offer it
    // once on a refused purchase so the owned tile stays the return target.
    if (screen.id === STORE_SCREENS[0] && !this.storeRetryShown && this.pressed?.id === PROMPT_BUY
      && live.some(c => c.id === STORE_RETRY)) return STORE_RETRY;
    // AFTER CONTROLLER LOST CLEARS THE FOCUS RETURNS TO WHERE IT WAS (game-plan/LEAD-RULINGS.md l.493, LR370:
    // "What is under it keeps its choices, its focus and its layout ... Any fresh press on any device clears it
    // and is used up; focus returns to where it was (exact rules I5)"; game-plan/GAME-PLAN-settings.md l.324:
    // "open card/chest/pause overlays return intact with no accidental pick or Collect"; the keeper's row O3172;
    // floor reader 7's tests/app/controller-lost-focus-returns.test.ts). The prompt is a screen of its own to
    // the focus, so the screen under it was new again once the prompt went and took its first control: a hand
    // came back with the ring on the first card whichever card he had walked to, the Revive prompt on RISE
    // AGAIN where he stood on FALL, the Restart confirm on CANCEL where he stood on RESTART, and his next
    // Confirm took what he had not chosen. The control the focus stood on as the prompt came (`under`, kept by
    // on()) has the focus back where its screen stands again and it takes a press; where it takes none, the
    // rules below stand. To undo: these two lines out.
    const under = this.under;
    if (under !== null && screen.id === under.screen && live.some((c) => c.id === under.id)) return under.id;
    // A refused write has already applied the rank in memory. Offer Retry
    // instead of another Buy, without walking through unrelated upgrades.
    if (screen.id === UPGRADES_SCREENS[0]) {
      const retry = live.some(c => c.id === SAVE_RETRY);
      if (retry && !this.forgeRetryShown && this.pressed?.id === PROMPT_BUY) return SAVE_RETRY;
      if (!retry && this.id === SAVE_RETRY && this.screen === screen.id) {
        const paid = live.find(c => c.picked && !c.aside);
        if (paid) return paid.id;
      }
    }
    // PICK (game-plan/SCREENS-menus.md l.580: a land of the World Map, locked or not, is picked on the map and the
    // map stays; no line says where the focus stands after a press that changes the moment of a screen and
    // leaves the screen; the lead's YES of Dec 3, 2026, 4:12 PM MT): a new screen takes its first control that
    // takes a press; a new moment of the same screen keeps the control if it still takes a press, else the
    // first. The capture's follower keeps the same rule (src/capture; tests/capture/playproof.test.ts asks this
    // Focus which rule it keeps).
    // After the view of a land that did not load: the control that was pressed, where its screen stands again.
    const back = this.back;
    if (back !== null && screen.id === back.screen && live.some((c) => c.id === back.id)) return back.id;
    // After a screen a row of the Settings opened, and after the Settings themselves: the control that opened
    // it, where its screen stands again straight after the screen it opened (`leaves`; a picture told before
    // this reading has set it by `sees` already).
    const opened = this.opened[this.opened.length - 1];
    if (opened !== undefined && screen.id === opened.screen && shellOf(this.stood) === shellOf(opened.into) && live.some((c) => c.id === opened.id)) return opened.id;
    // A locked seal opens nothing (addendum 055, rule 9; O3099). Take over from the pointer only
    // where the Land view actually picked the pressed seal, not on entry or on an open level.
    if (this.landHandoff !== null && LAND_SCREENS.some((land) => land === screen.id) && screen.moment === 'level_locked'
      && live.some((c) => c.id === this.landHandoff && c.picked === true)) return this.landHandoff;
    // THE TABS OF THE CODEX ARE ONE SCREEN TO THE FOCUS (game-plan/SCREENS-menus.md l.586: "its tabs are siblings
    // ... Tabs are not a chain of screens to back through"; GAME-PLAN-settings.md l.314; floor reader 7's fault
    // 32, tests/app/codex-tab-keeps-focus.test.ts): its three lists are three screens under one rail (`SHELLS`),
    // so a tab that opened was read as a new screen and the focus took the first tab, `ARMOURY`, whichever list
    // was open and whichever tab was pressed. Read as one, the tab pressed keeps the focus (the rule of Dec 3)
    // and a control that left with its list hands it to the list shown (the tabs' block below). To undo: `same`
    // back to `screen.id === this.screen` in both lines.
    // BACK FROM A PAGE LAID IN THE PLACE OF ITS GRID RETURNS THE FOCUS TO THE TILE THAT OPENED IT
    // (game-plan/GAME-PLAN-settings.md l.316: "Closing a modal restores focus to the exact button or grid tile
    // that opened it"; game-plan/SCREENS-menus.md l.586: "Back from a detail restores the same tab and scroll";
    // exact rules I4, the table, "entry Back returns to exact tab and scroll"; the lead's ruling fr7w of Dec 11,
    // 2026, 2:53 AM MT, (b): such a page "IS a detail that opens"; floor reader 7's fault 33, the
    // keeper's row O3061; tests/app/bestiary-entry-back-returns-to-tile.test.ts). On the two phones a body's page of the Bestiary
    // takes the place of the grid: the tile pressed is gone, the focus goes to the tab open, and when Back laid
    // the grid again the focus stayed on the rail, the player's place in the grid lost. The tile has the focus
    // back as soon as it takes a press again, before the control that held it since.
    // PICK: kept to the screens whose page takes the place of their grid (`PAGE_IN_PLACE`: the Bestiary); where
    // the page stands beside the grid the tile never leaves and nothing is kept. PICK: a press on another
    // control than Back while the page stands (a tab) forgets the tile: the control pressed keeps the focus
    // (the rule of Dec 3). To undo: `PAGE_IN_PLACE` empty.
    const tile = this.tile;
    if (tile !== null && tile.screen === screen.id && live.some((c) => c.id === tile.id)) return tile.id;
    // AFTER A CHANGE OF TAB THE FOCUS STANDS ON THE PLATE OF THE TAB NOW OPEN (the keeper's row O3165; the
    // lead's ruling fr7zw of Dec 11, 2026, 12:41 PM MT, a working pick on game-plan/GAME-PLAN-settings.md
    // l.314, "focus starts on the active tab or category rail": "after a change of tab by Q, E, LB, RB ... the
    // focus stands on the plate of the tab that is now open, wherever it stood before; a Confirm there never
    // opens another tab than the one shown. Where the focus stood inside the old list, it goes to the open
    // tabs plate too (l.317: the focus never rests on a hidden thing)"; narrowed by his ruling fr7zy of 1:12
    // PM MT, (a): "Where it stood on a control that is still drawn and live after the change and is the same
    // control, it KEEPS the focus"; floor reader 7's tests/app/tab-change-focus-on-open-tab.test.ts). The ring
    // stayed on the tab that had been open, and Confirm sent the player back to the list he had just left; a
    // row that left with its list gave the focus to a row of the new one. Once the picture draws the tab
    // opened as the open one (`picked`), its plate has the focus where the control that held it is a tab's
    // plate or takes no press any more; a control that is no tab and still takes a press keeps it (`kept`,
    // below). The pick of Dec 10, 7:27 PM (the tabs' block below) gives way for these keys and stands for a
    // tap on a tab. To undo: these three lines out.
    const tabTo = this.tabTo;
    const held = this.id === null ? undefined : live.find((c) => c.id === this.id);
    if (tabTo !== null && this.drawsOpen(screen, controls, tabTo) && live.some((c) => c.id === tabTo.id) && (held === undefined || held.role === TAB_ROLE)) return tabTo.id;
    const same = shellOf(screen.id) === shellOf(this.screen);
    const kept = same && this.id !== null && live.some((c) => c.id === this.id);
    // THE FOCUS RETURNS WHERE A PROMPT TOOK IT FROM (game-plan/GAME-PLAN-settings.md l.316, of a prompt of the
    // Settings: "Confirm follows the prompt and Back returns to the focused row"; floor reader 7's fault 10, the
    // lead's sa73 (2) of Dec 10, 2026): the capture prompt of Remap keys dims the slot that opened it and the
    // focus goes to CANCEL; when the prompt went, CANCEL was gone and the first control of the list won, RESET
    // TO DEFAULTS, so the next Confirm took every set key. The control the focus was taken from while it was
    // still drawn (`left`, kept by on()) has it back once the one that held it since takes no press and it does
    // again. PICK: kept on the screens whose prompt is laid over their own list (`PROMPT_OVER`: Remap keys in
    // its two forms), not on every screen: the proof's follower (tools/playproof.mjs `focusFollower`, held equal
    // to this Focus move by move by tests/capture/playproof.test.ts) keeps the rule of Dec 3 and is the tools'
    // file. To undo: this line out.
    const left = this.left;
    if (!kept && left !== null && left.screen === screen.id && live.some((c) => c.id === left.id)) return left.id;
    const thing = kept ? undefined : this.thing(screen, live);
    if (!kept && same && this.id !== null) {
      // PICK (game-plan/GAME-PLAN-settings.md l.314 to l.317 name no place for a focus whose control went dim by
      // its own press; the lead's word of Dec 10, 2026, 7:21 PM MT, "the focus stays on the other arrow of the
      // same setting ... the rule of Dec 3 for the World Map stays where a row holds no other live control"): a
      // stepper's arrow that takes no press any more (the row stands at that end) hands the focus to the other
      // arrow of its row, where that one takes a press. To undo: take this block out, and the first is taken.
      const was = this.id, ends = STEPPER_ENDS.map((end) => `:${end}`);
      const at = ends.findIndex((end) => was.endsWith(end));
      const other = at < 0 ? undefined : live.find((c) => ends.some((end, i) => i !== at && c.id === `${was.slice(0, -ends[at]!.length)}${end}`));
      if (other !== undefined) return other.id;
      // The tile or row a deed was done on, before the first control of the list (`thing`, below).
      if (thing !== undefined) return thing;
      // A row that left the screen with its list, on a screen whose tabs show one open (the Settings' groups
      // by Previous tab and Next tab, or by a tap on a tab while the keys hold the focus): the first control
      // of the list shown that takes a press, else the open tab (GAME-PLAN-settings.md l.314, "focus starts on
      // the active tab ..., moves right/down into the content list"; the screens app builder's form of Dec 10,
      // 2026, 7:27 PM MT: "after a tab switch the focus goes to the new tab's first live row where the old
      // focus was a row, and stays on the tab where it was a tab"). A tab in focus is still drawn and is kept
      // above. Without this the focus fell to the first tab of the rail, whichever group was open
      // (tests/app/tab-switch-keeps-focus-near.test.ts).
      const open = controls.find((c) => c.role === TAB_ROLE && c.picked === true);
      if (open !== undefined && !controls.some((c) => c.id === was)) {
        const row = live.find((c) => c.aside !== true && c.role !== TAB_ROLE) ?? live.find((c) => c.id === open.id);
        if (row !== undefined) return row.id;
      }
    }
    // The same where the deed went through a prompt and the screen stands again (the Store's and the Upgrades' Buy).
    if (thing !== undefined) return thing;
    // PICK (game-plan/SCREENS-menus.md l.578, "`MAIN MENU` on the Title and `LEVEL SELECT` on Main lead and hold the
    // focus"; no line names where the focus first lands on the other screens): on a new screen the focus lands on
    // its first control that is not of the header (Back, the gear, a panel's X), so Confirm never leaves by Back.
    if (kept) return this.id;
    // REMAP KEYS OPENS ON ITS FIRST SLOT (game-plan/GAME-PLAN-settings.md l.314: "Focus order: top-to-bottom,
    // left-to-right matching visual layout"; floor reader 7's fault 14; the screens app builder's form of
    // Dec 10, 2026, 8:19 PM MT: "on Remap keys the focus opens on the first slot of the first row, never on
    // RESET TO DEFAULTS"). The carried files of the view name `RESET TO DEFAULTS`, the button drawn lowest,
    // before the list, so by the pick above it was the first: a Confirm given as the view opened, or as a
    // prompt went whose slot the focus could not go back to, took every set key with no question asked. On
    // the screens of Remap keys (`PROMPT_OVER`) the first control is the first slot that takes a press, in
    // the order the list holds its rows; under the capture prompt no slot takes one, and the pick above
    // stands (CANCEL). PICK: kept to those screens, as the rule of `left` is and for its reason (the proof's
    // follower keeps the rule of Dec 3). To undo: these two lines out.
    const slot = PROMPT_OVER.includes(screen.id) ? live.find((c) => isRemapSlot(c.id)) : undefined;
    if (slot !== undefined) return slot.id;
    // THE CONFIRMS OF THE PAUSE THAT THROW THE RIDE OUT OPEN ON CANCEL (game-plan/SCREENS-run.md l.1104, of the
    // End the run confirm: "with focus on `CANCEL` as it opens"; game-plan/GAME-PLAN-settings.md l.316:
    // "Destructive modals (`End the run`, `Abandon`, `Delete save`, `Banish carried item`) default focus to
    // `Cancel`"; LR490 (5), of two buttons stacked: "the confirm above and the cancel at the bottom; the focus
    // rule does not change"; floor reader 7's fault 22; the screens app builder's form of Dec 10, 2026, 10:04
    // PM MT: "a rule of the Focus, not the composed order ... the End the run confirm opens with the focus on
    // its CANCEL in every window"). On the upright phone the two buttons are stacked, the confirm first, and by
    // the pick above the focus opened on END THE RUN: the Confirm that brought the player there, pressed once
    // more, ended the run. PICK, the lead's (fr7s, Dec 10, 2026, 10:05 PM MT, a working pick, the plan naming
    // no opening focus for it): the Restart confirm "opens on CANCEL in all four windows, as it does on three
    // today". To undo the lead's pick: `restart_confirm` out of `OPENS_ON_CANCEL`; to undo the rule: this line out.
    const cancel = OPENS_ON_CANCEL.includes(screen.id) ? live.find((c) => c.id === PROMPT_CANCEL) : undefined;
    if (cancel !== undefined) return cancel.id;
    // THE RESUME PANEL OPENS ON THE GOLD `RESUME` (a WORKING PICK of the lead, fr7t (4) of Dec 10, 2026, 10:39
    // PM MT, on floor reader 7's question, the plan naming no opening focus for the panel: "it opens on the
    // gold RESUME in all four windows; the one press of a returning player takes up his ride and does not
    // open the prompt that throws it out. Undone by one change"; the screens app builder's yes of the same
    // day, 10:45 PM MT). The carried files of the panel name `ABANDON` first, and on the sideways phone its
    // tiles: by the pick above the Confirm that opened the panel, pressed once more, opened the Abandon
    // confirm, or did nothing. Where `RESUME` takes no press (a ride this build cannot read, LR390) the pick
    // above stands. To undo the lead's pick: these two lines out.
    const gold = RESUME_SCREENS.some((id) => id === screen.id) ? live.find((c) => c.id === RESUME) : undefined;
    if (gold !== undefined) return gold.id;
    // THE BUY PROMPT OF AN UPGRADE'S RANK OPENS ON `BUY` (game-plan/GAME-PLAN-settings.md l.316: "the Buy prompt
    // opens with `BUY` in focus for an upgrade, which can be refunded, and with `CANCEL` in focus for a weapon
    // or a look, which cannot (LR433)"; LR433: "a second press of the button that opened the prompt then never
    // spends gold that cannot come back"; floor reader 7's fault 24; the screens app builder's yes of Dec 10,
    // 2026, 11:26 PM MT). The carried files of the prompt name `CANCEL` first in every window, and by the pick
    // above every Buy prompt opened on it: right for a weapon and a look, and it stays so. A SINGLE PURCHASE
    // OF THE FORGE TOO (the lead's ruling fr7u of Dec 11, 2026, 12:06 AM MT: "a single purchase of the forge
    // opens its Buy prompt on BUY": game-plan/GAME-PLAN-systems.md l.486, the Refund "gives back all the gold
    // spent there: every rank and the three single purchases"; the screens app builder's yes of the same
    // day, 12:12 AM MT): the rule holds on every moment the prompt has over the forge (`FORGE_PROMPTS`). The
    // pick of floor reader 7 that kept it to the prompt of a rank is undone. To undo: these two lines out.
    const buy = BUY_SCREENS.some((id) => id === screen.id) && FORGE_PROMPTS.includes(screen.moment ?? '') ? live.find((c) => c.id === PROMPT_BUY) : undefined;
    if (buy !== undefined) return buy.id;
    // THE UPGRADES OPEN ON THE SELECTED ROW OF THEIR LIST (game-plan/GAME-PLAN-settings.md l.314: "Focus order:
    // top-to-bottom, left-to-right matching visual layout ... into the content list or grid, then into the
    // primary action bar (Buy/Equip/Confirm), and finally Back"; floor reader 7's fault 26; the same yes of
    // 11:26 PM MT). The carried files of the Upgrades name `BUY`, and `REFUND` once a rank is bought, before
    // the rows on the tablet and the two phones, where both are drawn lower than the first row: by the pick
    // above the Upgrades opened on them there, and the Confirm that opened the screen, pressed once more,
    // opened a prompt. A rule of the Focus, not the composed order: the focus first lands on the first
    // control that is neither of the header nor of the forge's action bar (`FORGE_BAR`). A return to the
    // button that opened a prompt is no first landing (`opened`, above).
    // First Defeat can recommend a later, affordable rank. Confirm must
    // act on that recommendation rather than switching to the first row.
    if (screen.id === UPGRADES_SCREENS[0]) {
      const rows = live.filter(c => !c.aside && !FORGE_BAR.includes(c.id));
      const row = rows.find(c => c.picked) ?? rows[0];
      if (row !== undefined) return row.id;
    }
    // THE WORLD MAP TAKES THE FOCUS ON THE LAND PICKED (game-plan/GAME-PLAN-exact-rules.md, I4: "Land view |
    // World Map | Returns to map with same land focused"; game-plan/SCREENS-menus.md l.581: "Back returns to
    // World Map with the same land focused"; floor reader 7's fault 28; the screens app builder's yes of Dec
    // 11, 2026, 12:02 AM MT: "keep the rule to the World Map's first landing"). The carried files of the map
    // name the first land first, and by the pick above the map came back from the Land view with the focus on
    // it, the land entered still picked: one Confirm more picked the first land. On the World Map the focus
    // first lands on the control that carries the mark of the one picked (src/ui/compose.ts,
    // `Control.picked`: the plaque of the land picked), where it takes a press. PICK: the same as the map
    // opens from Main, where the land picked is the land the knight stands on (src/ui/binders/world_map.ts,
    // `viewOf`), the first land on a new save: a first landing is one rule, and no line names another place
    // for it. To undo: these two lines out.
    const land = MAP_SCREENS.some((id) => id === screen.id) ? live.find((c) => c.picked === true && c.aside !== true) : undefined;
    if (land !== undefined) return land.id;
    // Retry and Next open Loadout without a Land view opener. Back must focus
    // the panel's selected seal, not the first seal in layout order (I4).
    const seal = LAND_SCREENS.some((id) => id === screen.id) ? live.find((c) => c.picked === true && c.aside !== true) : undefined;
    if (seal !== undefined) return seal.id;
    // THE CHEST'S SUMMARY OPENS ON `COLLECT` (game-plan/GAME-PLAN-settings.md l.316: "reward screens default
    // focus to card 1 (Level-up) or `COLLECT` (Chest)"; game-plan/GAME-PLAN-exact-rules.md D7, of Skip: "It
    // never picks a transformation, redraws, or collects"; floor reader 7's fault 45 of Dec 11, 2026; the
    // screens app builder's yes of that day, 8:59 AM MT, and the lead's, fr7zk, 9:12 AM MT). The
    // carried files of the summary with a Redraw name `Redraw` first, drawn to the left of `COLLECT`: by the
    // pick above, once the reveal's Skip was gone the focus fell on a bright `Redraw`, and the Confirm that
    // skipped the reveal, pressed once more, spent the ride's Redraw and changed the prizes shown
    // (tests/app/chest-summary-opens-on-collect.test.ts; after an evolution, after a fusion and by the
    // controller's button alike, tests/app/chest-summary-collect-other-ways.test.ts). A rule of the Focus,
    // not the composed order: on the chest the focus first lands on `COLLECT` where it takes a press. The
    // reveal bears no `COLLECT` and keeps its Skip by the pick above; a focus the player moved to `Redraw`
    // is kept as ever (`kept`). To undo: these two lines out.
    const collect = screen.id === 'chest' ? live.find((c) => c.id === 'run.chest.collect') : undefined;
    if (collect !== undefined) return collect.id;
    return (live.find((c) => c.aside !== true) ?? live[0])?.id ?? null;
  }
  /** The control in focus: kept while the screen stands, through its moments; on a new screen, the first control that takes a press. */
  on(screen: ScreenNow, controls: readonly ControlLike[]): string | null {
    // A PICTURE THAT WAITS TELLS NO CONTROL, AND THE FOCUS STANDS (the keeper's rows O3079, O3099 and O3050;
    // game-plan/GAME-PLAN-settings.md l.314, "focus starts on the active tab"; game-plan/SCREENS-menus.md
    // l.587, "focus stays on the thing"; the lead's YES of Dec 3, 2026, 4:12 PM MT, in `peek`: "a new moment of
    // the same screen keeps the control if it still takes a press"). While the pictures of a moment laid for
    // the first time are on their way, and while a frame fades, the page asks with no control at all
    // (src/app/game.ts `controlsNow`). Asked so, the focus stored none, and at the picture that came it landed
    // as on a new screen: Enter on a tab of the Store, on a row of the Upgrades or on a locked seal threw the
    // ring to the first stop, at the first visit alone (floor readers 3, 6, 8 and 9, Dec 11, 2026). Such a
    // picture of the screen the focus stands on (its tabs with it, `shellOf`) answers none, as before (no ring
    // is drawn over the picture that stays), and stores nothing: the picture that comes is read from where the
    // focus stood. A picture with no control of ANOTHER screen is stored as before: the focus has left, and
    // the screen come to again is new (tests/app/land-gate.test.ts, "with no view between"). A screen that
    // holds controls and none that takes a press is read as before. To undo: this line out.
    if (controls.length === 0 && shellOf(screen.id) === shellOf(this.screen)) { this.sees(screen); return null; }
    const id = this.peek(screen, controls);
    this.forgeRetryShown = screen.id === UPGRADES_SCREENS[0] && controls.some(c => c.enabled && c.id === SAVE_RETRY);
    // Wait through a stale picture, but never pull a later key or controller step back to the seal.
    if (controls.length !== 0) this.landHandoff = null;
    // What CONTROLLER LOST took the focus from (`under`): the control in focus as the prompt comes over its
    // screen. Gone once another screen than the prompt stands with a control in focus (a picture that waits
    // tells none and keeps it), or a screen that is neither.
    if (screen.id === CONTROLLER_LOST) { if (this.screen !== CONTROLLER_LOST) this.under = this.id === null ? null : { screen: this.screen, id: this.id }; }
    else if (this.under !== null && (id !== null || screen.id !== this.under.screen)) this.under = null;
    // The tab a key opened (`tabTo`): read once its picture draws it open; gone with its screen.
    if (this.tabTo !== null && (shellOf(screen.id) !== this.tabTo.shell || this.drawsOpen(screen, controls, this.tabTo))) this.tabTo = null;
    // What a prompt took the focus from (`left`): the control that held it, where the same screen still draws
    // it and it takes no press. Gone with its screen, and once the focus stands on it again.
    const was = this.id;
    this.storeRetryShown = screen.id === STORE_SCREENS[0] && controls.some(c => c.enabled && c.id === STORE_RETRY);
    if (screen.id !== this.screen || (this.left !== null && id === this.left.id)) this.left = null;
    else if (PROMPT_OVER.includes(screen.id) && was !== null && id !== was && controls.some((c) => c.id === was)) this.left = { screen: screen.id, id: was };
    // The tile whose page took its grid's place (`tile`): the control in focus, pressed last on this screen,
    // that the screen bears no more. Gone with its screen, and once the focus stands on it again.
    const pressed = this.pressed;
    if (this.tile !== null && (screen.id !== this.tile.screen || id === this.tile.id)) this.tile = null;
    else if (PAGE_IN_PLACE.includes(screen.id) && screen.id === this.screen && was !== null && id !== was && pressed !== null && pressed.screen === screen.id && pressed.id === was && !controls.some((c) => c.id === was)) this.tile = { screen: screen.id, id: was };
    // A button of a deed that is gone has given the focus away: it is no press to return from any more.
    const deeds = this.deeds;
    if (deeds !== null && deeds.screen === screen.id && id !== null && deeds.ids.length > 0 && !controls.some((c) => c.id === deeds.ids[deeds.ids.length - 1] && c.enabled)) {
      this.deeds = { screen: deeds.screen, ids: deeds.ids.slice(0, -1) };
    }
    this.sees(screen);
    this.id = id;
    this.screen = screen.id;
    return this.id;
  }
  /**
   * AFTER A DEED WHOSE BUTTON THEN GOES, THE FOCUS GOES TO THE TILE OR ROW THE DEED WAS DONE ON (the lead's
   * ruling fr7w of Dec 11, 2026, 2:53 AM MT, (a): "after a deed whose button then goes, the focus goes to the
   * tile or row the deed was done on, and to the first control only if that too is gone. It takes the place of
   * my pick of Dec 3 for these cases"; game-plan/GAME-PLAN-settings.md l.316 and game-plan/SCREENS-menus.md
   * l.587 name no place when the control pressed is gone; the screens app builder's yes of Dec 11, 2026, 2:58
   * AM MT; the keeper's row O3048; tests/app/deed-returns-focus-to-thing.test.ts). In the Outfitter and the Stable `EQUIP` goes once
   * the look or the mount is on; on the Upgrades and in the Store `BUY` goes once a single purchase, the last
   * rank or a thing is bought: the focus fell to the first look, the first line or mount, the first row, the
   * open tab, and the player's place in the list was lost at each deed.
   * The thing: where the last control pressed on the screen takes no press any more, the control pressed
   * before it, the nearest first, that takes a press and is no tab and none of the header.
   * PICK: kept to the four screens of the ruling (`DEED_SCREENS`); on every other the pick of Dec 3 stands.
   * PICK: the thing is known by the player's own press on it, by any device; a thing the screen picked for
   * him with no press is not known here, and the first control is taken as before.
   * To undo: `DEED_SCREENS` empty.
   */
  private thing(screen: ScreenNow, live: readonly ControlLike[]): string | undefined {
    const deeds = this.deeds;
    if (deeds === null || deeds.screen !== screen.id) return undefined;
    const takes = (id: string): boolean => live.some((c) => c.id === id);
    const button = deeds.ids[deeds.ids.length - 1];
    if (button === undefined || takes(button)) return undefined;
    return [...deeds.ids].reverse().find((id) => id !== button && live.some((c) => c.id === id && c.aside !== true && c.role !== TAB_ROLE));
  }
  /**
   * A press on a control of the screen showing, by any device: the last one is kept, for the way back from the
   * view of a land that did not load. A press on that view is not the press that led to it.
   */
  press(screen: ScreenNow, id: string, buyFrom?: string): void {
    this.recipe = null;
    if (screen.id === LAND_REFUSED) return;
    this.landHandoff = LAND_SCREENS.some((land) => land === screen.id) ? id : null;
    // A row or tile can open Buy without a press on BUY. Only the prompt's purchase, not Back
    // or CANCEL, gives the focus to that button if still live (else `thing` keeps the row or tile).
    const opened = this.opened[this.opened.length - 1];
    if (id === PROMPT_BUY && opened?.into === screen.id && opened.buy !== undefined) opened.id = opened.buy;
    this.pressed = buyFrom === undefined ? { screen: screen.id, id } : { screen: screen.id, id: buyFrom, buy: id };
    this.fresh = true;
    if (id !== BACK) this.tile = null;
    this.tabTo = null;
    if (DEED_SCREENS.includes(screen.id)) {
      const ids = this.deeds !== null && this.deeds.screen === screen.id ? this.deeds.ids : [];
      this.deeds = id === BACK ? null : { screen: screen.id, ids: [...ids.filter((was) => was !== id), id] };
    }
  }
  /**
   * Previous tab or Next tab opened a tab of the screen showing (`takeIntent`, the row O3165): a press on no
   * control, told after the deed. The tile of a page laid in its grid's place is forgotten, as by a press on a
   * tab (`tile`). See `peek`.
   */
  tabOpened(screen: ScreenNow, id: string): void {
    this.tabTo = { shell: shellOf(screen.id), id };
    this.tile = null;
  }
  /** The picture of one of the screens of `tabTo` that draws its tab as the one open. */
  private drawsOpen(screen: ScreenNow, controls: readonly ControlLike[], tabTo: { shell: string; id: string }): boolean {
    return shellOf(screen.id) === tabTo.shell && controls.some((c) => c.id === tabTo.id && c.role === TAB_ROLE && c.picked === true);
  }
  /**
   * The focus set on a control of the screen it stands on, by the taker and by no step: a plate of the rail of
   * the Settings, the open group's or the one a step along the rail opens (`takeIntent`, the row O3167).
   */
  stand(id: string): void {
    this.id = id;
    this.tabTo = null;
  }
  /** The prompt owned the ring; the first new hand layout needs its card before composition. */
  returnToCard(screen: ScreenNow, id: string): void {
    this.sees(screen);
    this.screen = screen.id;
    this.stand(id);
  }
  /**
   * The focus walked to a thing of the grid it stands in, by where the things are drawn and not by the list's
   * order (`takeIntent`, the Store's grid, the row O3024): a step as `move` makes one, so what `move` forgets is
   * forgotten here too.
   */
  walk(controls: readonly ControlLike[], id: string): void {
    this.stand(id);
    const left = this.left;
    if (left !== null && controls.some((c) => c.enabled && c.id === left.id)) this.left = null;
  }
  /**
   * A key or a button that opens a screen and is a press on no control (Open Settings, game-plan/
   * GAME-PLAN-settings.md l.291; `takeIntent`, "the focus stays where it is"): the control the focus stands on
   * is kept as a press is, so that `leaves` has the focus back on it when the screen it opened closes. Told
   * before the deed, with the controls of the screen that still stands.
   */
  opens(screen: ScreenNow, controls: readonly ControlLike[]): void {
    const id = this.peek(screen, controls);
    if (id === null) return;
    this.pressed = { screen: screen.id, id, stood: true };
    this.fresh = true;
  }
  /**
   * THE FOCUS RETURNS TO THE ROW OF THE SETTINGS THAT OPENED A SCREEN (game-plan/GAME-PLAN-settings.md l.316:
   * "Closing a modal restores focus to the exact button or grid tile that opened it", the Delete save confirm
   * and the Import preview named; l.71, of the Credits: "When opened from Settings, Back returns to that
   * caller"; the lead's ruling of Dec 4, 2026, 6:56 PM MT, (2), above; floor reader 7's fault 15; the screens
   * app builder's form of Dec 10, 2026, 8:19 PM MT: "after Back from a screen a row of Settings opened, the
   * focus is on that row: the `pressed` record of Focus is there for it ... widen it past the view of a land
   * that did not load"). The Settings, standing again, were a new screen to the focus: it fell on the first
   * tab of the rail, the player's place was lost, and a Confirm opened another group.
   * Told at every picture, before the rest of `sees`. A press on a control of the Settings that no picture
   * has followed, with another screen standing now, is the press that opened that screen: it is kept with
   * the screen it opened. The way back itself (`BACK`) opens nothing and is not kept. When the Settings stand
   * again straight after that screen (by Back, by CANCEL, however it closed), the focus is on the control
   * pressed, where it still takes a press; when they stand again after any other screen (a save deleted, the
   * Title, the gear) they are new, and nothing is kept either way. A screen opened from that screen and
   * closed onto it changes nothing: the way to the Settings is still through it.
   * PICK: kept to the Settings (`RETURNS_TO_ROW`), the screens app builder's word of the same mail ("where a
   * rule would turn it red, keep the rule to the screens it is about"): the proof's follower
   * (tools/playproof.mjs, the tools' file) takes the first control of every new screen. To undo: the call in
   * `sees` and the line of `peek` out.
   *
   * THE FOCUS RETURNS TO THE CONTROL THAT OPENED THE SETTINGS (the lead's ruling of Dec 4, (2), above;
   * game-plan/GAME-PLAN-exact-rules.md I4: "Settings | Title, Main or Pause | Returns to the exact opener";
   * floor reader 7's fault 18; the screens app builder's yes of Dec 10, 2026, 9:17 PM MT). The gear of the
   * Title and of Main and the Pause's row SETTINGS were pressed, the Settings closed, and the focus stood on
   * the opener's first control: `RIDE` on the Title, the tab `BUILD` on the Pause. The press that opened the
   * Settings (`RETURNS_TO_OPENER`) is kept as a row's is, under the rows' own: the gear, then the row that
   * opened Remap keys, each given back in its turn. Opened by their key or their button (`opens`), the
   * Settings give the focus back to the control it stood on. A screen that stands again by another road
   * than straight from the one its press opened (the Title after a save was deleted) is new, and what was
   * kept from it on is dropped.
   * PICK: the gear is a control of the header, where the focus never FIRST lands (`peek`, below); a return
   * is no first landing. PICK: kept to the Settings, for the reason above: a press on a card of a hand
   * leads to another screen too, and the next hand is a new one. To undo: `RETURNS_TO_OPENER` empty, and
   * the call of `opens` in `takeIntent` out.
   */
  private leaves(screen: ScreenNow): void {
    const from = this.stood, fresh = this.fresh, pressed = this.pressed, opened = this.opened;
    this.stood = screen.id;
    this.fresh = false;
    if (screen.id === from) return;
    // A tab of the Codex takes the place of another (`SHELLS`): the Codex stands on, nothing was left.
    if (shellOf(screen.id) === shellOf(from)) return;
    const at = opened.map((o) => o.screen).lastIndexOf(screen.id);
    if (at >= 0) {
      const last = opened[at]!;
      if (at === opened.length - 1 && shellOf(from) === shellOf(last.into)) { this.id = last.id; this.screen = screen.id; }
      this.opened = opened.slice(0, at);
    } else if ((fresh || BY_STEP.includes(screen.id)) && pressed !== null && pressed.screen === from && (pressed.id !== BACK || pressed.stood === true)
      && (RETURNS_TO_ROW.includes(from) || RETURNS_TO_OPENER.includes(screen.id))) {
      this.opened = [...opened, { ...pressed, into: screen.id }];
    } else if (screen.id === PAUSE && HAND.includes(from) && this.screen === from && this.id !== null) {
      // THE FOCUS ON AN OPEN HAND STANDS THROUGH THE PAUSE OF A TURN OF THE WINDOW (game-plan/rulings/LR515.md
      // (h), l.21: "the game's own Pause shows in the new layout and the player resumes ... nothing lost on an
      // open hand or prompt: an open page is laid again in the new family at the same moment and focus"; the
      // keeper's row O2949, floor reader 3's find; the screens app builder's yes of Dec 10, 2026, 10:45 PM
      // MT). No press opens that Pause: it stands over the hand, or over the asking of its Banish, and the
      // hand that stood again after Resume was a new screen to the focus, which fell on its first control.
      // The control the focus stood on is kept as an opener is, with the Pause as the screen it led to, and
      // has the focus back when its screen stands again straight after the Pause, where it still takes a
      // press; the Settings opened from that Pause and closed onto it change nothing (the pile above).
      // PICK: kept to the hand's two screens (`HAND`), the row's own; a chest or another page of the ride
      // open under such a Pause is not read here. To undo: this branch and the line under it out.
      this.opened = [...opened, { screen: from, id: this.id, into: screen.id }];
    }
    if (this.tile !== null && screen.id !== this.tile.screen) this.tile = null;
    // The deeds of a screen go with it, unless it lies under a screen a press on it opened (`deeds`).
    const deeds = this.deeds;
    if (deeds !== null && screen.id !== deeds.screen && !this.opened.some((o) => o.screen === deeds.screen)) this.deeds = null;
    // A hand kept so and never stood on again (the ride left from that Pause) is dropped once a ride goes on:
    // the next hand is a new one.
    if (LIVE.includes(screen.id) && this.opened.some((o) => HAND.includes(o.screen))) this.opened = this.opened.filter((o) => !HAND.includes(o.screen));
  }
  /**
   * The screen that stands, told at every picture whichever device leads (the keys' own readings tell it too).
   * The view of a land that did not load keeps the press that led to it; the first screen after the view, if
   * it is the screen of that press, has its focus on the control pressed; and nothing of it is kept after.
   */
  sees(screen: ScreenNow): void {
    if (screen.id !== ARMOURY_SCREENS[0]) this.recipe = null;
    if (this.landHandoff !== null && screen.id !== this.pressed?.screen) this.landHandoff = null;
    this.leaves(screen);
    if (screen.id === LAND_REFUSED) { this.back = this.pressed; return; }
    if (this.back === null) return;
    if (screen.id === this.back.screen) { this.id = this.back.id; this.screen = screen.id; }
    this.back = null;
  }
  move(screen: ScreenNow, controls: readonly ControlLike[], step: 1 | -1, past?: (c: ControlLike) => boolean): boolean {
    // One stop for a control, however many places it is pressed at: a step by the id's place in the list would
    // else land on the second place of the same control and never leave it. `past`: the controls that are no
    // stop of this step (the plates of the Settings' rail that are not open: `takeIntent`, the row O3167).
    const live = oneEach(controls.filter((c) => c.enabled && c.id !== 'pause')).filter((c) => past === undefined || !past(c));
    const now = this.on(screen, controls);
    if (now === null || live.length < 2) return false;
    const i = live.findIndex((c) => c.id === now);
    this.id = live[(i + step + live.length) % live.length]!.id;
    this.tabTo = null;
    // A player who walks on while the control the focus was taken from takes a press again has left it himself:
    // it is forgotten (a step inside a prompt, while that control is still dim under it, keeps it).
    const left = this.left;
    if (left !== null && live.some((c) => c.id === left.id)) this.left = null;
    return true;
  }
}

/** The Pause's prompts (src/ui/flow.ts): the Leave prompt, the End the run confirm, the Restart confirm. */
const PROMPTS: readonly string[] = ['leave_prompt', 'end_run_confirm', 'restart_confirm'];
/** The screens whose prompt is laid over their own list, dimming the control that opened it (src/ui/binders/remap_keys.ts, `RemapView.listening`). */
const PROMPT_OVER: readonly string[] = REMAP_SCREENS;
/** The screens whose rows open a screen and have the focus back when it closes (`Focus.leaves`). */
const RETURNS_TO_ROW: readonly string[] = [SETTINGS];
/**
 * The screens whose opener has the focus back when they close, whichever screen it stood on (`Focus.leaves`):
 * the three whose row of the table of I4 names the opener (game-plan/GAME-PLAN-exact-rules.md: "Settings |
 * Title, Main or Pause | Returns to the exact opener"; "Upgrades | Main, Victory or Defeat | Returns to the
 * exact opener with new wallet shown"; "Store | Main or calling preview | Returns to caller"). Floor reader
 * 7's fault 19 (the screens app builder's yes of Dec 10, 2026, 9:39 PM MT): after the Upgrades or the Store
 * the focus stood on `LEVEL SELECT` at the head of Main, and on the Defeat on `RETRY`, where a Confirm asked
 * for the ride again. PICK: no other screen is named here; the Stable and the Codex of I4 ("Returns to
 * caller", "Returns to Main") are locked on the Main a test of today reaches. To undo: the two lists out.
 * THE PAUSE'S PROMPTS TOO (game-plan/GAME-PLAN-settings.md l.316: "Closing a modal restores focus to the exact
 * button or grid tile that opened it", the Leave confirm named; I4: "Leave | Pause | Cancels and returns to
 * Pause"; "End the run or Restart confirm | Leave or Pause respectively"; floor reader 7's fault 20; the
 * screens app builder's yes of Dec 10, 2026, 10:04 PM MT): RESTART or LEAVE was pressed, the prompt closed by
 * Back or by CANCEL, and the focus stood on the Pause's first tab, BUILD. The End the run confirm is kept as
 * the other two are, for the Leave prompt it returns to by LR366 ("its `Cancel` returns to Leave"): the rules
 * send it to the Pause today (floor reader 7's fault 21, the contract builder's), and the Pause that stands
 * so is new to the focus. To undo: `PROMPTS` out of this list.
 * THE ABANDON CONFIRM TOO (the same line of l.316, `Abandon` named among its destructive modals; floor reader
 * 7's fault 23; the screens app builder's yes of Dec 10, 2026, 10:30 PM MT): on the sideways phone, where the
 * Resume panel's tiles come before its buttons, `ABANDON` was pressed, the confirm closed by Back or by
 * CANCEL, and the focus stood on the first weapon's tile. Both roads of the confirm are kept so, the one from
 * the Loadout's `RIDE OUT` as the one from the panel. To undo: `ABANDON_SCREENS` out of this list.
 * THE STABLE AND THE CODEX TOO (the lead's ruling of Dec 4, (2), above; I4: "Stable | Main or calling preview |
 * Returns to caller"; "Codex | Main menu | Returns to Main from the tab shell"; floor reader 7's fault 27; the
 * screens app builder's yes of Dec 10, 2026, 11:26 PM MT). The pick of fault 19 kept both out as locked on
 * the Main its test reached; on the Main of a player who has earned them they open, and Back from them left
 * the focus on `LEVEL SELECT`. The Codex is three screens under one rail (`SHELLS`; game-plan/SCREENS-menus.md
 * l.586: "Tabs are not a chain of screens to back through"): a tab that takes another's place leaves
 * nothing, and Back from any of the three is Back from the Codex. To undo: the two lists out of this one,
 * and `SHELLS` empty.
 * THE BUY AND THE REFUND PROMPT TOO (l.316 again: "opening any modal (Buy confirm, Refund confirm, ...) ...
 * Closing a modal restores focus to the exact button or grid tile that opened it"; I4: "Buy or Refund
 * confirm | Upgrades, Store or Loadout | Cancels without a wallet or item change"; floor reader 7's fault 25;
 * the same yes of 11:26 PM MT). On a tab of the Store `BUY` was pressed, the prompt closed by Back or by
 * CANCEL, and the focus stood on the first tab, `WEAPONS`, whichever tab was open; on the Upgrades it stood
 * on the first control, after `BUY` as after `REFUND`. However the prompt closes, a thing bought too, the
 * button that opened it has the focus back where it still takes a press (a rank after a rank). To undo:
 * `BUY_SCREENS` and `REFUND_SCREENS` out of this list.
 * THE LOADOUT TOO (the lead's ruling of Dec 4, (2), above, and his fr7v of Dec 11, 2026, 12:36 AM MT: "on
 * Back from the Loadout the focus returns to START, the control pressed"; I4: "Loadout | Land view | Returns
 * to selected land and level"; the half of the keeper's row O3007 that needs no mark; the screens app
 * builder's yes of Dec 11, 2026, 12:41 AM MT). START was pressed on the Land view, the Loadout closed by
 * Back, and the focus stood on the seal of level 1, where a Confirm made level 1 the chosen level. START
 * has the focus back. PICK: a Loadout opened by another press than START (Next or Retry of a Victory or a
 * Defeat) closes onto a Land view that press was not on, and nothing is given back there by this line.
 * To undo: `LOADOUT_SCREENS` out of this list.
 * THE OUTFITTER TOO (the same ruling; I4: "Outfitter | Loadout | Returns with the chosen look applied"; floor
 * reader 7's fault 30, the keeper's row O3039; the screens app builder's yes of Dec 11, 2026, 1:47 AM MT).
 * OUTFITTER was pressed on the Loadout, the Outfitter closed by Back, and the focus stood on RIDE OUT, where
 * a Confirm began the ride. OUTFITTER has the focus back; and START after it, when the Loadout closes in its
 * turn. To undo: `OUTFITTER_SCREENS` out of this list.
 * THE WORLD MAP TOO (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (b): "the focus returns to the
 * control pressed (LEVEL SELECT), the same for every door of Main where that control still stands and takes a
 * press"; his sa94 (2); floor reader 7's failing test tests/app/map-back-to-main-ride-saved.test.ts). LEVEL
 * SELECT was pressed on a Main with a ride saved, the map closed by Back, and the focus stood on CONTINUE,
 * the first control of that Main, where a Confirm took the ride up again. LEVEL SELECT has the focus back.
 * To undo: `MAP_SCREENS` out of this list.
 */
const RETURNS_TO_OPENER: readonly string[] = [SETTINGS, ...UPGRADES_SCREENS, ...STORE_SCREENS, ...PROMPTS, ...ABANDON_SCREENS, ...STABLE_SCREENS, ...Object.values(CODEX_TABS), ...BUY_SCREENS, ...REFUND_SCREENS, ...LOADOUT_SCREENS, ...OUTFITTER_SCREENS, ...MAP_SCREENS];
/** The screens that stand as one under a rail of tabs, each list one shell: the three of the Codex (src/ui/binders/codex_armoury.ts, `TABS`). */
const SHELLS: readonly (readonly string[])[] = [Object.values(CODEX_TABS)];
/** The shell a screen is of, by its first screen; a screen of no shell is its own. */
const shellOf = (screen: string): string => SHELLS.find((shell) => shell.includes(screen))?.[0] ?? screen;
/**
 * The screens that stand only a step of the rules after the press that asked for them: the Pause's prompts
 * (src/sim/loop/sim.ts, `pausePrompt`: the press is an input of the next step). The page paints by the display
 * and steps by its own clock (src/app/game.ts, `loop`), so a picture of the screen pressed on may be painted
 * between the press and the prompt, and the press is then no longer the one "no picture has followed"
 * (`Focus.leaves`, `fresh`). For these screens the last press on the screen left is the opener without that
 * asking: nothing but a press on its row opens a prompt of the Pause, and the confirm of End the run opens by
 * a press on the Leave prompt alone. To undo: this list empty.
 */
const BY_STEP: readonly string[] = PROMPTS;
/** The action bar of the Upgrades (src/ui/binders/upgrades.ts): the buttons that open its two prompts. */
const FORGE_BAR: readonly string[] = [FORGE_BUY, FORGE_REFUND];
/**
 * The Buy prompt's moments over the forge, as the prompt's binder names them (src/ui/binders/buy_confirm.ts,
 * `momentOf`): of a rank of a kind (the row a new forge has picked) and of each single purchase.
 */
const FORGE_PROMPTS: readonly string[] = [...new Set([newForge(), ...FORGE_SINGLES.map((selected) => ({ ...newForge(), selected }))].map((forge) => buyMomentOf({ over: 'upgrades', forge })))];
/** The confirms that open with the focus on CANCEL (`Focus.peek`), and the CANCEL of the Pause's prompts. */
const OPENS_ON_CANCEL: readonly string[] = ['end_run_confirm', 'restart_confirm'];
const PROMPT_CANCEL = 'run.pause.leave_cancel';
/** The prompt of a controller gone in a ride and its one button (src/ui/flow.ts, `runScreen`; src/app/core.ts). */
const CONTROLLER_LOST = 'controller_lost';
const LOST_RESUME = 'run.ctrl.lost_resume';

/** The controls of the Settings' sliders: the rows of the plan's table that are ranges. */
const sliderIds = (): string[] => settingRows().filter((r) => r.kind === 'range').map((r) => settingControl(r.setting));

const HAND = ['level_up', 'banish_confirm'];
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
const STORE_RETRY = 'menu.save.retry';
/** The screens whose tabs open a stock of the Store's kind: the view names the tab open (`StoreView.tab`, `OutfitView.tab`). */
const STOCK_SCREENS: readonly string[] = [...STORE_SCREENS, ...OUTFITTER_SCREENS];
/** The screens whose detail is a page laid in the place of their grid, on the windows where it is (`Focus.peek`, `tile`): the Bestiary on the two phones (src/ui/binders/codex_bestiary.ts, `PAGED`). */
const PAGE_IN_PLACE: readonly string[] = BESTIARY_SCREENS;
/** The screens where a deed takes its own button away (`Focus.thing`): `EQUIP` in the Outfitter and the Stable, `BUY` on the Upgrades and in the Store. */
const DEED_SCREENS: readonly string[] = [...OUTFITTER_SCREENS, ...STABLE_SCREENS, ...UPGRADES_SCREENS, ...STORE_SCREENS];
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
/**
 * THE WAY AN INTENT PAGES THE LIST OF THE SCREEN THAT STANDS, or 0 (the keeper's row O3110). The screens are the
 * Codex's three (game-plan/GAME-PLAN-settings.md l.296: "Arrows/`PageUp`/`PageDown` scroll", "D-pad/Right Stick/
 * `LT`/`RT` scroll"). The intents: `scroll` (Page Up, Page Down), and `turn` where no arrow of a plinth is shown:
 * the plan's own rows are "Turn plinth left / Page up" and "Turn plinth right / Page down" (l.264, l.265: `[`,
 * `]`, `LT`, `RT`), one row with two names, so where no plinth stands the row's press is the page. -1 is up.
 */
export function pageStep(screen: string, controls: readonly ControlLike[], intent: Intent): 1 | -1 | 0 {
  if (!Object.values(CODEX_TABS).includes(screen)) return 0;
  if (intent.kind === 'scroll') return intent.step;
  return intent.kind === 'turn' && !controls.some((c) => c.id === TURN.left || c.id === TURN.right) ? intent.step : 0;
}
/** What `pageList` and `pagedTo` read of a window that moves (src/ui/compose.ts, `Scroll`). */
export interface ListLike { name: string; rect: { height: number }; over: number; axis?: 'x'; place?: true; lead?: string }
/**
 * The list a page key moves, or null: of the lists that go up and down and are longer than their boxes (not a
 * map, not a window led by another), the one that holds the control in focus, else the first of the screen.
 * PICK (l.296 says "scroll" and names no list): the list the focus is in is the list the arrows move (LR363).
 */
export function pageList<S extends ListLike>(scrolls: readonly S[], focused: string | undefined): S | null {
  const long = scrolls.filter((s) => s.axis === undefined && s.place !== true && s.lead === undefined && s.over > 0);
  return long.find((s) => s.name === focused) ?? long[0] ?? null;
}
/**
 * Where a list stands after a page from `at`, in the list's own pixels: one height of its window on, never past
 * its top or its last row. PICK (l.296 gives no amount): a page is the window's own height, read off the list
 * laid; no number is typed.
 */
export function pagedTo(list: ListLike, at: number, step: 1 | -1): number {
  return Math.min(list.over, Math.max(0, at + step * list.rect.height));
}
/**
 * THE RIGHT STICK'S STEP ON A SCREEN THAT PAGES, or 0 (l.296: "D-pad/Right Stick/`LT`/`RT` scroll"; O3110).
 * `aim`: the stick after its dead zone, nothing inside it (./gamepad, `PadRead.aim`). `leaned`: it was out of
 * rest at the read before (l.318: "menu analog sticks ... must return to neutral after a screen transition
 * before scrolling"). Up or down is told from left and right as the focus's stick is (./gamepad). 1 is down.
 * PICK (the plan gives the stick no speed on a list): one lean after a rest is one step of the focus, as a
 * press of the D-pad, and the focus moves the list (LR363). A stick that scrolls smoothly asks a speed: the lead's.
 */
export function stickStep(aim: { x: number; y: number } | null, leaned: boolean): 1 | -1 | 0 {
  if (aim === null || leaned || aim.y === 0 || Math.abs(aim.y) < Math.abs(aim.x)) return 0;
  return aim.y > 0 ? 1 : -1;
}
/**
 * NO PRESS CHANGES A THING THE PLAYER CANNOT SEE (the lead's term on O3110, Dec 12, 2026, 4:09 PM MT: "while the
 * focus stands outside the window, an arrow or a press of confirm first turns the list to the focus and changes
 * nothing by that press"). After a page the ring may stand on a control its list shows whole no more (the app's
 * builder's pick: the ring stays on its control). The places the lists take INSTEAD of the press, or null where
 * the press goes its way: no page stood the list off the focus (`paged`), the intent is neither an arrow
 * (`focus`) nor confirm, or the control stands whole (`moved` null: ./lists `placesFor` of the control in
 * focus, the road the focus moves a list by).
 * PICK (the term names "an arrow or a press of confirm"): the arrows of both ways and the stick's step, all
 * `focus`; confirm; and A KEY THAT A ROW HOLDS (the type `Intent`: `confirms`, `moves`), which the taker turns
 * into confirm or the focus's move on a screen that does not read the row (the app's builder's word of Dec 12,
 * 4:16 PM MT). PICK, his: such a key turns the list first on a screen that reads its row too, wider by a hair.
 * Every other intent (back, a tab, a page more) goes its way. PICK: asked after a page alone; a list a
 * wheel or a finger moved off the focus is as it was before this row (LEAD-RULINGS.md LR363: "a wheel or a drag
 * after it moves the list freely"). To undo: return null.
 */
export function shownFirst(intent: Intent, paged: boolean, moved: Record<string, number> | null): Record<string, number> | null {
  return paged && (intent.kind === 'focus' || intent.kind === 'confirm' || intent.confirms === true || intent.moves !== undefined) ? moved : null;
}
/** The control of the tab that is open on a screen of the Store's kind or of the Codex; undefined on every other screen. */
function openTab(core: Core, screen: ScreenNow): string | undefined {
  if (STOCK_SCREENS.includes(screen.id)) {
    const tab = (core.view() as StoreView | OutfitView | undefined)?.tab;
    return tab === undefined ? undefined : tabControl(tab);
  }
  return Object.entries(CODEX_TABS).find(([, id]) => id === screen.id)?.[0];
}

/** The screens of a chest and of the change it made: the one Skip, the chest's Reroll, and no Pause (LR28). */
const CHEST_SHOWS: readonly string[] = ['evolution', 'fusion'];
const CHEST = 'chest';
const LEVEL_UP = 'level_up';
/**
 * WHETHER THE SCREEN SHOWING READS THE ROW OF AN INTENT (the lead's ruling fr7zf of Dec 11, 2026, 7:33 AM MT:
 * "ONE RULE FOR EVERY KEY A SLOT MAY TAKE: a key that a row holds plays that row on the screens where that row
 * is read, before the screens own use of that key, be it Confirm for Space or the focus for an arrow.
 * Elsewhere the key does what it did"; his correction fr7zc of 6:33 AM; floor reader 7's faults 39 and 43, the
 * keeper's rows O3109 and O3135). Read by the table of game-plan/GAME-PLAN-settings.md l.281 to l.297, as
 * `takeIntent` below plays each row: the answer is of the SCREEN, not of the moment: a row the screen reads
 * that takes nothing just now (Reroll with none left, a turn with nothing on the plinth) is read, and the key
 * is that row's and nothing else.
 *   the quick picks, Hold: the hand; Banish: the hand and its panel; Reroll: the hand and the chest; Skip: the
 *   hand, the chest and the reveal of its change; the tabs: the screens with tabs (`tabbed`); a turn: a screen
 *   that shows a curved arrow; Open Settings: where the gear takes a press; a Move row: the World Map and the
 *   view of a land; Pause: a ride held, but not on a hand, its panel, a chest or its reveal (LR28: "nothing on
 *   a hand or a chest").
 * PICK (the ruling names "the screens where that row is read" and no list of them): the list above, which is
 * what `takeIntent` played before this half. To undo: `read` answers true, and the marks are taken by nothing.
 */
function read(core: Core, controls: readonly ControlLike[], intent: Intent): boolean {
  const screen = core.screen().id;
  const shows = (id: string): boolean => controls.some((c) => c.id === id);
  const pause = (): boolean => core.state() !== null && !HAND.includes(screen) && screen !== CHEST && !CHEST_SHOWS.includes(screen);
  switch (intent.kind) {
    case 'quick': case 'hold': return screen === LEVEL_UP;
    case 'banish': return HAND.includes(screen);
    case 'reroll': return screen === LEVEL_UP || screen === CHEST;
    case 'skip': return screen === LEVEL_UP || screen === CHEST || CHEST_SHOWS.includes(screen);
    case 'tab': return tabbed(screen);
    case 'turn': return shows(TURN.left) || shows(TURN.right);
    case 'settings': return controls.some((c) => c.id === SETTINGS && c.enabled) || (intent.pause === true && pause());
    case 'pause': return pause();
    case 'focus': return intent.stops !== true || [...MAP_SCREENS, ...LAND_SCREENS].some((id) => id === screen);
    default: return true;
  }
}

/** The stops of the World Map: the plaques of the lands that take a press, in the order of the data (src/ui/binders/world_map.ts, `LANDS`). */
function mapStops(controls: readonly ControlLike[]): string[] {
  return LANDS.map((land) => landControl(land.code)).filter((id) => controls.some((c) => c.id === id && c.enabled));
}
/** The land a step from the land in focus comes to, or undefined at an end of the lands (no way round) and off a plaque. */
function mapStep(controls: readonly ControlLike[], on: string | null, step: 1 | -1): string | undefined {
  const stops = mapStops(controls);
  const now = on === null ? -1 : stops.indexOf(on);
  return now < 0 ? undefined : stops[now + step];
}

/**
 * A step of the focus from a thing of the Store's grid, by where the things are drawn (the row O3024): the
 * thing the step comes to (`to`), or null at an outer edge of a row, where Left and Right stop; `leaves`: the
 * step is Up on the top row or Down on the bottom row, and goes on by the list's order from the first or the
 * last thing of the grid (`to`). Undefined where the focus is on no thing of the grid. The rows are the things
 * drawn at one height, the columns read from left to right; the things that wait under the list's window are
 * drawn at their places down the list (src/ui/compose.ts, `Control.unseen`) and are stops as the others are.
 */
function gridStep(controls: readonly ControlLike[], on: string | null, step: 1 | -1, across: boolean,
  things = new Set(STORE_ITEMS.map((item) => tileControl(item.id)))): { to: string | null; leaves: boolean } | undefined {
  const grid = oneEach(controls.filter((c) => c.enabled && things.has(c.id))).flatMap((c) => (c.drawn === undefined ? [] : [{ id: c.id, x: c.drawn.x, y: c.drawn.y }]));
  const now = grid.find((c) => c.id === on);
  if (now === undefined) return undefined;
  const row = (y: number) => grid.filter((c) => c.y === y).sort((a, b) => a.x - b.x);
  if (across) {
    const line = row(now.y);
    return { to: line[line.indexOf(now) + step]?.id ?? null, leaves: false };
  }
  const heights = [...new Set(grid.map((c) => c.y))].sort((a, b) => a - b);
  const y = heights[heights.indexOf(now.y) + step];
  if (y === undefined) return { to: grid[step > 0 ? grid.length - 1 : 0]!.id, leaves: true };
  // The thing straight over or under; under a row with fewer things, the thing of it drawn nearest.
  return { to: row(y).reduce((best, c) => (Math.abs(c.x - now.x) < Math.abs(best.x - now.x) ? c : best)).id, leaves: false };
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

// Road seals bob within a tier. Group their centres by the vertical span of the first
// seal in each tier, not by exact y or level order: the road reverses on every turn.
function sealStep(core: Core, screen: ScreenNow, controls: readonly ControlLike[], from: string | null, step: 1 | -1, across: boolean) {
  const seals = controls.flatMap(({ id, enabled, drawn }) => {
    if (!enabled || !drawn || sealIn(core, screen, id) === null) return [];
    const height = drawn.height ?? 0;
    return [{ id, enabled, height, drawn: { x: drawn.x + (drawn.width ?? 0) / 2, y: drawn.y + height / 2 } }];
  }).sort((a, b) => a.drawn.y - b.drawn.y);
  let row = seals[0];
  for (const seal of seals) {
    if (!row || seal.drawn.y > row.drawn.y + row.height / 2) row = seal;
    seal.drawn.y = row.drawn.y;
  }
  return gridStep(seals, from, step, across, new Set(seals.map((seal) => seal.id)));
}

/**
 * THE LEVEL IN FOCUS IS THE LEVEL PICKED (row O3261 of work/OWED.md; the lead's ruling fr7r7 of Dec 11, 2026,
 * 7:44 PM MT, as floor reader 7's tests/app/land-level-panel-follows-the-focus.test.ts writes it: "with keys or
 * a controller the thing in focus IS the selected thing and the detail area shows it, open or locked"): the
 * seal of the Land view the focus has come to stand on is pressed as a tap presses it ("Tap and click pick as
 * today"), so the level panel tells that level. Nothing where the focus stands on a control that is no seal
 * ("On a tab, on the action or on Back the detail keeps the thing last in focus"), on the seal of the level
 * picked already. The Store, the Upgrades, the Outfitter and the Armoury are `tileIn` below; nothing on any
 * other screen (the World Map's land tip is a head of its own).
 * NOT HERE: where the focus first lands as the Land view opens (row O3007), and the focus thrown off a locked
 * seal while its picture waits (row O3099): both stand as they stood.
 */
function pickInFocus(core: Core, focus: Focus, screen: ScreenNow, id: string | null): void {
  if (screen.id === RESUME_SCREENS[0] && screen.moment === 'boss_note' && core.layout().family === 'sideways_phone') {
    const action = focusName(core.view() as ResumeView, id);
    if (action) core.act(action);
    return;
  }
  const level = id === null ? null : sealIn(core, screen, id);
  if (level !== null && level !== (core.view() as LandView).level) { core.act(id!); return; }
  const tile = id === null ? null : tileIn(core, screen, id);
  // The tile the focus came to is the player's own pick of it: the focus is told as of a press (`Focus.press`),
  // so the place kept after a deed is the thing the focus picked (`Focus.thing`), as after a tap on it.
  if (tile !== null && tile.of !== tile.picked) { focus.press(screen, id!); core.act(id!); }
}
/**
 * THE THING A CONTROL IS THE TILE OF, AND THE THING PICKED, ON THE FOUR SCREENS OF THE MENUS WITH A DETAIL AREA
 * (the keeper's rows O3264 the Upgrades, O3268 the Store, O3271 the Outfitter, O3272 the Armoury; the same
 * ruling fr7r7 as `pickInFocus` above, which names "the Store, the Upgrades ... and any other of that kind";
 * floor reader 7's tests/app/upgrades-detail-follows-the-focus.test.ts, store-detail-follows-the-focus.test.ts,
 * outfitter-preview-follows-the-focus.test.ts and armoury-detail-follows-the-focus.test.ts). Each is asked of
 * its binder's own names: a tile of the Store's stock on the tab that stands, a row of the forge, a look of the
 * Outfitter's tab, and on the Armoury what its `press` would choose on a view with no entry chosen (the tile of
 * an entry met; a link of the detail is no tile, and an entry not met has no detail: row O3267). Null for a
 * control that is no such tile (a tab, a section, the action, an arrow of the plinth, Back) and on every other
 * screen.
 * `deed`: the button of the screen's deed on the thing picked (the Store's and the forge's BUY, the Outfitter's
 * EQUIP), which a Confirm on the tile of the thing picked presses (`takeIntent`, Confirm); null on the Armoury,
 * whose entries have none.
 * PICK: the tile in focus is pressed as a tap presses it, so it sounds as the tap does beside the sound of the
 * focus's move, as the seal of the Land view has since O3261. To undo: this function to null.
 * NOT HERE: where the focus first lands as a screen opens.
 */
function tileIn(core: Core, screen: ScreenNow, id: string): { of: string; picked: string | undefined; deed: string | null } | null {
  const on = (screens: readonly string[]): boolean => screens.some((name) => name === screen.id);
  const view = core.view();
  if (view === undefined) return null;
  if (on(STORE_SCREENS)) {
    const store = view as StoreView;
    const item = stockOf(store).find((i) => tileControl(i.id) === id);
    return item === undefined ? null : { of: item.id, picked: stockPickedOf(store)?.id, deed: STORE_BUY };
  }
  if (on(UPGRADES_SCREENS)) {
    const row = [...FORGE_KINDS.map((kind) => kind.id), ...FORGE_SINGLES].find((name) => forgeRow(name) === id);
    return row === undefined ? null : { of: row, picked: (view as ForgeView).selected, deed: FORGE_BUY };
  }
  if (on(OUTFITTER_SCREENS)) {
    const looks = view as OutfitView;
    const look = looksOf(looks.tab).find((i) => lookControl(i.id) === id);
    return look === undefined ? null : { of: look.id, picked: lookPickedOf(looks)?.id, deed: LOOK_EQUIP };
  }
  if (on(ARMOURY_SCREENS)) {
    if (armouryLinkOf(id) !== null) return null;
    const { chosen, ...bare } = view as ArmouryView;
    const step = armouryPress(bare, id);
    return step !== null && step.kind === 'stay' && step.view.chosen !== undefined ? { of: step.view.chosen, picked: chosen, deed: null } : null;
  }
  return null;
}

// Include the screens that can re-open a paid prompt while the window is away.
const ACCOUNT_CHOICES = new Set<string>([
  ...DELETE_SCREENS, ...IMPORT_SCREENS, ...BUY_SCREENS, ...REFUND_SCREENS, ...ABANDON_SCREENS,
  ...STORE_SCREENS, ...UPGRADES_SCREENS, ...LOADOUT_SCREENS,
]);

/** Take an intent on the screen showing. Returns what it became. */
export function takeIntent(core: Core, focus: Focus, controls: readonly ControlLike[], intent: Intent): Taken {
  const screen = core.screen();
  // Visible, unfocused windows still poll controllers. Do not re-arm a save
  // choice after the page backed out of it on blur.
  // Canceling Abandon exposes either Loadout or the Resume panel underneath.
  const resumeConfirm = screen.id === RESUME_SCREENS[0] && (intent.kind === 'confirm' || intent.confirms);
  if ((resumeConfirm || ACCOUNT_CHOICES.has(screen.id) || screen.id === PAUSE || OPENS_ON_CANCEL.includes(screen.id))
      && typeof document !== 'undefined' && (document.hidden || !document.hasFocus())) return 'none';
  const has = (id: string): boolean => controls.some((c) => c.id === id && c.enabled);
  /** Previous tab and Next tab: the tap on a tab, and the focus told of the tab that opened (the row O3165). */
  const opensTab = (id: string): Taken => {
    const took = core.act(id);
    if (took !== 'none') focus.tabOpened(screen, id);
    return took;
  };
  // UNDER CONTROLLER LOST ANY FRESH PRESS CLEARS THE PROMPT AND IS NOT PASSED ON (game-plan/SCREENS-run.md,
  // Screen 24: "Keyboard: any fresh key press (`Enter`, `Space`, `Escape`) clears the interruption cleanly
  // without leaking"; "Back (`Escape`, controller `B`, Back arrow, Android Back) clears the interruption
  // cleanly and returns to the underlying screen without leaking a second Back action into Pause or menus";
  // exact rules I4, game-plan/GAME-PLAN-exact-rules.md l.189: "The first fresh available Back input only
  // clears this interruption; it is not forwarded"; I5, l.193: "Consume that action";
  // tests/app/controller-lost-any-press-clears.test.ts). Only a Confirm on the RESUME in focus cleared it:
  // Escape, the Pause's key, an arrow, Tab and the phone's Back did nothing, while the prompt's own words say
  // "carry on with keys". Every word that comes here under the prompt is now the press of its RESUME (the
  // core clears the prompt, flushes the steering and takes nothing else: src/app/core.ts, `controllerLost`).
  // NOT HERE: a key that has no word off a ride (the Move keys) and a click or a tap outside RESUME never
  // come to this taker; they are the page's (src/app/game.ts). To undo: this line out.
  if (screen.id === CONTROLLER_LOST && has(LOST_RESUME)) return core.act(LOST_RESUME);
  // A KEY THAT A ROW HOLDS, ON A SCREEN THAT DOES NOT READ THAT ROW, DOES WHAT IT DID (`read`, above): Space
  // confirms (`confirms`), an arrow moves the focus its own way (`moves`). The keys' file marks the press
  // (./keyboard, `keyIntent`); which screen reads which row is known here alone.
  if (intent.confirms === true && !read(core, controls, intent)) return takeIntent(core, focus, controls, { kind: 'confirm' });
  if (intent.moves !== undefined && !read(core, controls, intent)) return takeIntent(core, focus, controls, { kind: 'focus', step: intent.moves.step, ...(intent.moves.across === true ? { across: true } : {}) });
  switch (intent.kind) {
    case 'confirm': {
      const id = focus.on(screen, controls);
      if (id === null) return 'none';
      // ON THE WORLD MAP A CONFIRM ON THE LAND IN FOCUS OPENS ITS LAND VIEW (the lead's ruling fr7za, (a):
      // "Enter, Space or A on an open land opens its Land view; on a locked land nothing"; l.292: "`Enter`/
      // `Space` opens or starts", "`A` opens or starts"). The land in focus is the land picked (`Focus.peek`),
      // and the way into the land picked is the map's ENTER, which takes no press on a locked land
      // (src/ui/binders/world_map.ts): the Confirm is the press of it, or nothing.
      if (MAP_SCREENS.some((m) => m === screen.id) && mapStops(controls).includes(id)) {
        if (!has(MAP_ENTER)) return 'none';
        focus.press(screen, MAP_ENTER);
        return core.act(MAP_ENTER);
      }
      focus.press(screen, id);
      if (screen.id === ARMOURY_SCREENS[0]) {
        const chosen = (core.view() as ArmouryView).chosen;
        if (chosen && sectionOf(chosen) === 'fusion') {
          // Enter this recipe directly, even if other discovered fusions follow it in the grid.
          if (id === entryControl(chosen)) {
            const first = controls.find(c => c.enabled && c.id.startsWith(`tile_fuse_${chosen}_link_1`));
            if (first) { focus.stand(first.id); return 'screen'; }
          }
          const parent = armouryLinkOf(id);
          if (parent && parent !== chosen) {
            const taken = core.act(id);
            if (taken === 'screen') focus.inspectParent(chosen, parent);
            return taken;
          }
        }
      }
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
      // THE DEED OF THE TILE IN FOCUS, IN THE STORE, ON THE UPGRADES AND IN THE OUTFITTER (rows O3264, O3268 and
      // O3271; the same ruling fr7za (a): "Confirm on the thing in focus does its deed ...; on a locked thing it
      // opens nothing"; game-plan/GAME-PLAN-settings.md l.316: a prompt closed "restores focus to the exact
      // button or grid tile that opened it"; l.314: the focus "moves right/down into the content list or grid,
      // then into the primary action bar (Buy/Equip/Confirm)"). The thing in focus is the thing picked
      // (`pickInFocus`), and the focus steps through one list: on its way from a tile to BUY or EQUIP it passes
      // the tiles between, and each is picked as it is passed. Without this no thing but the last of its list
      // could be bought or worn by the keys alone. Confirm on the tile of the thing picked is the press on the
      // screen's button of the deed (`tileIn`, `deed`) where that button takes one; where it takes none (a
      // thing owned, locked, or past the wallet) Confirm is the press of the tile, as before, which opens
      // nothing and changes nothing. Keep both presses for the deed, but the row or tile is the
      // opener for Back and CANCEL (l.316; tests/app/confirm-on-tile-returns-focus.test.ts).
      // PICK (the ruling says nothing of a tile in focus that is NOT the thing picked: the first landing, a
      // thing picked by a pointer while the focus stood elsewhere): Confirm picks it, as before.
      const tile = tileIn(core, screen, id);
      if (tile !== null && tile.deed !== null && tile.of === tile.picked && has(tile.deed)) {
        focus.press(screen, tile.deed, tile.deed === STORE_BUY || tile.deed === FORGE_BUY ? id : undefined);
        return core.act(tile.deed);
      }
      return core.act(id);
    }
    case 'focus': {
      // GAME-PLAN-settings.md l.292, the row "World Map (Realm and Land)": "Arrows/`WASD` move stops". A key of
      // a Move row moves the focus on the map of the realm and on the view of a land, as the arrow of its way
      // does, and on no other screen: no other row of the plan's table of the menus names those keys (l.291,
      // the Title and Main: "Arrows/`Tab`"). Floor reader 7's fault 41 of Dec 11, 2026.
      if (intent.stops === true && ![...MAP_SCREENS, ...LAND_SCREENS].some((id) => id === screen.id)) return 'none';
      // Down from the selected Bestiary land enters its visible detail
      // tile. Tab and horizontal steps still traverse the whole rail.
      if (!intent.tab && !intent.across && intent.step > 0 && BESTIARY_SCREENS.some(id => id === screen.id)) {
        const from = focus.on(screen, controls);
        const tile = controls.find(c => c.id === from)?.brings;
        if (tile && controls.some(c => c.enabled && c.id === tile)) {
          focus.walk(controls, tile);
          return 'screen';
        }
      }
      // ON THE WORLD MAP THE STOPS ARE THE LANDS, AND THEY CLAMP (the lead's ruling fr7za, (a): "the focus
      // moves over the lands ... the stops clamp, no wrap; the ring lies on plaques alone"). A step picks the
      // land beside the one in focus, as a tap on its plaque does, and the focus is on the land picked
      // (`Focus.peek`); at the first and at the last land a step that way is nothing.
      // Tab keeps campaign order. Directional inputs follow the plaques: the road doubles back
      // at Frostpeak, so the next land on the lower row is to the left, not the right.
      if (MAP_SCREENS.some((m) => m === screen.id)) {
        const from = focus.on(screen, controls);
        if (!intent.tab) {
          const way = gridStep(controls, from, intent.step, intent.across === true, new Set(mapStops(controls)));
          if (way) return way.leaves || !way.to ? 'none' : core.act(way.to);
        }
        const to = mapStep(controls, from, intent.step);
        return to === undefined ? 'none' : core.act(to);
      }
      if (!intent.tab && LAND_SCREENS.some((land) => land === screen.id)) {
        const way = sealStep(core, screen, controls, focus.on(screen, controls), intent.step, intent.across === true);
        if (way) {
          if (way.leaves || !way.to) return 'none';
          focus.walk(controls, way.to);
          return core.act(way.to);
        }
      }
      // The last mount sits beside empty space, not the first starter in file order.
      if (screen.id === 'loadout' && !intent.tab && intent.across) {
        const from = focus.on(screen, controls);
        if (from?.startsWith('tile_mount_')) {
          const mounts = new Set(controls.filter(c => c.id.startsWith('tile_mount_')).map(c => c.id));
          const way = gridStep(controls, from, intent.step, true, mounts);
          if (way) {
            if (!way.to) return 'none';
            focus.walk(controls, way.to);
            return 'screen';
          }
        }
      }
      // Enter each Loadout row on the equipped tile, not the last lock in file order. Tab keeps list order.
      if (screen.id === 'loadout' && !intent.tab && !intent.across) {
        const from = focus.on(screen, controls);
        const kit = core.view() as LoadoutView | undefined;
        const up = intent.step < 0;
        let to: string | null = null;
        if (from?.startsWith('tile_starter_')) {
          if (!up) to = RIDE_OUT;
          else if (kit?.mount) to = loadoutTile('mount', kit.mount);
        } else if (kit?.starter && (up ? from === RIDE_OUT : from?.startsWith('tile_mount_'))) {
          to = loadoutTile('starter', kit.starter);
        }
        if (to && has(to)) {
          focus.walk(controls, to);
          return 'screen';
        }
      }
      // GAME-PLAN-settings.md l.297: "`Left`/`Right` adjust sliders in single-press steps"; the D-pad's too.
      const on = intent.across === true ? focus.peek(screen, controls) : null;
      if (on !== null && sliderIds().includes(on)) return core.act(`${on}:${STEPPER_ENDS[intent.step > 0 ? 1 : 0]}`);
      // ON THE RAIL OF THE SETTINGS THE GROUP OPENS AS THE FOCUS PASSES ALONG IT (the keeper's row O3167; the
      // lead's ruling fr7zy of Dec 11, 2026, 1:12 PM MT, (b), by the letter of game-plan/GAME-PLAN-settings.md
      // l.297, "Arrows/`Q`/`E` switch category", "`LB`/`RB` or D-pad switch category": "on the rail of the
      // Settings the group opens as the focus passes along it, by the arrows and by the D-pad, and the focus
      // on that rail never stands on a tab that is not open. The Store, the Outfitter, the Codex and the Pause
      // keep their rule"; floor reader 7's tests/app/settings-rail-arrows-open-the-group.test.ts). The ring
      // went to the next group's plate and the rows under the rail stayed another group's.
      // THE RAIL IS ONE STOP OF THE FOCUS, THE PLATE OF THE GROUP THAT IS OPEN, AND TWO WAYS LEAD FROM IT:
      //   - Left and Right (the keys', the D-pad's, the stick's: `across`) with the focus on the rail are the
      //     tap on the plate beside the open one, and the focus goes with it; at an end of the rail, nothing
      //     (no way round, as Previous tab and Next tab);
      //   - every other step keeps the order of the list with the rail as that one stop (l.314: "focus starts
      //     on the active tab or category rail, moves right/down into the content list"): a step on from the
      //     rail comes to the first control after it, and a step that comes onto the rail, from under it or
      //     from before it, lands on the open group's plate.
      // WHY TWO WAYS: the focus steps through one list, the rail first. Were every step along the rail a
      // change of group, a step on from a plate would open the next group and never reach the rows of its
      // own: no group but the last could be played by the keys.
      // PICK (the ruling names the arrows and no way; the plates are laid down the side on the computer and
      // the iPad, in a row on the sideways phone, in two rows on the upright one): Left and Right in every
      // window, read from the word and not from the picture. To undo: `along` read another way.
      // PICK (the ruling names no place for a step that comes onto the rail): the open group's plate.
      // To undo the rule whole: this block out.
      if (screen.id === SETTINGS) {
        const tabs = oneEach(controls.filter((c) => SETTINGS_TAB.test(c.id)));
        const open = tabs.find((c) => c.picked === true && c.enabled);
        const from = focus.on(screen, controls);
        if (open !== undefined && from !== null) {
          const plate = (id: string): boolean => tabs.some((c) => c.id === id);
          const along = intent.across === true && plate(from);
          if (plate(from) && from !== open.id) focus.stand(open.id);
          if (!along) return focus.move(screen, controls, intent.step, (c) => plate(c.id) && c.id !== open.id) ? 'screen' : 'none';
          const to = tabs[tabs.indexOf(open) + intent.step];
          if (to === undefined || !to.enabled || core.act(to.id) === 'none') return 'none';
          focus.stand(to.id);
          return 'screen';
        }
      }
      // ON THE STORE'S GRID UP AND DOWN STEP BY ROWS, AND LEFT AND RIGHT STOP AT THE GRID'S OUTER EDGES (the
      // keeper's row O3024; the lead's ruling fr7u of Dec 11, 2026, 12:06 AM MT, on game-plan/
      // GAME-PLAN-settings.md l.315: "2D grids (Store items, Bestiary portraits, World Map stops) clamp at
      // outer edges or step to the adjacent action column", and l.314: "Focus order: top-to-bottom,
      // left-to-right matching visual layout"; floor reader 7's tests/app/store-grid-steps-by-rows.test.ts).
      // Every arrow stepped one place on in the list: Down came to the thing beside, and Right on the right
      // column came to the left column of the row below.
      // With the focus on a thing of the grid: Left and Right (`across`) come to the thing drawn beside it in
      // its row, and at the row's end are nothing; Up and Down come to the thing drawn over or under it.
      // PICK (l.315 says "or step to the adjacent action column" and the ruling names one test on one grid):
      // Up on the top row and Down on the bottom row go on by the list's order, from the first and from the
      // last thing of the grid: to the control before the grid and to the one after it, as before this
      // rule. To undo: `leaves` read as a stop.
      // TAB KEEPS THE LIST'S ORDER (the app builder's ruling of Dec 12, 2026, 6:53 PM MT: "a player who tabs
      // must come to every thing of the Store, and by rows he would never stand on the right column";
      // src/app/inputs/keyboard.ts says the key by `tab`; tests/app/store-grid-tab-keeps-the-list.test.ts).
      // The Bestiary's portraits (l.315) are not turned here: the ruling names the Store. To undo: `way` undefined.
      const way = intent.tab !== true && STORE_SCREENS.some((s) => s === screen.id) ? gridStep(controls, focus.on(screen, controls), intent.step, intent.across === true) : undefined;
      if (way !== undefined) {
        if (way.to === null) return 'none';
        focus.walk(controls, way.to);
      }
      const walked = way !== undefined && !way.leaves;
      // THE CORE IS TOLD WHERE THE FOCUS CAME TO REST (the keeper's rows O3232 and O3256; the lead's ruling fr7r6
      // (c) of Dec 11, 2026, 6:05 PM MT: "the ring of the keys is read as the controllers ... the tip opens on
      // focus and closes when the focus leaves"; LR243 (3); floor reader 7's
      // tests/app/main-lock-tip-opens-on-focus.test.ts and main-lock-tip-leaves-with-the-focus.test.ts): the ring
      // moved and no word went to the core, so a locked door of Main in focus showed no condition and a tip
      // stayed beside a door the ring had left. What a rest does is the core's (`Core.restOn`: Main's lock tip,
      // and nothing on any other screen). Told on the moves of this last line alone: the steps the screens above
      // take in their own ways (the maps, the rails, the lists) are theirs. To undo: `moved` straight to its answer.
      const moved = walked || focus.move(screen, controls, intent.step);
      // The thing in focus is the thing picked (rows O3261, O3264, O3268, O3271 and O3272, `pickInFocus`): the seal, the tile or the row the focus came to is pressed as a tap presses it.
      if (moved) { core.restOn(focus.peek(screen, controls), 'focus'); pickInFocus(core, focus, screen, focus.peek(screen, controls)); }
      return moved ? 'screen' : 'none';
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
        // A SLIDER IN FOCUS KEEPS LEFT AND RIGHT BEFORE THE TWO ROWS OF TABS, ON THE SETTINGS ALONE (the lead's
        // ruling fr7zk of Dec 11, 2026, 9:12 AM MT, (B): "a slider in focus keeps Left and Right for itself
        // before the two rows of tabs, on Settings alone"; l.297: "`Left`/`Right` adjust sliders in
        // single-press steps"; floor reader 7's tests/app/slider-keeps-arrows-before-tabs.test.ts, and his
        // two lines). An arrow that Previous tab or Next tab holds (`moves`, across) with the focus on a
        // slider is the slider's step; the rows' other keys switch the group as ever. To undo: these two lines out.
        const held = intent.moves?.across === true ? focus.peek(screen, controls) : null;
        if (held !== null && intent.moves !== undefined && sliderIds().includes(held)) return core.act(`${held}:${STEPPER_ENDS[intent.moves.step > 0 ? 1 : 0]}`);
        // The tab that is open is the one the composed screen draws as open (`picked`), whatever the moment is
        // named: the Save group is shown under the names of its other forms (src/app/core.ts, `settingsMoment`:
        // over a paused run, a save in trouble, a save kept in the browser), and by the moment's name no tab
        // was found open there (tests/app/tabs-from-save-forms.test.ts).
        const tabs = oneEach(controls.filter((c) => SETTINGS_TAB.test(c.id)));
        const now = tabs.findIndex((c) => c.picked === true);
        const to = now < 0 ? undefined : tabs[now + intent.step];
        return to === undefined || !to.enabled ? 'none' : opensTab(to.id);
      }
      if (screen.id === PAUSE) return opensTab(intent.step > 0 ? 'run.pause.tab_stats' : 'run.pause.tab_build');
      {
        // l.294 ("`Q` (previous tab), `E` (next tab), or click tab", "`LB` (previous tab), `RB` (next tab)") and
        // l.296 ("`Q`/`E` switch tab", "`LB`/`RB` switch tab"): the key and the shoulder are the tap on the tab
        // beside the one open, in the order the file lays them, where the screen shows it and it takes a press.
        // PICK (l.294 and l.296 name the switch and no end): no way round, as on the Settings (l.297, above).
        // The focus after the change is the lead's (fr7zw, fr7zy (a), the row O3165: `Focus.tabOpened`).
        const open = openTab(core, screen);
        if (open === undefined) return 'none';
        const tabs = oneEach(controls.filter((c) => c.role === TAB_ROLE));
        const now = tabs.findIndex((c) => c.id === open);
        const to = now < 0 ? undefined : tabs[now + intent.step];
        return to === undefined || !to.enabled ? 'none' : opensTab(to.id);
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
    // l.309 ("a second list for a controller"): the slot is a slot of the open list, and hears that list's device
    // alone. A button pressed while a slot of the keyboard's list listens is nobody's, and so is a key while a
    // slot of the controller's listens: before, the button's cap was set as a key (Move Up showed `X`) and the
    // key's as a button (tests/app/remap-hears-its-own-device.test.ts). PICK (the plan says nothing of the other
    // device's press while a slot listens): the prompt stays up and nothing is set. UNDO: close the prompt here.
    case 'heard': return listens(core) && (intent.from ?? REMAP_DEVICES[0]) === (core.view() as RemapView).device ? core.heard(intent.key) : 'none';
    case 'settings':
      // l.291: the key and the button are the tap on the gear, where the screen shows it and it takes a press (the
      // Title and Main; src/app/core.ts opens the Settings from those two alone). Elsewhere a button that is
      // Pause's too is the Pause's, and a key or a button that is Open Settings' alone is nothing.
      // PICK (l.291 names the deed and no focus): the focus stays where it is, as for the turn; and is there
      // again when the Settings close (`Focus.opens`).
      if (has(SETTINGS)) { focus.opens(screen, controls); return core.act(SETTINGS); }
      return intent.pause === true ? takeIntent(core, focus, controls, { kind: 'pause' }) : 'none';
    case 'pause':
    case 'back':
      // Esc or P, Menu or B: Pause from live play; resume from Pause; cancel from its prompts; nothing on a hand or a chest (LR28).
      // THE PHONE'S BACK SAYS BACK OFF A RIDE AND PAUSE IN ONE (the lead's ruling fr7w of Dec 11, 2026, 2:53 AM
      // MT: "the phones Back says Back off a ride and Pause in one; exact rules I4,
      // game-plan/GAME-PLAN-exact-rules.md l.147 ... with a test under Node"; the table under I4: "Run HUD | Live
      // ride | Opens Pause and saves"; the screens app builder's word of Dec 11, 2026, 2:58 AM MT, who lent the
      // one line of src/app/game.ts; tests/app/phone-back-word.test.ts). The page said the Pause's word for the
      // phone's Back on every screen, and since the keeper's row O3027 (below) that word is nothing on the
      // screens outside a ride: the phone's Back would have closed no menu. The page now says Back with
      // `pauses`, and the word is chosen here, where a test under Node reaches it: on the ride it is the
      // Pause's, everywhere else Back's own. To undo: `pauses` out here and of `Intent`, and the page's line
      // back to the Pause's word.
      if (LIVE.includes(screen.id)) return (intent.kind === 'pause' || intent.pauses === true) && has('pause') ? core.act('pause') : 'none';
      if (screen.id === 'pause') return core.act('run.pause.resume');
      if (PROMPTS.includes(screen.id)) return core.act(PROMPT_CANCEL);
      // THE PAUSE'S KEY AND BUTTON ARE NO BACK ON THE SCREENS OUTSIDE A RIDE (the lead's ruling fr7u of Dec 11,
      // 2026, 12:06 AM MT, OPEN TWO: "P and Menu are no Back on the screens outside a ride: Back is Esc, B and
      // Circle"; game-plan/GAME-PLAN-settings.md l.259, l.266, l.280; floor reader 7's fault 29, the keeper's row
      // O3027; the screens app builder's yes of Dec 11, 2026, 1:05 AM MT). `P` or `Menu` closed the Upgrades, the
      // Store, the World Map, the Land view, the Loadout and the Settings as Back does, and `P` on Main led to
      // the Title. With no ride held the Pause's word is nothing (Esc says Back there: ./keyboard); on the Title
      // and on Main the controller's `Menu` still opens the Settings (`settings`, above).
      // PICK, ENDED BUT FOR THE PLATE: "outside a ride" was read as no ride held (`core.state()`), so the
      // Settings opened from a Pause and the screens after a ride took the Pause's word as they did. The lead's
      // ruling fr7zw of Dec 11, 2026, 12:41 PM MT, (2), ends that (floor reader 7's red
      // tests/app/pause-key-is-no-back-after-a-ride.test.ts, the keeper's row O3166; the screens app builder's
      // yes of Dec 11, 2026, 12:56 PM MT): "on Victory, Defeat, the Mount reveal, the Ending, the Credits and
      // on the Forge opened from them, P and Menu do nothing ... P and Menu are a road back ONLY in the Pause
      // and its Leave and Restart confirms (l.288) ... on the Settings opened from a Pause, P and Menu do
      // nothing (l.297 names Esc and B alone; a working pick by the rows letter). The plate of a stopped ride
      // keeps its own rule and is not touched". So the Pause's word is nothing too where the ride held has
      // ended (`run.end`: the Victory, the Defeat and every screen opened from them) and on a screen over a
      // Pause (`run.pause`, the Pause and its prompts being answered above: the Settings opened from it, and
      // the Credits and Remap keys those Settings open; PICK, the ruling names the Settings alone: to undo,
      // `screen.id === SETTINGS` in the place of `run.pause !== null`). It is left as it was on the plate of a
      // stopped ride (`core.halted()`: tests/app/ride-fault.test.ts, "the one action is reached by every input
      // the game takes") and on a hand, where it ends a tool's pick step and cancels the Banish confirm as
      // Back does (tests/app/hand-back.test.ts). To undo the whole: the bracket after `core.state() === null`
      // out.
      // The wait for a land is such a screen too (no ride is held yet): the pick that kept the Pause's word as
      // a way back there, while the page said it for the phone's Back (tests/app/wait-back.test.ts), went out
      // with that word of the page (the lead's ruling fr7w; the screens app builder's word of Dec 11, 2026,
      // 2:58 AM MT: "your pick of the wait and wait-back's pause are yours to settle in the same head").
      if (intent.kind === 'pause' && (core.state() === null || (!core.halted() && (core.state()!.run.end !== null || core.state()!.run.pause !== null)))) return 'none';
      // BACK ON THE DISCARD RUN CONFIRM CANCELS IT, AND THE PANEL STANDS (exact rules I4,
      // game-plan/GAME-PLAN-exact-rules.md l.147: "On a menu press once to close the deepest open detail first";
      // its table: "Discard run confirm | Resume panel of a run this build cannot read | Cancels and keeps the
      // run where it was (LR390)"; tests/app/discard-prompt-back-cancels.test.ts). The confirm is a moment of
      // the panel's own screen, and the panel's reducer answers Back with nothing while it is open, so Back
      // went the way of the screen: the confirm and the panel closed together and the Loadout stood. The ride
      // was kept either way.
      // PICK: said here, as the Pause's prompts are above (`PROMPT_CANCEL`), and not in the panel's reducer
      // (src/ui/binders/resume_panel.ts, the screens app builder's): the confirm draws no Back arrow, so every
      // Back a player has comes by this line. To undo: this line out, and the import of the panel's CANCEL.
      if (RESUME_SCREENS.includes(screen.id as (typeof RESUME_SCREENS)[number]) && (core.view() as ResumeView).discarding === true && has(DISCARD_CANCEL)) return core.act(DISCARD_CANCEL);
      if (screen.id === ARMOURY_SCREENS[0]) {
        const tile = focus.returnFusion((core.view() as ArmouryView).chosen);
        if (tile && has(tile)) {
          focus.stand(tile);
          return core.act(tile);
        }
      }
      // On a screen of the menus the key, the button and the Back arrow take one route (game-plan/SCREENS-menus.md l.571).
      return core.act(BACK);
    default: return 'none';
  }
}
