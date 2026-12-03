// The purchases' doorway: `PurchaseService`, the one service of the game's own between the game and a store
// (game-plan/PACKS.md section 10; game-plan/STORES.md section 4, the line on the phone's doorway). It answers
// six things: whether the store is there, the price strings, what is owned, buy, restore, a listener for
// changes. Every answer is waited for: a store answers late or not at all.
//
// This file is in every build. It holds the seam and the adapter `none`, which answers that no store is
// there, and nothing else: no page, no list of packs, no plugin (PACKS.md section 2, "What stays in every
// build is the seam alone"). The adapters `test` and `store` stand behind the build setting `packs`.

/** A pack's own id in the game (the pack list's field `id`, PACKS.md section 10). */
export type PackId = string;

/** No store stands behind the doorway (the adapter `none`). */
export interface NoStore { ok: false; why: 'no_store' }
/** A store stands behind the doorway and did not answer (no network, a fault of the store). */
export interface NotReached { ok: false; why: 'not_reached' }

/** Whether the store is there, and whether this phone may pay (PACKS.md section 6, state 3). */
export type StoreAnswer = { there: false } | { there: true; canPay: boolean };

/**
 * The price strings, by pack. A string is the store's own, whole: the game never makes one and never
 * changes one (PACKS.md section 4). A pack the store returned no product for has no entry (state 2).
 */
export type PricesAnswer = { ok: true; prices: Readonly<Record<PackId, string>> } | NoStore | NotReached;

/**
 * One pack the store's record holds as owned. `finish` is there while the store still waits to be told
 * that the pack was granted (Apple: finish the transaction; Google: acknowledge it, PACKS.md section 6,
 * state 5): the game grants first and calls it after. Null once the store was told.
 */
export interface OwnedPack { id: PackId; finish: (() => Promise<void>) | null }

/** What the account owns, and which purchases wait for an approval (state 8), as the store's record shows them. */
export interface OwnedSet { owned: readonly OwnedPack[]; pending: readonly PackId[] }
export type OwnedAnswer = ({ ok: true } & OwnedSet) | NoStore | NotReached;

/**
 * How a purchase ended (PACKS.md section 6, states 5 to 8). `bought` carries the pack with its `finish`.
 * `cancelled`: the player closed the store's sheet. `failed`: the store did not complete it. `pending`: it
 * waits for an approval and arrives later through the listener or a later read.
 */
export type BuyAnswer =
  | { result: 'bought'; pack: OwnedPack }
  | { result: 'cancelled' }
  | { result: 'failed' }
  | { result: 'pending' }
  | NoStore;

/** A restore's answer: the read it made, or that it failed (PACKS.md section 7, the three answers). */
export type RestoreAnswer = ({ ok: true } & OwnedSet) | NoStore | NotReached;

export type PurchaseListener = (now: OwnedSet) => void;

export interface PurchaseService {
  /** Whether the store is there. */
  store(): Promise<StoreAnswer>;
  /** The price strings of these packs. */
  prices(packs: readonly PackId[]): Promise<PricesAnswer>;
  /** What is owned: asked at launch and at every return to the game, with no press (states 9 and 11). */
  owned(): Promise<OwnedAnswer>;
  /** Start one purchase: the store's own sheet opens over the game (state 4). */
  buy(pack: PackId): Promise<BuyAnswer>;
  /** Restore: called only by the player's press on one of the two controls (PACKS.md section 7). */
  restore(): Promise<RestoreAnswer>;
  /** A listener for changes, from launch on (state 8). Returns the call that ends the listening. */
  listen(listener: PurchaseListener): () => void;
}

const NO_STORE: NoStore = { ok: false, why: 'no_store' };

/**
 * The adapter `none`: no store is there. It is the only adapter in the showcase build and in every store
 * version before the first pack (PACKS.md section 10). It keeps nothing, calls nothing and loads nothing.
 */
export function nonePurchaseService(): PurchaseService {
  return {
    store: async () => ({ there: false }),
    prices: async () => NO_STORE,
    owned: async () => NO_STORE,
    buy: async () => NO_STORE,
    restore: async () => NO_STORE,
    listen: () => () => undefined,
  };
}

/** The six answers by name: the list the tests read (STORES.md section 4, "a list of the doorway's calls"). */
export const PURCHASE_CALLS = ['store', 'prices', 'owned', 'buy', 'restore', 'listen'] as const satisfies readonly (keyof PurchaseService)[];
