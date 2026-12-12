// ROW O470 OF THE KEEPER'S LIST, ITS CLAUSE (6) ALONE, THE DOOR (work/OWED.md rev 304; the app's builder's):
// the door PACKS on the Main THE APP OPENS, with `packs` on.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. In a build that sells packs, a player on Main finds the three
// doors STORE, STABLE and CODEX and no door PACKS: the one fixed door of the pack pages is not there, so the
// list of the packs, a pack's page and all they sell cannot be reached from the game.
//
// THE PLAN. game-plan/PACKS.md section 3: "One fixed door, on Main, worded `PACKS` (P2C-184 c)."; "It is the
// fourth `dock` door, after `STORE`, `STABLE` and `CODEX`, which keep their places."; "With `packs` off the
// door is not drawn and Main is as in the showcase."
//
// WHAT STANDS ON MAIN 567ee9a4 (READ by me, Dec 11, 2026): the seam declares `door`
// (src/app/doorways/pack-pages.ts) and src/packs/pages.ts makes it; of the pages the core calls `runStarts`,
// `runEnds` and `takeNotices` alone (src/app/core.ts), and no file of src outside src/packs calls `door`.
// tests/packs/states.test.ts (`packs_door_is_plain`) holds the door's look on the carried file of Main; no
// test opens the Main of the app with the pages behind the core and asks for the door.
//
// WHAT THIS FILE HOLDS, by the owner's yes of 5:56 PM MT, Dec 11, 2026 (the app's builder's): the real pack
// pages on the test adapter's store behind the real core, as tests/app/pack-notice-on-menus.test.ts wires
// them, the Main the core goes to from the results of a ride that ended, and the screen read as the page
// composes it (tests/app/helpers.ts `composed`). Asked in the four windows: the door's control stands once
// and its words stand once. The control of the file: with no pages handed to the core (`packs` off) neither
// stands, on the same Main, and the door STORE stands on it in both.
// A RED, written before its cure: on 567ee9a4 the four of `packs on` fail (no control and no words of the door).
// NOT ASKED: the door's place among the docks, its plate, its icon, that it is never the first focus, the
// second tab, the press and the list as a screen of the app. The seam's own tests hold the look
// (tests/packs/states.test.ts) until the door stands in the app.
//
// THE PICKS OF THIS TEST (mine; the owner may turn each):
// PICK 1: what stands on the screen is read by tests/app/helpers.ts `composed`, the core's view through the
//   screen's binder and the composer. A door laid by the page over the core (src/app/game.ts) and not through
//   the core's view is not seen by this file.
// PICK 2: Main is reached by one road alone, a new save's first ride to its Defeat and MAIN MENU on its
//   results (tests/app/pack-notice-on-menus.test.ts, `toFirstMenuScreen`). The door is fixed (section 3), so
//   one road is asked; Main from the Title of a kept save is not walked here.
//
// No number of the game is typed here: the windows are config/showcase.json's, the words are the text table's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { PackPages } from '../../src/app/doorways/pack-pages';
import { words } from '../../src/ui/words';
import { HERE, SHAPES, launched } from '../packs/helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, toDefeat, windowOf } from './helpers';

/** The limit of every test of this file, by its name: each rides one ride of the real loop to its Defeat. */
const TEST_MS = RIDES_LOOP_MS;
/** The four windows by their names in config/showcase.json. */
const WINDOWS = SHAPES.map((shape) => shape.window);
/** Main, by its id among the screens. */
const MAIN = 'main_menu';
/** The press that begins a new save's first ride, and the press that leaves a ride's results for the menus. */
const [RIDE, TO_MENUS] = ['menu.title.ride', 'run.result.main_menu'] as const;
/** The first of Main's dock doors, which stands in every build (PACKS.md section 3: "`STORE`, `STABLE` and `CODEX`, which keep their places"). */
const STORE_DOOR = 'menu.main.store';

/** The Main the core goes to from the results of a new save's first ride, ended in Defeat. */
function onMain(window: string, pages?: PackPages): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, ...(pages === undefined ? {} : { packs: pages }) });
  core.openScreen('title', 'first_ride');
  expect(core.act(RIDE)).toBeTruthy();
  core.step();
  expect(core.state()).not.toBeNull();
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  core.act(TO_MENUS);
  expect(core.state()).toBeNull();
  expect(core.screen().id).toBe(MAIN);
  return core;
}
/** How many controls of the screen carry the id, and how many of its words are that id's words. */
const shown = (core: Core, id: string): { controls: number; words: number } => {
  const now = composed(core);
  return {
    controls: now.controls.filter((c) => c.id === id).length,
    words: now.items.filter((item) => item.kind === 'text' && item.text === words(id)).length,
  };
};

describe('O470 (6): the door PACKS on the Main the app opens (game-plan/PACKS.md section 3)', () => {
  it('the control: the door the pages give has words of its own in the text table', async () => {
    const door = (await launched()).pages.door(HERE);
    expect(door.enabled).toBe(true);
    expect(words(door.textKey)).not.toBe('');
    expect(words(door.textKey)).not.toBe(door.textKey);
    expect(words(door.textKey)).not.toBe(words(STORE_DOOR));
  }, TEST_MS);

  for (const window of WINDOWS) {
    it(`${window}, packs off: Main shows the door STORE and no door PACKS ("With \`packs\` off the door is not drawn")`, async () => {
      const door = (await launched()).pages.door(HERE);
      const core = onMain(window);
      expect(shown(core, STORE_DOOR)).toEqual({ controls: 1, words: 1 });
      expect(shown(core, door.textKey)).toEqual({ controls: 0, words: 0 });
    }, TEST_MS);

    it(`${window}, packs on: Main shows the door PACKS once, a control with its words, beside the door STORE ("the fourth \`dock\` door")`, async () => {
      const p = await launched();
      const pages = p.pages;
      const door = pages.door(HERE);
      const core = onMain(window, pages);
      expect(shown(core, STORE_DOOR)).toEqual({ controls: 1, words: 1 });
      expect(shown(core, door.textKey)).toEqual({ controls: 1, words: 1 });
    }, TEST_MS);
  }
});
