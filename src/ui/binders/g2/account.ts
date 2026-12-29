// The account as the eight screens of G2 read it: the part of the save's account they show, each key's type
// read off the save's own `Account` (src/app/save/account.ts) by `import type`, the one import of src/app
// under src/ui/binders (G's ruling, 2:16 AM MT: a type only, no value, in this file alone), so the real
// account is handed in as it is and a key the save renames fails here at tsc. `run` is not of the account
// save: the app adds it where a ride is saved (the run save is its own record). Not a binder:
// src/ui/bound.ts finds only the files of src/ui/binders/ itself.
import { levels } from '../../../data/index';
import type { LandLevels } from '../../../data/index';
import type { Account, Receipt } from '../../../app/save/account';
import type { Account as Fixture, Carried, SavedRun } from '../fixtures/account';

export interface Kept {
  gold: Account['gold'];
  /** The levels cleared of each land, by the land's code. */
  clears: Readonly<Record<string, Readonly<Account['clears'][string]>>>;
  unlocks: { readonly [K in 'weapons' | 'mounts' | 'cosmetics']: Readonly<Account['unlocks'][K]> };
  /** The look worn of each kind, by the kind (the catalogue heading's last words). */
  look: Readonly<Account['look']>;
  loadout: Account['loadout'];
  /**
   * `bestiary`: the save's tally of each kind met, by its id (row O2687, asked by the third screens' helper for
   * the Codex). Optional: an account told without it, as every fixture of these screens is, stays whole.
   * `longest`, `lord_best`: the records of a ride's end (row O2012: `longest` by the level's id, `lord_best` by the
   * land's code, each in the unit the save keeps it in), read by the Land view (../land_view.ts `viewOf`).
   * Optional as `bestiary` is.
   */
  records: { achievements: Readonly<Account['records']['achievements']>; bestiary?: Readonly<Account['records']['bestiary']>; escaped?: Readonly<Record<string, number>>; longest?: Readonly<Account['records']['longest']>; lord_best?: Readonly<Account['records']['lord_best']> };
  ranks: Readonly<Account['ranks']>;
  purchases: Readonly<Account['purchases']>;
  /** The settled runs, by run id, each with the level ridden as the rules name it (the land's code, a full stop, the level) and the mount it awarded (empty: none). */
  receipts: Readonly<Record<string, Pick<Receipt, 'level'> & Partial<Pick<Receipt, 'mount_awarded_id' | 'evidence' | 'route'>>>>;
  /** How many rides the profile has begun. */
  rides: Account['rides'];
  /** Last ride begun, including a replay parked before it earned a receipt. */
  last_land?: Account['last_land'];
  /** The earned presentations not yet seen, as the save keeps them; not named: none. */
  pending?: Readonly<Account['pending']>;
  /** The saved ride, where the app has one; not a key of the account save. */
  run?: unknown;
  /**
   * The found weapons revealed, by id (the reveal flag of GAME-PLAN-exact-rules.md l.71, E3: revealed is not
   * bought), and the things not yet seen, which carry the NEW badge: the save's own keys, each type read off
   * `Account` like the keys above. Not named (a view made by hand, a fixture): none.
   */
  revealed?: Readonly<Account['revealed']>;
  fresh?: Readonly<Account['fresh']>;
  /**
   * The doors of Main that are earned, as the save keeps them: each by the name its lock line has in
   * src/data's text (`menu.main.<door>_lock`; `codex`: the first boss kill; `stable`: the first mutation;
   * GAME-PLAN-exact-rules.md l.145, I3). Not named: none earned.
   */
  doors?: Readonly<Account['doors']>;
}

/** The save's whole account is a Kept: tsc fails here when a key read above leaves the save or changes its type. */
export const kept = (account: Account): Kept => account;

type Land = LandLevels & { code: string };
const LANDS: readonly Land[] = levels.filter((l): l is Land => l.code !== undefined);

/** An account with nothing earned (the save's newAccount, of the keys read here). */
export function emptyKept(): Kept {
  return { gold: 0, clears: {}, unlocks: { weapons: [], mounts: [], cosmetics: [] }, look: {}, loadout: null, records: { achievements: {} }, ranks: {}, purchases: [], receipts: {}, rides: 0 };
}

/** The lands in the plan's order, each with its code. */
export const LANDS_KEPT: readonly Land[] = LANDS;
/** The level as the rules name it: the land's code, a full stop, the level's number (src/sim/contract/types.ts, LevelId). */
export const levelName = (land: string, level: number): string => `${land}.${level}`;
/** The levels cleared of a land, by its code: each once, and only levels the land has. */
export function clearsOf(account: Kept, code: string): number[] {
  const land = LANDS.find((l) => l.code === code);
  return land === undefined ? [] : land.levels.map((l) => l.level).filter((n) => (account.clears[code] ?? []).includes(n));
}
/**
 * The level to win next: the first level not cleared of the first land that holds one; where every level
 * is cleared, the last level of the last land. (A land opens when the lord of the land before has fallen:
 * GAME-PLAN-exact-rules.md l.89, F6; a level when the level before is won: the lock line `menu.land.level_lock`.)
 */
export function openLevel(account: Kept): { land: string; level: number } {
  for (const land of LANDS) {
    const done = clearsOf(account, land.code);
    const next = land.levels.find((l) => !done.includes(l.level));
    if (next !== undefined) return { land: land.code, level: next.level };
  }
  const last = LANDS[LANDS.length - 1]!;
  return { land: last.code, level: last.levels[last.levels.length - 1]!.level };
}

/** The levels cleared in a land, by the land's number: how the views of G2 hold them. A land's lord has fallen when all of its levels are cleared. */
export function clearedOf(account: Kept): Record<number, number> {
  const cleared: Record<number, number> = {};
  for (const land of LANDS) {
    const done = (account.clears[land.code] ?? []).filter((n) => land.levels.some((l) => l.level === n));
    if (done.length > 0) cleared[land.number] = new Set(done).size;
  }
  return cleared;
}

/** Older profiles may only have the level on their last settlement. */
export function lastLand(account: Kept): number | null {
  const ridden = LANDS.find(l => l.code === account.last_land);
  if (ridden) return ridden.number;
  const level = Object.values(account.receipts).at(-1)?.level;
  if (level === undefined) return null;
  return LANDS.find((l) => l.code === level.slice(0, level.lastIndexOf('.')))?.number ?? null;
}

/** The mount the newest settled run awarded, or undefined where none did. */
export const lastAwarded = (account: Kept): string | undefined => Object.values(account.receipts).map((r) => r.mount_awarded_id).filter((id) => id !== undefined && id !== '').at(-1);

/** Whether a ride is saved; undefined where the app has not said. */
export const hasRun = (account: Kept): boolean | undefined => (account.run === undefined ? undefined : account.run !== null);

const isCarried = (list: unknown): list is Carried[] =>
  Array.isArray(list) && list.every((c: unknown) => typeof c === 'object' && c !== null && typeof (c as Carried).id === 'string' && typeof (c as Carried).rank === 'number');
/**
 * The saved ride whole, where the app hands one in the menus' own shape (src/ui/binders/fixtures/account.ts,
 * SavedRun: where it stood, its wave clock in ticks, what it carried); else none: a ride is saved and
 * nothing of it is told, or none is saved.
 */
export function rideOf(account: Kept): SavedRun | undefined {
  const run = account.run as Partial<SavedRun> | null | undefined;
  if (run === null || typeof run !== 'object') return undefined;
  const whole = typeof run.land === 'string' && typeof run.level === 'number' && typeof run.clock === 'number' && isCarried(run.weapons) && isCarried(run.relics);
  if (!whole) return undefined;
  const ride = run as SavedRun;
  // The resumed field reads the current account look, not the ride's initial loadout.
  return ride.mount && (account.look.Armour || account.look.Dyes || account.look['Horse Cloth']) ? { ...ride, look: account.look } : ride;
}

/**
 * The fixed account of src/ui/binders/fixtures/ in the save's shape: its wallet, every level before its open
 * level cleared, its saved run. A test's and a still's account: the app hands the save's own (`kept`).
 */
export function keptOf(fixture: Fixture): Kept {
  const clears: Record<string, number[]> = {};
  const at = LANDS.findIndex((l) => l.code === fixture.open.land);
  LANDS.forEach((land, i) => {
    const done = land.levels.map((l) => l.level).filter((n) => i < at || (i === at && n < fixture.open.level));
    if (done.length > 0) clears[land.code] = done;
  });
  return { ...emptyKept(), gold: fixture.wallet, clears, run: fixture.run };
}
