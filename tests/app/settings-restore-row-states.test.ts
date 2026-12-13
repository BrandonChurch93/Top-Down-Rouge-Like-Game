// ROWS O65 AND O470 (2) OF THE KEEPER'S LIST, THE ROW THROUGH ITS OWN STATES (the app's builder's files; written
// by the cards' builder on the owner's reading of Dec 12, 2026, 2:04 PM MT, of the head
// 87e9b6ad0d747d00ea74ea1ab5ec5e13994834ff: "BETWEEN THE ROW'S OWN STATES THE ROW LEAVES THE PICTURE", asked to
// be measured "under Node (the keys alone: the focus on the row, Confirm, then the row and the focus at each
// picture until the answer stands)").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys in a build that sells packs. He brings the
// focus to RESTORE PURCHASES in Settings and presses Confirm: the row is gone from the list at the next picture,
// the rows under it jump up, and his focus is thrown to another control; the row comes back dimmed, goes again
// when the store has answered, and comes back once more.
//
// THE PLAN. game-plan/PACKS.md l.184: "While a restore runs, the row is dimmed and takes no second press.";
// l.183: "The Settings row's answer stands in the tooltip over the button". A row that is dimmed, and a row
// with its answer over it, is a row that is drawn.
//
// WHY (src/app/core.ts `rowStands`, on 87e9b6ad). The pack pages give the Save group with the row by a Promise,
// a file for each state of the row (src/app/doorways/pack-pages.ts `settingsLayout`). The core names its asking
// by the row's state, so the press and the store's answer each make a new asking, and until that file has come
// the carried group stands, which holds no row.
// THE OWNER'S WORD FOR THE CURE: "the file last come stays laid while the next of the SAME group is on its way,
// its row taking no press in the gap".
//
// WHAT THIS FILE HOLDS, on the keyboard alone, in the four windows: the real pack pages on the test adapter's
// store behind the real core (tests/app/settings-restore-row.test.ts), the focus told at each picture as the
// page tells it (tests/app/settings-back-returns-to-row.test.ts). A picture is taken at once after Confirm,
// after each thing waited for (the pages' file, the store's answer), and at the end: at every one of them the
// row is drawn once; at the picture after Confirm the focus has not left the row; a press on the row in a gap
// runs no second restore; at the end the answer stands and the row takes a press again.
// NOT ASKED: where the focus goes when the dimmed row has come (the focus's own rule for a control that takes
// no press, src/app/inputs/intents.ts), the controller, the row's place and plate, the page's own picture.
//
// No number of the game is typed here: the windows are config/showcase.json's, the words are the text table's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { RESTORE_ROW_TEXT } from '../../src/packs/pages';
import { words } from '../../src/ui/words';
import { HERE, SHAPES, launched } from '../packs/helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, windowOf } from './helpers';

/** The limit of every test of this file, by its name: it opens a core and rides no loop longer than the least of a loop. */
const TEST_MS = RIDES_LOOP_MS;
/** The four windows by their names in config/showcase.json. */
const WINDOWS = SHAPES.map((shape) => shape.window);
/** The Save group's own Export, by which the group is known (tests/app/settings-save-moments.test.ts). */
const EXPORT = 'menu.settings.export';
const ENTER = 'Enter', DOWN = 'ArrowDown';

/** The Settings with the group that holds Export open, reached from the gear of the screen that stands. */
function openSave(core: Core): void {
  expect(core.act(SETTINGS)).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
}

/** A page on the Save group of the Settings with the pack pages behind the core, played by the keyboard alone. */
async function page(window: string) {
  const p = await launched();
  const core = createCore({ window: windowOf(window), seed: SEED, packs: p.pages });
  core.setAttached({ keyboard: true, controller: false });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen (src/app/game.ts), and what stands of the row is read. */
  const picture = (): { focus: string | null; controls: number; words: number } => {
    const now = composed(core);
    return {
      focus: focus.on(core.screen(), now.controls),
      controls: now.controls.filter((c) => c.id === RESTORE_ROW_TEXT).length,
      words: now.items.filter((item) => item.kind === 'text' && item.text === words(RESTORE_ROW_TEXT)).length,
    };
  };
  const key = (code: string): void => {
    picture();
    const intent = keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings());
    if (intent !== null) takeIntent(core, focus, controls(), intent);
  };
  openSave(core);
  await core.packsReady();
  // The focus brought to the row by steps, as many at most as the screen has controls.
  for (let step = controls().length; step > 0 && picture().focus !== RESTORE_ROW_TEXT; step -= 1) key(DOWN);
  expect(picture(), `${window}: the focus comes to the row by steps`).toEqual({ focus: RESTORE_ROW_TEXT, controls: 1, words: 1 });
  return { p, core, picture, key };
}

describe('O65, O470 (2): the row RESTORE PURCHASES stays drawn through its own states (game-plan/PACKS.md l.183, l.184)', () => {
  for (const window of WINDOWS) {
    it(`${window}, by the keys: from Confirm on the row to its answer the row is drawn at every picture, and the focus is not thrown off it by the press`, async () => {
      const { p, core, picture, key } = await page(window);
      expect(p.pages.restoreRow(HERE)).toEqual({ textKey: RESTORE_ROW_TEXT, dim: false, answer: null });
      key(ENTER);
      // The restore runs (l.184), and the file of the dimmed row is on its way.
      expect(p.pages.restoreRow(HERE).dim, `${window}: Confirm on the row runs the restore`).toBe(true);
      const pressed = picture();
      expect({ controls: pressed.controls, words: pressed.words }, `${window}: the picture after Confirm`).toEqual({ controls: 1, words: 1 });
      expect(pressed.focus, `${window}: the focus at the picture after Confirm`).toBe(RESTORE_ROW_TEXT);
      // A press in the gap is not taken (the row is dimmed here too, l.184: this line cannot tell the two apart).
      expect(core.act(RESTORE_ROW_TEXT), `${window}: a press on the row while its next file is on its way`).toBe('none');
      await core.packsReady();
      const waited = picture();
      expect({ controls: waited.controls, words: waited.words }, `${window}: the picture after the file asked for at the press`).toEqual({ controls: 1, words: 1 });
      await p.pages.settled();
      // The store has answered: the row's state is another, and the file of its answer is on its way.
      const answer = p.pages.restoreRow(HERE).answer;
      expect(answer, `${window}: the store's answer`).not.toBeNull();
      const answered = picture();
      expect({ controls: answered.controls, words: answered.words }, `${window}: the picture after the store's answer`).toEqual({ controls: 1, words: 1 });
      // A press in this gap is not taken either, and here the row is not dimmed: it is the gap alone that says no.
      expect(p.pages.restoreRow(HERE).dim, `${window}: the row with its answer is not dimmed`).toBe(false);
      expect(core.act(RESTORE_ROW_TEXT), `${window}: a press on the row while the answer's file is on its way`).toBe('none');
      expect(p.pages.restoreRow(HERE).dim, `${window}: no second restore runs by that press`).toBe(false);
      await core.packsReady();
      const last = picture();
      expect({ controls: last.controls, words: last.words }, `${window}: the picture with the answer's file`).toEqual({ controls: 1, words: 1 });
      // Only one restore ran: the answer is the first one's, and the row takes a press again.
      expect(p.pages.restoreRow(HERE)).toEqual({ textKey: RESTORE_ROW_TEXT, dim: false, answer });
      expect(core.act(RESTORE_ROW_TEXT), `${window}: the row with its answer takes a press`).toBe('screen');
      await p.pages.settled();
    }, TEST_MS);
  }
});
