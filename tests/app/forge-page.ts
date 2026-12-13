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
import type { Device } from '../../src/ui/binders/remap_keys';
import { ENTER as MAP_ENTER, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { composed, makeCore } from './helpers';
import { CONTROLLER, KEYBOARD } from './pause-page';

const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown', TAB = 'Tab';
/**
 * The four arrows: the keyboard's key of each, and what the readers say of it: a step back or on, and whether
 * the press was Left or Right (src/app/inputs/intents.ts, `Intent`, `across`; src/app/inputs/keyboard.ts).
 */
const WAYS = {
  up: { code: 'ArrowUp', step: -1, across: false },
  down: { code: DOWN, step: 1, across: false },
  left: { code: 'ArrowLeft', step: -1, across: true },
  right: { code: 'ArrowRight', step: 1, across: true },
} as const;
export type Way = keyof typeof WAYS;
const TITLE = 'title', RETURNING = 'returning_main', TO_MAIN = 'menu.title.main_menu';
const [MAIN] = MAIN_SCREENS;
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
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen (src/app/game.ts). */
  const picture = (): string | null => focus.on(core.screen(), controls());
  const take = (intents: readonly (Intent | null)[]): void => {
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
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
  /** One press of an arrow: the keyboard's arrow key, or the controller's button the reader reads as that step of the focus. */
  const step = (way: Way): void => (device === KEYBOARD ? key(WAYS[way].code) : button(placeOf('focus', WAYS[way].step, WAYS[way].across)));
  /** One press of Tab, or of Tab with Shift held: the keyboard's own step along the list (tests/app/store-grid-tab-keeps-the-list.test.ts). */
  const tab = (shift = false): void => { picture(); take([keyIntent(TAB, listens(core) ? 'listen' : 'page', shift, core.bindings())]); };
  /**
   * The focus brought to a control by steps, as many at most as the screen has controls. ON A GRID a walk
   * down goes by rows and passes the things beside its own column (the Store's, the keeper's row O3024,
   * tests/app/store-grid-steps-by-rows.test.ts): where the walk down has not come to the control, a second
   * walk steps to the right from each stop of it, as far as Right moves the focus.
   */
  const to = (id: string): void => {
    for (let i = 0; i < controls().length && picture() !== id; i += 1) next();
    for (let i = 0; i < controls().length && picture() !== id; i += 1) {
      next();
      for (let j = 0, was: string | null = null; j < controls().length && picture() !== id && picture() !== was; j += 1) { was = picture(); step('right'); }
    }
    expect(picture(), `${at}: the focus comes to ${id} by steps`).toBe(id);
  };
  const screen = (): string => core.screen().id;
  /**
   * The focus brought to a control, and Confirm. ON THE WORLD MAP the way into the land in focus is a Confirm
   * where the focus stands: the ring lies on plaques alone and comes to no ENTER (the lead's ruling fr7za of
   * Dec 11, 2026, 6:20 AM MT, (a); tests/app/map-enter-opens-land-in-focus.test.ts; turned that day by the
   * screens app builder with the cure, for the files that enter a land on their way elsewhere).
   */
  const press = (id: string): void => {
    if (id === MAP_ENTER && MAP_SCREENS.some((m) => m === screen())) { confirm(); return; }
    to(id);
    confirm();
  };
  const moment = (): string => core.screen().moment ?? '';
  /** The controls of the screen that stands that take a press, one of each, in the order composed. */
  const live = () => [...new Map(controls().filter((c) => c.enabled).map((c) => [c.id, c] as const)).values()];
  return { core, picture, confirm, back, step, tab, to, press, screen, moment, live };
}
