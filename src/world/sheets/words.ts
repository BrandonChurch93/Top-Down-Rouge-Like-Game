// The two words of the register that a painter may use while its own file is read: they lie here, in a file
// that imports no painter, and src/world/index.ts gives them on (see the note at its first import).
import type { WorldFlags } from '../../contracts/world';

/** In `register`, in the place of a look or of a form: every one of them. An exact line wins over it. */
export const ANY = '*';

/** The contract's bits with the veteran's held, not optional (kit/REQUESTS.md R46). */
export type Flags = WorldFlags & { readonly veteran: 2048 };

/**
 * The bits of an item's `flags`, the same as the scene's own (both typed by the contract;
 * tests/scenes/level/seam.test.ts holds the two lists to each other). `veteran` is the bit of a named elite in
 * veteran trim (kit/REQUESTS.md R46; the contract types it `veteran?: 2048`; game-plan/ENEMIES-elites.md l.24):
 * a plain key since main holds the scene's own (SCENE 21 on T29 LANDED 7fcf9876).
 */
export const FLAG: Flags = { flash: 1, stunned: 2, slowed: 4, untargetable: 8, carriesGold: 16, open: 32, crit: 64, set: 128, down: 256, big: 512, leaving: 1024, veteran: 2048 };
