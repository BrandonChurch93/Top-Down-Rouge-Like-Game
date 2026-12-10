import '../ui/fit/limit-loop';
// A PAUSE THE PLAYER DID NOT ASK FOR TAKES NO PRESS AS IT OPENS (the keeper's row O1365: "A Pause the ride lays
// on itself under a steering thumb: the thumb's next tap opens Settings"; the lead's ruling of Dec 5, 2026,
// 12:04 AM MT, as the sandbox prober states it in work/reports/sandbox_prober.md, point 2, THE THUMB: "a Pause
// the player did not ask for takes no press for a short deaf moment after it opens; the layout stays").
// A MEASURE AND NO CURE (the screens app builder's order of Dec 10, 2026, 3:51 AM MT: "red tests in new files
// under tests/app, no src ... does it stand today, on the core as the road makes it and the page's own
// readers"; the lead's yes fr2aa of 3:53 AM MT). RED UNTIL THE CURE, which is the app builder's.
//
// WHERE IT ARISES: the plan pauses the ride on a long frame (game-plan/BALANCE-feel.md l.412: "Any single frame
// stall longer than `0.50 s` (or tab/app backgrounding) triggers `pause_on_focus_loss = on`"), and the thumb
// that steers lands in the lower share of the window (l.270, `touch_stick_zone_pct`). The Pause lays its
// buttons there. The page takes a finger's press on a control at once (src/app/game.ts onPointerDown: `if
// (!core.pressed()) return`, then `core.act(hit.id)`), so the thumb's next landing presses what the Pause laid
// under it.
//
// THE BED: the app's own core (tests/app/helpers.ts), a ride on a quiet field, in every window of
// config/showcase.json that is touched; the Pause laid by a frame over the rules' stall length, and by the
// window's focus lost; the screen composed as the page composes it, the stick's zone and its rest place by the
// page's own readers (src/app/inputs/touch.ts `stickZoneTop`, src/app/stick-look.ts `stickRest`).
//  1. THE BED BITES: in every touched window each such Pause stands, and buttons of it that take a press lie in
//     the stick's zone.
//  2. RED UNTIL THE CURE: as such a Pause opens, a press on a button of it in the stick's zone is not taken:
//     the core answers `none` and the Pause stands.
//  3. THE CONTROL, no cure: the Pause the player asked for lays the same buttons in the same boxes ("the layout
//     stays") and takes the same press at once. So test 2 fails for the unasked Pause alone.
// NOT HELD HERE: how long the deaf moment is and that it ends (the ruling says "short" and gives no number);
// the page's own lines (a cure laid in src/app/game.ts and not in the core is not seen by this file: say so
// and turn it); a Pause by the window's turn.
// No number of the game is typed: the frame's length is the rules' own stall length, doubled.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { stickZoneTop } from '../../src/app/inputs/touch';
import { stickRest } from '../../src/app/stick-look';
import { frameStallPauseS } from '../../src/data/index';
import { flagWords } from '../../src/ui/settings-rows';
import type { Rect } from '../../src/ui/window-rule';
import { composed, makeCore, quietField, SEED, windowOf } from './helpers';

const SWITCH = 'pause_on_focus_loss';
const [ON] = flagWords();
const PAUSE = 'pause';
const HALF = 2; // the middle of a box: half its side
/** Longer than the stall by the stall itself: the rules ask a frame longer than it (as tests/app/self-pause.test.ts). */
const stall = (): number => frameStallPauseS() + frameStallPauseS();
/** The windows of config/showcase.json a finger steers in. */
const TOUCHED = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => (typeof entry === 'object' && entry !== null && windowOf(name).touch ? [name] : []));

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
/** The Pauses the player did not ask for, each by what lays it. */
const UNASKED: [string, (core: Core) => void][] = [
  ['a frame over the stall', (core) => { core.frame(stall()); }],
  ['the window\'s focus lost', (core) => { core.focusLost(); core.step(); }],
];
/** The Pause the player asked for. */
const asked = (core: Core): void => { core.act(PAUSE); core.step(); };

interface Button { id: string; hit: Rect }
/** The buttons of the screen showing that take a press and reach into the stick's zone, as the page composes them. */
function inZone(core: Core): Button[] {
  const top = stickZoneTop(core.window().height);
  return composed(core).controls.filter((c) => c.enabled && c.hit.y + c.hit.height > top).map((c) => ({ id: c.id, hit: { ...c.hit } }));
}
/** The button a finger at this place presses: the last laid whose hit box holds it (src/app/game.ts, pointerdown). */
function under(core: Core, p: { x: number; y: number }): string | null {
  const on = composed(core).controls.filter((c) => c.enabled && p.x >= c.hit.x && p.x <= c.hit.x + c.hit.width && p.y >= c.hit.y && p.y <= c.hit.y + c.hit.height).pop();
  return on === undefined ? null : on.id;
}
/**
 * A finger's press on the middle of a button, as the page makes it: the press told, then the control under it acted on.
 * TURNED, one line (floor reader 7, Dec 10, 2026, on the screens app builder's brief of 5:25 AM MT: "the red
 * file you may turn only where a line of it is wrong, said"): the press was told with no place, as a key tells
 * it, and the reading taken hears a key at once ("keys, controller, mouse and a tap outside the zone answer at
 * once"); a finger tells the core where it landed (src/app/deaf-moment.ts). On a core that reads no place the
 * file is red as it was. The widening of the type falls with the core's lines (`Core.pressed(finger?)`).
 */
function tap(core: Core, b: Button): string {
  const at = { x: b.hit.x + b.hit.width / HALF, y: b.hit.y + b.hit.height / HALF };
  if (!(core as Core & { pressed(finger?: { x: number; y: number }): boolean }).pressed(at)) return 'none';
  const on = under(core, at);
  return on === null ? 'none' : core.act(on);
}
const box = (r: Rect): string => `x ${Math.round(r.x)} to ${Math.round(r.x + r.width)}, y ${Math.round(r.y)} to ${Math.round(r.y + r.height)}`;

describe('a Pause the player did not ask for, under a thumb that steers', () => {
  it('the bed bites: in every touched window a long frame and the focus lost each lay the Pause, and buttons of it that take a press lie in the stick\'s zone', () => {
    expect(TOUCHED.length).toBeGreaterThan(1);
    for (const window of TOUCHED) for (const [why, lay] of UNASKED) {
      const core = riding(window);
      expect(inZone(core), `${window}: the ride lays no button in the stick's zone`).toEqual([]);
      lay(core);
      expect(core.state()!.run.pause, `${window}, ${why}`).not.toBeNull();
      expect(core.screen().id, `${window}, ${why}`).toBe(PAUSE);
      expect(inZone(core).length, `${window}, ${why}: the buttons of the Pause in the stick's zone`).toBeGreaterThan(0);
    }
  });

  it('as it opens it takes no press on a button in the stick\'s zone: the core answers none and the Pause stands', () => {
    const lies: string[] = [];
    for (const window of TOUCHED) for (const [why, lay] of UNASKED) {
      const first = riding(window);
      lay(first);
      const rest = stickRest(first.window(), first.layout());
      const atRest = under(first, rest);
      const taken: string[] = [];
      for (const b of inZone(first)) {
        // A ride of its own for each button: the press of one is not the next one's ground.
        const core = riding(window);
        lay(core);
        const answer = tap(core, b);
        if (answer !== 'none' || core.screen().id !== PAUSE) taken.push(`${b.id} (${box(b.hit)}): answered ${answer}, the screen then ${core.screen().id}`);
      }
      if (taken.length > 0) {
        lies.push(`${window}, ${why}: a press as the Pause opens is taken on ${taken.length} of ${inZone(first).length} buttons in the stick's zone (from y ${Math.round(stickZoneTop(first.window().height))} of ${first.window().height}): ` +
          `${taken.join('; ')}. The stick's rest place (${Math.round(rest.x)}, ${Math.round(rest.y)}) lies on ${atRest ?? 'no button'}`);
      }
    }
    expect(lies).toEqual([]);
  });

  it('the control, no cure: the Pause the player asked for lays the same buttons in the same boxes and takes the same press at once', () => {
    for (const window of TOUCHED) {
      const own = riding(window);
      asked(own);
      expect(own.screen().id, window).toBe(PAUSE);
      const buttons = inZone(own);
      expect(buttons.length, `${window}: the buttons of the player's own Pause in the stick's zone`).toBeGreaterThan(0);
      for (const [why, lay] of UNASKED) {
        const core = riding(window);
        lay(core);
        expect(inZone(core), `${window}, ${why}: the layout stays`).toEqual(buttons);
      }
      for (const b of buttons) {
        const core = riding(window);
        asked(core);
        expect(tap(core, b), `${window}: ${b.id} on the player's own Pause`).not.toBe('none');
      }
    }
  });
});
