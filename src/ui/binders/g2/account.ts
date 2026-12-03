// The account as the eight screens of G2 read it: the part of the save's account they show, by the save's
// own names (src/app/save/account.ts on agent/saves, `Account`), so the real account is handed in as it is.
// A binder imports nothing of src/app; this type holds by its shape. `run` is not of the account save: the
// app adds it where a ride is saved (the run save is its own record). Not a binder: src/ui/bound.ts finds
// only the files of src/ui/binders/ itself.
import { levels } from '../../../data/index';
import type { LandLevels } from '../../../data/index';
import type { Account as Fixture } from '../fixtures/account';

export interface Kept {
  gold: number;
  /** The levels cleared of each land, by the land's code. */
  clears: Readonly<Record<string, readonly number[]>>;
  unlocks: { weapons: readonly string[]; mounts: readonly string[]; cosmetics: readonly string[] };
  /** The look worn of each kind, by the kind (the catalogue heading's last words). */
  look: Readonly<Record<string, string>>;
  loadout: { starter: string; mount: string } | null;
  records: { achievements: Readonly<Record<string, number>> };
  ranks: Readonly<Record<string, number>>;
  purchases: readonly string[];
  /** The settled runs, by run id, each with the level ridden as the rules name it (the land's code, a full stop, the level) and the mount it awarded (empty: none). */
  receipts: Readonly<Record<string, { level: string; mount_awarded_id?: string }>>;
  /** The saved ride, where the app has one; not a key of the account save. */
  run?: unknown;
  /**
   * HOLES of the account, each given by the app until the save keeps it: the found weapons revealed, by id
   * (the reveal flag of GAME-PLAN-exact-rules.md l.71, E3: revealed is not bought), and the things not yet
   * seen, which carry the NEW badge.
   */
  revealed?: readonly string[];
  fresh?: readonly string[];
}

type Land = LandLevels & { code: string };
const LANDS: readonly Land[] = levels.filter((l): l is Land => l.code !== undefined);

/** An account with nothing earned (the save's newAccount, of the keys read here). */
export function emptyKept(): Kept {
  return { gold: 0, clears: {}, unlocks: { weapons: [], mounts: [], cosmetics: [] }, look: {}, loadout: null, records: { achievements: {} }, ranks: {}, purchases: [], receipts: {} };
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

/**
 * The land last ridden, by its number, or null where no run is settled. HOLE of the account: it names no
 * land last ridden (game-plan/SCREENS-menus.md l.499 puts the knight there); until it does, the newest
 * receipt's level is read, the receipts taken in the order they are kept.
 */
export function lastLand(account: Kept): number | null {
  const level = Object.values(account.receipts).at(-1)?.level;
  if (level === undefined) return null;
  return LANDS.find((l) => l.code === level.slice(0, level.lastIndexOf('.')))?.number ?? null;
}

/** The mount the newest settled run awarded, or undefined where none did. */
export const lastAwarded = (account: Kept): string | undefined => Object.values(account.receipts).map((r) => r.mount_awarded_id).filter((id) => id !== undefined && id !== '').at(-1);

/** Whether a ride is saved; undefined where the app has not said. */
export const hasRun = (account: Kept): boolean | undefined => (account.run === undefined ? undefined : account.run !== null);

/**
 * The fixed account of src/ui/binders/fixtures/ in the save's shape: its wallet, every level before its open
 * level cleared, its saved run. The stand-in read until the save's account is on main.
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
