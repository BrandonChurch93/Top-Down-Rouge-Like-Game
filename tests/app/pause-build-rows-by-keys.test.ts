// ON PAUSE, A PLAYER WITH THE KEYS ALONE (OR A CONTROLLER ALONE) CAN BRING EVERY ROW OF THE BUILD INTO VIEW.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.272: "Every screen in `SCREENS-run.md` and `SCREENS-menus.md` is
// operable by touch alone, keyboard alone, mouse alone (with `mouse_control_mode = steer` enabled before the
// ride), or controller alone". l.288, the Pause's row: "Arrows/`Tab` navigate; `Q`/`E` switch `BUILD`/`STATS`"
// and "D-pad navigates; `LB`/`RB` switch `BUILD`/`STATS`". game-plan/LEAD-RULINGS.md LR363: "Build and Stats
// scroll only where the rows miss at LR223 sizes: whole rows and one cut row; rows and text never shrink"; and
// src/app/inputs/intents.ts l.48, on that ruling: "a list longer than its box scrolls; the keys and the pad have
// no wheel, so the focus moves it".
//
// ON MAIN (c8fa7029), MEASURED on the four windows on a ride paused with every slot of the build filled (the
// rules' own `slot_counts`): the Build tab's list is longer than its window (`build list`) and the first view
// shows 4 of the 12 rows (2 of 12 on the sideways phone). No row of the list is a control, so the focus never stands in
// the list and never moves it: ArrowDown, ArrowUp, ArrowRight, ArrowLeft, Tab and Shift+Tab walk the two tabs
// and the four buttons round, `Q` and `E` change the tab, and the list stands at 0 after each press. PageDown,
// PageUp, Home and End give no intent. READ: src/app/game.ts moves a list by a drag, a wheel and a press on its
// bar alone (l.1860, l.1945, l.1946, l.1963) and by the focus on a control inside it (l.1411); the controller's
// D-pad and left stick give the same `focus` intents as the arrows, its shoulders the same `tab`
// (src/app/inputs/gamepad.ts l.331, l.332, l.356, l.357). So the rows under the first view are a mouse's and a
// finger's alone. In a stored ride of ten minutes (replays/la1-1-all-seed-0.json paused at step 36,000) the
// build held ten rows, four of them in view on wide.
//
// THE BED: a ride of the first level on a quiet field through the core (tests/app/helpers.ts), the build filled
// by hand to the rules' slot counts with the catalogue's own items in its order, Pause opened by its own
// control. The keys are read by the keyboard's own reader on the ground the page gives the Pause, taken by the
// app's own taker, and after each press the list is moved as the page moves it for the focus (`listsFor`).
//
// WHAT IS HELD: every row of the build stands whole in the list's window after some press of the keys the
// plan's line names for the Pause. As guards that pass on main: the build is longer than its window; the list
// moved to its end by a pointer shows the last row; the keys walk the Pause and never leave it.
// NOT HELD HERE: which key it is (the plan's line names none for a list of the Pause: the lead's); the Stats
// tab; a controller's reader (its intents are the keys' own, READ above); the results' list on the phones.
// A cure that moves the list by a key of its own, without the focus, turns `pressed` below by its own word.
//
// THE CURE (CURE LOT WA, Dec 12, 2026; the scaffold builder, over floor reader 3's file as it stood RED) moves
// the list by a key of its own, so `pressed` is turned as the line above says, and nothing else of this file.
// THE KEY, a PICK until the lead rules it: the plan's own map names one action "Turn plinth left / Page up"
// and "Turn plinth right / Page down" (l.264, l.265: `[` and `]`, `LT` and `RT`); its intent is `turn`, and on
// a screen that shows no plinth the app's taker answers it `none`. The page then moves the list a page
// (src/app/inputs/lists.ts `pagedAt`; src/app/game.ts `intent` calls it after the taker). Here the keys of
// that action are read from the plan's map (`turnCaps`), pressed after the keys of l.288, and after each press
// the list is moved by `pagedAt` as the page moves it. The page's own call in src/app/game.ts is ridden by no
// test under Node: NOT HELD HERE.
// No name of the game is typed: the items are the catalogue's, the counts the rules'.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, listsFor, oneEach, takeIntent } from '../../src/app/inputs/intents';
import { PLAN_KEYS, TURN_WAYS, capCode, keyIntent, turnCaps } from '../../src/app/inputs/keyboard';
import { pagedAt } from '../../src/app/inputs/lists';
import { settingNumbers } from '../../src/data/index';
import { RELIC_IDS, WEAPON_IDS } from '../../src/sim/cards/pool';
import { nameOf } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, makeCore, quietField } from './helpers';

const FIRST_LEVEL = 'LA1.1';
const PAUSE = 'pause';
const BUILD = 'pause_build';
const LIST = 'build list';
/** The keys the plan's line gives the Pause to navigate by (GAME-PLAN-settings.md l.288), Tab both ways. */
const KEYS: readonly { code: string; shift: boolean }[] = [
  { code: 'ArrowDown', shift: false }, { code: 'ArrowUp', shift: false }, { code: 'ArrowRight', shift: false },
  { code: 'ArrowLeft', shift: false }, { code: 'Tab', shift: false }, { code: 'Tab', shift: true },
  // The keys of the plan's Page up and Page down (l.264, l.265), as its map writes them: read, not typed.
  ...TURN_WAYS.flatMap((way) => turnCaps(way, undefined, PLAN_KEYS.keyboard)).flatMap((cap) => { const code = capCode(cap); return code === null ? [] : [{ code, shift: false }]; }),
];

/** A ride of the first level paused at its first step with every slot of the build filled; the rows' names in the build's order. */
function paused(window: string): { core: Core; names: string[] } {
  const core = makeCore(window, undefined, quietField);
  core.rideAt(FIRST_LEVEL, true);
  core.step();
  const state = core.state()!;
  const [weaponSlots, relicSlots] = settingNumbers('slot_counts');
  const since = state.clock.tick;
  for (const item of WEAPON_IDS) {
    if (state.build.weapons.length >= weaponSlots!) break;
    if (!state.build.weapons.some((slot) => slot.item === item)) state.build.weapons.push({ item, rank: 1, form: 'base', since, own: {} });
  }
  for (const item of RELIC_IDS) {
    if (state.build.relics.length >= relicSlots!) break;
    if (!state.build.relics.some((slot) => slot.item === item)) state.build.relics.push({ item, rank: 1, form: 'base', since, own: {} });
  }
  expect(core.act(PAUSE), 'Pause opens').not.toBe('none');
  core.step();
  expect(core.screen()).toMatchObject({ id: PAUSE, moment: BUILD });
  return { core, names: [...state.build.weapons, ...state.build.relics].map((slot) => nameOf(slot.item)) };
}
/** The rows whose name stands whole in the list's window, with the lists where `at` says. */
function inSight(core: Core, names: readonly string[], at: Record<string, number>): string[] {
  const words = composed(core, at).items.flatMap((item) => (item.kind === 'text' ? [item] : []));
  const whole = (item: (typeof words)[number]): boolean => item.clip === undefined || (item.rect.y >= item.clip.y && item.rect.y + item.rect.height <= item.clip.y + item.clip.height);
  return names.filter((name) => words.some((item) => item.text === name && whole(item)));
}
/** The page's rule after a press (src/app/game.ts l.1396 to l.1416): the list of the control in focus is moved to show it whole. */
function followed(core: Core, focus: Focus, at: Record<string, number>): Record<string, number> {
  const laid = composed(core, at);
  const id = focus.on(core.screen(), laid.controls);
  const on = oneEach(laid.controls.filter((c) => c.enabled)).find((c) => c.id === id);
  return listsFor(on, at) ?? at;
}
/** Every key of the plan's line pressed two rounds of the Pause's controls over; the rows seen whole on the way, and the screens stood on. */
function pressed(core: Core, names: readonly string[]): { seen: Set<string>; screens: Set<string>; stops: Set<string> } {
  const focus = new Focus();
  let at = followed(core, focus, {});
  const seen = new Set(inSight(core, names, at));
  const screens = new Set([core.screen().id]);
  const stops = new Set<string>();
  for (const key of KEYS) {
    const intent = keyIntent(key.code, 'page', key.shift);
    expect(intent, `${key.code} is a key of the Pause`).not.toBeNull();
    const round = 2 * (composed(core, at).controls.filter((c) => c.enabled).length + 1);
    for (let n = 0; n < round; n++) {
      const laid = composed(core, at);
      const taken = takeIntent(core, focus, laid.controls, intent!);
      screens.add(core.screen().id);
      // The page's rule after the taker (src/app/game.ts `intent`): a Page up or a Page down the screen took as no turn moves its list a page.
      at = pagedAt(intent!, taken, laid.scrolls, laid.items, at) ?? at;
      at = followed(core, focus, at);
      const on = focus.peek(core.screen(), composed(core, at).controls);
      if (on !== null) stops.add(on);
      for (const name of inSight(core, names, at)) seen.add(name);
    }
  }
  return { seen, screens, stops };
}

describe('Pause, the Build tab: "operable by ... keyboard alone ... or controller alone" (GAME-PLAN-settings.md l.272): the rows under the first view', () => {
  for (const window of WINDOWS) {
    it(`${window}: the bed: a full build is longer than its list's window, and a pointer brings the last row into it`, () => {
      const { core, names } = paused(window);
      expect(new Set(names).size, 'each row has its own name').toBe(names.length);
      const list = composed(core).scrolls.find((sc) => sc.name === LIST);
      expect(list, 'the Build tab holds a list that scrolls').toBeDefined();
      expect(list!.over, 'the rows miss').toBeGreaterThan(0);
      const first = inSight(core, names, {});
      expect(first, 'the first view shows the first row').toContain(names[0]);
      expect(first, 'the first view does not show the last row').not.toContain(names[names.length - 1]);
      expect(inSight(core, names, { [LIST]: list!.over }), 'the list at its end shows the last row').toContain(names[names.length - 1]);
    });

    it(`${window}: the bed: the keys walk the Pause's controls and stay on the Pause`, () => {
      const { core, names } = paused(window);
      const live = new Set(composed(core).controls.filter((c) => c.enabled && c.id !== PAUSE).map((c) => c.id));
      const { screens, stops } = pressed(core, names);
      expect([...screens]).toEqual([PAUSE]);
      expect([...stops].sort()).toEqual([...live].sort());
    });

    it(`${window}: every row of the build is brought whole into the list's window by the keys`, () => {
      const { core, names } = paused(window);
      const { seen } = pressed(core, names);
      expect(names.filter((name) => !seen.has(name)), 'rows of the build the keys never bring into view').toEqual([]);
    });
  }
});
