// OWED O3195: THE AMOUNT THE REFUND PROMPT NAMES IS WHAT THE WALLET HAS ROOM FOR UNDER ITS BOUND
// (the binder's side of floor reader 7's tests/app/refund-prompt-names-what-the-wallet-takes.test.ts, which
// holds on the app's own road that the prompt does not name what REFUND does not add, and leaves open which
// amount it names instead).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.137, H10: "The wallet stops there: gold banked past it is not
// added." l.199, I8: "Refund returns the exact amount paid for every held upgrade rank and all three owned
// single purchases, without a fee. Confirm the amount". game-plan/GAME-PLAN-text.md l.495,
// `menu.upgrades.refund_body`: "You get {amount} gold back. ...".
//
// WHAT IS HELD, on every composed file of the prompt, an account that bought at the forge and whose wallet
// then stands so far under its bound:
//   as far as all that was spent, and twice as far: the prompt names all that was spent (as before);
//   half as far: it names that half, what the wallet takes;
//   at the bound: it names nothing to come back, by the count of none;
//   with no wallet on hand (no save yet): all that was spent, as before.
// and the wallet's own figure is the account's, whatever the amount.
// NOT HELD: that the save adds exactly the amount named (the save's own tests hold the bound; floor reader 7's
// file holds that less than was paid is added); which words the prompt says; a built page.
// No number of the game is typed: the bound is the data's `wallet_gold_max`, the prices are the forge's own.
// What is typed: HALF, a share of this file's own.
// The time limit of every test of this file is taken by its first import (tests/ui/limits.test.ts).
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { count, each, named } from '../../../src/ui/bind';
import { show } from '../../../src/ui/binders/refund_confirm';
import type { RefundView } from '../../../src/ui/binders/refund_confirm';
import { KINDS, SINGLES, newSaveView as newForge, rankCap, spent } from '../../../src/ui/binders/upgrades';
import type { LayoutElement } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { carried, said } from './g2-kit';

const FILES = carried('refund_confirm');
const BODY = 'menu.upgrades.refund_body';
const BOUND = settingNumber('wallet_gold_max');
const HALF = 2;
/** What the account bought: every rank of the first kind and the first single purchase. */
const BOUGHT = { ...newForge(), ranks: { [KINDS[0]!.id]: rankCap() }, singles: [SINGLES[0]!] };
const ALL = spent(BOUGHT);
const shown = (elements: LayoutElement[], view: RefundView): LayoutElement[] => { const copy = structuredClone(elements); show(copy, view); return copy; };
const lines = (elements: LayoutElement[]): string[] => [...each(elements)].filter((el) => el.hidden !== true).map(said).filter((l) => l !== '');
/** The prompt of an account whose wallet stands `room` under its bound. */
const withRoom = (elements: LayoutElement[], room: number): LayoutElement[] => shown(elements, { forge: { ...BOUGHT, gold: BOUND - room }, savedRun: false });

describe('the amount the Refund prompt names, and the wallet\'s bound (H10; row O3195)', () => {
  it('the rig: something was spent, less than the bound, and every window\'s file is read', () => {
    expect(ALL).toBeGreaterThan([].length);
    expect(ALL * HALF).toBeLessThan(BOUND);
    expect(Math.floor(ALL / HALF)).toBeGreaterThan([].length);
    expect(FILES.length).toBeGreaterThan([].length);
  });

  it('room for all that was spent, and room for twice that: the prompt names all that was spent', () => {
    for (const { name, file } of FILES) {
      for (const room of [ALL, ALL * HALF]) expect(lines(withRoom(file.elements, room)), `${name}, room ${count(room)}`).toContain(words(BODY, { amount: count(ALL) }));
    }
  });

  it('room for half of what was spent: the prompt names that half, and not all that was spent', () => {
    const half = Math.floor(ALL / HALF);
    for (const { name, file } of FILES) {
      const all = lines(withRoom(file.elements, half));
      expect(all, name).toContain(words(BODY, { amount: count(half) }));
      expect(all, name).not.toContain(words(BODY, { amount: count(ALL) }));
    }
  });

  it('a wallet at its bound: the prompt names nothing to come back', () => {
    for (const { name, file } of FILES) {
      const all = lines(withRoom(file.elements, [].length));
      expect(all, name).toContain(words(BODY, { amount: count([].length) }));
      expect(all, name).not.toContain(words(BODY, { amount: count(ALL) }));
    }
  });

  it('no wallet on hand: the prompt names all that was spent', () => {
    for (const { name, file } of FILES) expect(lines(shown(file.elements, { forge: { ...BOUGHT, gold: null }, savedRun: false })), name).toContain(words(BODY, { amount: count(ALL) }));
  });

  it('the wallet\'s own figure is the account\'s gold, whatever the amount named', () => {
    for (const { name, file } of FILES) {
      for (const room of [[].length, Math.floor(ALL / HALF), ALL]) expect(said(named(withRoom(file.elements, room), 'wallet')), `${name}, room ${count(room)}`).toBe(count(BOUND - room));
    }
  });
});
