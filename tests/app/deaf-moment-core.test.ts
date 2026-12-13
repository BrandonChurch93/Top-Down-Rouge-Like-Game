import '../ui/fit/limit-loop';
// THE DEAF MOMENT, THROUGH THE CORE (the keeper's row O1365: "A Pause the ride lays on itself under a steering
// thumb: the thumb's next tap opens Settings"; the lead's ruling of Dec 5, 2026, 12:04 AM MT, as the sandbox
// prober states it in work/reports/sandbox_prober.md, point 2, THE THUMB: "a Pause the player did not ask for
// takes no press for a short deaf moment after it opens; the layout stays"; the screens app builder's brief
// of Dec 10, 2026, 5:25 AM MT: "deaf to every finger that was down as it opened and to the first landing in
// the stick's zone after it, and to nothing else (keys, controller, mouse and a tap outside the zone answer
// at once)").
//
// WHAT THE CORE IS ASKED: a finger's landing tells the core its place (`Core.pressed(finger)`); a key, a button
// of the controller and the mouse tell none (`Core.pressed()`), as they do today. The answer false drops the
// landing, as the page drops a press while the drawing context is gone (src/app/game.ts onPointerDown).
// THE BED: the app's own core (tests/app/helpers.ts), a ride on a quiet field, in every window of
// config/showcase.json that is touched; the finger lands at the stick's rest place, by the page's own readers
// (src/app/stick-look.ts `stickRest`, src/app/inputs/touch.ts `stickZoneTop`).
// TURNED (the lead's sa90 of Dec 11, 2026: the moment is bound in time, no longer one press long; its length
// and what ends it are held by tests/app/deaf-moment-timed.test.ts): here the landing heard again comes after
// pictures that outlast the moment, and a key or a tap outside the zone ends nothing.
// HELD: that the moment is deaf to the landing and ENDS (the first red of the row, commit 42bec982
// of the second floor reader, says "NOT HELD HERE: how long the deaf moment is and that it ends"); that
// nothing else is dropped; that the Pause of a page gone out of sight is not deaf (the PICK of
// src/app/deaf-moment.ts); that the player's own Pause stays as it is; that each such Pause has its own moment;
// that the Pause of a window turned on its side is such a Pause too (tests/app/pause-unasked-deaf.test.ts names
// "a Pause by the window's turn" among what it does not hold).
// NOT HELD: the page's own line in src/app/game.ts (a browser's event: the page checks'); the fingers that
// were down as the Pause opened (they press nothing today, by the screen their press was made on: STATED by
// the prober, "the lift presses nothing").
// No number of the game is typed: the frame's length is the rules' own stall length, doubled.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { stickZoneTop } from '../../src/app/inputs/touch';
import { stickRest } from '../../src/app/stick-look';
import { frameStallPauseS } from '../../src/data/index';
import { flagWords } from '../../src/ui/settings-rows';
import { HALVES, RIDES_REAL_LOOP_MS } from './hand-head';
import { composed, makeCore, quietField, SEED, windowOf } from './helpers';

const SWITCH = 'pause_on_focus_loss';
const [ON] = flagWords();
const PAUSE = 'pause', RESUME = 'run.pause.resume';
/** Longer than the stall by the stall itself: the rules ask a frame longer than it (as tests/app/self-pause.test.ts). */
const stall = (): number => frameStallPauseS() + frameStallPauseS();
/** The windows of config/showcase.json a finger steers in. */
const TOUCHED = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => (typeof entry === 'object' && entry !== null && windowOf(name).touch ? [name] : []));

interface Place { x: number; y: number }
/**
 * A finger's landing told to the core with its place: true where the press is taken. The core's own word once
 * the cure's lines are laid in src/app/core.ts (`pressed(finger?)`); on a core without them the place is not
 * read, and the test is red. The widening falls with those lines.
 */
const lands = (core: Core, at: Place): boolean => (core as Core & { pressed(finger?: Place): boolean }).pressed(at);
/** A press that is no finger's: a key, a button of the controller, the mouse. */
const pressesByKey = (core: Core): boolean => core.pressed();

/** A ride on a field with no foe, one step into the HUD: nothing stands over it. */
function riding(window: string): Core {
  const core = makeCore(window, SEED, quietField);
  core.store.setSetting(SWITCH, ON!);
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  expect(core.state()!.run.overlay).toBeNull();
  expect(core.state()!.run.pause).toBeNull();
  return core;
}
/** The Pauses the player did not ask for that open under a thumb, each by what lays it. */
const UNASKED: [string, (core: Core) => void][] = [
  ['a frame over the stall', (core) => { core.frame(stall()); }],
  ['the window\'s focus lost', (core) => { core.focusLost(); core.step(); }],
];
/** The Pause the player asked for. */
const asked = (core: Core): void => { core.act(PAUSE); core.step(); };
/** The Pause ended by the player's Resume, told as a key tells it; the ride runs again. */
function resumed(core: Core): void {
  expect(pressesByKey(core)).toBe(true);
  core.act(RESUME);
  while (core.state()!.run.pause !== null) core.step();
  core.step();
  expect(core.screen().id).toBe('hud');
}
/** Pictures of the page that outlast the moment: the first counts nothing, the next three are half its length each (the PICK of the length: src/app/core.ts `frame`). */
function outlasted(core: Core): void {
  const half = core.data.number('card_input_delay_s') / HALVES;
  for (const _ of [core, core, core, core]) core.frame(half);
}
/** Where the steering thumb rests: in the stick's zone, by the page's own readers. */
function thumb(core: Core): Place {
  const at = stickRest(core.window(), core.layout());
  expect(at.y, 'the stick\'s rest place lies in the stick\'s zone').toBeGreaterThanOrEqual(stickZoneTop(core.window().height));
  return at;
}
/** A place over the thumb's, above the stick's zone: half way down to the zone's top. */
const aboveZone = (core: Core): Place => ({ x: thumb(core).x, y: stickZoneTop(core.window().height) / HALVES });
/** The button a finger at this place presses: the last laid whose hit box holds it (src/app/game.ts, pointerdown). */
function under(core: Core, p: Place): string | null {
  const on = composed(core).controls.filter((c) => c.enabled && !c.unseen && p.x >= c.hit.x && p.x < c.hit.x + c.hit.width && p.y >= c.hit.y && p.y < c.hit.y + c.hit.height).pop();
  return on === undefined ? null : on.id;
}

describe('the deaf moment of a Pause the player did not ask for, through the core', () => {
  it('the first landing in the stick\'s zone is dropped and the Pause stands; the one after the moment is taken, and the button under it answers', () => {
    expect(TOUCHED.length).toBeGreaterThan([0].length);
    const lies: string[] = [];
    for (const window of TOUCHED) for (const [why, lay] of UNASKED) {
      const core = riding(window);
      lay(core);
      expect(core.screen().id, `${window}, ${why}`).toBe(PAUSE);
      const at = thumb(core);
      const first = lands(core, at);
      if (first) lies.push(`${window}, ${why}: the first landing at the stick's rest (${Math.round(at.x)}, ${Math.round(at.y)}) is taken; the button under it is ${under(core, at) ?? 'none'}`);
      expect(core.screen().id, `${window}, ${why}: the Pause stands after the dropped landing`).toBe(PAUSE);
      expect(core.state()!.run.pause, `${window}, ${why}`).not.toBeNull();
      // It ends: after the moment the same thumb's landing is a press like any other.
      outlasted(core);
      expect(lands(core, at), `${window}, ${why}: the landing after the moment`).toBe(true);
      const on = under(core, at);
      if (on !== null) expect(core.act(on), `${window}, ${why}: ${on} under the second landing`).not.toBe('none');
    }
    expect(lies).toEqual([]);
  }, RIDES_REAL_LOOP_MS);

  it('a key, a button of the controller and the mouse answer at once', () => {
    for (const window of TOUCHED) for (const [why, lay] of UNASKED) {
      const core = riding(window);
      lay(core);
      expect(pressesByKey(core), `${window}, ${why}: a press with no finger's place`).toBe(true);
    }
  }, RIDES_REAL_LOOP_MS);

  it('a tap outside the stick\'s zone answers at once', () => {
    for (const window of TOUCHED) for (const [why, lay] of UNASKED) {
      const core = riding(window);
      lay(core);
      const out = aboveZone(core);
      expect(out.y, window).toBeLessThan(stickZoneTop(core.window().height));
      expect(lands(core, out), `${window}, ${why}: a landing above the zone`).toBe(true);
    }
  }, RIDES_REAL_LOOP_MS);

  it('the control: the Pause the player asked for takes the landing in the stick\'s zone at once', () => {
    for (const window of TOUCHED) {
      const core = riding(window);
      asked(core);
      expect(core.screen().id, window).toBe(PAUSE);
      expect(lands(core, thumb(core)), `${window}: the player's own Pause`).toBe(true);
    }
  }, RIDES_REAL_LOOP_MS);

  it('the Pause of a page gone out of sight is not deaf: the first landing back is taken (the PICK of src/app/deaf-moment.ts)', () => {
    for (const window of TOUCHED) {
      const core = riding(window);
      core.away();
      expect(core.state()!.run.pause, window).not.toBeNull();
      expect(lands(core, thumb(core)), `${window}: the first landing after the page came back`).toBe(true);
    }
  }, RIDES_REAL_LOOP_MS);

  it('the Pause of a window turned on its side under the thumb is deaf to the first landing in the new window\'s zone, and hears the one after the moment', () => {
    const lies: string[] = [];
    const turns: string[] = [];
    for (const from of TOUCHED) for (const to of TOUCHED) {
      if (to === from) continue;
      const core = riding(from);
      const spec = windowOf(to);
      core.setWindow(spec);
      // The run rests, then the window is laid (src/app/core.ts `setWindow`); the step that lays it tells the rules.
      while (core.window().width !== spec.width || core.window().height !== spec.height) core.step();
      core.step();
      // A turn that keeps the window's side asks no Pause: nothing to hold.
      if (core.state()!.run.pause === null) continue;
      turns.push(`${from} to ${to}`);
      expect(core.screen().id, `${from} to ${to}`).toBe(PAUSE);
      const at = thumb(core);
      if (lands(core, at)) lies.push(`${from} to ${to}: the first landing at the stick's rest (${Math.round(at.x)}, ${Math.round(at.y)}) is taken; the button under it is ${under(core, at) ?? 'none'}`);
      outlasted(core);
      expect(lands(core, at), `${from} to ${to}: the landing after the moment`).toBe(true);
    }
    expect(turns.length, 'the bed bites: a turn of these windows lays a Pause').toBeGreaterThan([0].length);
    expect(lies).toEqual([]);
  }, RIDES_REAL_LOOP_MS);

  it('each such Pause has its own moment: after one ended by Resume the player\'s own Pause hears at once, and the next one the ride lays is deaf again', () => {
    const lies: string[] = [];
    for (const window of TOUCHED) {
      const [[why, lay]] = UNASKED as [[string, (core: Core) => void]];
      const core = riding(window);
      lay(core);
      // Ended with no landing dropped: the moment is gone with its Pause.
      resumed(core);
      asked(core);
      expect(lands(core, thumb(core)), `${window}: the player's own Pause after ${why}`).toBe(true);
      resumed(core);
      lay(core);
      expect(core.screen().id, `${window}: ${why}, the second time`).toBe(PAUSE);
      if (lands(core, thumb(core))) lies.push(`${window}: the second Pause by ${why} takes the first landing in the zone`);
    }
    expect(lies).toEqual([]);
  }, RIDES_REAL_LOOP_MS);
});
