// ESC STAYS THE BACK OF THE RIDE WHEN THE PLAYER TAKES IT OUT OF PAUSE'S ROW, AND IS HANDED TO NO OTHER ROW
// (floor reader 7's fault 44 of Dec 11, 2026, met on the walk of Remap keys by the slot that shows `Esc`).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. In Remap keys the first slot of Pause shows `Esc`. He selects it
// and presses another key.
//   1. A key no row holds: from then on Esc does nothing on a ride. The ride does not pause on the key every
//      game pauses on, and the phone's Back and the controller's `B` still pause it.
//   2. A key another row holds (R of Reroll, G of Open Settings, W of Move up): the two swap, and that row now
//      shows `Esc`. Esc never plays Reroll on the hand nor opens the Settings on a page: it is Back there, so
//      the row is left with a cap that plays nothing and with no key at all. On Move up Esc does steer: the
//      rider goes up for as long as Esc is held, and the ride does not pause.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md I4 (l.147): "Escape, controller B, the visible Back arrow and
// Android Back use the same route below", and the table under it: "Run HUD | Live ride | Opens Pause and
// saves"; "Pause | Same live ride | Resumes". game-plan/GAME-PLAN-settings.md l.259 (Back: `Esc`), l.280 (Run
// HUD, Pause: "`Esc` or `P`"), l.307 ("Assigning a key already used in the same screen context swaps the two
// bindings ... rather than leaving an action unbound"), l.309 ("Fixed safety bindings: `Esc` always cancels
// key-capture mode and backs out of non-locked modals"). The lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT,
// (3): "NEVER the key of a slot: Esc, Enter and the Enter of the number pad (fixed, l.309)"; his ruling fr7u of
// Dec 11, 2026, 12:06 AM MT: "Back is Esc, B and Circle".
//
// WHY, by reading. src/app/inputs/keyboard.ts `bound` swaps the key the slot held with the row that holds the
// key heard, and the key Pause's first slot holds is Esc: the prompt never hears Esc, and the swap hands it
// all the same. `keyIntent` says Pause for a key of Pause's row and Back for Esc, and on a ride the taker
// (src/app/inputs/intents.ts) opens the Pause for Pause's word and for the phone's Back alone (`pauses`).
//
// WHAT IS HELD, under Node, on every window:
//   A. THE CONTROL, green before and after: with nothing set, Esc pauses the ride and Esc takes it up again.
//   B. Pause's first slot set on a key no row holds: that key pauses the ride; ESC PAUSES IT TOO, and Esc on
//      the Pause takes the ride up again.
//   C. Pause's first slot set on the key of another row, for a row of each ground (a Move row, a tool of the
//      hand, Open Settings):
//      1. no row is left with a cap that does not play it: every key a row holds after the set steers (a
//         Move row), or says that row's own word on the ground the row is read on;
//      2. Esc steers no rider;
//      3. Esc pauses the ride, as in B.
// UNDER THE LEAD'S RULING fr7zh of Dec 11, 2026, 8:07 AM MT ("THE RULING IS (c) ... the cap of Esc in the row
// of Pause is the fixed binding shown, not a slot a player sets. Selecting it opens no prompt and no key takes
// its place"; the view's half, the app builder's: tests/app/pause-esc-cap-is-no-slot.test.ts): where the cap
// of Esc opens no prompt, nothing is set, and B and C hold what is left of them: the row keeps Esc, no row is
// left with a cap that does not play it, Esc steers no rider and Esc pauses the ride. As first written this
// file asked for the prompt, and would have been red under (c).
// NOT HELD HERE: what the row that held the key shows after the set (an empty slot today, the keys' file's
// working pick until (c) stands); the caps of the view; a controller, whose `B` is in no slot (l.309).
// No key of the game is typed: the rows are the keys' file's own names of them. What is typed is the
// keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { KeySteer, ROW, capCode, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { slotControl } from '../../src/ui/binders/remap_keys';
import { RIDE, screens as titleScreens } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files, opens a few pages of the menus and steps a ride a few times on one window. */
const PAGES_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const ESCAPE = 'Escape';
const LISTEN: KeyGround = 'listen';
const TITLE = titleScreens[[].length]!;
const OWN = ownKeys();
/** The slot of Pause that holds Esc with nothing set. */
const ESC_SLOT = OWN[ROW.pause]!.indexOf(codeCap(ESCAPE)!);
/** A letter no row holds. */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => `Key${letter}`).find((code) => codeCap(code) !== null && !Object.values(OWN).flat().includes(codeCap(code)))!;
/** The Move rows, by the keys' file's own steering: the rows whose key steers on a ride. */
const MOVES = Object.keys(OWN).filter((action) => new KeySteer().press(FREE, { keyboard: { ...OWN, [action]: [codeCap(FREE)] } }));
const first = (action: string): string => capCode(OWN[action]!.find((cap) => cap !== null)!)!;
/** A row of each ground beside Pause, with the ground it is read on: a Move row (the ride), a tool of the hand, Open Settings (the pages). */
const OTHERS: readonly { action: string; ground: KeyGround }[] = [
  { action: MOVES[[].length]!, ground: 'ride' },
  { action: ROW.reroll, ground: 'hand' },
  { action: ROW.openSettings, ground: 'page' },
];
/** The word a row says on its ground with nothing set: what its own key says there. */
const ownWord = (action: string, ground: KeyGround): string | undefined => keyIntent(first(action), ground)?.kind;

/**
 * A page whose player selected Pause's cap of Esc in Remap keys and pressed a key, as a player does it, and
 * went back to the Title; with no key, nothing is done. `set`: the prompt opened and took the key (false
 * under the lead's ruling fr7zh (c), where the cap is no slot).
 */
function page(window: string, code: string | null): { core: Core; set: boolean } {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  expect(core.screen().id, `${window}: the first screen`).toBe(TITLE);
  if (code === null) return { core, set: false };
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  const cap = slotControl(ROW.pause, ESC_SLOT);
  if (composed(core).controls.some((c) => c.id === cap && c.enabled)) core.act(cap);
  const set = listens(core);
  if (set) takeIntent(core, new Focus(), composed(core).controls, keyIntent(code, LISTEN)!);
  expect(listens(core), `${window}: the prompt after ${code}`).toBe(false);
  expect((core.bindings().keyboard ?? OWN)[ROW.pause]![ESC_SLOT], `${window}: Pause's slot after ${code} (the prompt ${set ? 'opened' : 'did not open'})`).toBe(codeCap(set ? code : ESCAPE));
  // Back out of the Settings to the Title: as many Backs as the road is deep, and no more than the screens passed.
  for (const _ of [REMAP, SETTINGS, TITLE]) if (core.screen().id !== TITLE) core.act(BACK);
  expect(core.screen().id, `${window}: back on the Title`).toBe(TITLE);
  return { core, set };
}
/** Onto a ride from the Title, a step in. */
function rides(core: Core, at: string): void {
  expect(core.act(RIDE), `${at}: RIDE`).not.toBe('none');
  expect(core.step(), `${at}: the loop steps`).toBe(true);
  expect(live(core), `${at}: the ride is live`).toBe(true);
}
const live = (core: Core): boolean => core.state() !== null && LIVE_SCREENS.includes(core.screen().id) && core.state()!.run.pause === null;
/** A fresh press of a key as the page takes it (src/app/game.ts `ground`, on the screens this file stands on: a live ride or a page), and one step of the loop after it. */
function press(core: Core, code: string): void {
  const intent = keyIntent(code, live(core) ? 'ride' : 'page', false, core.bindings());
  if (intent !== null) takeIntent(core, new Focus(), composed(core).controls, intent);
  core.step();
}
/** The ride is paused by this key, and taken up again by Esc. */
function pausesAndResumes(core: Core, code: string, at: string): void {
  press(core, code);
  expect(live(core), `${at}: after ${code} the ride is still live: it did not pause`).toBe(false);
  expect(core.state()!.run.pause, `${at}: after ${code} the ride is paused`).not.toBeNull();
  press(core, ESCAPE);
  expect(live(core), `${at}: after Esc on the Pause the ride goes on`).toBe(true);
}

describe('Esc stays the Back of the ride when it is taken out of Pause\'s row, and is handed to no other row', () => {
  it('the rows are found: Pause holds Esc in a slot, a letter is free, and a row of each ground holds a key', () => {
    expect(ESC_SLOT, 'the slot of Pause that holds Esc').toBeGreaterThanOrEqual([].length);
    expect(FREE, 'a letter no row holds').toBeDefined();
    expect(MOVES.length, 'the Move rows').toBeGreaterThan([].length);
    for (const { action, ground } of OTHERS) expect(ownWord(action, ground) ?? (new KeySteer().press(first(action)) ? 'steers' : undefined), `${action} on ${ground} with nothing set`).toBeDefined();
  });

  for (const window of WINDOWS) {
    it(`${window}: THE CONTROL: with nothing set, Esc pauses the ride and Esc takes it up again`, { timeout: PAGES_MS }, () => {
      const { core } = page(window, null);
      rides(core, window);
      pausesAndResumes(core, ESCAPE, `${window}, nothing set`);
    });

    it(`${window}: Pause's slot of Esc set on a key no row holds: that key pauses the ride, and Esc pauses it too`, { timeout: PAGES_MS }, () => {
      const { core, set } = page(window, FREE);
      const at = `${window}, Pause on ${codeCap(FREE)}`;
      rides(core, at);
      if (set) pausesAndResumes(core, FREE, at);
      pausesAndResumes(core, ESCAPE, at);
    });

    for (const { action, ground } of OTHERS) {
      const code = first(action);
      it(`${window}: Pause's slot of Esc set on ${codeCap(code)} of ${action}: no row is left with a cap that does not play it, Esc steers no rider, and Esc pauses the ride`, { timeout: PAGES_MS }, () => {
        const { core, set } = page(window, code);
        const at = `${window}, Pause on ${codeCap(code)} of ${action}`;
        const bindings = core.bindings();
        const caps = (bindings.keyboard?.[action] ?? OWN[action]!).filter((cap): cap is string => cap !== null);
        const dead = caps.filter((cap) => (ground === 'ride' ? !new KeySteer().press(capCode(cap)!, bindings) : keyIntent(capCode(cap)!, ground, false, bindings)?.kind !== ownWord(action, ground)));
        expect(dead, `${at}: the caps of ${action} (${JSON.stringify(caps)}) that do not play it on ${ground}`).toEqual([]);
        expect(new KeySteer().press(ESCAPE, bindings), `${at}: Esc steers the rider`).toBe(false);
        rides(core, at);
        if (set) pausesAndResumes(core, code, at);
        pausesAndResumes(core, ESCAPE, at);
      });
    }
  }
});
