// The two words of the register that a painter may use while its own file is read: they lie here, in a file
// that imports no painter, and src/world/index.ts gives them on (see the note at its first import).
import type { WorldFlags } from '../../contracts/world';

/** In `register`, in the place of a look or of a form: every one of them. An exact line wins over it. */
export const ANY = '*';

/** The bits of an item's `flags`, the same as the scene's own (both typed by the contract). */
export const FLAG: WorldFlags = { flash: 1, stunned: 2, slowed: 4, untargetable: 8, carriesGold: 16, open: 32, crit: 64, set: 128, down: 256, big: 512, leaving: 1024 };
