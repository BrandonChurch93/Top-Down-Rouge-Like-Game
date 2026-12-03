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
}

/** The part of the browser's storage the doorway uses. */
export interface WebStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * The browser's storage behind the doorway. Each call does its work before it returns, so a save begun as
 * the page goes to the background is in the store before the page's task ends; the answer still comes as
 * a promise, as from any other store. A store that throws (blocked, full) rejects.
 */
export function webDoor(store: WebStore, prefix: string): SaveDoor {
  const k = (key: string): string => prefix + key;
  const answer = <T>(work: () => T): Promise<T> => {
    try {
      return Promise.resolve(work());
    } catch (e) {
      return Promise.reject(e instanceof Error ? e : new Error(String(e)));
    }
  };
  return {
    read: (key) => answer(() => store.getItem(k(key))),
    write: (key, text) => answer(() => store.setItem(k(key), text)),
    remove: (key) => answer(() => store.removeItem(k(key))),
  };
}

/** A store of the page's memory: what a ride in memory uses when no store can be reached (exact-rules l.131, H7). */
export function memoryDoor(kept: Map<string, string> = new Map()): SaveDoor {
  return {
    read: (key) => Promise.resolve(kept.get(key) ?? null),
    write: (key, text) => { kept.set(key, text); return Promise.resolve(); },
    remove: (key) => { kept.delete(key); return Promise.resolve(); },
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
