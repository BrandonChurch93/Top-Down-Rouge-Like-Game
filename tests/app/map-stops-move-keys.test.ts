// W, A, S AND D DO NOT MOVE THE STOPS OF THE WORLD MAP (floor reader 7's fault 41 of Dec 11, 2026; found by
// reading the plan's table of the keys of every screen against the keys as a player presses them).
//
// WHAT A PLAYER MEETS. He rides with W, A, S and D. On the World Map he presses D to go to the next land:
// nothing. On the view of a land he presses S to go to the next level: nothing. The arrows move both.
// MEASURED Dec 11, 2026, 6:09 AM MT under Node (a scratch walk in no sha, every window): on the map of the
// realm and on the view of a land each of the four letters gives no intent; each arrow moves the focus.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.292, the row "World Map (Realm and Land) | Move stops, inspect,
// Start, Back": "Arrows/`WASD` move stops; `Enter`/`Space` opens or starts; `Esc` returns to Realm then Main".
// No other row of that table of the menus names the four letters: l.291, the Title and Main, "Arrows/`Tab` +
// `Enter`/`Space`".
//
// THE CAUSE, by reading: src/app/inputs/keyboard.ts `keyIntent` reads the Move rows on the ride alone.
//
// WHAT IS HELD: on every window, on the map of the realm and on the view of a land, the first key of each Move
// row (the list's own: W, S, A, D) brings the focus where the row's arrow brings it, and some way moves it
// (the control: the arrows move the focus). On Main the same four keys move nothing (l.291).
// No key of the game is typed: the rows' keys are read from the list's own (`ownKeys`). What is typed is the
// ids of the Move rows and of the controls a player presses on the road to the map.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { screens as LAND_SCREENS } from '../../src/ui/binders/land_view';
import { LANDS, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files and opens the map and a land a few times on one window. */
const MAP_KEYS_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MOVE_ROWS = ['move_up', 'move_down', 'move_left', 'move_right'] as const;
const MAIN = 'menu.title.main_menu';
const TO_MAP = 'level_select';
const TO_LAND = 'menu.map.enter';
/** The first key of a Move row and its arrow, by the keyboard's names of the keys. */
function keysOf(row: string): { letter: string; arrow: string } {
  const [first, second] = ownKeys()[row] ?? [];
  const letter = first == null ? null : capCode(first), arrow = second == null ? null : capCode(second);
  if (letter === null || arrow === null) throw new Error(`the row ${row} holds no two keys this file knows`);
  return { letter, arrow };
}
/** An account that has won every level of the first lands, so the map holds more than one land open and a land more than one level. */
const account = () => ({ ...emptyKept(), clears: Object.fromEntries(LANDS.slice([].length, MOVE_ROWS.length).map((land) => [land.code, land.levels.map((l) => l.level)])) });
type Place = 'main' | 'map' | 'land';
/** A page at a place, by the road a player takes from the Title. */
function at(window: string, place: Place): Core {
  const core = makeCore(window, undefined, undefined, account());
  core.setAttached({ keyboard: true });
  core.openScreen('title', 'returning_main');
  const road = place === 'main' ? [MAIN] : place === 'map' ? [MAIN, TO_MAP] : [MAIN, TO_MAP, TO_LAND];
  for (const id of road) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  if (place === 'map') expect(MAP_SCREENS.some((id) => id === core.screen().id), `${window}: ${core.screen().id}`).toBe(true);
  if (place === 'land') expect(LAND_SCREENS.some((id) => id === core.screen().id), `${window}: ${core.screen().id}`).toBe(true);
  return core;
}
/** Where the focus stands before a fresh press of a key on a page at a place, and after it. */
function pressed(window: string, place: Place, code: string): { from: string | null; to: string | null } {
  const core = at(window, place);
  const focus = new Focus();
  const from = focus.on(core.screen(), composed(core).controls);
  const intent = keyIntent(code, 'page', false, core.bindings());
  if (intent !== null) takeIntent(core, focus, composed(core).controls, intent);
  return { from, to: focus.on(core.screen(), composed(core).controls) };
}

describe('the World Map: W, A, S and D move the stops as the arrows do (GAME-PLAN-settings.md l.292)', () => {
  for (const window of WINDOWS) {
    for (const place of ['map', 'land'] as const) {
      it(`${window}, ${place}: some arrow moves the focus (the control)`, { timeout: MAP_KEYS_MS }, () => {
        const moved = MOVE_ROWS.map((row) => pressed(window, place, keysOf(row).arrow)).filter((p) => p.to !== p.from);
        expect(moved.length, `${window} ${place}: the arrows that move the focus`).toBeGreaterThan([].length);
      });

      it(`${window}, ${place}: the first key of each Move row brings the focus where its arrow brings it`, { timeout: MAP_KEYS_MS }, () => {
        const off: string[] = [];
        for (const row of MOVE_ROWS) {
          const { letter, arrow } = keysOf(row);
          const byArrow = pressed(window, place, arrow), byLetter = pressed(window, place, letter);
          if (byLetter.to !== byArrow.to) off.push(`${row}: ${arrow} brings ${byArrow.from} to ${byArrow.to}, ${letter} to ${byLetter.to}`);
        }
        expect(off, `${window} ${place}: the letters that do not move as their arrows`).toEqual([]);
      });
    }

    it(`${window}, Main: the first keys of the Move rows move nothing (l.291 names the arrows and Tab)`, { timeout: MAP_KEYS_MS }, () => {
      for (const row of MOVE_ROWS) {
        const p = pressed(window, 'main', keysOf(row).letter);
        expect(p.to, `${window} Main: ${row}`).toBe(p.from);
      }
    });
  }
});
