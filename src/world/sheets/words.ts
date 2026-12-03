// The two words of the register that a painter may use while its own file is read: they lie here, in a file
// that imports no painter, and src/world/index.ts gives them on (see the note at its first import).
import type { WorldFlags } from '../../contracts/world';

/** In `register`, in the place of a look or of a form: every one of them. An exact line wins over it. */
export const ANY = '*';

/** The contract's bits and, beside them, the veteran's (kit/REQUESTS.md R46). */
export type Flags = WorldFlags & { readonly veteran: 2048 };

const BITS: WorldFlags = { flash: 1, stunned: 2, slowed: 4, untargetable: 8, carriesGold: 16, open: 32, crit: 64, set: 128, down: 256, big: 512, leaving: 1024 };

/**
 * The bits of an item's `flags`, the same as the scene's own (both typed by the contract). `veteran` is the
 * bit of a named elite in veteran trim (kit/REQUESTS.md R46, asked by the scene for SCENE 18, whose contract
 * types it `veteran?: 2048`; game-plan/ENEMIES-elites.md l.24).
 * PICK (tests/scenes/level/seam.test.ts l.132 on main 4d7e88cd: this list must equal the scene's own, key for
 * key; SCENE 18's l.136 and l.137: the scene's list may hold `veteran` beyond this one): until SCENE 18 is on
 * main the bit is read by its name and not counted among the keys, so both tests hold. It becomes a plain key
 * in the first rev on a main that holds SCENE 18.
 */
export const FLAG: Flags = Object.defineProperty({ ...BITS }, 'veteran', { value: 2048, enumerable: false }) as Flags;
