// The binder of Buy confirm: the one prompt that stands over the Store, the Loadout and the forge before gold
// is spent. A menu: no run is on hand (state is null). Under the dim stands the screen the prompt was opened
// from, shown by that screen's own binder (./store, ./loadout, ./upgrades); over it the thing, its price and
// what the purchase means. See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, count, each, find, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf, words } from '../words';
import { shownStart, showMount, showStarter } from './loadout';
import { FOUND_TAB, ITEMS, LORD_TAB, itemOf, newSaveView as newStore, pickedOf, show as showStore, stateOf, tabOn, viewOf as storeOf } from './store';
import type { StoreView } from './store';
import { isSingle, newSaveView as newForge, priceOf as forgePrice, rankOf, rowsOf, show as showForge, valueOf, varsOf, viewOf as forgeOf } from './upgrades';
import type { ForgeView } from './upgrades';
import type { Deed, Step } from '../road';
import type { Kept } from './g2/account';
import { DEED, INTO } from './g2/deeds';
import { cleared } from './g2/prompt-clear';
import { layPromptLines } from './g2/prompt-lines';
import { headed, priced } from './g2/row-ink';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { pointed } from './g2/pointed';

export const screens = ['buy_confirm'] as const;

/** What the prompt shows: the screen under it with its account, and by that the thing to buy. */
export type BuyView =
  /** Over the Store: the thing is the Store's picked thing. */
  | { over: 'store'; store: StoreView }
  /** Over the Loadout: a weapon bought from its tile there, by id; the mount and the starter of the Loadout under it. */
  | { over: 'loadout'; gold: number | null; mount: string; starter: string; thing: string }
  /** Over the forge: the thing is the forge's picked row, a kind's next rank or a single purchase. */
  | { over: 'upgrades'; forge: ForgeView };

const UP = 'menu.upgrades.';
const PRICE = 'menu.store.price';
const FOUND_NOTE = 'menu.store.found_note';
/** The control of the prompt's BUY: the purchase done. Its word is the BUY of the screen under it, so it is named apart. */
export const CONFIRM = 'menu.store.buy.confirm';
/** The control of CANCEL: its own text key (src/ui/compose.ts, controlId). */
export const CANCEL = 'menu.common.cancel';

/** The id of the thing to buy. */
export function thingOf(view: BuyView): string | undefined {
  return view.over === 'store' ? pickedOf(view.store)?.id : view.over === 'loadout' ? view.thing : view.forge.selected;
}
/** Its price: the catalogue's for a weapon or a look, the forge's for a rank or a single; null where it has none. */
export function priceOf(view: BuyView): number | null {
  const id = thingOf(view);
  if (id === undefined) return null;
  return view.over === 'upgrades' ? forgePrice(view.forge, id) : itemOf(id)?.price ?? null;
}
/** Its name in capitals, for the title (game-plan/GAME-PLAN-text.md l.65, {item_caps}). */
export function capsOf(view: BuyView): string {
  const id = thingOf(view);
  if (id === undefined) return NO_VALUE;
  return (view.over === 'upgrades' ? words(`${UP}${id}`) : nameOf(id)).toUpperCase();
}
const gold = (view: BuyView): number | null => (view.over === 'store' ? view.store.gold : view.over === 'loadout' ? view.gold : view.forge.gold);
const isFound = (id: string | undefined): boolean => id !== undefined && itemOf(id)?.lock.kind === 'reveal';

/**
 * The composed moment of a view (research/round7/compose/list/SCREENS-menus.md, buy_confirm): over the Store a
 * look or a weapon, over the Loadout a starter or a found weapon, over the forge a rank or a single. Over the
 * Store the planning composed two: a look on the tab of the lands' sets, and a found weapon; a starter bought at
 * the Store is shown on the found weapon's, without the found weapon's line. A look of another tab takes the
 * build's moment over that tab (`ownOf`) where `moments`, the moments the screen holds in this window, has it:
 * a binder shows a stock on the tiles a file holds, and the file of `look` holds the tiles of the lands' tab.
 */
export function momentOf(view: BuyView, moments: readonly string[] = []): string {
  const id = thingOf(view);
  if (view.over === 'upgrades') return id !== undefined && isSingle(id) ? 'single_purchase' : 'upgrade_rank';
  if (view.over === 'loadout') return isFound(id) ? 'found_weapon_over_loadout' : 'starter_weapon';
  if (id !== undefined && itemOf(id)?.tab === FOUND_TAB) return 'found_weapon_over_store';
  const own = ownOf(view);
  return own !== null && moments.includes(own) ? own : LOOK;
}
const LOOK = 'look';
/** The end of the name of a moment the build composed (pipeline/compose/moments/buy_confirm.py): none of the planning's. */
export const BUILT = '_not_approved';
/**
 * The build's moment of a look bought on a tab other than the lands' (not approved): `look`, the tab, the end.
 * Null over another screen, on the lands' tab (the planning's `look`) and on the tab of the found weapons.
 * `momentOf` names it only where the screen holds it.
 */
export function ownOf(view: BuyView): string | null {
  if (view.over !== 'store') return null;
  const tab = pickedOf(view.store)?.tab;
  return tab === undefined || tab === LORD_TAB || tab === FOUND_TAB ? null : `${LOOK}_${tab}${BUILT}`;
}

/** The elements of a file under its dim, and those from the dim on. */
export function split(elements: LayoutElement[]): { under: LayoutElement[]; over: LayoutElement[] } {
  const at = elements.findIndex((el) => (el as LayoutElement & { dim?: boolean }).dim === true);
  return at < 0 ? { under: elements, over: [] } : { under: elements.slice(0, at), over: elements.slice(at) };
}
/** The screen a file's prompt stands over, told by what lies under its dim. */
export function overOn(elements: LayoutElement[]): BuyView['over'] {
  const { under } = split(elements);
  if (tabOn(under) !== undefined) return 'store';
  return rowsOf(under).length > 0 ? 'upgrades' : 'loadout';
}

const say = (el: LayoutElement, key: string, vars?: Record<string, string | number>): void => {
  delete el.text; delete el.name_id;
  el.text_key = key;
  if (vars === undefined) delete el.vars; else el.vars = vars;
};
const hide = (el: LayoutElement, hidden: boolean): void => { if (hidden) el.hidden = true; else delete el.hidden; };

/** Show the prompt on the elements from the dim on: the thing, its price, what the purchase means. */
export function showPrompt(over: LayoutElement[], view: BuyView): void {
  const id = thingOf(view), price = priceOf(view), purse = gold(view);
  for (const el of over) if (el.name.startsWith('wallet')) setText(el, purse === null ? NO_VALUE : count(purse));
  const single = view.over === 'upgrades' && id !== undefined && isSingle(id);
  for (const el of each(over)) {
    if (el.text_key === `${UP}buy_title`) el.vars = { item_caps: capsOf(view) };
    if (el.text_key === PRICE) el.vars = { price: price === null ? NO_VALUE : count(price) };
    // The thing's own picture: the file's picture of its sample, by the thing's id.
    if (el.picture !== undefined && id !== undefined) el.picture = el.picture.replace(/[^/]+(?=\.[a-z0-9]+$)/, id);
    if (el.text_key === FOUND_NOTE) hide(el, !isFound(id));
    if (el.text_key === `${UP}single_note`) hide(el, !single);
    if (el.text_key !== undefined && el.text_key.startsWith(UP) && el.text_key.endsWith('_desc') && id !== undefined) say(el, `${UP}${id}_desc`, varsOf(`${UP}${id}_desc`));
  }
  // A rank's worth now and after the purchase, by the kind's own words.
  if (view.over === 'upgrades' && id !== undefined && !single) {
    const rank = rankOf(view.forge, id);
    const [now, next] = [named(over, 'now figure'), named(over, 'next figure')];
    if (now !== null) { const v = valueOf(id, rank); say(now, v.key, v.vars); }
    if (next !== null) { const v = valueOf(id, rank + 1); say(next, v.key, v.vars); }
  }
  const confirm = find(over, (el) => el.role === 'primary');
  if (confirm !== null) confirm.control = CONFIRM;
}

/** Show the prompt and the screen under it on a file's elements, in place. */
export function show(elements: LayoutElement[], view: BuyView): void {
  const { under, over } = split(elements);
  if (view.over === 'store') showStore(under, view.store);
  else if (view.over === 'upgrades') showForge(under, view.forge);
  else {
    setText(named(under, 'wallet'), view.gold === null ? NO_VALUE : count(view.gold));
    showMount(under, view.mount);
    showStarter(under, view.starter);
  }
  showPrompt(over, view);
}

/**
 * The view of a new save over the screen a file is composed over. PICK (game-plan/GAME-PLAN-exact-rules.md
 * l.119, H1: a new profile holds nothing bought; l.199, I8: BUY with the coin price; no save is on hand until
 * T21): over the Store the first thing for sale of the file's tab; over the Loadout the first weapon for sale,
 * with the mount and the starter of the first ride; over the forge the first rank of the first kind.
 */
export function newSaveView(over: BuyView['over'], tab?: string): BuyView {
  if (over === 'upgrades') return { over, forge: newForge() };
  const store = newStore(tab ?? ITEMS.find((i) => i.lock.kind === 'reveal')?.tab ?? '');
  const first = ITEMS.find((i) => i.tab === store.tab && stateOf(store, i) === 'priced' && i.lock.kind !== 'reveal');
  if (over === 'store') return { over, store: { ...store, picked: first?.id ?? null } };
  const start = shownStart();
  return { over, gold: null, mount: start.loadout.mount, starter: start.loadout.starter, thing: first?.id ?? start.loadout.starter };
}

/** The composer's name of a sentence of the prompt (research/round7/compose/screens/buy_confirm.py l.138: `buy prompt line <n>`). */
const SENTENCE = 'buy prompt line';
const laid: Binder = (elements, ctx) => {
  const given = viewIn<BuyView>(ctx), over = overOn(elements);
  const view = given ?? newSaveView(over, over === 'store' ? tabOn(split(elements).under) : undefined);
  show(elements, view);
  // THE SENTENCES OF A SINGLE PURCHASE STAND AT THEIR FULL SIZE ON THE LINES THEY NEED (the map's row O3651).
  // The planning composed the prompt of a single purchase once, for the single of the shortest sentence;
  // `showPrompt` says the picked single's own sentence into that box, and a longer one ran over the sentence
  // under it.
  // PICK O3651-1 (game-plan/GAME-PLAN-text.md l.34: "a row or card grows in height ... never smaller type, an
  // ellipsis, an overlap"; it is silent on where a prompt that grew then stands): the prompt grows as the
  // prompts of row O2284 do (./g2/prompt-lines.ts): the sentence's box takes the height of its lines, what the
  // prompt lays under it goes down by as much, the panel grows by as much, and the whole prompt goes up by
  // half of it, inside the design box. Where every sentence stands on the lines the file gave it nothing
  // moves. The row's own reach and no wider: the purchase of a single. A rank, a weapon and a look stand in
  // the boxes their files composed, and so does a file bound with no view (a new save's forge: a rank).
  // UNDO: take this call out; the sentences then stand in the boxes the file composed.
  const id = thingOf(view);
  if (view.over !== 'upgrades' || id === undefined || !isSingle(id)) return;
  const said = split(elements).over.filter((el) => el.hidden !== true && el.name.startsWith(SENTENCE)).flatMap((el) => (el.text_key === undefined ? [] : [el.text_key]));
  layPromptLines(elements, ctx.file, said);
};
/** The binder the page calls: what `laid` lays, the wallet's pill as wide as the gold it shows (./g2/wallet.ts), the head's row and the price set by their ink (./g2/row-ink.ts), and the prompt set clear of the head of the panel dimmed under it (./g2/prompt-clear.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
export const bind: Binder = pointed(cleared(priced(headed(walleted(laid)))));

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/**
 * The view of an account: the screen under the prompt made again of the account, the thing kept. The opener
 * gives the prompt's view as its `with` (over the Loadout: `{ over, gold, mount, starter, thing }`); with
 * none the prompt stands over the Store.
 */
export function viewOf(account: Kept, was?: BuyView): BuyView {
  if (was === undefined || was.over === 'store') return { over: 'store', store: storeOf(account, was?.store) };
  if (was.over === 'upgrades') return { over: 'upgrades', forge: forgeOf(account, was.forge) };
  return { ...was, gold: account.gold };
}

/** Where the account keeps the thing once bought. */
function into(view: BuyView, id: string): string {
  if (view.over === 'upgrades') return isSingle(id) ? INTO.single : INTO.rank;
  const item = itemOf(id);
  return item === undefined || item.tab === FOUND_TAB ? INTO.weapon : INTO.look;
}

/**
 * A press: CANCEL returns to the screen under the prompt; BUY asks the account for the purchase, then
 * returns. BUY takes no press where the thing has no price or the wallet does not pay it (the wallet check of
 * GAME-PLAN-exact-rules.md l.199, I8, is the same over the Store and over the Loadout).
 */
export function press(view: BuyView, control: string): Step<BuyView> | null {
  if (control === CANCEL) return { kind: 'back', view };
  if (control !== CONFIRM) return null;
  const id = thingOf(view), price = priceOf(view), purse = gold(view);
  if (id === undefined || price === null || purse === null || purse < price) return null;
  const deed: Deed = { type: DEED.buy, thing: id, price, into: into(view, id) };
  if (view.over === 'upgrades' && !isSingle(id)) deed['rank'] = rankOf(view.forge, id) + 1;
  return { kind: 'deed', view, deed, then: 'back' };
}
