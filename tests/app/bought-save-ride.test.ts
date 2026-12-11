// OWED O353 on a page WITH A SAVE (the screens app builder's lot of Dec 10, 2026, 5:17 PM MT: "what the account
// bought does not reach the ride: permanentRanks, purchases, poolUnlocks, firstRun"). The row's cure stands
// under 46b9d954 (src/app/bought.ts `boughtOf`, laid by `startOf` of src/app/core.ts) and tests/app/loan.test.ts
// holds it on a page with NO save, whose account is kept in memory and whose ride begins at the Title. This
// file holds the same for the page a player meets: the profile's own save, and a ride begun from Main.
// game-plan/GAME-PLAN-exact-rules.md l.13 (A3): "The card pool ... includes the starter, the always-open pool,
// bought card-pool unlocks ... Admission is fixed at Ride"; l.75 (E5): BUY "unlocks the item in every new run's
// pool"; l.49 (D2): "On first opening of the first run, the first chest uses `first_chest_rank_count`"; l.227
// (J21): "no later run gets the first-run count override"; l.141 (I1): "A fresh profile opens at Title with
// ... primary Ride".
// NOT A RED: no test here failed on the head it was written over. The second was seen to fail with the line
// of `startOf` that lays what was bought taken out by hand, and both with `firstRun` turned round; each hand
// was put back.
// No number of the game is typed here: the ids, the ranks and the schedule are the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { knownIds } from '../../src/app/save/account';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The first reference window (the table's `note` is a line of words, not a window). */
const WINDOW = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object')[0]!;
/** The road from Main to the Loadout of the level the map opens on, and the press that rides. */
const TO_LOADOUT: [string, string][] = [['level_select', 'world_map'], ['menu.map.enter', 'land_view'], ['menu.land.start', 'loadout']];
const RIDE_OUT = 'menu.loadout.ride_out';

async function page(): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField }) };
}
function walk(core: Core, road: [string, string][]): void {
  for (const [control, screen] of road) {
    if (core.act(control) !== 'screen' || core.screen().id !== screen) throw new Error(`the test's own road: ${control} did not lead to ${screen}; the screen is ${JSON.stringify(core.screen())}`);
  }
}

describe('O353 with a save: what the profile bought reaches the ride it begins', () => {
  it('a new profile\'s first Ride at the Title: a first run, with no rank, no single purchase and no unlock', async () => {
    const { core } = await page();
    expect(core.act('menu.title.ride')).toBe('screen');
    const start = core.state()!.meta.start;
    expect(start.firstRun, 'the Title\'s Ride of a new profile begins a first run (D2)').toBe(true);
    expect(start.permanentRanks).toEqual({});
    expect(Object.values(start.purchases).some(Boolean), 'a single purchase on a new profile\'s ride').toBe(false);
    expect(start.poolUnlocks).toEqual([]);
  }, RIDES_LOOP_MS);

  it('a profile that bought every rank, every single purchase and a found weapon: the ride begun from Main holds them, and is no first run', async () => {
    const { saves, core } = await page();
    const known = knownIds();
    const ranks = Object.fromEntries([...known.upgrades].map(([id, most]) => [id, most]));
    const found = String(REVEAL_SCHEDULE[0]!.weapon);
    expect(Object.keys(ranks).length, 'the data names permanent upgrades').toBeGreaterThan(0);
    expect(known.singles.size, 'the data names single purchases').toBeGreaterThan(0);
    await saves.changeAccount((draft) => {
      draft.ranks = { ...ranks };
      draft.purchases = [...known.singles];
      draft.unlocks.weapons = [found];
    });
    core.openScreen('title', 'returning_main');
    walk(core, [['menu.title.main_menu', 'main_menu'], ...TO_LOADOUT]);
    if (core.act(RIDE_OUT) !== 'screen' || core.state() === null) throw new Error('the test\'s own road: Ride out began no ride');
    const start = core.state()!.meta.start;
    expect(start.permanentRanks, 'the ranks of the save are the start\'s, by the same ids').toEqual(ranks);
    expect(Object.values(start.purchases).every(Boolean), `the three single purchases of the start: ${JSON.stringify(start.purchases)}`).toBe(true);
    expect(start.poolUnlocks.map(String), 'the found weapon bought is in the start\'s unlocks (E5)').toContain(found);
    expect(start.firstRun, 'a ride begun from Main is no first run (J21)').toBe(false);
  }, RIDES_LOOP_MS);
});
