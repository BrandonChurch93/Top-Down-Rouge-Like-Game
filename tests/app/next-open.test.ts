// NEXT OPENS A LEVEL THE ACCOUNT HOLDS OPEN, OR NOTHING (work/OWED.md row O495, its NOT DONE: "NEXT asks no proof
// that the next level is open"; the screens app builder's brief of Dec 10, 2026, 2:03 AM MT).
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.89, F6 ("Ordinary Victory Next opens the next level's
// Loadout"); l.127, H5 (the ended ride's one receipt: the wallet, the level cleared and no ride under way, in
// one commit); game-plan/SCREENS-menus.md l.581 (a level opens when the level before is won: on a locked
// level the lock line stands in START's place).
//
// WHAT STANDS, MEASURED on main 817cc4b7 before this file was written:
//   with a save, the account holds the level won at the very step that ends the ride, the Victory standing:
//   the level after it is open when NEXT can be pressed (the first case here: a proof, green);
//   with no save (`CoreOptions.saves` absent: the account kept in memory), nothing holds the level won, and
//   NEXT (src/app/core.ts, `actInRun`, the branch of NEXT) asks nothing of the account: it opens the Loadout
//   of a level whose Land view, one Back behind it, shows the lock line and no START (the second case: red).
//
// The second case holds either cure, which is the owner's to choose: the account in memory takes the level
// won at the ride's end, or NEXT answers nothing and the Victory stands. It forbids the one thing that stands
// today: a Loadout of a level the account holds locked.
//
// No number of the game is typed: the level is the first ride's and the one after it in the land's own list.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import { firstRideStart } from '../../src/sim/index';
import { LANDS_KEPT, levelName } from '../../src/ui/binders/g2/account';
import { START } from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { NEXT } from '../../src/ui/binders/results';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, makeCore, quietField, windowOf } from './helpers';

/** The time one case may take, in ms: it rides the real loop through a whole level (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const NEXT_OPEN_MS = RIDES_LOOP_MS;
const WINDOW = 'wide';

const live = (core: Core, id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);

/** Ride the first ride's level on a field with nothing in it to its end, as tests/app/results.test.ts does. */
function won(core: Core): { land: string; level: number; next: number } {
  core.act('menu.title.ride');
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.screen().id, 'the Victory stands at the step that ended the ride').toBe('victory');
  const at = core.state()!.meta.level, land = landCode(at.land)!;
  const all = LANDS_KEPT.find((l) => l.code === land)!.levels.map((l) => l.level);
  const next = all[all.indexOf(at.level) + 1];
  expect(next, 'the land holds a level after the one won').toBeDefined();
  return { land, level: at.level, next: next! };
}

/** The Loadout NEXT opened is the next level's, and the Land view one Back behind it holds that level open: the level won is cleared and START takes a press. */
function opensAnOpenLevel(core: Core, land: string, level: number, next: number): void {
  expect(core.screen().id).toBe('loadout');
  expect((core.view() as LoadoutView).level).toBe(levelName(land, next));
  expect(core.act('back')).toBe('screen');
  expect(core.screen().id).toBe('land_view');
  const view = core.view() as LandView;
  expect(view).toMatchObject({ land, level: next });
  expect(view.cleared, 'the account holds the level won').toContain(level);
  expect(live(core, START), 'START takes a press on the level NEXT opened: it is no locked level').toBe(true);
}

describe('NEXT on the Victory of an ordinary level (O495)', () => {
  it('with a save: the level won is in the account at the step the Victory stands, and NEXT opens the level after it, open', async () => {
    const saves = createSaves({ door: memoryDoor(new Map()) });
    await saves.open();
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField });
    const { land, level, next } = won(core);
    // Asked in the same task as the step that ended the ride: nothing of the store is waited for.
    expect(saves.account().clears[land] ?? [], 'the settlement has written the clear before a press can be taken').toContain(level);
    expect(live(core, NEXT)).toBe(true);
    expect(core.act(NEXT)).toBe('screen');
    opensAnOpenLevel(core, land, level, next);
  }, NEXT_OPEN_MS);

  it('with no save: NEXT opens no Loadout of a level the account holds locked (it opens an open level, or nothing and the Victory stands)', () => {
    const core = makeCore(WINDOW, undefined, quietField);
    const { land, level, next } = won(core);
    const taken = core.act(NEXT);
    if (taken === 'none') {
      expect(core.screen().id, 'NEXT took nothing: the Victory stands').toBe('victory');
      expect(core.state()?.run.end, 'and its ride is as it ended').not.toBeNull();
      return;
    }
    expect(taken).toBe('screen');
    opensAnOpenLevel(core, land, level, next);
  }, NEXT_OPEN_MS);
});
