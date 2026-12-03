// The two words of the register that a painter may use while its own file is read: they lie here, in a file
// that imports no painter, and src/world/index.ts gives them on (see the note at its first import).
import type { WorldFlags } from '../../contracts/world';

/** In `register`, in the place of a look or of a form: every one of them. An exact line wins over it. */
export const ANY = '*';

/**
 * The contract's bits with the veteran's held, not optional (kit/REQUESTS.md R46), and with the bit of Reduce
 * Motion (kit/REQUESTS.md R63; SCENE 29's contract types it `reduceMotion?: 4096`).
 */
export type Flags = WorldFlags & { readonly veteran: 2048; readonly reduceMotion: 4096 };

const BITS = { flash: 1, stunned: 2, slowed: 4, untargetable: 8, carriesGold: 16, open: 32, crit: 64, set: 128, down: 256, big: 512, leaving: 1024, veteran: 2048 } as const;

/**
 * The bits of an item's `flags`, the same as the scene's own (both typed by the contract;
 * tests/scenes/level/seam.test.ts holds the two lists to each other). `veteran` is the bit of a named elite in
 * veteran trim (kit/REQUESTS.md R46; the contract types it `veteran?: 2048`; game-plan/ENEMIES-elites.md l.24):
 * a plain key since main holds the scene's own (SCENE 21 on T29 LANDED 7fcf9876).
 * `reduceMotion` is the bit of the rider's item while the player's option Reduce Motion is on (kit/REQUESTS.md
 * R63, asked by the rider's painter for RIDER 9; game-plan/GAME-PLAN-settings.md l.97).
 * PICK (tests/scenes/level/seam.test.ts on main d2f4fe5b: the scene's list must hold every key of this one;
 * SCENE 29's own list holds `reduceMotion`, main's does not yet): until SCENE 29 is on main the bit is read
 * by its name and not counted among the keys, as `veteran` was before SCENE 21, so the tests hold on a main
 * with and without SCENE 29. It becomes a plain key in the first rev on a main that holds SCENE 29.
 */
export const FLAG: Flags = Object.defineProperty({ ...BITS }, 'reduceMotion', { value: 4096, enumerable: false }) as Flags;
