// THE LOADOUT'S BUY PROMPT WITH A WALLET SHORT OF THE PRICE (work/OWED.md O2968; ruled by the lead, Dec 10,
// 2026, 10:39 PM MT, his fr3r186: "a true fault; a working pick of mine, the keepers pick: on the Loadout the
// Buy prompt for a starter the wallet does not cover opens with BUY dead and the Stores line of the gold that
// is short, the focus on CANCEL (I8 read at l.199: the same confirmation and wallet check in Store and
// Loadout; settings l.316)").
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.199 (I8): "Use the same weapon purchase confirmation and
// wallet check whether the entry is in Store or Loadout"; game-plan/GAME-PLAN-settings.md l.316: "the Buy
// prompt opens ... with `CANCEL` in focus for a weapon or a look, which cannot [be refunded] (LR433)"; the
// Store's own word for a thing the wallet cannot pay (src/data/text.json `menu.store.short`,
// `Need {amount} more gold.`; src/data/ui/screens_menus.json: "An item the wallet cannot pay for: Need
// {amount} more gold., BUY disabled.").
// WHAT WAS FOUND on main caf5e0f3 (floor reader 3, Dec 10, 2026, 10:25 PM MT, four windows): a new save, the
// first ride lost, the Defeat's RETRY, the Loadout; a press on a starter for sale opens `BUY <NAME>?` with BUY
// LIVE; the press on BUY answers nothing, moves no gold and says no word of why. The Store, with the same
// wallet, shows BUY dead and the line of the gold that is short.
// WHAT IS HELD, in each window of the showcase, on the road of src/app/core.ts over a new save:
//  - the prompt opened over the Loadout with a wallet short of the price shows BUY and takes no press on it;
//  - it tells the Store's line with the gold that is short, the price less the wallet, by the words' own key;
//  - guards, green on main: the focus stands on CANCEL; a press on BUY buys nothing and CANCEL returns to the
//    Loadout with the wallet and the weapons as they were; with a wallet of the price to the coin BUY is
//    live, no line of gold short is told, and the press buys.
// No number of the game is typed: the price is the catalogue's, read of the prompt's own view
// (src/ui/binders/buy_confirm.ts `priceOf`), the wallet the account's after the first ride lost.
// NOT HELD HERE: where the line stands and how BUY is drawn dead; the screen under the prompt (O2969).
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { count } from '../../src/ui/bind';
import { priceOf, thingOf } from '../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../src/ui/binders/buy_confirm';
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
const SHORT = 'menu.store.short';

interface Page { saves: Saves; core: Core }
/** Everything asked of the store so far has been answered. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const controls = (core: Core) => composed(core).controls;
const live = (core: Core): string[] => controls(core).filter((c) => c.enabled).map((c) => c.id);
const shown = (core: Core): string[] => controls(core).map((c) => c.id);
const told = (core: Core): string[] => composed(core).items.flatMap((i) => (i.kind === 'text' ? [i.text] : []));
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
/** The line of the gold short, for any amount: the words' own, with the amount cut out. */
const [SHORT_HEAD, SHORT_TAIL] = words(SHORT, { amount: '\u0000' }).split('\u0000') as [string, string];
const shortLines = (texts: string[]): string[] => texts.filter((t) => t.startsWith(SHORT_HEAD) && t.endsWith(SHORT_TAIL) && t.length > SHORT_HEAD.length + SHORT_TAIL.length);

/** A new save; the Title's RIDE; the first ride lost; the Defeat's RETRY: the Loadout stands. */
async function atLoadout(window: string): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  press(core, RIDE); core.step();
  toDefeat(core);
  await settled(saves); core.step();
  press(core, RETRY);
  expect(core.screen().id).toBe(LOADOUT);
  return { saves, core };
}
/** The first starter whose tile opens the Buy prompt, with the thing it sells and its price by the prompt's own view; the prompt is left by CANCEL. On a new save a press on a tile not for sale changes nothing. */
function forSale(core: Core): { tile: string; thing: string; price: number } {
  for (const tile of live(core).filter((id) => id.startsWith(TILE))) {
    core.act(tile);
    if (core.screen().id !== PROMPT) continue;
    const view = core.view() as BuyView;
    const thing = thingOf(view), price = priceOf(view);
    press(core, CANCEL);
    expect(thing, `${tile} sells a thing`).toBeDefined();
    expect(price, `${tile} has a price in the catalogue`).not.toBeNull();
    return { tile, thing: thing!, price: price! };
  }
  throw new Error('no starter of the Loadout opens the Buy prompt');
}
/** What the purchase of a weapon moves: the wallet and the weapons unlocked (src/app/save/account.ts). */
const kept = (saves: Saves) => { const a = saves.account()!; return { gold: a.gold, weapons: [...a.unlocks.weapons] }; };

describe.each(WINDOWS)('%s: the Loadout\'s Buy prompt with a wallet short of the price (work/OWED.md O2968)', (window) => {
  it('BUY is shown and takes no press', async () => {
    const { core, saves } = await atLoadout(window);
    const { tile, price } = forSale(core);
    expect(saves.account()!.gold, 'the wallet after the first ride lost is short of the price').toBeLessThan(price);
    press(core, tile);
    expect(core.screen().id).toBe(PROMPT);
    expect(shown(core), 'BUY is on the prompt').toContain(BUY);
    expect(live(core), 'BUY takes no press').not.toContain(BUY);
  });

  it('the prompt tells the Store\'s line with the gold that is short', async () => {
    const { core, saves } = await atLoadout(window);
    const { tile, price } = forSale(core);
    const short = price - saves.account()!.gold;
    expect(short).toBeGreaterThan(0);
    expect(shortLines(told(core)), 'the Loadout itself tells no such line').toEqual([]);
    press(core, tile);
    expect(core.screen().id).toBe(PROMPT);
    expect(shortLines(told(core))).toEqual([words(SHORT, { amount: count(short) })]);
  });

  it('guards: the focus is on CANCEL; a press on BUY buys nothing; CANCEL returns to the Loadout with the account as it was', async () => {
    const { core, saves } = await atLoadout(window);
    const { tile } = forSale(core);
    const before = kept(saves);
    press(core, tile);
    expect(core.screen().id).toBe(PROMPT);
    expect(new Focus().on(core.screen(), controls(core))).toBe(CANCEL);
    core.act(BUY);
    await settled(saves);
    expect(core.screen().id, 'the prompt stands').toBe(PROMPT);
    expect(kept(saves)).toEqual(before);
    press(core, CANCEL);
    expect(core.screen().id).toBe(LOADOUT);
    expect(kept(saves)).toEqual(before);
  });

  it('a guard: with a wallet of the price to the coin BUY is live, no line of gold short is told, and the press buys', async () => {
    const { core, saves } = await atLoadout(window);
    const { tile, thing, price } = forSale(core);
    await saves.changeAccount((draft) => { draft.gold = price; });
    await settled(saves);
    const before = kept(saves);
    press(core, tile);
    expect(core.screen().id).toBe(PROMPT);
    expect(shortLines(told(core))).toEqual([]);
    expect(new Focus().on(core.screen(), controls(core))).toBe(CANCEL);
    press(core, BUY);
    await settled(saves);
    expect(core.screen().id).toBe(LOADOUT);
    expect(kept(saves)).toEqual({ gold: 0, weapons: [...before.weapons, thing] });
  });
});
