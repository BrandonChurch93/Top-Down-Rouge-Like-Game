// Legality (exact-rules A3, A5) and the building of a hand (B2, B3), its Reroll (C2) and its Banish refill (C4).
// Everything here is a pure reading of the state and of one stream handed in by ctx.draw.
import { settingNumber, settingNumbers } from '../../data/index';
import type { Stream } from '../../core/rng';
import type { DataId, HandCard, RideArt, Slot, State } from '../contract/index';
import { ALWAYS_OPEN, RELIC_IDS, WEAPON_IDS, baseOf, cardWeights, fusionParents, kindOf, partnerRelic, stableIndex } from './pool';

/** The guarantee of a hand (exact-rules B2): a new weapon in the early hands, a carried upgrade from the next. */
export type Guarantee = 'newWeapon' | 'carriedRank';

/** What a draw of a hand stores (plain data): the item of each place in order, which places met a guarantee, and the Hold that landed. */
export type Deal = {
  items: DataId[];
  guaranteed: boolean[];
  arrived: DataId | null;
};

/** The slot that carries an item, in base or evolved form; undefined when it is not carried. */
export function slotOf(state: State, item: DataId): Slot | undefined {
  if (kindOf(item) === 'relic') return state.build.relics.find((s) => s.item === item);
  return state.build.weapons.find((s) => baseOf(s.item) === item);
}

/**
 * Items closed by a fusion (exact-rules D4, l.53): those written in build.closed, and the parents of every carried fusion.
 * PICK (the contract does not say who writes build.closed): both are read, so a parent is closed whether the
 * weapons module wrote it there or only put the fusion in its slot.
 */
function closedSet(state: State): Set<DataId> {
  const closed = new Set<DataId>(state.build.closed);
  for (const slot of state.build.weapons) for (const parent of fusionParents(slot.item)) closed.add(parent);
  return closed;
}

/** The card pool of the run (exact-rules A3), fixed at Ride, in the stable order: weapons, then relics. */
export function poolOf(state: { meta: { start: RideArt } }): DataId[] {
  const start = state.meta.start;
  const open = new Set<DataId>([start.loadout.starter, ...ALWAYS_OPEN, ...start.poolUnlocks]);
  if (start.loan !== null) open.add(start.loan);
  return [...WEAPON_IDS.filter((id) => open.has(id)), ...RELIC_IDS];
}

function freeSlot(state: State, item: DataId): boolean {
  const [weapons, relics] = settingNumbers('slot_counts');
  return kindOf(item) === 'weapon' ? state.build.weapons.length < weapons! : state.build.relics.length < relics!;
}

/** Exact-rules A5: carried, in base form, below rank_cap, neither banished nor closed. */
export function isRankTarget(state: State, slot: Slot, closed: Set<DataId> = closedSet(state)): boolean {
  const item = baseOf(slot.item) ?? slot.item;
  return slot.form === 'base' && slot.rank < settingNumber('rank_cap') && !state.build.banished.includes(item) && !closed.has(item);
}

/** Exact-rules A3: the legal picks of the pool now, in the stable order. */
export function legalPicks(state: State): DataId[] {
  const closed = closedSet(state);
  return poolOf(state).filter((item) => {
    if (state.build.banished.includes(item) || closed.has(item)) return false;
    const slot = slotOf(state, item);
    return slot ? isRankTarget(state, slot, closed) : freeSlot(state, item);
  });
}

function isNew(state: State, item: DataId): boolean {
  return slotOf(state, item) === undefined;
}

function meets(state: State, item: DataId, guarantee: Guarantee): boolean {
  return guarantee === 'newWeapon' ? kindOf(item) === 'weapon' && isNew(state, item) : !isNew(state, item);
}

/** The guarantee of a hand by its number (exact-rules B2; early_new_weapon_hands). */
export function guaranteeOf(handNo: number): Guarantee {
  return handNo <= settingNumber('early_new_weapon_hands') ? 'newWeapon' : 'carriedRank';
}

/**
 * The hidden weight of an item's card (card_weights). PICK (BALANCE.md l.999 names "recipe relic" and does not
 * say which relic that is): a relic is a recipe relic when the weapon it evolves is carried in base form now;
 * every other relic card is an "other relic".
 */
function weightOf(state: State, item: DataId, handNo: number): number {
  const w = cardWeights();
  if (kindOf(item) === 'weapon') {
    if (!isNew(state, item)) return w.ownedWeaponRank;
    return handNo <= settingNumber('early_new_weapon_hands') ? w.newWeaponEarly : w.newWeapon;
  }
  const recipe = state.build.weapons.some((s) => s.form === 'base' && baseOf(s.item) !== null && partnerRelic(baseOf(s.item)!) === item);
  return recipe ? w.recipeRelic : w.otherRelic;
}

/** One weighted draw among items in the stable order (ties and the walk go by stable item ID); null when there is none. */
function drawOne(state: State, stream: Stream, items: DataId[], handNo: number): DataId | null {
  if (items.length === 0) return null;
  const sorted = [...items].sort((a, b) => stableIndex(a) - stableIndex(b));
  const weights = sorted.map((item) => weightOf(state, item, handNo));
  let x = stream.next() * weights.reduce((sum, w) => sum + w, 0);
  for (let i = 0; i < sorted.length; i++) {
    x -= weights[i]!;
    if (x < 0) return sorted[i]!;
  }
  return sorted[sorted.length - 1]!;
}

/**
 * Exact-rules B2 and B3: the first deal of a hand. The loan of a first hand first, a legal Hold next, the
 * guarantee, then other legal items by weight, never the same identity twice.
 * PICK (exact-rules B2 fixes who is kept, not where a card sits): the places are in the order they were
 * reserved or drawn: the loan, the Hold, the guarantee, then the rest.
 */
export function dealHand(state: State, stream: Stream, handNo: number): Deal {
  const size = settingNumber('hand_size');
  const legal = legalPicks(state);
  const guarantee = guaranteeOf(handNo);
  const items: DataId[] = [];
  const guaranteed: boolean[] = [];
  const add = (item: DataId, met: boolean) => {
    items.push(item);
    guaranteed.push(met);
  };
  const loan = state.meta.start.loan;
  // Exact-rules E2: on the first hand the loan is a guaranteed legal new-weapon choice, before other draws.
  if (handNo === 1 && loan !== null && legal.includes(loan) && isNew(state, loan)) add(loan, true);
  const held = state.xp.held;
  let arrived: DataId | null = null;
  if (held !== null && legal.includes(held) && !items.includes(held) && items.length < size) {
    add(held, meets(state, held, guarantee));
    arrived = held;
  }
  // The guarantee: met already by the loan or the Hold, or one qualifying item drawn for it. With none eligible it expires (B4).
  if (!guaranteed.includes(true) && items.length < size) {
    const drawn = drawOne(state, stream, legal.filter((item) => !items.includes(item) && meets(state, item, guarantee)), handNo);
    if (drawn !== null) add(drawn, true);
  }
  while (items.length < size) {
    const drawn = drawOne(state, stream, legal.filter((item) => !items.includes(item)), handNo);
    if (drawn === null) break;
    add(drawn, false);
  }
  return { items, guaranteed, arrived };
}

/**
 * What a pick of an item does to the build, and nothing else: one rank more on the slot that carries it, or a
 * new slot of its kind at the first rank. It asks nothing of legality (grant does, before it) and calls no
 * module: it is the one saying of this step, for grant (index.ts) on the state and for the door (told.ts) on a
 * copy.
 */
export function place(state: State, item: DataId): void {
  const slot = slotOf(state, item);
  if (slot) {
    slot.rank += 1;
    return;
  }
  const row = kindOf(item) === 'weapon' ? state.build.weapons : state.build.relics;
  row.push({ item, rank: 1, form: 'base', since: state.clock.tick, own: {} });
}

/** A card of an item against the build as it stands: the exact rank change. */
export function itemCard(state: State, item: DataId, held: boolean, guaranteed: boolean): HandCard {
  const slot = slotOf(state, item);
  return { kind: kindOf(item), item, rank: slot ? slot.rank + 1 : 1, isNew: slot === undefined, held, guaranteed };
}

export function fallbackCard(kind: 'heal' | 'gold'): HandCard {
  return { kind, item: null, rank: 0, isNew: false, held: false, guaranteed: false };
}

/** Exact-rules B3: after the item cards, Heal, then Gold, each at most once, up to hand_size. */
export function withFallbacks(cards: HandCard[]): HandCard[] {
  const size = settingNumber('hand_size');
  const out = cards.filter((c) => c.item !== null);
  for (const kind of ['heal', 'gold'] as const) if (out.length < size) out.push(fallbackCard(kind));
  return out;
}

/** True for a place a Reroll never changes (exact-rules C2): a fallback, a Hold going out or landed, the loan on the first hand. */
function pinned(state: State, card: HandCard, handNo: number): boolean {
  return card.item === null || card.held || (handNo === 1 && card.item === state.meta.start.loan);
}

/** The legal items outside the hand: what a Reroll or a Banish refill may bring in. */
function fresh(state: State, cards: HandCard[]): DataId[] {
  const inHand = cards.map((c) => c.item);
  return legalPicks(state).filter((item) => !inHand.includes(item));
}

/** Exact-rules C2: true when a Reroll would change at least one place; else it is dim and spends nothing. */
export function canReroll(state: State, cards: HandCard[], handNo: number): boolean {
  const outside = fresh(state, cards);
  const guarantee = guaranteeOf(handNo);
  return cards.some((card) => {
    if (pinned(state, card, handNo)) return false;
    return card.guaranteed ? outside.some((item) => meets(state, item, guarantee)) : outside.length > 0;
  });
}

/**
 * Exact-rules C2: the items of a rerolled hand, place by place. A pinned place keeps its item; a guarantee
 * place takes another item that meets the guarantee when one exists; every other place takes a legal item
 * from outside the old hand; with too few, the old item stays where it was.
 */
export function rerollItems(state: State, stream: Stream, cards: HandCard[], handNo: number): (DataId | null)[] {
  const outside = fresh(state, cards);
  const guarantee = guaranteeOf(handNo);
  return cards.map((card) => {
    if (pinned(state, card, handNo)) return card.item;
    const pool = card.guaranteed ? outside.filter((item) => meets(state, item, guarantee)) : outside;
    const drawn = drawOne(state, stream, pool, handNo);
    if (drawn === null) return card.item;
    outside.splice(outside.indexOf(drawn), 1);
    return drawn;
  });
}

/**
 * Exact-rules C4: the item that refills a banished place: a fresh legal item outside the hand, of the old
 * guarantee's category first when the banished card held the guarantee; null when no legal item is left.
 * Called after the identity is flagged, so the banished item is no longer legal.
 */
export function refillItem(state: State, stream: Stream, cards: HandCard[], wasGuaranteed: boolean, handNo: number): { item: DataId | null; guaranteed: boolean } {
  const outside = fresh(state, cards);
  if (wasGuaranteed) {
    const same = outside.filter((item) => meets(state, item, guaranteeOf(handNo)));
    if (same.length > 0) return { item: drawOne(state, stream, same, handNo), guaranteed: true };
  }
  return { item: drawOne(state, stream, outside, handNo), guaranteed: false };
}
