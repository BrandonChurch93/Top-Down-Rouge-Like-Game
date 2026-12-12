// BACK, WITH A TILE'S NAME OPEN ON THE RESUME PANEL, CLOSES THE WHOLE PANEL (floor reader 7, a walk of the
// panel on the sideways phone, Dec 11, 2026).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a phone held sideways he opens the Resume panel of a saved
// ride and asks a tile of the strip what it holds: the small plate with its name opens over the tile. He
// presses Back (Escape, B, or the phone's own Back) to put the plate away: the whole panel closes and Main
// stands. On Main the same press over a locked door's plate puts the plate away and Main stays (MEASURED in
// a walk: Escape with the tip of the Stable open leaves Main standing, the tip gone).
//
// THE RULE. game-plan/SCREENS-menus.md l.545: on the sideways phone "a tap on a tile, or the focus on it,
// shows its name in the `tooltip` part; LR500". game-plan/LEAD-RULINGS.md LR243 (3), of the `tooltip` part:
// "It closes on the next tap, or by Back, Escape or B (I4: the deepest open detail closes first)".
// game-plan/GAME-PLAN-exact-rules.md I4, l.147: "On a menu press once to close the deepest open detail
// first"; "Escape, controller B, the visible Back arrow and Android Back use the same route".
//
// WHY, by reading (the app's line 9fa3fcf9): the panel's reducer answers Back with nothing
// (src/ui/binders/resume_panel.ts, `press`), so Back goes the way of the screen (src/app/core.ts, `back()`),
// the name open or not. tests/app/discard-prompt-back-cancels.test.ts of main holds the same rule for the
// panel's other detail, the DISCARD RUN confirm.
//
// WHAT IS HELD HERE, under Node, with no page, on each window whose panel has a tile that takes a press (the
// sideways phone alone), by a keyboard alone, by a controller alone, and by the core's own Back (the route
// of the phone's Back): a tile's name open, Back: the panel stands, in the moment it opened in, saying what
// it said as it opened; Back once more: Main stands.
// NOT HELD HERE: where the ring stands after the first Back; the Text sizes 125 and 150; a ride saved in a
// boss fight; how this meets the cure of the row O3247 (the name shown by the focus): the owner's to pick.
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK } from '../../src/app/core';
import { RESUME_CARD, screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { TILE_NAME, screens as PANEL_SCREENS } from '../../src/ui/binders/resume_panel';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed } from './helpers';
import { CELLS } from './pause-page';
import { savedPage } from './saved-page';

/** The limit of a test of this file: it rides to a Pause, saves and leaves, and opens the panel. */
const TEST_MS = RIDES_LOOP_MS;
const [PANEL] = PANEL_SCREENS;
const [MAIN] = MAIN_SCREENS;
/** A tile of the strip that takes a press (src/ui/binders/resume_panel.ts, `press`: the same shape). */
const TILE = /^tile_(weapons|relics)_tile_\d+_\w+$/;

/** The panel of a saved ride, opened from Main by this device alone. */
async function panel(window: string, device: (typeof CELLS)[number]['device']) {
  const at = `${window}, ${device}`;
  const page = await savedPage(window, device, at);
  await page.press(RESUME_CARD);
  expect(page.screen(), `${at}: the Resume panel stands`).toBe(PANEL);
  const words = (): string[] => composed(page.core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  const moment = (): string => page.core.screen().moment!;
  const tiles = composed(page.core).controls.filter((c) => TILE.test(c.id) && c.enabled && c.unseen !== true).map((c) => c.id);
  return { at, page, words, moment, tiles };
}

describe('Back with a tile\'s name open on the Resume panel closes the name, and the panel stands', () => {
  let stood = 0;
  for (const { window, device } of CELLS) {
    it(`${window}, ${device}: a tile's name open, Back: the panel stands; Back again: Main`, async () => {
      const { at, page, words, moment, tiles } = await panel(window, device);
      if (tiles.length === 0) return;
      stood += 1;
      const [opened, opening] = [moment(), words()];
      const [tile] = tiles;
      await page.to(tile!);
      // Today Confirm on the tile opens its name; where the ring alone has opened it, no press is made.
      if (moment() !== TILE_NAME) await page.confirm();
      expect(moment(), `${at}: the name of ${tile} is open`).toBe(TILE_NAME);
      await page.back();
      console.log(`resume-tile-name-closes-first-at-back: ${at}: the name of ${tile} open, Back: ${page.screen()}/${page.core.screen().moment}`);
      expect(page.screen(), `${at}: Back with the name open: the panel stands`).toBe(PANEL);
      expect(moment(), `${at}: the panel in the moment it opened in`).toBe(opened);
      expect(words(), `${at}: the panel as it opened`).toEqual(opening);
      expect(page.core.act(BACK), `${at}: Back again`).toBe('screen');
      expect(page.screen(), `${at}: Back with no name open: Main`).toBe(MAIN);
    }, TEST_MS);

    it(`${window}, ${device}: a tile tapped, the core's own Back (the phone's): the panel stands; Back again: Main`, async () => {
      const { at, page, words, moment, tiles } = await panel(window, device);
      if (tiles.length === 0) return;
      const [opened, opening] = [moment(), words()];
      const [tile] = tiles;
      expect(page.core.act(tile!), `${at}: a tap on ${tile}`).toBe('screen');
      expect(moment(), `${at}: the name of ${tile} is open`).toBe(TILE_NAME);
      expect(page.core.act(BACK), `${at}: Back`).toBe('screen');
      expect(page.screen(), `${at}: Back with the name open: the panel stands`).toBe(PANEL);
      expect(moment(), `${at}: the panel in the moment it opened in`).toBe(opened);
      expect(words(), `${at}: the panel as it opened`).toEqual(opening);
      expect(page.core.act(BACK), `${at}: Back again`).toBe('screen');
      expect(page.screen(), `${at}: Back with no name open: Main`).toBe(MAIN);
    }, TEST_MS);
  }

  it('one window at least has a tile that takes a press', () => {
    expect(stood).toBeGreaterThan(0);
  });
});
