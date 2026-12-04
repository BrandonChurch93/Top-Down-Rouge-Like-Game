// The two words of the register that a painter may use while its own file is read: they lie here, in a file
// that imports no painter, and src/world/index.ts gives them on (see the note at its first import).
import type { WorldFlags } from '../../contracts/world';

/** In `register`, in the place of a look or of a form: every one of them. An exact line wins over it. */
export const ANY = '*';

/**
 * The bits the scene has asked for by mail and whose rev is not on main yet: read by their names, not counted
 * among the keys of `FLAG` (see the PICK below). Empty since main fc03d98d (T34 LANDED): the scene's own list
 * holds `reduceMotion` and `hitTint` there (src/scenes/level/kinds.ts), so both are plain keys of `FLAG`.
 */
export const AHEAD: Readonly<Record<string, number>> = {};

/** The contract's bits with the veteran's, Reduce Motion's and the hit tint's held, not optional (kit/REQUESTS.md R46, R63, R75). */
export type Flags = WorldFlags & { readonly veteran: 2048; readonly reduceMotion: 4096; readonly hitTint: 8192 };

const BITS = { flash: 1, stunned: 2, slowed: 4, untargetable: 8, carriesGold: 16, open: 32, crit: 64, set: 128, down: 256, big: 512, leaving: 1024, veteran: 2048, reduceMotion: 4096, hitTint: 8192 } as const;

/**
 * The bits of an item's `flags`, the same as the scene's own (both typed by the contract;
 * tests/scenes/level/seam.test.ts holds the two lists to each other). `veteran` is the bit of a named elite in
 * veteran trim (kit/REQUESTS.md R46; the contract types it `veteran?: 2048`; game-plan/ENEMIES-elites.md l.24):
 * a plain key since main holds the scene's own (SCENE 21 on T29 LANDED 7fcf9876).
 * `reduceMotion` is the bit of the rider's item while the player's option Reduce Motion is on (kit/REQUESTS.md
 * R63, asked by the rider's painter for RIDER 9; game-plan/GAME-PLAN-settings.md l.97).
 * `hitTint` is the bit of the knight's capped pulse while the player's option reduces the flashes (kit/REQUESTS.md
 * R75; src/contracts/world.ts l.64), read by the knight's painter alone. Both are plain keys since main
 * fc03d98d, whose scene holds them.
 * PICK (tests/scenes/level/seam.test.ts: the scene's list must hold every key of this one): until a rev of
 * the scene's is on main, a bit it has asked for is a bit of `AHEAD`, read by its name and not counted among
 * the keys, as `veteran` was before SCENE 21 and these two before T34, so the tests hold on a main with and
 * without that rev. It becomes a plain key in the first rev on a main whose scene holds it.
 */
export const FLAG: Flags = Object.defineProperties({ ...BITS }, Object.fromEntries(
  Object.entries(AHEAD).map(([name, value]) => [name, { value, enumerable: false }]),
)) as Flags;
