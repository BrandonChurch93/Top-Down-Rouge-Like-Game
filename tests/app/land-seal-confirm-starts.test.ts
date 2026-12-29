// THE LAND VIEW BY THE KEYS AND THE CONTROLLER: CONFIRM ON THE SEAL OF AN OPEN LEVEL STARTS THAT LEVEL, AND EVERY
// OPEN LEVEL OF THE LAND IS STARTED SO (row O3261 of work/OWED.md, CURE LOT WA of Dec 12, 2026; the sister of
// floor reader 7's tests/app/land-level-panel-follows-the-focus.test.ts, which holds that the level in focus is
// the level picked and says of this half: "NOT HELD HERE: what Confirm does on a seal in focus under the ruling
// (its deed ...)").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.272: "Every screen in `SCREENS-run.md` and `SCREENS-menus.md` is
// operable by touch alone, keyboard alone, mouse alone ... or controller alone"; l.292, the row "World Map
// (Realm and Land)": "Arrows/`WASD` move stops; `Enter`/`Space` opens or starts", "D-pad/Left Stick move stops;
// `A` opens or starts"; game-plan/SCREENS-menus.md l.581: "Start opens Loadout for the chosen unlocked level. A
// locked level shows `Win the level before` in the level panel, in place of `START`"; l.587: "A lock line in a
// detail area (... the Land view's level panel) opens nothing, so focus stays on the thing". The lead's ruling
// fr7r7 of Dec 11, 2026, 7:44 PM MT, as the sister file writes it: "Confirm on the thing in focus does its deed
// ...; on a locked thing it opens nothing".
//
// WHY IT IS HELD BESIDE THE SISTER: once the level in focus is the level picked, the focus on its way from a
// seal to START passes the seals between and picks each as it passes, so START would start the land's first
// level or its last and no level between: the keys start a level by Confirm on its seal.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, in the first land with the first
// half of its levels cleared (open and locked levels both stand), the Focus asked as the page asks it and the
// intents taken by the app's own taker (the keys' Confirm and the controller's are one intent, as their steps
// of the focus are: src/app/inputs/keyboard.ts, src/app/inputs/gamepad.ts):
//   (1) for every open level: the focus stepped to its seal, Confirm: the screen that stands, its moment and its
//       view are those a pointer comes to by a tap on that seal and a tap on START, and it is not the Land view;
//       the way back from it leads to the Land view with that level picked; where the focus first lands on that
//       seal and another level is picked (row O3007), the first Confirm picks it, as GUARD (3) holds, and the
//       next is the Confirm held here;
//   GUARD (2) for every locked level: the focus stepped to its seal, Confirm: the Land view stands on that level,
//       locked, START takes no press and the focus stands on the seal;
//   GUARD (3) the first landing (row O3007 is its own): where the seal the focus first lands on is not the level
//       picked, Confirm picks that seal's level, as before, and the Land view stands.
// The two guards pass on main's c8fa7029 and after the cure.
//
// NOT HELD HERE: the page's own calls (src/app/game.ts is ridden by no test under Node); the focus thrown off a
// locked seal while its picture waits (row O3099); where the focus first lands (row O3007); the World Map; the
// mouse's hover; the built page. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { START, isOpenLevel, sealControl } from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { ENTER, LANDS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time limit of each test of this file, its own: every level of the land is walked to from a Land view of its own. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const CONFIRM: Intent = { kind: 'confirm' };
const ON: Intent = { kind: 'focus', step: 1, tab: true };
/** The first land, and its levels by their numbers. */
const FIRST = LANDS[0]!;
const LEVELS = FIRST.levels.map((l) => l.level);
/** An account with the first half of the first land's levels cleared: open and locked levels both stand in it. */
function halfCleared(): Kept {
  return { ...emptyKept(), clears: { [FIRST.code]: LEVELS.slice(0, Math.floor(LEVELS.length / 2)) } };
}

/** The Land view of the first land, reached from the Title by presses; its screen's id is read, not typed. */
function inLand(window: string): Core {
  const core: Core = makeCore(window, undefined, undefined, halfCleared());
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, LEVEL_SELECT, ENTER]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect((core.view() as LandView).land, `${window}: the land entered`).toBe(FIRST.code);
  return core;
}
const viewOf = (core: Core): LandView => core.view() as LandView;
const ids = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id);
/** The focus the keys take up, as the page asks it at a picture. */
const taken = (core: Core, focus: Focus): string | null => focus.on(core.screen(), composed(core).controls);
/** The screen that stands, as one word: its id, its moment and its view. */
const stands = (core: Core): string => `${core.screen().id}/${String(core.screen().moment)}/${JSON.stringify(core.view())}`;

/** The focus stepped from its first landing to the seal of a level, by steps of the focus alone. */
function steppedTo(window: string, level: number): { core: Core; focus: Focus; land: string } {
  const core = inLand(window);
  const land = core.screen().id;
  const focus = new Focus();
  for (let n = ids(core).length; n > 0 && taken(core, focus) !== sealControl(level); n -= 1) takeIntent(core, focus, composed(core).controls, ON);
  expect(taken(core, focus), `${window}: the focus steps to the seal of level ${level}`).toBe(sealControl(level));
  expect(core.screen().id, `${window}: the steps stay on the Land view`).toBe(land);
  return { core, focus, land };
}

describe('the Land view: Confirm on the seal in focus is the level\'s START', () => {
  it('the first land holds open and locked levels under the account of this file', () => {
    const view = viewOf(inLand(WINDOWS[0]!));
    expect(LEVELS.filter((n) => isOpenLevel(view, n)).length, 'open levels').toBeGreaterThan(1);
    expect(LEVELS.some((n) => !isOpenLevel(view, n)), 'a locked level').toBe(true);
  });
  for (const window of WINDOWS) {
    it(`${window}: (1) every open level is started by Confirm on its seal, as a tap on the seal and a tap on START start it`, { timeout: TEST_MS }, () => {
      const apart: string[] = [];
      const open = LEVELS.filter((n) => isOpenLevel(viewOf(inLand(window)), n));
      for (const level of open) {
        // The pointer's way: a tap on the seal, a tap on START.
        const tapped = inLand(window);
        const land = tapped.screen().id;
        tapped.act(sealControl(level));
        expect(tapped.act(START), `level ${level}: a tap on START is taken`).toBe('screen');
        expect(tapped.screen().id, `level ${level}: START leaves the Land view`).not.toBe(land);
        // The keys' way: the focus stepped to the seal, Confirm.
        const { core, focus } = steppedTo(window, level);
        // Where the focus first lands on this seal and no step was taken, the level picked is not yet the seal's
        // (row O3007 of work/OWED.md, a head of its own): the first Confirm picks it, as GUARD (3) holds.
        if (viewOf(core).level !== level) expect(takeIntent(core, focus, composed(core).controls, CONFIRM), `level ${level}: the Confirm that picks at the first landing`).toBe('screen');
        expect(viewOf(core).level, `level ${level}: the level picked under the focus`).toBe(level);
        takeIntent(core, focus, composed(core).controls, CONFIRM);
        if (stands(core) !== stands(tapped)) { apart.push(`level ${level}: ${core.screen().id}/${String(core.screen().moment)} with level ${String((core.view() as Partial<LandView> | undefined)?.level)}, by the pointer ${tapped.screen().id}/${String(tapped.screen().moment)}`); continue; }
        // The way back restores the selection (SCREENS-menus.md l.582).
        core.act(BACK);
        if (core.screen().id !== land || viewOf(core).level !== level) apart.push(`level ${level}: the way back stands on ${core.screen().id} with level ${String(viewOf(core).level)}`);
      }
      expect(apart, 'the open levels Confirm on the seal does not start').toEqual([]);
    });

    it(`${window}: GUARD (2) Confirm on the seal of a locked level opens nothing, and the focus stays on the seal`, { timeout: TEST_MS }, () => {
      const apart: string[] = [];
      const locked = LEVELS.filter((n) => !isOpenLevel(viewOf(inLand(window)), n));
      for (const level of locked) {
        const { core, focus, land } = steppedTo(window, level);
        takeIntent(core, focus, composed(core).controls, CONFIRM);
        const got = `${core.screen().id}/${String(viewOf(core).level)}/${isOpenLevel(viewOf(core), viewOf(core).level) ? 'open' : 'locked'}/${ids(core).includes(START) ? 'START takes a press' : 'no START'}/${String(taken(core, focus))}`;
        const owed = `${land}/${level}/locked/no START/${sealControl(level)}`;
        if (got !== owed) apart.push(`level ${level}: ${got}, owed ${owed}`);
      }
      expect(apart, 'the locked levels').toEqual([]);
    });

    it(`${window}: GUARD (3) at the first landing, Confirm on a seal that is not the level picked picks its level and the Land view stands`, { timeout: TEST_MS }, () => {
      const core = inLand(window);
      const land = core.screen().id;
      const focus = new Focus();
      const first = LEVELS.find((n) => sealControl(n) === taken(core, focus));
      expect(first, 'the focus first lands on a seal').toBeDefined();
      expect(viewOf(core).level, 'the level picked as the Land view opens is not that seal\'s').not.toBe(first);
      expect(takeIntent(core, focus, composed(core).controls, CONFIRM), 'Confirm is taken').toBe('screen');
      expect(core.screen().id, 'the Land view stands').toBe(land);
      expect(viewOf(core).level, 'the level picked').toBe(first);
    });
  }
});
