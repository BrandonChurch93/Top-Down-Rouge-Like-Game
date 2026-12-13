// THE LEAVE SCREEN OF A RIDE WHOSE STORE REFUSES, for the tests of row O2619 (tests/app/leave-refused-stands
// .test.ts, tests/app/leave-refused-banner-owed.test.ts, which stood red in the commit 22ec8bb3 and is back
// with its cure, and tests/app/leave-banner.test.ts): a ride begun from the Title on a store that takes its
// writes, the store shut before Pause is pressed, so that the paused checkpoint is the write that fails
// (game-plan/GAME-PLAN-exact-rules.md l.103, G6: "Save and leave writes the current paused checkpoint ... If that
// write fails ..."), and LEAVE pressed. The store that refuses is the stand-in the tests of the save's trouble
// share (tests/app/stand-ins.ts `shutDoor`, read, not changed); the save is the page's own (src/app/save).
// PICK (game-plan/GAME-PLAN-exact-rules.md l.103, G6): the store is shut BEFORE the Pause, so the write that
// fails is the paused checkpoint itself; a store that fails only at the press is not made here (today the press
// writes nothing: src/ui/binders/pause.ts `bindPrompt`).
// No number of the game is typed here.
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { words } from '../../src/ui/words';
import { SEED, composed, stepTo, windowOf } from './helpers';
import { shutDoor } from './stand-ins';

export const [RIDE, PAUSE, LEAVE, SAVE_AND_LEAVE, CANCEL, RESUME] = ['menu.title.ride', 'pause', 'run.pause.leave', 'run.pause.leave_save_btn', 'run.pause.leave_cancel', 'run.pause.resume'] as const;
export const [PAUSED, LEAVE_SCREEN] = ['pause', 'leave_prompt'] as const;
/** The words of the failure banner (game-plan/SCREENS-run.md l.1099: "shows the `Progress cannot be saved` banner"). */
export const BANNER = (): string => words('menu.save.cannot_save');
/** The save has answered every write it was given (tests/app/trouble.test.ts `settled`). */
export const settled = (saves: Saves): Promise<unknown> => saves.retry().catch(() => undefined);
/** How often a wording stands on the screen as drawn. */
export const said = (core: Core, wording: string): number => composed(core).items.filter((item) => item.kind === 'text' && item.text === wording).length;

/** The Leave screen of a ride on a window, the store shut from before the Pause. `box.shut` opens it again and shuts it. */
export const leaveRefused = (window: string): Promise<{ core: Core; saves: Saves; box: { shut: boolean } }> => leaveOn(window, true);

/** The Leave screen of a ride on a window; `refuses`: the store is shut from before the Pause, else it takes every write. */
export async function leaveOn(window: string, refuses: boolean): Promise<{ core: Core; saves: Saves; box: { shut: boolean } }> {
  const box = shutDoor(new Map<string, string>());
  box.shut = false;
  const saves = createSaves({ door: box.door });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  if (core.act(RIDE) !== 'screen') throw new Error(`${window}: RIDE opened no ride`);
  // The ride has stepped once before it is paused: a ride that is under way.
  core.step();
  await settled(saves);
  box.shut = refuses;
  core.act(PAUSE);
  stepTo(core, PAUSED);
  await settled(saves);
  core.act(LEAVE);
  stepTo(core, LEAVE_SCREEN);
  await settled(saves);
  return { core, saves, box };
}
