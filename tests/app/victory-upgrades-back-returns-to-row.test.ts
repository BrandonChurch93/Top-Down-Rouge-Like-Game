// ROW O2953 (the keeper's list, rev 298), THE ONE PART OF IT THAT NO FILE HOLDS: THE VICTORY AS THE OPENER OF THE
// UPGRADES. Floor reader 7's fault 19 is held, red first and cured, by tests/app/main-back-returns-to-row.test.ts
// on his head (b86237c9, a head that is not main), for the rows of Main, the doors earned and the Defeat; that
// file says of itself: "NOT HELD HERE: the Victory as an opener of the Upgrades (a whole level ridden to its
// Clear: not ridden here ...)". This file rides the level. A TEST ALONE: no file of src is touched, and no
// file of floor reader 7's is moved. The row's owner is the app's builder, whose yes was asked in one line at
// 10:35 AM MT, Dec 11, 2026, and not waited on (the lead's fr3h).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. He wins a level; on the
// Victory he walks the focus to UPGRADES and presses Confirm; the Upgrades open; he presses Back. The Victory
// stands again and the focus is on the first button of the results, not on UPGRADES, the row he pressed.
//
// THE PLAN AND THE RULING. game-plan/GAME-PLAN-exact-rules.md, the table of I4: "Upgrades | Main, Victory or
// Defeat | Returns to the exact opener with new wallet shown" (tests/app/results.test.ts holds the screen that
// stands again; nothing holds the focus). The lead's ruling of Dec 4, 2026, 6:56 PM MT, (2), as
// src/app/inputs/intents.ts keeps its words: "after BACK the keys' focus returns to the control that was
// pressed". THE SAME PICK AS floor reader 7's file, MARKED: I4 names the screen; the ruling of Dec 4 is read
// as the rule for the row of the Victory too. UNDO: this file out.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase: the first level ridden to its
// Clear on a quiet field, as tests/app/results.test.ts rides it; the Victory; the focus stepped to the
// Victory's UPGRADES (`run.result.upgrades`), by the Focus's own intents and a picture after each, as the page
// tells it (src/app/game.ts: `focus.on(core.screen(), controlsNow())`); Confirm; Back; the Victory as it stood,
// and the focus told at that picture. NOT HELD HERE: the keys' and the controller's own readers (the intents
// are given as such); a pointer or a finger; the ring drawn on a page; a Victory with a mount won or a
// weapon revealed over it.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { firstRideStart } from '../../src/sim/index';
import { WINDOW_NAMES, composed, makeCore, quietField } from './helpers';

/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The Title's road to a ride, the Victory, its row of the Upgrades and the screen it opens, as tests/app/results.test.ts names them. */
const RIDE = 'menu.title.ride', VICTORY = 'victory', ROW = 'run.result.upgrades', UPGRADES = 'upgrades';
/** The limit of a ride to its Clear: the level's own length twice over, as tests/app/results.test.ts gives it; and the clock's, for the four windows. */
const RIDE_MS = 240_000;

interface Walk {
  /** The route the ride ended by, and the screen and moment that stood at its end. */
  route: string | null; victory: string;
  /** Whether the focus came to the row by steps; what Confirm on it opened; what stood after Back; the focus at that picture. */
  reached: boolean; opened: string; back: string; focus: string | null;
  /** Where a focus that has seen nothing stands on the Victory: the first button of the results. */
  anew: string | null;
}

/** The first level ridden to its Clear on a quiet field; then the walk: to the row, Confirm, Back. */
function walk(window: string): Walk {
  const core: Core = makeCore(window, undefined, quietField);
  core.act(RIDE);
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  const stands = (): string => `${core.screen().id}/${core.screen().moment}`;
  const controls = () => composed(core).controls;
  const focus = new Focus();
  /** A picture: the page tells the focus the screen and the controls that take a press. */
  const picture = (): string | null => focus.on(core.screen(), controls());
  const take = (intent: Intent): void => { picture(); takeIntent(core, focus, controls(), intent); picture(); };
  const route = core.state()?.run.end?.route ?? null, victory = stands();
  const anew = new Focus().on(core.screen(), controls());
  for (let i = 0; i < controls().length && picture() !== ROW; i += 1) take({ kind: 'focus', step: 1 });
  const reached = picture() === ROW;
  take({ kind: 'confirm' });
  const opened = core.screen().id;
  take({ kind: 'back' });
  return { route, victory, reached, opened, back: stands(), focus: picture(), anew };
}

describe.each(WINDOWS)('O2953, %s: Back from the Upgrades the Victory opened returns the focus to the Victory\'s UPGRADES (I4; the lead\'s ruling of Dec 4, (2))', (window) => {
  let w: Walk;
  beforeAll(() => { w = walk(window); }, RIDE_MS);

  it('HOLDS ON MAIN: the level is cleared, the Victory stands, the focus comes to its UPGRADES by steps and is not there anew', () => {
    expect(w.route, 'the ride ended by its Clear').toBe('clear');
    expect(w.victory.split('/')[0], 'the Victory stands').toBe(VICTORY);
    expect(w.reached, `the focus comes to ${ROW} by steps`).toBe(true);
    expect(w.anew, 'the row asked is not the one the focus falls on anyway').not.toBe(ROW);
  });

  it('HOLDS ON MAIN: Confirm on UPGRADES opens the Upgrades, and Back returns to the Victory as it stood (tests/app/results.test.ts holds the same by the control)', () => {
    expect(w.opened, 'Confirm opens the Upgrades').toBe(UPGRADES);
    expect(w.back, 'Back returns to the Victory as it stood').toBe(w.victory);
  });

  it('after Back the focus is on the Victory\'s UPGRADES, the row that was pressed', () => {
    console.log(`O2953 ${window}: ${w.victory}; Confirm on ${ROW} -> ${w.opened}; Back -> ${w.back}; the focus on ${w.focus} (anew: ${w.anew})`);
    expect(w.focus, 'GAME-PLAN-exact-rules.md I4: "Upgrades | Main, Victory or Defeat | Returns to the exact opener"; the lead\'s ruling of Dec 4, (2): "after BACK the keys\' focus returns to the control that was pressed"').toBe(ROW);
  });
});
