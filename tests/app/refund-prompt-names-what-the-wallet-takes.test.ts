// OWED O3195: THE REFUND PROMPT NAMES NO AMOUNT THE WALLET AT ITS BOUND DOES NOT TAKE
// (floor reader 7's walk 256 of Dec 11, 2026, on the lead's word fr7r3 (2) of 3:50 PM MT that day; the keeper's
// number of that day).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.137, H10: "The wallet's bound is seven digits ... The wallet
// stops there: gold banked past it is not added." l.199, I8: "Refund returns the exact amount paid for every
// held upgrade rank and all three owned single purchases, without a fee. Confirm the amount and reset those
// account purchases as one operation." game-plan/GAME-PLAN-text.md l.495, `menu.upgrades.refund_body`: "You
// get {amount} gold back. ..." THE RULING (the lead's mail fr7r3 (2)): "A refund at the bound that adds nothing
// is the letter: NO fault row. If a prompt names an amount that is then not paid, that is a row for the
// screens owner".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. A wallet at its bound, or near it, and upgrades bought before it
// came there. He opens REFUND; the prompt says he gets all he spent back; he confirms; the ranks are gone and
// the wallet took nothing, or a part. The prompt told him an amount he was not paid.
//
// WHY, by reading. The prompt's amount is all the gold spent at the forge (src/ui/binders/refund_confirm.ts,
// `amount: count(spent(view.forge))`; tests/ui/binders/refund_confirm.test.ts holds that on accounts far from
// the bound), and the save adds what the wallet has room for. THE CURE IS NOT THIS FILE'S AND NOT ITS WRITER'S,
// and this file takes either: the amount named is the amount paid, or the prompt says it another way.
//
// WHAT IS HELD, under Node, on every window, a rank bought at the forge by the app's own road and the wallet
// then set as later banking leaves it:
//   THE CONTROL, green today: the wallet has room for all that was paid: the prompt says the plan's sentence
//     with that amount, and REFUND adds exactly it.
//   OWED: the wallet stands at its bound, and the wallet has room for half of what was paid: REFUND adds less
//     than was paid (H10's letter, green today), and the prompt does NOT say the plan's sentence with the
//     amount paid at the forge.
// NOT HELD: which words the prompt says instead; a saved run's line; the three single purchases; a built page.
// No number of the game is typed: the bound is the data's `wallet_gold_max`, the price is what the forge took,
// the sentence is the words' own. What is typed: the controls of the road, by their binders' names.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import { count } from '../../src/ui/bind';
import { CONFIRM as BUY_CONFIRM } from '../../src/ui/binders/buy_confirm';
import { UPGRADES } from '../../src/ui/binders/main_menu';
import { CONFIRM as REFUND_CONFIRM } from '../../src/ui/binders/refund_confirm';
import { BUY, KINDS, REFUND, rowControl } from '../../src/ui/binders/upgrades';
import { words } from '../../src/ui/words';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, windowOf } from './helpers';

/** This file's own time limit: a road of menus on each window. */
const REFUND_BOUND_MS = RIDES_REAL_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BOUND = settingNumber('wallet_gold_max');
const KIND = KINDS[0]!.id;
const BODY = 'menu.upgrades.refund_body';
const HALF = 2;

interface Page { saves: Saves; core: Core }
const gold = (page: Page): number => page.saves.account().gold;
async function press(page: Page, control: string): Promise<void> {
  expect(page.core.act(control), `${control} on ${page.core.screen().id}/${String(page.core.screen().moment)}`).not.toBe('none');
  await page.saves.retry();
}
const said = (page: Page): string[] => composed(page.core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

/** A rank bought at the forge from a wallet at its bound; then the wallet stands `room(paid)` under the bound, and the prompt is open. */
async function atPrompt(window: string, room: (paid: number) => number): Promise<{ page: Page; paid: number }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => { draft.gold = BOUND; });
  const page: Page = { saves, core: createCore({ window: windowOf(window), seed: SEED, saves }) };
  page.core.openScreen('title', 'returning_main');
  for (const control of ['menu.title.main_menu', UPGRADES, rowControl(KIND), BUY, BUY_CONFIRM]) await press(page, control);
  const paid = BOUND - gold(page);
  expect(paid).toBeGreaterThan(0);
  // The gold banked since: the wallet as later rides leave it.
  await saves.changeAccount((draft) => { draft.gold = BOUND - room(paid); });
  await press(page, 'back');
  for (const control of [UPGRADES, REFUND]) await press(page, control);
  expect(page.core.screen().id).toBe('refund_confirm');
  return { page, paid };
}

describe('the Refund prompt and the wallet\'s bound (H10; the lead\'s word fr7r3 (2))', () => {
  for (const window of WINDOWS) {
    it(`THE CONTROL: ${window}: with room for all that was paid, the prompt names it and REFUND adds exactly it`, { timeout: REFUND_BOUND_MS }, async () => {
      const { page, paid } = await atPrompt(window, (all) => all);
      expect(said(page)).toContain(words(BODY, { amount: count(paid) }));
      const before = gold(page);
      await press(page, REFUND_CONFIRM);
      expect(gold(page) - before).toBe(paid);
    });
    for (const [name, room] of [['at its bound', () => 0], ['with room for half of what was paid', (all: number) => Math.floor(all / HALF)]] as const) {
      it(`${window}: the wallet ${name}: the prompt does not name the amount paid at the forge, which REFUND does not add`, { timeout: REFUND_BOUND_MS }, async () => {
        const { page, paid } = await atPrompt(window, room);
        const told = said(page);
        const before = gold(page);
        await press(page, REFUND_CONFIRM);
        const added = gold(page) - before;
        expect(added, 'the wallet took all that was paid: the rig is not at the bound').toBeLessThan(paid);
        expect(told, `the prompt said the wallet gets ${count(paid)} back; REFUND added ${count(added)}`).not.toContain(words(BODY, { amount: count(paid) }));
      });
    }
  }
});
