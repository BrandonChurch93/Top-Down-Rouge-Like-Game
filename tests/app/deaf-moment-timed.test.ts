import '../ui/fit/limit-loop';
// THE DEAF MOMENT IS BOUND IN TIME (the keeper's row O1365; the lead's ruling sa90 of Dec 11, 2026, 4:32 AM MT:
// "a landing in the stick zone is dropped from the opening of an unasked Pause until 0.4 s after the first
// picture of that Pause is drawn; after that the first tap is taken", "failing test first on the app's own
// clock"). WHY: the moment was one press long (src/app/deaf-moment.ts, PICK 1 as it stood), so a player whose
// thumb was off the glass tapped RESUME twice, however long he waited (floor reader 10's measure on main
// 567ee9a4, Dec 11, 6:07 AM MT: "first tap on RESUME in the stick's zone unheard after a stall and after a
// blur, 0 of 5; the second heard").
// THE APP'S OWN CLOCK is the time the page hands the core at every picture (`Core.frame(frameS)`,
// src/app/game.ts `step`). A picture is drawn after its frame, so the Pause's first picture is drawn after the
// frame that opened it, and the count begins with the frame after that one.
// THE LENGTH, PICK: the plan's own guard of a screen that opens under a hand, `card_input_delay_s`
// (game-plan/BALANCE-feel.md l.537), READ of the data; the ruling's own figure has no line of the plan or of
// the data yet. No number of the game is typed: the frames here are that length halved.
// HELD: every landing in the zone is dropped until the length has passed, not one alone; the first landing
// after it is taken though none came before; a key and a tap outside the zone answer at once and end nothing;
// each such Pause has its own time. The control (the player's own Pause) is tests/app/deaf-moment-core.test.ts'.
// NOT HELD: the page's own line in src/app/game.ts (a browser's event: the page checks'); a real device.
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
const LENGTH = 'card_input_delay_s';
const [ON] = flagWords();
const PAUSE = 'pause', RESUME = 'run.pause.resume';
const stall = (): number => frameStallPauseS() + frameStallPauseS();
const TOUCHED = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => (typeof entry === 'object' && entry !== null && windowOf(name).touch ? [name] : []));

interface Place { x: number; y: number }
const lands = (core: Core, at: Place): boolean => core.pressed(at);
const pressesByKey = (core: Core): boolean => core.pressed();
/** Half the moment's length: one picture of this bed. Shorter than the stall, so it lays no Pause of its own. */
const half = (core: Core): number => core.data.number(LENGTH) / HALVES;
/** One picture of the page under the Pause. */
const pictured = (core: Core): void => { core.frame(half(core)); };

function riding(window: string): Core {
  const core = makeCore(window, SEED, quietField);
  core.store.setSetting(SWITCH, ON!);
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  expect(core.state()!.run.overlay).toBeNull();
  expect(core.state()!.run.pause).toBeNull();
  expect(half(core), 'the bed: a picture of it is shorter than the stall').toBeLessThan(frameStallPauseS());
  expect(half(core)).toBeGreaterThan([].length);
  return core;
}
const UNASKED: [string, (core: Core) => void][] = [
  ['a frame over the stall', (core) => { core.frame(stall()); }],
  ['the window\'s focus lost', (core) => { core.focusLost(); core.step(); }],
];
function thumb(core: Core): Place {
  const at = stickRest(core.window(), core.layout());
  expect(at.y).toBeGreaterThanOrEqual(stickZoneTop(core.window().height));
  return at;
}
const aboveZone = (core: Core): Place => ({ x: thumb(core).x, y: stickZoneTop(core.window().height) / HALVES });
function under(core: Core, p: Place): string | null {
  const on = composed(core).controls.filter((c) => c.enabled && !c.unseen && p.x >= c.hit.x && p.x < c.hit.x + c.hit.width && p.y >= c.hit.y && p.y < c.hit.y + c.hit.height).pop();
  return on === undefined ? null : on.id;
}
/** The pictures after the first that outlast the moment: three halves of its length. */
const outlasted = (core: Core): void => { pictured(core); pictured(core); pictured(core); };

describe('the deaf moment of a Pause the player did not ask for is bound in time (the lead\'s sa90)', () => {
  it('RED UNTIL THE CURE: every landing in the stick\'s zone is dropped until the length has passed after the Pause\'s first picture, and the first after it is taken', () => {
    expect(TOUCHED.length).toBeGreaterThan([].length);
    const lies: string[] = [];
    for (const window of TOUCHED) for (const [why, lay] of UNASKED) {
      const core = riding(window);
      const say = (what: string): void => { lies.push(`${window}, ${why}: ${what}`); };
      lay(core);
      expect(core.screen().id, `${window}, ${why}`).toBe(PAUSE);
      const at = thumb(core);
      if (lands(core, at)) say('the first landing, before the Pause\'s first picture, is taken');
      if (lands(core, at)) say('the second landing, before the Pause\'s first picture, is taken');
      // The frame after the one that opened the Pause: its first picture is drawn, the count begins.
      pictured(core);
      if (lands(core, at)) say('a landing as the count begins is taken');
      pictured(core);
      if (lands(core, at)) say('a landing half the length after the first picture is taken');
      expect(core.screen().id, `${window}, ${why}: the Pause stands under the dropped landings`).toBe(PAUSE);
      pictured(core);
      pictured(core);
      if (!lands(core, at)) say('the landing after the length is dropped');
      expect(core.state()!.run.pause, `${window}, ${why}`).not.toBeNull();
      const on = under(core, at);
      if (on !== null) expect(core.act(on), `${window}, ${why}: ${on} under the landing that is taken`).not.toBe('none');
    }
    expect(lies).toEqual([]);
  }, RIDES_REAL_LOOP_MS);

  it('RED UNTIL THE CURE: a thumb that was off the glass taps once: with no landing dropped before it, the first tap after the length is taken', () => {
    const lies: string[] = [];
    for (const window of TOUCHED) for (const [why, lay] of UNASKED) {
      const core = riding(window);
      lay(core);
      pictured(core);
      outlasted(core);
      if (!lands(core, thumb(core))) lies.push(`${window}, ${why}: the first tap in the zone after the length is dropped`);
    }
    expect(lies).toEqual([]);
  }, RIDES_REAL_LOOP_MS);

  it('RED UNTIL THE CURE: a key and a tap outside the zone answer at once and end nothing: a landing in the zone within the length is dropped after them', () => {
    const lies: string[] = [];
    for (const window of TOUCHED) for (const [why, lay] of UNASKED) {
      const core = riding(window);
      lay(core);
      pictured(core);
      expect(pressesByKey(core), `${window}, ${why}: a key`).toBe(true);
      expect(lands(core, aboveZone(core)), `${window}, ${why}: a landing above the zone`).toBe(true);
      if (lands(core, thumb(core))) lies.push(`${window}, ${why}: the landing in the zone after a key and a tap outside it, within the length, is taken`);
      outlasted(core);
      expect(lands(core, thumb(core)), `${window}, ${why}: the landing after the length`).toBe(true);
    }
    expect(lies).toEqual([]);
  }, RIDES_REAL_LOOP_MS);

  it('RED UNTIL THE CURE: each such Pause has its own time: the next one the ride lays is deaf anew, and for the same length', () => {
    const lies: string[] = [];
    for (const window of TOUCHED) {
      const [[why, lay]] = UNASKED as [[string, (core: Core) => void]];
      const core = riding(window);
      lay(core);
      pictured(core);
      outlasted(core);
      expect(pressesByKey(core)).toBe(true);
      core.act(RESUME);
      while (core.state()!.run.pause !== null) core.step();
      core.step();
      expect(core.screen().id, window).toBe('hud');
      // One picture of the field in time: the stall's clock is armed again after the screen (row O3066, src/app/core.ts `frame`).
      pictured(core);
      expect(core.state()!.run.pause, window).toBeNull();
      lay(core);
      expect(core.screen().id, `${window}: ${why}, the second time`).toBe(PAUSE);
      const at = thumb(core);
      if (lands(core, at)) lies.push(`${window}: the second Pause takes a landing before its first picture`);
      pictured(core);
      pictured(core);
      if (lands(core, at)) lies.push(`${window}: the second Pause takes a landing half the length after its first picture`);
      pictured(core);
      pictured(core);
      if (!lands(core, at)) lies.push(`${window}: the second Pause drops the landing after the length`);
    }
    expect(lies).toEqual([]);
  }, RIDES_REAL_LOOP_MS);
});
