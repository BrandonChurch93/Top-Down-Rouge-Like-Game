// The binder of Refund confirm: the prompt over the forge that gives back all the gold spent on upgrades.
// A menu: no run is on hand (state is null). Under the dim stands the forge itself, shown by the forge's own
// binder (./upgrades); over it the amount that comes back, and the line of a saved run where one is kept.
// See src/ui/bind.ts for a binder's shape.
import { settingNumber } from '../../data/index';
import { NO_VALUE, count, each, find, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { newSaveView as newForge, show as showForge, spent, viewOf as forgeOf } from './upgrades';
import type { ForgeView } from './upgrades';
import type { Step } from '../road';
import { cleared } from './g2/prompt-clear';
import { headed } from './g2/row-ink';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { hasRun } from './g2/account';
import type { Kept } from './g2/account';
import { DEED } from './g2/deeds';
import { pointed } from './g2/pointed';

export const screens = ['refund_confirm'] as const;

/** What the prompt shows: the account at the forge, and whether a run is saved. */
export interface RefundView { forge: ForgeView; savedRun: boolean }

const KEY = 'menu.upgrades.';
/** The control of the prompt's REFUND: the refund done. Its word is the forge's own REFUND, so it is named apart. */
export const CONFIRM = `${KEY}refund.confirm`;
/** The control of CANCEL: its own text key (src/ui/compose.ts, controlId). */
export const CANCEL = 'menu.common.cancel';

/** The composed moment of a view (research/round7/compose/list/SCREENS-menus.md, refund_confirm). */
export const momentOf = (view: RefundView): string => (view.savedRun ? 'refund_with_saved_run' : 'refund');

/**
 * WHAT THE PROMPT NAMES (row O3195; floor reader 7's tests/app/refund-prompt-names-what-the-wallet-takes.test.ts):
 * what a refund adds to the wallet. That is all the gold spent at the forge (exact-rules I8 l.199: "the exact
 * amount paid ... without a fee"), and no more than the room the wallet has under its bound (H10 l.137: "The
 * wallet stops there: gold banked past it is not added"; the save holds it so at every change of the account,
 * src/app/save/saves.ts `changeAccount`). Before this the prompt named all that was spent to a wallet that then
 * took a part of it, or nothing. A view with no wallet (no save on hand yet) has no bound to meet: all that
 * was spent. PICK (the row leaves two cures open, the amount named is the amount paid, or another line; the
 * plan has one line for the prompt, `menu.upgrades.refund_body`, and no other): the plan's line with the amount
 * the wallet takes, no new word. The plan's note on that line (game-plan/GAME-PLAN-text.md l.495) reads "All
 * gold spent on Upgrades": under the bound's room the two are one amount; at the bound this pick leaves the
 * note for H10, by the lead's word on the row ("If a prompt names an amount that is then not paid, that is a
 * row for the screens owner"). The lead's to turn. The bound is read by the name the save reads it by (src/app/save/numbers.ts
 * `SAVE_SETTING_NAMES.walletMax`); a binder takes no value of src/app (src/ui/binders/g2/account.ts, G's
 * ruling), so the name stands here a second time, held to the data's names by `settingNumber`'s type.
 * NOT CHANGED: what REFUND asks of the account (`press`: all that was spent; the save bounds it).
 */
export function taken(forge: ForgeView): number {
  const all = spent(forge);
  return forge.gold === null ? all : Math.min(all, Math.max(0, settingNumber('wallet_gold_max') - forge.gold));
}

/** Show the prompt and the forge under it on a file's elements, in place. */
export function show(elements: LayoutElement[], view: RefundView): void {
  const at = elements.findIndex((el) => (el as LayoutElement & { dim?: boolean }).dim === true);
  const under = at < 0 ? elements : elements.slice(0, at), over = at < 0 ? [] : elements.slice(at);
  showForge(under, view.forge);
  const gold = view.forge.gold === null ? NO_VALUE : count(view.forge.gold);
  for (const el of over) if (el.name.startsWith('wallet')) setText(el, gold);
  for (const el of each(over)) {
    if (el.text_key === `${KEY}refund_body`) el.vars = { amount: count(taken(view.forge)) };
    if (el.text_key === `${KEY}refund_saved`) { if (view.savedRun) delete el.hidden; else el.hidden = true; }
  }
  const confirm = find(over, (el) => el.role === 'primary');
  if (confirm !== null) confirm.control = CONFIRM;
}

/**
 * The view of a new save. PICK (game-plan/GAME-PLAN-exact-rules.md l.119, H1: a new profile holds nothing
 * bought and no saved run; no save is on hand until T21): the forge of a new save, no run saved.
 */
export function newSaveView(): RefundView { return { forge: newForge(), savedRun: false }; }

const laid: Binder = (elements, ctx) => show(elements, viewIn<RefundView>(ctx) ?? newSaveView());
/** The binder the page calls: what `laid` lays, the wallet's pill as wide as the gold it shows (./g2/wallet.ts), the head's row set by its ink (./g2/row-ink.ts), and the prompt set clear of the head of the panel dimmed under it (./g2/prompt-clear.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
export const bind: Binder = pointed(cleared(headed(walleted(laid))));

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/**
 * The view of an account: the forge under the prompt, and whether a ride is saved. The account save holds no
 * ride (the run save is its own record): the app says it by the account's `run`; where it does not, the view
 * before is kept.
 */
export function viewOf(account: Kept, was?: RefundView): RefundView {
  return { forge: forgeOf(account, was?.forge), savedRun: hasRun(account) ?? was?.savedRun ?? false };
}

/** A press: CANCEL returns to the forge; REFUND asks the account for the refund of all that was spent, then returns. */
export function press(view: RefundView, control: string): Step<RefundView> | null {
  if (control === CANCEL) return { kind: 'back', view };
  if (control === CONFIRM) return { kind: 'deed', view, deed: { type: DEED.refund, gold: spent(view.forge) }, then: 'back' };
  return null;
}
