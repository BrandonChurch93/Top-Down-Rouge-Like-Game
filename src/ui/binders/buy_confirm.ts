// The binder of Buy confirm: the one prompt that stands over the Store, the Loadout and the forge before gold
// is spent. A menu: no run is on hand (state is null). Under the dim stands the screen the prompt was opened
// from, shown by that screen's own binder (./store, ./loadout, ./upgrades); over it the thing, its price and
// what the purchase means. See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, count, each, find, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf, words } from '../words';
import { shownStart, show as showLoadout, showMount, showStarter, viewOf as loadoutOf } from './loadout';
import type { LoadoutView } from './loadout';
import { wearPortraits } from './g2/portraits';
import { FOUND_TAB, ITEMS, LORD_TAB, bind as bindStore, itemOf, newSaveView as newStore, pickedOf, show as showStore, stateOf, tabOn, viewOf as storeOf } from './store';
import type { StoreView } from './store';
import { isSingle, newSaveView as newForge, priceOf as forgePrice, rankOf, rowsOf, show as showForge, valueOf, varsOf, viewOf as forgeOf } from './upgrades';
import type { ForgeView } from './upgrades';
import type { Deed, Step } from '../road';
import type { Kept } from './g2/account';
import { hasRun } from './g2/account';
import { DEED, INTO } from './g2/deeds';
import { cleared } from './g2/prompt-clear';
import { headed, priced } from './g2/row-ink';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { pointed } from './g2/pointed';

export const screens = ['buy_confirm'] as const;

/** What the prompt shows: the screen under it with its account, and by that the thing to buy. */
export type BuyView =
  /** Over the Store: the thing is the Store's picked thing. */
  | { over: 'store'; store: StoreView }
  /**
   * Over the Loadout: a weapon bought from its tile there, by id; the mount and the starter of the Loadout under
   * it. `loadout`: the Loadout's own view as it stood at the press, handed by the Loadout's press (row O2969:
   * the screen under the prompt is the Loadout as it stood: its level, and a starter owned told as owned);
   * without it (a file shown by no road) the wallet, the mount and the starter alone are laid.
   */
  | { over: 'loadout'; gold: number | null; mount: string; starter: string; thing: string; loadout?: LoadoutView }
  /** Over the forge: the thing is the forge's picked row, a kind's next rank or a single purchase. */
  | { over: 'upgrades'; forge: ForgeView; savedRun?: boolean };

const UP = 'menu.upgrades.';
const PRICE = 'menu.store.price';
const FOUND_NOTE = 'menu.store.found_note';
/** The prompt's own line of the purchase (`Weapons and looks cannot be refunded.`), and the Store's line of the gold that is short. */
const FINAL = `${UP}buy_final`;
const SHORT = 'menu.store.short';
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
/**
 * The gold a view's wallet is short of the thing's price, or null where it pays it (or no price or no wallet is
 * told). One check for the prompt and for its press, over the Store, the Loadout and the forge.
 */
export function shortOf(view: BuyView): number | null {
  const price = priceOf(view), purse = gold(view);
  return price === null || purse === null || purse >= price ? null : price - purse;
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
    // Resume keeps the starting ranks and charges, even after a new purchase.
    if (el.text_key === `${UP}buy_refundable` && view.over === 'upgrades' && view.savedRun) {
      setText(el, 'New runs only. Refund anytime in Upgrades.');
    }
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
  // A WALLET SHORT OF THE PRICE (row O2968; the lead's working pick of Dec 10, 2026, 10:39 PM MT: "the Buy prompt
  // for a starter the wallet does not cover opens with BUY dead and the Stores line of the gold that is short";
  // game-plan/GAME-PLAN-exact-rules.md l.199, I8: "the same weapon purchase confirmation and wallet check
  // whether the entry is in Store or Loadout"): BUY is turned off (`off`: the composer draws it on the kit's dead
  // plate with the dead label, src/ui/compose.ts DEAD_PLATE), as `press` takes none there, and the Store's
  // own line tells the gold that is short.
  // PICK (rule 24; the prompt is composed with one line under its rule and no room for a second): the line
  // stands where the prompt's own line of the purchase stands (`Weapons and looks cannot be refunded.`), in its
  // place: no purchase can be made, so that line says nothing there.
  const lacks = shortOf(view);
  if (lacks !== null) {
    if (confirm !== null) confirm.off = true;
    const line = find(over, (el) => el.text_key === FINAL);
    if (line !== null) say(line, SHORT, { amount: count(lacks) });
  }
}

/** Show the prompt and the screen under it on a file's elements, in place. */
export function show(elements: LayoutElement[], view: BuyView): void {
  const { under, over } = split(elements);
  if (view.over === 'store') showStore(under, view.store);
  else if (view.over === 'upgrades') showForge(under, view.forge);
  else if (view.loadout !== undefined) {
    showLoadout(under, view.loadout, undefined, view.thing);
    // split returns slices. Keep the mounted rider layers inserted into the
    // Loadout slice below the dim, just as in the Store confirmation.
    elements.splice(0, elements.length, ...under, ...over);
  } else {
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

const laid: Binder = (elements, ctx) => {
  const given = viewIn<BuyView>(ctx), over = overOn(elements);
  if (given?.over === 'store' && ['armour', 'dyes', 'horse_cloth'].includes(given.store.tab)) {
    // The mounted study and its worn layers are added by the Store binder after
    // showStore. Keep those insertions below the dim, not on the prompt's icon.
    const layers = split(elements);
    bindStore(layers.under, { screen: 'store', state: ctx.state, ui: ctx.ui, view: given.store,
      file: { ...ctx.file, screen_id: 'store', elements: layers.under } });
    showPrompt(layers.over, given);
    elements.splice(0, elements.length, ...layers.under, ...layers.over);
  } else show(elements, given ?? newSaveView(over, over === 'store' ? tabOn(split(elements).under) : undefined));
  // The rider's and the mounts' head portraits of the Loadout under the prompt, from the kit (./g2/portraits.ts).
  wearPortraits(elements);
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
  if (was.over === 'upgrades') return { over: 'upgrades', forge: forgeOf(account, was.forge), savedRun: hasRun(account) ?? was.savedRun ?? false };
  // The Loadout under the prompt is made again of the account, as the Store and the forge are.
  if (was.loadout === undefined) return { ...was, gold: account.gold };
  const loadout = loadoutOf(account, was.loadout);
  return { ...was, gold: account.gold, mount: loadout.mount, starter: loadout.starter, loadout };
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
  if (id === undefined || price === null || purse === null || shortOf(view) !== null) return null;
  const deed: Deed = { type: DEED.buy, thing: id, price, into: into(view, id) };
  if (view.over === 'upgrades' && !isSingle(id)) deed['rank'] = rankOf(view.forge, id) + 1;
  return { kind: 'deed', view, deed, then: 'back' };
}
