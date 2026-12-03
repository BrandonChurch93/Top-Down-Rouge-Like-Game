// The last owned set that was read, kept on the phone (game-plan/PACKS.md section 6, state 12: "Keeps the
// last owned set that was read on the phone, and uses it"; the note "State 12 does not lean on a plugin").
// It is a record of its own beside the save, never in it: what is owned is never in the save and never in
// the export code (PACKS.md section 9).
import type { PackId } from '../app/doorways/purchases';

export interface Kept {
  /** The packs the last read showed as owned. */
  owned: readonly PackId[];
  /** The purchases made on this phone that wait for an approval (state 8): their grant is told with the notice of state 5. */
  waiting: readonly PackId[];
}
export interface Keep {
  read(): Kept | null;
  write(kept: Kept): void;
}

/** A keep that lives as long as the page: the tests' phone, and a browser that gives no storage. */
export function memoryKeep(start: Kept | null = null): Keep {
  let held = start;
  return { read: () => held, write: (kept) => { held = { owned: [...kept.owned], waiting: [...kept.waiting] }; } };
}

/** The record's own name on the phone. PICK (PACKS.md l.203, l.158): a key of its own, apart from the save's. */
export const KEEP_KEY = 'dusk-knight.packs.owned';

const ids = (value: unknown): PackId[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

/** The keep of a browser or a shell: the page's own storage. A storage that refuses is a keep that holds nothing. */
export function storageKeep(storage: Pick<Storage, 'getItem' | 'setItem'>): Keep {
  return {
    read() {
      try {
        const text = storage.getItem(KEEP_KEY);
        if (text === null) return null;
        const value = JSON.parse(text) as { owned?: unknown; waiting?: unknown };
        return { owned: ids(value.owned), waiting: ids(value.waiting) };
      } catch { return null; }
    },
    write(kept) {
      try { storage.setItem(KEEP_KEY, JSON.stringify(kept)); } catch { /* a full or closed storage keeps nothing */ }
    },
  };
}
