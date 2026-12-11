// ROW O3007 (the lead's pm239 (4), by the keeper's rev 281): THE LAND VIEW OPENS ITS FOCUS ON THE FIRST SEAL
// WHATEVER LEVEL IS CHOSEN, AND A CONFIRM THERE CHANGES THE CHOSEN LEVEL.
//
// THE PLAN (READ on main caf5e0f3): no line names where the focus of the keys and the controller first stands
// on the Land view. What stands beside it:
//   - game-plan/SCREENS-menus.md l.581: "Start opens Loadout for the chosen unlocked level";
//   - l.582, of the Loadout: "Chosen land and level; Back restores that selection";
//   - l.578: "`MAIN MENU` on the Title and `LEVEL SELECT` on Main lead and hold the focus" (the two screens whose
//     first focus the plan does name: the control a Confirm is meant for).
// THE LEAD'S WORKING PICK (the row's own words): "the focus opens on the seal of the chosen level, on entry and
// on Back from the Loadout". RULED by him on Dec 11, 2026, 12:36 AM MT (fr8r190): the pick holds for the ENTRY
// to the Land view alone; on Back from the Loadout his order of Dec 4, 2026, 6:56 PM MT (2) stands, "after BACK
// the keys' focus returns to the control that was pressed", which there is START.
// THE CODE (READ): src/app/inputs/intents.ts `Focus.peek`: "on a new screen the focus lands on its first control
// that is not of the header", which on the Land view is the seal of the land's first level; src/ui/binders/
// land_view.ts `press`: "A seal picks its level". So with a level won, the level to win next is the one chosen
// (`viewOf`), the focus stands on the first seal, and a Confirm, the one press a player with keys makes to go
// on, picks the first level instead.
//
// HELD HERE, on the real core with the real composed screens, in every window, for accounts that have won the
// first level and about half the levels of the first land, the Land view reached from the Title by presses:
//   CONTROL  the Land view stands on the level to win next, which is not the land's first, and its seal takes a
//            press; on a fresh account, where the chosen level IS the first, the focus opens on its seal
//            (so the reading of the focus is no reading of nothing);
//   OWED 1   on entry the focus of the keys and the controller stands on the seal of the chosen level;
//   OWED 2   a Confirm on entry leaves the chosen level as it was (it holds whichever control a cure gives the
//            first focus, so long as that control picks no other level);
//   OWED 3   START pressed and Back taken from the Loadout: the Land view stands on the same chosen level
//            (a CONTROL of its own, l.582) and the focus stands on START, the control that was pressed.
// RED TODAY in every window and for both accounts: the focus stands on the first seal (OWED 1 and 3: on entry
// where the chosen seal is owed, after Back where START is), and the Confirm picks the first level (OWED 2).
// THE CURE is the focus's (src/app/inputs/intents.ts, where the first landing of a screen is ruled), not the
// binder's: the app builder's word of Dec 11, 2026, 12:28 AM MT; floor reader 7 holds that file by his lend and
// lays the cure on his word. Each OWED is an expected fail with its row in tests/tools/skips.list.ts.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { LANDS_KEPT, emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { START, sealControl } from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/**
 * The time one case may take, in the machine's milliseconds: it reads the carried layouts of every screen on
 * the way from the Title to the Loadout and composes them (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named
 * number of the test's own, 60,000 at least where it reads a carried file). No number of the game.
 */
const WAY_MS = 60_000;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const LAND = 'land_view';
const LOADOUT = 'loadout';
const CONFIRM: Intent = { kind: 'confirm' };
const BACK: Intent = { kind: 'back' };
/** The first land and its levels, as the account's own list names them. */
const FIRST = LANDS_KEPT[0]!;
const LEVELS = FIRST.levels.map((l) => l.level);
/** The accounts: the first level won, and about half of the land's levels won (each leaves a level to win that is not the first). */
const WON = [...new Set([1, Math.floor(LEVELS.length / 2)])].filter((n) => n > 0 && n < LEVELS.length);
const account = (won: number): Kept => ({ ...emptyKept(), clears: won === 0 ? {} : { [FIRST.code]: LEVELS.slice(0, won) } });
const ids = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id);
const viewOf = (core: Core): LandView => core.view() as LandView;

/** The Land view of an account, reached from the Title by presses: the control of each screen that leads on is found, not named (tests/app/map-focus.test.ts, `atMap`). */
function atLand(window: string, kept: Kept): Core {
  const reach = (path: readonly string[]): Core => {
    const core = makeCore(window, undefined, undefined, kept);
    core.openScreen('title', 'returning_main');
    for (const id of path) core.act(id);
    return core;
  };
  const queue: string[][] = [[]];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const path = queue.shift()!;
    const from = reach(path);
    if (from.screen().id === LAND) return from;
    if (seen.has(from.screen().id)) continue;
    seen.add(from.screen().id);
    for (const id of new Set(ids(from))) queue.push([...path, id]);
  }
  throw new Error('no press leads from the Title to the Land view');
}
/** The focus as a page that has just laid the screen holds it: a focus of its own, told the screen at its first picture. */
const firstFocus = (core: Core): { focus: Focus; on: string | null } => {
  const focus = new Focus();
  return { focus, on: focus.on(core.screen(), composed(core).controls) };
};

/**
 * The Land view after START and a Back from the Loadout, with the one focus the page keeps through the three
 * screens: told each screen at its first picture, and the press of START (src/app/game.ts tells it every press).
 */
function backFromLoadout(window: string, won: number): { core: Core; focus: Focus } {
  const core = atLand(window, account(won));
  const { focus } = firstFocus(core);
  focus.press(core.screen(), START);
  core.act(START);
  if (core.screen().id !== LOADOUT) throw new Error(`START opened ${core.screen().id}, not the Loadout`);
  focus.on(core.screen(), composed(core).controls);
  takeIntent(core, focus, composed(core).controls, BACK);
  return { core, focus };
}

describe('the Land view by the keys and the controller: where the focus opens (row O3007)', () => {
  for (const window of WINDOWS) {
    it(`CONTROL, ${window}: on a fresh account the chosen level is the land's first and the focus opens on its seal`, () => {
      const core = atLand(window, account(0));
      expect(viewOf(core)).toMatchObject({ land: FIRST.code, level: LEVELS[0] });
      expect(firstFocus(core).on).toBe(sealControl(LEVELS[0]!));
    }, WAY_MS);

    for (const won of WON) {
      const chosen = LEVELS[won]!;
      it(`CONTROL, ${window}, ${won} won: the Land view stands on the level to win next, which is not the first, and its seal takes a press`, () => {
        const core = atLand(window, account(won));
        expect(viewOf(core)).toMatchObject({ land: FIRST.code, level: chosen });
        expect(chosen).not.toBe(LEVELS[0]);
        expect(ids(core)).toContain(sealControl(chosen));
        expect(ids(core)).toContain(START);
      }, WAY_MS);

      it.fails(`OWED 1 (row O3007), ${window}, ${won} won: on entry the focus stands on the seal of the chosen level`, () => {
        const core = atLand(window, account(won));
        expect(firstFocus(core).on).toBe(sealControl(chosen));
      }, WAY_MS);

      it(`CONTROL, ${window}, ${won} won: a Confirm on entry is taken, and the screen after it is the Land view or the Loadout`, () => {
        const core = atLand(window, account(won));
        expect(takeIntent(core, firstFocus(core).focus, composed(core).controls, CONFIRM)).not.toBe('none');
        expect([LAND, LOADOUT]).toContain(core.screen().id);
      }, WAY_MS);

      it.fails(`OWED 2 (row O3007), ${window}, ${won} won: a Confirm on entry leaves the chosen level as it was`, () => {
        const core = atLand(window, account(won));
        takeIntent(core, firstFocus(core).focus, composed(core).controls, CONFIRM);
        // A cure whose first focus is START leaves the Land view for the Loadout of the chosen level: its view is the Loadout's then, and the level was not changed.
        expect(core.screen().id === LAND ? viewOf(core).level : chosen).toBe(chosen);
      }, WAY_MS);

      it(`CONTROL, ${window}, ${won} won: START opens the Loadout, and Back from it gives the Land view on the same chosen level`, () => {
        const { core } = backFromLoadout(window, won);
        expect(core.screen().id).toBe(LAND);
        expect(viewOf(core).level).toBe(chosen);
      }, WAY_MS);

      it.fails(`OWED 3 (row O3007), ${window}, ${won} won: on Back from the Loadout the focus stands on START, the control that was pressed`, () => {
        const { core, focus } = backFromLoadout(window, won);
        expect(focus.on(core.screen(), composed(core).controls)).toBe(START);
      }, WAY_MS);
    }
  }
});
