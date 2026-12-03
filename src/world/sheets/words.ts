// The two words of the register that a painter may use while its own file is read: they lie here, in a file
// that imports no painter, and src/world/index.ts gives them on (see the note at its first import).
import type { WorldFlags } from '../../contracts/world';

/** In `register`, in the place of a look or of a form: every one of them. An exact line wins over it. */
export const ANY = '*';

/**
 * The bits the scene has asked for by mail and whose rev is not on main yet: read by their names, not counted
 * among the keys of `FLAG` (see the PICK below). `reduceMotion`: kit/REQUESTS.md R63, SCENE 29's contract types
 * it `reduceMotion?: 4096`. `hitTint`: R75, the knight's capped pulse while the player's option reduces the
 * flashes, read by the knight's painter alone (the scene's mail of Dec 3, 12:51 PM MT: SCENE 29 rev 7 f0826fa4,
 * its src/contracts/world.ts l.64 `hitTint?: 8192`).
 */
export const AHEAD = { reduceMotion: 4096, hitTint: 8192 } as const;

/** The contract's bits with the veteran's held, not optional (kit/REQUESTS.md R46), and with the bits of `AHEAD`. */
export type Flags = WorldFlags & { readonly veteran: 2048 } & { readonly [K in keyof typeof AHEAD]: (typeof AHEAD)[K] };

const BITS = { flash: 1, stunned: 2, slowed: 4, untargetable: 8, carriesGold: 16, open: 32, crit: 64, set: 128, down: 256, big: 512, leaving: 1024, veteran: 2048 } as const;

/**
 * The bits of an item's `flags`, the same as the scene's own (both typed by the contract;
 * tests/scenes/level/seam.test.ts holds the two lists to each other). `veteran` is the bit of a named elite in
 * veteran trim (kit/REQUESTS.md R46; the contract types it `veteran?: 2048`; game-plan/ENEMIES-elites.md l.24):
 * a plain key since main holds the scene's own (SCENE 21 on T29 LANDED 7fcf9876).
 * `reduceMotion` is the bit of the rider's item while the player's option Reduce Motion is on (kit/REQUESTS.md
 * R63, asked by the rider's painter for RIDER 9; game-plan/GAME-PLAN-settings.md l.97).
 * PICK (tests/scenes/level/seam.test.ts on main 470a8a74: the scene's list must hold every key of this one;
 * SCENE 29's own list holds `reduceMotion` and, from its rev 7, `hitTint`; main's holds neither yet): until
 * the scene's rev is on main a bit of `AHEAD` is read by its name and not counted among the keys, as `veteran`
 * was before SCENE 21, so the tests hold on a main with and without that rev. It becomes a plain key in the
 * first rev on a main whose scene holds it.
 */
export const FLAG: Flags = Object.defineProperties({ ...BITS }, Object.fromEntries(
  Object.entries(AHEAD).map(([name, value]) => [name, { value, enumerable: false }]),
)) as Flags;
