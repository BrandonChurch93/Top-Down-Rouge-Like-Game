// The one doorway of saving (game-plan/GAME-PLAN-exact-rules.md l.119, H1: "All saving goes through one
// doorway that waits for an answer, so that the store build can put the phone's own storage behind it
// without a change to the game"; game-plan/STORES.md section 4). Every call gives a promise; the game
// never reads or writes a store any other way. Behind it stands the browser's own storage, or a memory
// that is gone with the page, or whatever a store build gives.

export interface SaveDoor {
  /** The text kept under a key; null when there is none. */
  read(key: string): Promise<string | null>;
  /** Keep a text under a key. Rejects when the store could not keep it. */
  write(key: string, text: string): Promise<void>;
  /** Forget a key. */
  remove(key: string): Promise<void>;
  /**
   * Every key the store holds (kit/addenda/015-the-save-at-the-hiding.md, rule 5: a page that has taken the
   * claim "removes the names of the holders before it", and must see them to do so). A store that cannot
   * list its keys leaves it out: the save then removes the names it knows of and no others.
   */
  names?(): Promise<string[]>;
}

/** The part of the browser's storage the doorway uses. */
export interface WebStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  /** How many keys the storage holds, and the key at a place of that row (the browser's storage has both). */
  readonly length?: number;
  key?(index: number): string | null;
}

/**
 * The browser's storage behind the doorway. Each call does its work before it returns, so a save begun as
 * the page goes to the background is in the store before the page's task ends; the answer still comes as
 * a promise, as from any other store. A store that throws (blocked, full) rejects.
 */
export function webDoor(source: WebStore | (() => WebStore | null), prefix: string): SaveDoor {
  const k = (key: string): string => prefix + key;
  const answer = <T>(work: (store: WebStore) => T): Promise<T> => {
    try {
      // Access can be granted after a blocked launch. Retry must see the
      // current store, including any profile it needs to protect.
      const store = typeof source === 'function' ? source() : source;
      if (!store) throw new Error('This page has no storage.');
      return Promise.resolve(work(store));
    } catch (e) {
      return Promise.reject(e instanceof Error ? e : new Error(String(e)));
    }
  };
  return {
    read: (key) => answer(store => store.getItem(k(key))),
    write: (key, text) => answer(store => store.setItem(k(key), text)),
    remove: (key) => answer(store => store.removeItem(k(key))),
    names: () => answer(store => {
      const names: string[] = [];
      const count = store.key === undefined ? 0 : (store.length ?? 0);
      for (let i = 0; i < count; i++) {
        const key = store.key!(i);
        if (key !== null && key.startsWith(prefix)) names.push(key.slice(prefix.length));
      }
      return names;
    }),
  };
}

/** A store of the page's memory: what a ride in memory uses when no store can be reached (exact-rules l.131, H7). */
export function memoryDoor(kept: Map<string, string> = new Map()): SaveDoor {
  return {
    read: (key) => Promise.resolve(kept.get(key) ?? null),
    write: (key, text) => { kept.set(key, text); return Promise.resolve(); },
    remove: (key) => { kept.delete(key); return Promise.resolve(); },
    names: () => Promise.resolve([...kept.keys()]),
  };
}

/** The browser's storage of this page; null where there is none or it may not be touched. */
export function pageStore(): WebStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
