// THE LOADOUT DIMMED UNDER THE BUY PROMPT IS THE LOADOUT AS IT STOOD (work/OWED.md O2969).
//
// THE PLAN: game-plan/SCREENS-menus.md l.582 (the Loadout: "Chosen land and level; Back restores that
// selection ... The starters and the found weapons carry their names and prices on their tiles"); l.501
// ("each purchasable, unowned starter shows coin and `price_starter_weapon` ... and opens the shared Buy
// confirm when selected ... Add selected stage"); l.567 (the proof of the shared prompt: "Show the shared
// Save B Pyre Nova confirm over that device's UI40 Weapons parent as in UI38's Loadout parent ... Cancel
// returns to the same tab/focus"): the prompt stands over its parent, the screen that opened it.
// game-plan/GAME-PLAN-exact-rules.md l.199 (I8): "Use the same weapon purchase confirmation ... whether the
// entry is in Store or Loadout".
//
// ON MAIN (caf5e0f3) the prompt opened from the Loadout lays on the screen under it the wallet, the mount
// and the starter equipped, and no more (src/ui/binders/buy_confirm.ts, `show`; the prompt's view over the
// Loadout is `{ over, gold, mount, starter, thing }`). All else under it is the composed file's sample:
//  - the level's line tells the sample's level (`Borderland Keep • Level 4`), whatever level the Loadout
//    was opened on (a new save's Retry: Level 1);
//  - a starter the account owns and does not ride is told with a price again, not `Owned` (a starter
//    bought with its price; the Greatsword, which no gold buys, with the price of nothing).
// Under the prompt opened from the Store the Store is laid whole of the account (`showStore`), and tells
// what it told.
//
// HERE, on the road of src/app/core.ts over a new save with a purse, in each window of the showcase: the
// Title's RIDE, the first ride lost, the Defeat's RETRY, the Loadout; a press on the first starter for sale.
//  - the level's line the Loadout told is told under the prompt, and no line of another level;
//  - every word the Loadout told is told under the prompt still (the level's line apart, held above), with
//    one starter bought, and with the starter bought ridden;
//  - a guard, green on main: CANCEL and BUY each return to the Loadout telling its level.
// The words are the data's (`menu.main.land_line` over the lands' own names and levels); no number of the
// game is typed. NOT HELD HERE: where each word stands; the mounts under the prompt (a new save owns one);
// the found weapons; the prompt opened from the Store or from Upgrades; a wallet short of the price (O2968).
// On the sideways phone the starters' tiles stand under the fold of the Loadout's list as it opens, so
// their words are not told there before or under the prompt: the second case holds nothing in that window.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { levels } from '../../src/data/index';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, toDefeat, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const RIDE = 'menu.title.ride';
const RETRY = 'run.result.retry';
const LOADOUT = 'loadout';
const PROMPT = 'buy_confirm';
const TILE = 'tile_starter_';
const BUY = 'menu.store.buy.confirm';
const CANCEL = 'menu.common.cancel';
const LAND_LINE = 'menu.main.land_line';
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/save-wiring.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;

/** The line of every level of every land, as a screen tells one. */
const LINES: string[] = levels.flatMap((land) => land.levels.map((l) => words(LAND_LINE, { land: land.name, level: l.level })));

interface Page { saves: Saves; core: Core }
/** Everything asked of the store so far has been answered. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const told = (core: Core): string[] => composed(core).items.flatMap((i) => (i.kind === 'text' ? [i.text] : []));
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
/** The words of `was` that `now` tells no more, each as often as it lacks. */
function lost(was: string[], now: string[]): string[] {
  const left = [...now], gone: string[] = [];
  for (const word of was) { const at = left.indexOf(word); if (at < 0) gone.push(word); else left.splice(at, 1); }
  return gone;
}
/** The lines of a level among what a screen tells. */
const levelLines = (words_: string[]): string[] => words_.filter((w) => LINES.includes(w));

/** A new save with a purse; the first ride lost; the Defeat's RETRY: the Loadout stands. */
async function atLoadout(window: string): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => { draft.gold = RICH; });
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  press(core, RIDE); core.step();
  toDefeat(core);
  await settled(saves); core.step();
  press(core, RETRY);
  expect(core.screen().id).toBe(LOADOUT);
  expect(levelLines(told(core)), 'the Loadout tells its level once').toHaveLength(1);
  return { saves, core };
}
/** The starters' tiles a press on which opens the Buy prompt, in the order shown: found by the press, then CANCEL. On a new save no other starter is owned, so a press on a tile not for sale changes nothing. */
function forSale(core: Core): string[] {
  return live(core).filter((id) => id.startsWith(TILE)).filter((id) => {
    core.act(id);
    if (core.screen().id !== PROMPT) return false;
    press(core, CANCEL);
    return true;
  });
}

describe.each(WINDOWS)('%s: the Loadout under the Buy prompt tells what the Loadout told (work/OWED.md O2969)', (window) => {
  it('the level\'s line under the prompt is the Loadout\'s, and no other level is named', async () => {
    const { core } = await atLoadout(window);
    const line = levelLines(told(core));
    const [first] = forSale(core);
    expect(first, 'a starter is for sale and its tile opens the prompt').toBeDefined();
    press(core, first!);
    expect(core.screen().id).toBe(PROMPT);
    expect(levelLines(told(core)), 'under the prompt').toEqual(line);
  });

  it('a starter bought, and then ridden: every word the Loadout told is told under the next prompt (the level\'s line apart)', async () => {
    const { core, saves } = await atLoadout(window);
    const [first, second] = forSale(core);
    expect(second, 'two starters are for sale').toBeDefined();
    press(core, first!); press(core, BUY);
    await settled(saves);
    expect(core.screen().id).toBe(LOADOUT);
    // The starter bought stands owned, not ridden.
    const owned = told(core);
    press(core, second!);
    expect(core.screen().id).toBe(PROMPT);
    expect(lost(owned, told(core)).filter((w) => !LINES.includes(w)), 'with a starter owned and not ridden').toEqual([]);
    press(core, CANCEL);
    // The starter bought is ridden: the first ride's starter stands owned, not ridden.
    press(core, first!);
    expect(core.screen().id, 'a press on an owned starter equips it and opens no prompt').toBe(LOADOUT);
    const ridden = told(core);
    press(core, second!);
    expect(core.screen().id).toBe(PROMPT);
    expect(lost(ridden, told(core)).filter((w) => !LINES.includes(w)), 'with the starter bought ridden').toEqual([]);
  });

  it('a guard: CANCEL and BUY each return to the Loadout telling its level', async () => {
    const { core, saves } = await atLoadout(window);
    const line = levelLines(told(core));
    const [first] = forSale(core);
    expect(first, 'a starter is for sale').toBeDefined();
    expect(core.screen().id).toBe(LOADOUT);
    expect(levelLines(told(core)), 'after CANCEL').toEqual(line);
    press(core, first!); press(core, BUY);
    await settled(saves);
    expect(core.screen().id).toBe(LOADOUT);
    expect(levelLines(told(core)), 'after BUY').toEqual(line);
  });
});
