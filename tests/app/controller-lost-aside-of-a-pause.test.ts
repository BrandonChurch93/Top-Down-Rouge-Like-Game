// HELD AS BUILT (floor reader 7, Dec 11, 2026): CONTROLLER LOST OVER THE SETTINGS, REMAP KEYS AND THE CREDITS
// OPENED FROM A PAUSE SHOWS NO PROMPT; THE PROMPT COMES WHEN THE PAUSE STANDS AGAIN.
//
// THE RULING (the lead's fr7r1 of Dec 11, 2026, 2:14 PM MT, (5)(a), on game-plan/GAME-PLAN-settings.md l.321 and
// l.324: "the Pause is named among the screens that show the prompt, the Settings among the screens that show
// none; the plan is silent on the Settings opened over a Pause. RULED, a working pick, cheap to turn: AS BUILT
// IS RIGHT. Play is held by the Pause under them; the Settings, the key remap and the Credits are out-of-run
// screens wherever they are opened from; the prompt comes when the Pause comes again while the controller is
// still lost."
// UNDO, where the pick is turned: the cases `as built` below turn to "the prompt stands over the screen".
//
// WHAT IS HELD, under Node, with no page, on every window of the showcase, from the Pause of a ride just begun,
// over each of the three screens (the Settings by the Pause's own row; Remap keys and the Credits by the rows
// of the Settings that open a screen over a paused ride, src/app/roads.ts `SETTINGS_OPENS` less `NOT_IN_RUN`):
//   AS BUILT: the controller is told lost as the page tells it (src/app/game.ts, `core.setControllerLost`): the
//     same screen and moment stand, with the same controls live; steps of the core move nothing of the rules
//     (the state's hash); Back goes the screen's own way, a screen at a time, and no prompt stands on the way;
//     when the Pause would stand again the prompt stands in its place; its RESUME clears it, the Pause stands
//     with the moment it had, and the rules have not moved.
//   CONTROL: on the Pause itself the same telling shows the prompt at once (so the reading sees a prompt).
// NOT HELD HERE: the page's own telling (it tells a loss where the controller steered last, src/app/game.ts);
// a press of a key or a button (the roads are pressed by their controls); the picture; a built page.
// No number of the game is typed. What is typed is the names of controls and of screens.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, PAUSE_SETTINGS, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOT_IN_RUN, SETTINGS_OPENS } from '../../src/app/roads';
import { RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, stepTo } from './helpers';
import { PAUSE, WINDOWS } from './pause-page';

/** The limit of a test of this file: it rides to a Pause once for each screen, on every window. */
const TEST_MS = RIDES_LOOP_MS;
const LOST = 'controller_lost';
const RESUME = 'run.ctrl.lost_resume';
/** The groups of the Settings, by the control of each tab: the row of a screen stands in one of them. Found on the rail, not typed. */
const GROUP = 'menu.settings.group_';
/** The screens a row of the Settings opens over a paused ride, each with its row. */
const OPENED = Object.entries(SETTINGS_OPENS).filter(([control]) => !NOT_IN_RUN.includes(control));

const paused = (window: string): Core => {
  const core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.act(RIDE);
  core.step();
  core.act(PAUSE);
  stepTo(core, PAUSE);
  return core;
};
const now = (core: Core): string => `${core.screen().id}/${core.screen().moment ?? ''}`;
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && !c.unseen).map((c) => c.id);
/** From the Settings: the row is pressed in the group that bears it (it may lie under the fold of the group's list: the road is pressed by its control, no list is scrolled here). */
function open(core: Core, row: string, screen: string, at: string): void {
  const groups = composed(core).controls.filter((c) => c.id.startsWith(GROUP)).map((c) => c.id);
  expect(groups.length, `${at}: the rail of the Settings bears its groups`).toBeGreaterThan([].length);
  for (const group of groups) {
    core.act(group);
    if (core.act(row) !== 'none') break;
  }
  expect(core.screen().id, `${at}: the row ${row} opens its screen`).toBe(screen);
}
/** The three screens, each with the road to it from the Pause. */
const ASIDE: readonly { screen: string; road: (core: Core, at: string) => void }[] = [
  { screen: SETTINGS, road: () => undefined },
  ...OPENED.map(([row, screen]) => ({ screen, road: (core: Core, at: string) => open(core, row, screen, at) })),
];

describe('Controller lost over the Settings, Remap keys and the Credits opened from a Pause: no prompt until the Pause stands again (the lead\'s fr7r1 (5)(a), as built)', () => {
  it('the rows of the Settings that open a screen over a paused ride are found', () => {
    expect(OPENED.length).toBeGreaterThan([].length);
    expect(ASIDE.map((a) => a.screen)).not.toContain(PAUSE);
  });

  for (const window of WINDOWS) {
    for (const { screen, road } of ASIDE) {
      it(`as built, ${window}, ${screen}: no prompt over it; the prompt stands when the Pause would; RESUME gives the Pause as it was`, { timeout: TEST_MS }, () => {
        const at = `${window}, ${screen}`;
        const core = paused(window);
        const [pause, hash] = [now(core), core.stateHash()];
        expect(core.act(PAUSE_SETTINGS), `${at}: the Pause's row of the Settings`).toBe('screen');
        expect(core.screen().id, `${at}: the Settings open`).toBe(SETTINGS);
        road(core, at);
        expect(core.screen().id, `${at}: the screen stands`).toBe(screen);
        const [stood, controls] = [now(core), live(core)];
        core.setControllerLost(true);
        expect(now(core), `${at}: the controller lost, the same screen and moment`).toBe(stood);
        expect(live(core), `${at}: the same controls live`).toEqual(controls);
        for (const _ of WINDOWS) core.step();
        expect(now(core), `${at}: after steps of the core`).toBe(stood);
        expect(core.stateHash(), `${at}: the rules have not moved`).toBe(hash);
        // Back, a screen at a time: no prompt on the way, and the prompt where the Pause would stand.
        const way: string[] = [];
        for (const _ of ASIDE) {
          if (core.screen().id === LOST || core.screen().id === PAUSE) break;
          expect(core.act(BACK), `${at}: Back from ${now(core)}`).toBe('screen');
          way.push(core.screen().id);
        }
        expect(way.length, `${at}: Back was pressed`).toBeGreaterThan([].length);
        expect(way.slice([].length, -[0].length).filter((id) => id === LOST || id === PAUSE), `${at}: the way back: ${way.join(', ')}`).toEqual([]);
        expect(way[way.length - [0].length], `${at}: where the Pause would stand again the prompt stands: ${way.join(', ')}`).toBe(LOST);
        expect(live(core), `${at}: the prompt's RESUME is live`).toContain(RESUME);
        expect(core.act(RESUME), `${at}: RESUME`).toBe('screen');
        expect(now(core), `${at}: the Pause stands as it stood`).toBe(pause);
        expect(core.stateHash(), `${at}: the rules have not moved`).toBe(hash);
      });
    }

    it(`CONTROL, ${window}: on the Pause itself the controller lost shows the prompt at once`, { timeout: TEST_MS }, () => {
      const core = paused(window);
      const pause = now(core);
      core.setControllerLost(true);
      expect(core.screen().id).toBe(LOST);
      expect(core.act(RESUME)).toBe('screen');
      expect(now(core)).toBe(pause);
    });
  }
});
