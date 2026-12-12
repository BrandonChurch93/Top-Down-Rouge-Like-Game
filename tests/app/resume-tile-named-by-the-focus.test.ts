// THE RESUME PANEL OF THE SIDEWAYS PHONE NAMES NO TILE BY THE FOCUS (floor reader 7, a walk of the panel by
// the keys and by the controller, Dec 11, 2026).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a phone held sideways, with a keyboard or a controller, he
// opens the Resume panel of a saved ride. No name is drawn under the tiles of his weapons and relics there.
// He steps the ring onto a tile: nothing more is said; what the tile holds he learns only by pressing
// Confirm on it. The name so shown then stays over that tile while the ring walks on to RESUME.
//
// THE RULE. game-plan/SCREENS-menus.md l.545, of the Resume panel: "on the sideways phone no name is drawn
// under a tile: a tap on a tile, or the focus on it, shows its name in the `tooltip` part; LR500".
// game-plan/LEAD-RULINGS.md LR243 (3), of the `tooltip` part: "with a mouse it also shows on hover; with a
// controller, on focus". The lead's ruling of Dec 11, 6:05 PM MT (his fr7r6 (c), on Main's lock tip, the
// row O3232): "the ring of the keys is read as the controller's ... the tip opens on focus and closes when
// the focus leaves". That it holds on this panel as on Main is this reader's reading of l.545; the lead's
// to say.
//
// WHY, by reading (the app's line 9fa3fcf9): the name is the view's `named` (src/ui/binders/resume_panel.ts,
// `press`: a tile pressed names itself, any other press un-names it), and a step of the focus is no press
// (src/app/inputs/intents.ts: a `focus` intent moves the ring alone).
//
// WHAT IS HELD HERE, under Node, with no page, on each window whose panel has a tile to stand on (the
// sideways phone alone: the other shapes write the names under the tiles), by a keyboard alone and by a
// controller alone: the ring on a tile, the panel is in its moment of a tile's name and says more than it
// did; the ring gone on to RESUME, the panel stands and says what it said as it opened, after a Confirm on
// the tile too (today Confirm on the tile names it, MEASURED; what it does on a tile already named by the
// ring is the owner's to pick and is not held).
// NOT HELD HERE: the Text sizes 125 and 150; a ride saved in a boss fight (`boss_note`: the lists composed
// no plate there); which name is drawn (tests/ui/binders/resume_panel.test.ts of main holds it); touch (a
// tap names the tile, and the next tap un-names it: MEASURED in a walk, SOUND).
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME, TILE_NAME, screens as PANEL_SCREENS } from '../../src/ui/binders/resume_panel';
import { layoutMoments } from '../../src/ui/layouts';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed } from './helpers';
import { CELLS } from './pause-page';
import { savedPage } from './saved-page';

/** The limit of a test of this file: it rides to a Pause, saves and leaves, and opens the panel. */
const TEST_MS = RIDES_LOOP_MS;
const [PANEL] = PANEL_SCREENS;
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
  /** Whether this window's panel holds the moment of a tile's name. */
  const plated = layoutMoments(page.core.layout().family).includes(`${PANEL}/${TILE_NAME}`);
  return { at, page, words, moment, tiles, plated };
}

describe('the Resume panel of the sideways phone names the tile the ring stands on', () => {
  let stood = 0;
  for (const { window, device } of CELLS) {
    it(`${window}, ${device}: the ring on a tile: its name is shown; the ring gone on to RESUME: it is not`, async () => {
      const { at, page, words, moment, tiles, plated } = await panel(window, device);
      if (tiles.length === 0) {
        // The names stand written under the tiles (the computer, the iPad, the upright phone): no tile takes the ring.
        expect(plated, `${at}: no moment of a tile's name where no tile takes the ring`).toBe(false);
        return;
      }
      stood += 1;
      expect(plated, `${at}: the family holds the moment of a tile's name`).toBe(true);
      const [opened, opening] = [moment(), words()];
      expect(opened, `${at}: no tile is named as the panel opens`).not.toBe(TILE_NAME);
      for (const tile of tiles) {
        await page.to(tile);
        console.log(`resume-tile-named-by-the-focus: ${at}: the ring on ${tile}: the moment ${moment()}`);
        expect(moment(), `${at}: the ring on ${tile}: the moment of its name`).toBe(TILE_NAME);
        expect(words(), `${at}: the ring on ${tile}: the panel says more than it did`).not.toEqual(opening);
        await page.to(RESUME);
        expect(moment(), `${at}: the ring gone from ${tile} to RESUME`).toBe(opened);
        expect(words(), `${at}: the panel as it opened`).toEqual(opening);
      }
    }, TEST_MS);

    it(`${window}, ${device}: a name shown by Confirm on a tile leaves with the ring`, async () => {
      const { at, page, words, moment, tiles } = await panel(window, device);
      if (tiles.length === 0) return;
      const [opened, opening] = [moment(), words()];
      const [tile] = tiles;
      await page.to(tile!);
      await page.confirm();
      // What Confirm does on a tile the ring already names is the owner's to pick: nothing of it is held here.
      const pressed = moment();
      expect(page.picture(), `${at}: the ring stays on ${tile}`).toBe(tile);
      await page.to(RESUME);
      console.log(`resume-tile-named-by-the-focus: ${at}: Confirm on ${tile}: the moment ${pressed}; the ring to RESUME: the moment ${moment()}`);
      expect(moment(), `${at}: the name of ${tile} after the ring left it`).toBe(opened);
      expect(words(), `${at}: the panel as it opened`).toEqual(opening);
    }, TEST_MS);
  }

  it('one window at least has a tile for the ring to stand on', () => {
    expect(stood).toBeGreaterThan(0);
  });
});
