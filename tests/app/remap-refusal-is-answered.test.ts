// ROW O3117 (the keeper's list, rev 298: "no failing test"): THE VIEW'S HALF OF THE ANSWER TO A KEY THE PROMPT OF
// REMAP KEYS DOES NOT TAKE. The lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (4), on floor reader 7's fault
// 39, as his file keeps its words (tests/app/remap-refuses-a-key-not-taken.test.ts, on a head that is not main):
// "A KEY THE PROMPT DOES NOT TAKE IS NOT MET WITH SILENCE: the prompt stays open and answers at once in a manner
// a player sees ... YOUR HALF: your file hands the view a refusal of its own kind for such a key, behind a
// failing test. THE VIEWS HALF is a row at the keeper for the owner of the Remap view"; and as the keeper's row
// keeps the lead's line to him: "a key the prompt does not take gets a seen answer and the refusal sound, no
// new word". A TEST ALONE: no file of src is touched and no file of another is moved. The row's owner is the
// app's builder by the keeper's pick; his yes was asked in one line at 10:40 AM MT, Dec 11, 2026, and not waited
// on (the lead's fr3h).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On Remap keys he picks a slot; the prompt says "Press any key, or
// Esc to cancel". He presses Shift, CapsLock or the minus. Nothing sounds and nothing on the screen moves: he
// cannot tell a key that was heard and is no slot's from a key that was never heard.
//
// WHY, by reading. On main 567ee9a4 src/app/inputs/intents.ts names no intent `refused` and the keys' file
// gives none (src/app/inputs/keyboard.ts, `keyIntent`, the ground `listen`: null for a key with no cap word).
// On the app's builder's head 7590b63a (agent/screens-t64-slot), over floor reader 7's keys' half 0c9d1397, the
// keys' file gives `{ kind: 'refused' }` and `takeIntent` drops it at its `default: return 'none'`: no sound is
// asked and no view is changed. So the intent is given here AS SUCH, by a cast, that the file may be compiled
// and run on both: the keys' half is held by floor reader 7's file and is not asked here.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, a keyboard attached, the Title's
// gear, the Controls group, the row REMAP KEYS, the first slot of the first row of the list pressed, so that
// the prompt listens; then the intent `refused` handed to `takeIntent` as the page hands every intent:
//   1. GREEN TODAY, kept: the prompt still listens on its slot, the view stands, and no key of the list moved;
//      and after the refusal a key a slot takes is still the slot's.
//   2. THE REFUSAL SOUND: every cue of the signal `app.press` `locked` (src/app/sound-signals.ts, `PRESS.locked`;
//      game-plan/SOUND.md U017, "Locked or disabled control pressed": the sound a refused press has today) is
//      counted once more by the core (`soundCounts`).
//      PICK, MARKED: "the refusal sound" is read as that signal, the one refusal sound the app sends. UNDO: the
//      signal named in `REFUSAL` changed to the owner's.
//   3. A SEEN ANSWER: what the core says of the screen is not what it said before the refusal: its view
//      (`core.view()`) or its composed picture (tests/app/helpers.ts, `composed`) differs.
//      PICK, MARKED: the ruling names no manner ("in a manner a player sees", "no new word"), so no manner is
//      asked here: any change of the view or of the picture passes. An answer drawn by the page alone
//      (src/app/game.ts), which the core does not say, is NOT SEEN by this file: if the owner builds it so, this
//      third case is his to change or to strike. UNDO: the case out.
// NOT HELD HERE: which keys are refused (floor reader 7's file); the page's own reading of a key; the
// controller's prompt and a button it does not take (src/app/inputs/gamepad.ts gives no refusal on either
// head, by reading); how long the answer stays; the sound as heard.
//
// Typed here: the names of the controls and of the screens, and the names the sound's own files give.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { cuesOf } from '../../src/sound/pairing';
import { SoundSession } from '../../src/sound/session';
import type { Signal } from '../../src/sound/triggers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

/** The time one case may take, in ms: it makes a core and walks four screens (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
/** The refusal as the keys' half hands it on (0c9d1397, src/app/inputs/intents.ts l.63 there); main names no such kind, hence the cast. */
const REFUSED = { kind: 'refused' } as unknown as Intent;
/** The refusal sound: the signal a press refused sends today (src/app/sound-signals.ts, `PRESS.locked`). */
const REFUSAL: Signal = { trigger: 'app.press', key: 'locked' };

const view = (core: Core): RemapView => core.view() as RemapView;
/** What the core says of the screen, as words: its view and its composed picture. */
const said = (core: Core): { view: string; picture: string } => ({ view: JSON.stringify(core.view()), picture: JSON.stringify(composed(core)) });
/** A letter no cap of the list bears, found and not typed. */
function freeLetter(keys: Keys): string {
  const taken = new Set(Object.values(keys).flat());
  const free = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  if (free === undefined) throw new Error('every letter is on a cap of the list');
  return free;
}

interface Sitting {
  core: Core;
  focus: Focus;
  own: Keys;
  action: string;
  slot: number;
  before: { view: string; picture: string; again: string; counts: Record<string, number> };
  after: { view: string; picture: string; counts: Record<string, number> };
}

/** The prompt listening on the first slot of the first row, and the refusal handed to it. */
function refusedAt(window: string): Sitting {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  expect(core.screen().id, `${window}: a first launch stands on the Title`).toBe('title');
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.act(ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, window).toBe(REMAP);
  const own = keysOn(layoutFile(REMAP, core.screen().moment!, core.layout().family).elements);
  const action = Object.keys(own)[0]!;
  const slot = 0;
  expect(core.act(slotControl(action, slot)), `${window}: the slot ${slot} of the row ${action}`).toBe('screen');
  expect(view(core).listening, `${window}: the prompt listens`).toEqual({ action, slot });
  const focus = new Focus();
  focus.on(core.screen(), composed(core).controls);
  const first = said(core);
  const before = { ...first, again: said(core).picture, counts: core.soundCounts() };
  takeIntent(core, focus, composed(core).controls, REFUSED);
  const after = { ...said(core), counts: core.soundCounts() };
  return { core, focus, own, action, slot, before, after };
}

describe('O3117: a key the prompt of Remap keys does not take is answered by the view', () => {
  it('the refusal sound is a sound the session counts (a control of this file)', () => {
    const cues = cuesOf(REFUSAL);
    console.log(`O3117: the cues of ${REFUSAL.trigger} ${REFUSAL.key}: ${cues.join(', ')}`);
    expect(cues.length, 'the signal asks for a cue').toBeGreaterThan(0);
    const session = new SoundSession();
    session.signal(REFUSAL);
    for (const cue of cues) expect(session.counts()[cue], cue).toBe(1);
  }, TEST_MS);

  for (const window of WINDOWS) {
    it(`${window}: after the refusal the prompt still listens on its slot, the view stands and no key moved; a key a slot takes is still the slot's`, () => {
      const { core, focus, own, action, slot, before } = refusedAt(window);
      expect(before.again, `${window}: the picture told twice with nothing between is one picture`).toBe(before.picture);
      // The count is a live one: the presses that led here were counted by the same core.
      console.log(`O3117 ${window}: counted before the refusal: ${JSON.stringify(before.counts)}`);
      expect(Object.keys(before.counts).length, `${window}: the cues the core counted on the way to the prompt`).toBeGreaterThan(0);
      expect(core.screen().id, window).toBe(REMAP);
      expect(view(core).listening, `${window}: the prompt stays open`).toEqual({ action, slot });
      for (const [row, caps] of Object.entries(own)) expect(view(core).keys.keyboard?.[row] ?? caps, `${window}: the row ${row}`).toEqual(caps);
      const letter = freeLetter(own);
      expect(takeIntent(core, focus, composed(core).controls, { kind: 'heard', key: letter }), `${window}: ${letter} after the refusal`).toBe('screen');
      expect(view(core).listening, `${window}: the prompt is closed by the key taken`).toBeNull();
      expect(view(core).keys.keyboard?.[action]?.[slot], `${window}: the slot bears ${letter}`).toBe(letter);
    }, TEST_MS);

    it(`${window}: the refusal sounds: each cue of the refused press is counted once more`, () => {
      const { before, after } = refusedAt(window);
      const cues = cuesOf(REFUSAL);
      const rose = cues.map((cue) => `${cue} ${before.counts[cue] ?? 0} -> ${after.counts[cue] ?? 0}`);
      console.log(`O3117 ${window}: ${rose.join('; ')}`);
      for (const cue of cues) expect(after.counts[cue] ?? 0, `${window}: the cue ${cue} (${rose.join('; ')})`).toBe((before.counts[cue] ?? 0) + 1);
    }, TEST_MS);

    it(`${window}: the refusal is seen: the view or the composed picture is not what it was`, () => {
      const { before, after } = refusedAt(window);
      const changed = [after.view !== before.view ? 'the view' : null, after.picture !== before.picture ? 'the picture' : null].filter((what) => what !== null);
      console.log(`O3117 ${window}: changed by the refusal: ${changed.length === 0 ? 'nothing' : changed.join(' and ')}`);
      expect(changed, `${window}: what the refusal changed of the view and the picture`).not.toEqual([]);
    }, TEST_MS);
  }
});
