// THE FIRST DEFEAT'S RESULTS POINT TO WHAT THE GOLD CAN BUY, ON A REAL RIDE.
// game-plan/LEAD-RULINGS.md LR58: "The first defeat's results point to what the gold can buy (a rank, or a
// starter weapon)". game-plan/GAME-PLAN-exact-rules.md l.143 (I2): "On a first defeat, highlight an actual
// upgrade rank or starter the wallet can buy, if any, using current costs, not a sample number (`LR58`)".
// game-plan/SCREENS-run.md l.1358: the Defeat's buttons are "accompanied on a player's first defeat on
// Borderland Keep level 1 at or after the first boss time by `Your gold can buy MIGHT.` per `LR58`".
// game-plan/GAME-PLAN-text.md l.326 (`run.defeat.first_buy_hint`): "First defeat only ... the build names a
// rank or a starter the wallet really covers".
//
// ON MAIN (caf5e0f3) the binder shows the line where the app tells it the fact `firstBuy` (whether the save
// held no defeat before, and what the wallet covers: src/ui/binders/results.ts, `firstBuyName`), and
// tests/ui/binders/results-first-buy.test.ts holds the binder with the fact handed in by hand. No line of
// `src` outside that binder names the fact: the app tells it nothing, so on a ride begun from the Title the
// line is hidden on every Defeat.
//
// HERE, on the road of src/app/core.ts over a new save, in each window of the showcase: the Title's RIDE,
// the first level ridden with no foe on the field to its first boss time, the rider's death, the Defeat.
//  - with a purse that covers a thing the Defeat shows the line once, it names a thing the plan lets it name
//    (a kind of upgrade or a starter gold buys), and that thing's BUY is live with the wallet as it stands;
//  - the qualifying defeat's own pay covers the highlighted rank without selecting another row;
//  - a death before the first boss time shows none; the save's second defeat shows none.
// Which of several things the wallet covers is named is not held here (the lead's PICK of Dec 6: the first
// the shop lists). No number of the game is typed: the boss time is the data's, the purse is the save's own
// bound, the names are read from the data (tests/data/first-buy-fills.ts).
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { bossTimesS, nameInSentence, settingNumber } from '../../src/data/index';
import { CONFIRM } from '../../src/ui/binders/buy_confirm';
import { rankPrice, rowControl } from '../../src/ui/binders/upgrades';
import { ticksOf } from '../../src/sim/contract/ticks';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { nameOf, words } from '../../src/ui/words';
import { UPGRADE_BLANK, firstBuyFills, firstBuyHintKey } from '../data/first-buy-fills';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, toDefeat, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const RIDE = 'menu.title.ride';
const DEFEAT = 'defeat';
const RETRY = 'run.result.retry';
const TO_UPGRADES = 'run.result.upgrades';
const TO_MAIN = 'run.result.main_menu';
const UPGRADES = 'upgrades';
const KIND = 'menu.upgrades.up_';
const BUY_RANK = 'menu.upgrades.buy';
const TO_STORE = 'menu.main.store';
const STORE_ITEM = 'menu.store.item.';
const BUY_ITEM = 'menu.store.buy';
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/save-wiring.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;

/** The line's words about its blank: what stands before the thing's name and after it. */
const MARK = '\u00a7';
const [HEAD, TAIL] = words(firstBuyHintKey(), { [UPGRADE_BLANK]: MARK }).split(MARK) as [string, string];
/** The names the line may hold, as they stand in a sentence (tests/ui/binders/results-first-buy.test.ts). */
const FILLS = firstBuyFills().map(nameInSentence);

interface Page { saves: Saves; core: Core }
/** A page on a new store: the save opened, the app's core over it, no foe on the field. */
async function page(window: string, purse: boolean): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  if (purse) await saves.changeAccount((draft) => { draft.gold = RICH; });
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }) };
}
/** Everything asked of the store so far has been answered. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
/** The first boss time of the level ridden, on the wave clock, in ticks. */
const bossAt = (core: Core): number => ticksOf(bossTimesS(core.state()!.meta.level.level)[0]!);
/** The ride on hand stepped to its level's first boss time, or left where it stands; then the death, and the Defeat. */
async function fall({ core, saves }: Page, atBoss: boolean): Promise<void> {
  core.step();
  const at = bossAt(core);
  for (let n = 0; atBoss && core.state()!.clock.wave < at; n += 1) {
    if (n > at + at || !core.step()) throw new Error(`The ride did not reach its first boss time: the wave clock stands at ${core.state()!.clock.wave} of ${at}, the screen is ${JSON.stringify(core.screen())}.`);
  }
  if (!atBoss) expect(core.state()!.clock.wave, 'the death falls before the first boss time').toBeLessThan(at);
  toDefeat(core);
  await settled(saves);
  core.step();
  expect(core.screen().id).toBe(DEFEAT);
  if (atBoss) expect(core.state()!.clock.wave, 'the Defeat stands at or after the first boss time').toBeGreaterThanOrEqual(at);
}
/** A first ride from the Title of a new save, ended by a death. */
async function firstDefeat(window: string, purse: boolean, atBoss = true): Promise<Page> {
  const at = await page(window, purse);
  expect(at.core.act(RIDE)).toBe('screen');
  await fall(at, atBoss);
  expect(Object.keys(at.saves.account().receipts).length, 'the save holds this defeat and no other').toBe(1);
  return at;
}
/** The names the Defeat's line holds: one for each line of the screen that says the hint. */
function named(core: Core): string[] {
  return composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text.replace(/\s+/g, ' ').trim()] : []))
    .filter((text) => text.startsWith(HEAD) && text.endsWith(TAIL) && text.length > HEAD.length + TAIL.length)
    .map((text) => text.slice(HEAD.length, text.length - TAIL.length));
}
/** The thing named can be bought with the wallet as it stands: a kind's BUY from the Defeat's own UPGRADES, a starter's from the Store. */
function buyIsLive(core: Core, name: string): void {
  expect(FILLS, `"${name}" is a kind of upgrade or a starter gold buys`).toContain(name);
  press(core, TO_UPGRADES);
  expect(core.screen().id).toBe(UPGRADES);
  const kind = live(core).find((id) => id.startsWith(KIND) && nameInSentence(words(id)) === name);
  if (kind !== undefined) {
    core.act(kind);
    expect(live(core), `the wallet covers a rank of "${name}": its BUY is live`).toContain(BUY_RANK);
    return;
  }
  press(core, 'back');
  expect(core.screen().id).toBe(DEFEAT);
  press(core, TO_MAIN);
  press(core, TO_STORE);
  const item = live(core).find((id) => id.startsWith(STORE_ITEM) && nameOf(id.slice(STORE_ITEM.length)) === name);
  expect(item, `"${name}" stands in the Store`).toBeDefined();
  core.act(item!);
  expect(live(core), `the wallet covers "${name}": its BUY is live`).toContain(BUY_ITEM);
}

describe('the first defeat\'s results point to what the gold can buy (LR58; exact rules l.143, I2; SCREENS-run.md l.1358)', () => {
  for (const window of WINDOWS) {
    it(`${window}: a new save's first Defeat of Level 1, at the first boss time, with a purse that covers a thing, shows the line once, and the thing it names can be bought`, async () => {
      const { core } = await firstDefeat(window, true);
      const names = named(core);
      expect(names.length, 'the Defeat says once what the gold can buy').toBe(1);
      buyIsLive(core, names[0]!);
    });
  }

  it('the first boss loss funds its suggested rank and opens directly on it, ready to buy and retry', async () => {
    const { core, saves } = await firstDefeat(WINDOWS[0]!, false);
    const wallet = saves.account().gold;
    expect(wallet).toBe(settingNumber('first_defeat_least_gold'));
    const names = named(core);
    expect(names).toHaveLength(1);
    const focus = new Focus();
    const current = () => focus.on(core.screen(), composed(core).controls);
    const confirm = () => takeIntent(core, focus, composed(core).controls, { kind: 'confirm' });
    for (let i = 0; i < live(core).length && current() !== TO_UPGRADES; i++) {
      takeIntent(core, focus, composed(core).controls, { kind: 'focus', step: 1 });
    }
    expect(current()).toBe(TO_UPGRADES);
    confirm();
    const { selected } = core.view() as { selected: string };
    expect(nameInSentence(words(rowControl(selected)))).toBe(names[0]);
    expect(current()).toBe(rowControl(selected));
    confirm();
    expect(current()).toBe(CONFIRM);
    confirm();
    await settled(saves);
    expect(saves.account().gold).toBe(wallet - rankPrice(selected, 1));
    press(core, 'back');
    press(core, RETRY);
    press(core, RIDE_OUT);
    expect(core.state()!.meta.start.permanentRanks[selected]).toBe(1);
    expect(core.state()!.meta.start.defeatedBefore).toBe(true);
  });

  it('a death before the first boss time shows no line', async () => {
    const { core } = await firstDefeat(WINDOWS[0]!, true, false);
    expect(named(core)).toEqual([]);
  });

  it('the save\'s second defeat shows no line', async () => {
    const at = await firstDefeat(WINDOWS[0]!, true);
    press(at.core, RETRY);
    press(at.core, RIDE_OUT);
    await fall(at, true);
    expect(Object.keys(at.saves.account().receipts).length, 'the save holds two defeats').toBe(2);
    expect(named(at.core)).toEqual([]);
  });
});
