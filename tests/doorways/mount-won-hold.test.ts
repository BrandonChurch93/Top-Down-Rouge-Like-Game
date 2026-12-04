// Row O619's question "is a land loaded under Mount won?", answered at the core, where the page's rule reads it.
// The page holds the land's pictures from a run's beginning until no run stands, and asks the menus' pictures
// only where no run stands (READ: src/app/game.ts, `core.onRun` and `refresh`: `if (core.state() === null)`;
// src/app/world.ts, `holds`). So which of the two the page holds under Mount won is whether a run stands there:
//   - Mount won over a lord's Victory (game-plan/GAME-PLAN-exact-rules.md l.89, F6; l.172 "Returns to Victory
//     with continuation pending"): the run stands, so the land is held and the menus' pictures are not; the
//     ledger's peak counts that as the base and the land (src/app/doorways/picture-memory.mjs).
//   - Mount won from Main's VIEW VICTORY: no run stands, so no land is held; it is a menu among the menus.
// That no screen over a run asks a picture of the menus' hold is the kit's test (tests/ui/paint-hold-ride.test.ts).
// NOT PLAYED on the built page: no ride of a lord's level is carried as a replay; the stand-in check's line 6
// measures the same rule on the page's other roads.
// The ride is tests/app/mount-road.test.ts's: a whole first level on a quiet field with a lord's victory laid in
// the state as the lord's module lays it; the mount and the lands are read from the data. No number of the game
// is typed here.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { firstRideStart } from '../../src/sim/index';
import { VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE, WON, landOfMount } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, quietField, windowOf } from '../app/helpers';

// The test's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// rides the real loop names its own limit, of four minutes at least, and stands on no default).
const RIDE_MS = 240_000;
const WINDOW = WINDOW_NAMES.find((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object')!;
const BACK = 'back';
const MAIN = 'run.result.main_menu';

/** A page whose first ride ends in a Clear with a lord's victory locked, standing on its Victory. */
async function won(): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField });
  core.act('menu.title.ride');
  const state = core.state()!;
  const land = landCode(state.meta.level.land)!;
  const mount = WON.find((m) => landOfMount(m) === land) ?? WON[0]!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[land] = others; });
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe('victory');
  await saves.retry();
  return core;
}

describe('what stands under Mount won: a run, and so a land, or neither', () => {
  it('over a lord\'s Victory the run stands under Mount won and under the Victory it returns to, until Mount won\'s CONTINUE leaves it', async () => {
    const core = await won();
    expect(core.state()).not.toBeNull();
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id).toBe('mount_won');
    // The run, ended and still on hand: the page holds its land, and asks no picture of the menus' hold.
    expect(core.state()).not.toBeNull();
    expect(core.state()!.run.end?.route).toBe(CLEAR);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe('victory');
    expect(core.state()).not.toBeNull();
    expect(core.state()!.run.end?.route).toBe(CLEAR);
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id).toBe('mount_won');
    expect(core.state()).not.toBeNull();
    expect(core.state()!.run.end?.route).toBe(CLEAR);
    // CONTINUE of the mount leaves the run: from here the page lets the land go and holds the menus' pictures.
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(core.state()).toBeNull();
    expect(core.screen().id).toBe('world_map');
  }, RIDE_MS);

  it('from Main\'s VIEW VICTORY no run stands under Mount won: no land is held there', async () => {
    const core = await won();
    expect(core.act(MAIN)).toBe('screen');
    expect(core.screen().id).toBe('main_menu');
    expect(core.state()).toBeNull();
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.screen().id).toBe('mount_won');
    expect(core.state()).toBeNull();
  }, RIDE_MS);
});
