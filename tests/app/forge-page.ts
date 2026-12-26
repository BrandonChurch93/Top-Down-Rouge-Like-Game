// A page on the Main of a returning player who has gold for anything and every door of Main earned, played
// by one device alone: the helper of floor reader 7's tests of the Upgrades, the Store and their prompts
// (tests/app/buy-prompt-*.test.ts, tests/app/upgrades-opens-on-first-row.test.ts) and of the World Map
// (tests/app/map-back-keeps-land-focused.test.ts) and of the Store's grid
// (tests/app/store-grid-steps-by-rows.test.ts, tests/app/store-grid-tab-keeps-the-list.test.ts). No test of its own.
//
// The page is the app's core with the app's own Focus beside it, told as src/app/game.ts tells it: a picture
// tells the focus the screen; a key or a button is read by the app's readers and taken by `takeIntent`.
// The account is a view made by hand (src/ui/binders/g2/account.ts, `emptyKept`) with the most gold a number
// holds, as tests/app/open-tab-press-sound.test.ts gives it, and Main's doors as main_menu.ts names them.
//
// Typed here: the Title of a returning player and its control that leads to Main, as
// tests/app/main-back-returns-to-row.test.ts types them; the keyboard's own names of keys (W3C UI Events,
// KeyboardEvent.code). Confirm, Back and the step of the focus on a controller are the buttons the reader
// reads as those, found, not typed.
import { expect } from 'vitest';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { EARNED, screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { EQUIP, lookControl, looksOf, pickedOf as lookPicked, screens as OUTFITTER_SCREENS } from '../../src/ui/binders/outfitter';
import type { OutfitView } from '../../src/ui/binders/outfitter';
import type { Device } from '../../src/ui/binders/remap_keys';
import { BUY as STORE_BUY, ITEMS as STORE_ITEMS, pickedOf as stockPicked, screens as STORE_SCREENS, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { BUY as FORGE_BUY, KINDS, SINGLES, rowControl, screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { ENTER as MAP_ENTER, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { composed, makeCore } from './helpers';
import { CONTROLLER, KEYBOARD } from './pause-page';

const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown', UP = 'ArrowUp', TAB = 'Tab';
/**
 * The four arrows: the keyboard's key of each, and what the readers say of it: a step back or on, and whether
 * the press was Left or Right (src/app/inputs/intents.ts, `Intent`, `across`; src/app/inputs/keyboard.ts).
 */
const WAYS = {
  up: { code: UP, step: -1, across: false },
  down: { code: DOWN, step: 1, across: false },
  left: { code: 'ArrowLeft', step: -1, across: true },
  right: { code: 'ArrowRight', step: 1, across: true },
} as const;
export type Way = keyof typeof WAYS;
const TITLE = 'title', RETURNING = 'returning_main', TO_MAIN = 'menu.title.main_menu';
const [MAIN] = MAIN_SCREENS;
/** The tiles of the Store's things and the rows of the forge, by their binders' own names. */
const STORE_TILES = new Set(STORE_ITEMS.map((item) => tileControl(item.id)));
const FORGE_ROWS = new Set([...KINDS.map((kind) => kind.id), ...SINGLES].map((id) => rowControl(id)));
/** Gold for anything (tests/app/open-tab-press-sound.test.ts has the same). */
const RICH = Number.MAX_SAFE_INTEGER;

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/**
 * A page on the Main of a returning player with gold for anything and every door earned, played by one device
 * alone. `more`: what else the account holds (the levels cleared, for the lands of the World Map).
 */
export function forgePage(window: string, device: Device, at: string, more: Partial<Kept> = {}) {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), gold: RICH, doors: [...EARNED], ...more });
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  core.openScreen(TITLE, RETURNING);
  expect(core.act(TO_MAIN), `${at}: the Title's road to Main`).toBe('screen');
  expect(core.screen().id, `${at}: Main stands`).toBe(MAIN);
  const focus = new Focus();
  // During one synchronous Store walk only, the same picture serves until an intent can pick another tile.
  // Keep asking Focus.on each time. Outside the walk even a direct core.act can have changed the controls.
  const fresh = () => composed(core).controls;
  let storeWalk: { current?: ReturnType<typeof fresh> } | undefined;
  const controls = () => storeWalk === undefined ? fresh() : (storeWalk.current ??= fresh());
  /** A picture: the page tells the focus the screen (src/app/game.ts). */
  const picture = (): string | null => focus.on(core.screen(), controls());
  const take = (intents: readonly (Intent | null)[]): void => {
    for (const intent of intents) if (intent !== null) {
      const current = controls();
      if (storeWalk) delete storeWalk.current;
      takeIntent(core, focus, current, intent);
    }
    picture();
  };
  /** What the page's reader of the controller says of a fresh press of a button on the screen that stands (src/app/game.ts, `pollPad`). */
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  /** The button the reader reads as an intent of this kind on the screen that stands. Found, not typed. */
  const placeOf = (kind: Intent['kind'], step?: number, across?: boolean): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind && (step === undefined || (i as { step?: number }).step === step) && (across === undefined || ((i as { across?: boolean }).across === true) === across)));
    if (place === undefined) throw new Error(`${at}: the reader reads no button as ${kind}`);
    return place;
  };
  const key = (code: string): void => { picture(); take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]); };
  const button = (place: number): void => { picture(); take(said(place)); };
  const confirm = (): void => (device === KEYBOARD ? key(ENTER) : button(placeOf('confirm')));
  const back = (): void => (device === KEYBOARD ? key(ESCAPE) : button(placeOf('back')));
  const next = (): void => (device === KEYBOARD ? key(DOWN) : button(placeOf('focus', 1)));
  const before = (): void => (device === KEYBOARD ? key(UP) : button(placeOf('focus', -1)));
  const screen = (): string => core.screen().id;
  /** One press of an arrow: the keyboard's arrow key, or the controller's button the reader reads as that step of the focus. */
  const step = (way: Way): void => (device === KEYBOARD ? key(WAYS[way].code) : button(placeOf('focus', WAYS[way].step, WAYS[way].across)));
  /** One press of Tab, or of Tab with Shift held: the keyboard's own step along the list (tests/app/store-grid-tab-keeps-the-list.test.ts). */
  const tab = (shift = false): void => { picture(); take([keyIntent(TAB, listens(core) ? 'listen' : 'page', shift, core.bindings())]); };
  /**
   * The focus brought to a control by steps, as many at most as the screen has controls. The steps go on, as
   * they always went; ON A SCREEN WHERE THE THING IN FOCUS IS THE THING PICKED (`picks` below) they go the
   * nearer way, on or back, by the order of the controls that take a press, as a player's hand does: there a
   * step picks, and the long way round to a button one step back would pick every tile of the screen.
   * ON A GRID a walk down or up goes by rows and passes the things beside its own column (the Store's, the
   * keeper's row O3024, tests/app/store-grid-steps-by-rows.test.ts): where the first walk has not come to the
   * control, a second walk the same way steps to the right from each stop of it, as far as Right moves the focus.
   * PICK (no line of the plan speaks of a test's helper; the join of the rows O3024 and O3264, the landing
   * builder's knot of Dec 13, 2026): the second walk goes the way the first went. To undo: `next()` for
   * `on()` in the second walk.
   * WHERE THE TWO WALKS HAVE NOT COME TO THE CONTROL (the landing builder's red of the join of Dec 13, 2026,
   * 4:23 AM MT: a walk by rows, on or back, with steps to the right alone need not pass a thing that lies to
   * the left of its stops), a third walk goes on and, at each thing of the Store's grid it stops on, steps to
   * the left and then to the right as far as the focus moves: every row it comes to whole (read in
   * src/app/inputs/intents.ts, `gridStep`, not measured: a step on from a row's end comes to the row under it).
   * IT PICKS AS IT GOES, as the two walks before it do: where it ends on a control that is no tile, the thing
   * picked is the tile it passed last, not the one picked before the walk. PICK (the same silence of the
   * plan): it is walked only where the expect below would have failed, so no walk that came to its control is
   * changed. To undo: the third walk out.
   */
  const seek = (id: string): void => {
    const order = [...new Set(controls().filter((c) => c.enabled).map((c) => c.id))];
    const [from, goal] = [order.indexOf(picture() ?? ''), order.indexOf(id)];
    const back = picks() && from >= 0 && goal >= 0 && (from - goal + order.length) % order.length < (goal - from + order.length) % order.length;
    const on = back ? before : next;
    for (let i = 0; i < controls().length && picture() !== id; i += 1) on();
    for (let i = 0; i < controls().length && picture() !== id; i += 1) {
      on();
      for (let j = 0, was: string | null = null; j < controls().length && picture() !== id && picture() !== was; j += 1) { was = picture(); step('right'); }
    }
    const onGrid = (): boolean => STORE_SCREENS.some((name) => name === screen()) && STORE_TILES.has(picture() ?? '');
    const row = (): void => {
      for (const way of ['left', 'right'] as const) {
        for (let j = 0, was: string | null = null; onGrid() && j < controls().length && picture() !== id && picture() !== was; j += 1) { was = picture(); step(way); }
      }
    };
    row();
    for (let i = 0; i < controls().length && picture() !== id; i += 1) { next(); row(); }
    expect(picture(), `${at}: the focus comes to ${id} by steps`).toBe(id);
  };
  const to = (id: string): void => {
    if (!STORE_SCREENS.some((name) => name === screen())) return seek(id);
    storeWalk = {};
    try { seek(id); } finally { storeWalk = undefined; }
  };
  /**
   * The focus brought to a control, and Confirm. ON THE WORLD MAP the way into the land in focus is a Confirm
   * where the focus stands: the ring lies on plaques alone and comes to no ENTER (the lead's ruling fr7za of
   * Dec 11, 2026, 6:20 AM MT, (a); tests/app/map-enter-opens-land-in-focus.test.ts; turned that day by the
   * screens app builder with the cure, for the files that enter a land on their way elsewhere).
   */
  /**
   * IN THE STORE, ON THE UPGRADES AND IN THE OUTFITTER THE THING IN FOCUS IS THE THING PICKED (the lead's ruling
   * fr7r7 of Dec 11, 2026, 7:44 PM MT; the keeper's rows O3264, O3268 and O3271; src/app/inputs/intents.ts,
   * `pickInFocus`; turned Dec 12, 2026 by the screens app builder with the cure, for the files that pick a
   * thing and press its button on their way elsewhere): the focus brought to a tile or a row picks it, with
   * no Confirm; and the way to the button of the deed (BUY, EQUIP) on the thing picked is a Confirm on its
   * tile where the focus stands, since the focus stepped on from the tile would pick each tile it passes.
   * A tile in focus that is not the thing picked (the focus stood there with no step) is picked by Confirm.
   */
  /** Whether the screen that stands is one where the thing in focus is the thing picked. */
  function picks(): boolean {
    return [...STORE_SCREENS, ...UPGRADES_SCREENS, ...OUTFITTER_SCREENS].some((name) => name === screen());
  }
  const pickedTile = (): string | null => {
    const on = (screens: readonly string[]): boolean => screens.some((name) => name === screen());
    const view = core.view();
    if (view === undefined) return null;
    if (on(STORE_SCREENS)) { const item = stockPicked(view as StoreView); return item === undefined ? null : tileControl(item.id); }
    if (on(UPGRADES_SCREENS)) return rowControl((view as ForgeView).selected);
    if (on(OUTFITTER_SCREENS)) { const look = lookPicked(view as OutfitView); return look === undefined ? null : lookControl(look.id); }
    return null;
  };
  /** The button of the deed on the screen that stands, by its binder's own name; null on a screen that has none of this kind. */
  const deed = (): string | null => {
    const on = (screens: readonly string[]): boolean => screens.some((name) => name === screen());
    return on(STORE_SCREENS) ? STORE_BUY : on(UPGRADES_SCREENS) ? FORGE_BUY : on(OUTFITTER_SCREENS) ? EQUIP : null;
  };
  /** Whether a control is the tile or the row of a thing on the screen that stands. */
  const isTile = (id: string): boolean => {
    const on = (screens: readonly string[]): boolean => screens.some((name) => name === screen());
    if (on(STORE_SCREENS)) return STORE_TILES.has(id);
    if (on(UPGRADES_SCREENS)) return FORGE_ROWS.has(id);
    return on(OUTFITTER_SCREENS) && looksOf((core.view() as OutfitView).tab).some((look) => lookControl(look.id) === id);
  };
  const press = (id: string): void => {
    if (id === MAP_ENTER && MAP_SCREENS.some((m) => m === screen())) { confirm(); return; }
    if (id === deed() && picture() !== null && picture() === pickedTile()) { confirm(); return; }
    to(id);
    if (isTile(id)) {
      if (pickedTile() !== id) confirm();
      expect(pickedTile(), `${at}: the thing in focus is the thing picked`).toBe(id);
      return;
    }
    confirm();
  };
  const moment = (): string => core.screen().moment ?? '';
  /** The controls of the screen that stands that take a press, one of each, in the order composed. */
  const live = () => [...new Map(controls().filter((c) => c.enabled).map((c) => [c.id, c] as const)).values()];
  return { core, picture, confirm, back, step, tab, to, press, screen, moment, live };
}
