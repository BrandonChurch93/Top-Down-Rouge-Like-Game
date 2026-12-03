// The adapter `test` (game-plan/PACKS.md section 10): "Plays scripted outcomes for every state of section 6.
// It loads the sample list." It stands behind `PurchaseService` in the proof build and in the tests, in the
// browser, and calls no plugin and no address. No store build carries it.
import type { BuyAnswer, OwnedPack, OwnedSet, PackId, PurchaseListener, PurchaseService } from '../app/doorways/purchases';
import type { PackList } from './list';
import samples from './sample-list.json';

/** The sample list: only this adapter loads it (PACKS.md section 10). */
export const sampleList: PackList = { packs: samples.packs };

/** How the store's sheet ends at the next purchase. `paid`: the store records the purchase as paid and the game is closed before the grant (the answer never comes). */
export type BuyScript = 'bought' | 'cancelled' | 'failed' | 'pending' | 'paid';
export type HeldCall = 'buy' | 'prices' | 'restore';

/** The store the test adapter plays: its record of an account, and the hands that script it. */
export interface TestStore {
  service: PurchaseService;
  list: PackList;
  /** Every call the game made, in order: the call's name, and the pack where it has one. */
  calls: string[];
  /** The packs the game told the store it had granted (Apple: finish; Google: acknowledge), in order. */
  finished: PackId[];
  /** The network: off, the store is not reached (states 2 and 12). */
  network(on: boolean): void;
  /** Whether this phone may pay (state 3). */
  payments(on: boolean): void;
  /** The store returns no product: the same as not reached, for the prices (state 2). */
  products(on: boolean): void;
  /** How the next purchases end, the first for the next. Unscripted, a purchase is bought. */
  next(...script: BuyScript[]): void;
  /** Hold an answer back until `release`: `buy` holds the store's sheet open over the game (state 4), `prices` leaves the prices unread (state 1), `restore` leaves a restore running. */
  hold(call?: HeldCall): void;
  release(call?: HeldCall): void;
  /** The game is closed: nothing listens any more. A later launch listens anew. */
  closeGame(): void;
  /** The approval of a waiting purchase comes (state 8): the record holds the pack, and the listeners hear it. */
  approve(pack: PackId): void;
  /** The waiting purchase is declined or runs out: the record no longer shows it waiting. */
  decline(pack: PackId): void;
  /** A refund or a revoke (state 10): the pack leaves the record. Nothing is heard: it shows at the next read. */
  refund(pack: PackId): void;
  /** The account owns a pack that this phone never bought (states 9 and 11). */
  own(pack: PackId): void;
  /** What the store's record holds now. */
  record(): { owned: PackId[]; pending: PackId[]; unfinished: PackId[] };
}

export interface TestStoreStart { prices?: Readonly<Record<PackId, string>>; owned?: readonly PackId[] }

export function createTestStore(start: TestStoreStart = samples.store, list: PackList = sampleList): TestStore {
  const prices = { ...(start.prices ?? {}) };
  const owned = new Set<PackId>(start.owned ?? []);
  const pending = new Set<PackId>();
  /** Bought and not yet finished or acknowledged by the game. */
  const unfinished = new Set<PackId>();
  const listeners = new Set<PurchaseListener>();
  const script: BuyScript[] = [];
  const calls: string[] = [];
  const finished: PackId[] = [];
  let network = true;
  let payments = true;
  let products = true;
  const held = new Map<HeldCall, { wait: Promise<void>; done: () => void }>();
  const wait = async (call: HeldCall): Promise<void> => { await held.get(call)?.wait; };

  const entry = (id: PackId): OwnedPack => ({
    id,
    finish: unfinished.has(id) ? async () => { calls.push(`finish ${id}`); unfinished.delete(id); finished.push(id); } : null,
  });
  const now = (): OwnedSet => ({ owned: [...owned].map(entry), pending: [...pending] });
  const tell = (): void => { for (const listener of [...listeners]) listener(now()); };
  const pay = (id: PackId): void => { owned.add(id); pending.delete(id); unfinished.add(id); };

  const service: PurchaseService = {
    async store() { calls.push('store'); return { there: true, canPay: payments }; },
    async prices(packs) {
      calls.push('prices');
      await wait('prices');
      if (!network || !products) return { ok: false, why: 'not_reached' };
      return { ok: true, prices: Object.fromEntries(packs.filter((id) => id in prices).map((id) => [id, prices[id]!])) };
    },
    async owned() {
      calls.push('owned');
      return network ? { ok: true, ...now() } : { ok: false, why: 'not_reached' };
    },
    async buy(pack): Promise<BuyAnswer> {
      calls.push(`buy ${pack}`);
      await wait('buy');
      if (!network) return { result: 'failed' };
      const how = script.shift() ?? 'bought';
      if (how === 'bought') { pay(pack); return { result: 'bought', pack: entry(pack) }; }
      if (how === 'pending') { pending.add(pack); return { result: 'pending' }; }
      if (how === 'paid') { pay(pack); return new Promise<BuyAnswer>(() => undefined); }
      return { result: how };
    },
    async restore() {
      calls.push('restore');
      await wait('restore');
      return network ? { ok: true, ...now() } : { ok: false, why: 'not_reached' };
    },
    listen(listener) {
      calls.push('listen');
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };

  return {
    service, list, calls, finished,
    network: (on) => { network = on; },
    payments: (on) => { payments = on; },
    products: (on) => { products = on; },
    next: (...more) => { script.push(...more); },
    hold: (call = 'buy') => {
      let done: () => void = () => undefined;
      const waiting = new Promise<void>((resolve) => { done = resolve; });
      held.set(call, { wait: waiting, done });
    },
    release: (call = 'buy') => { held.get(call)?.done(); held.delete(call); },
    closeGame: () => { listeners.clear(); },
    approve: (id) => { if (pending.has(id)) { pay(id); tell(); } },
    decline: (id) => { if (pending.delete(id)) tell(); },
    refund: (id) => { owned.delete(id); unfinished.delete(id); },
    own: (id) => { owned.add(id); },
    record: () => ({ owned: [...owned], pending: [...pending], unfinished: [...unfinished] }),
  };
}
