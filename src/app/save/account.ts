// The account save: what one profile keeps (game-plan/GAME-PLAN-exact-rules.md l.119, H1) and what the
// export code carries (game-plan/GAME-PLAN-settings.md l.340). Its four first keys, and what each may hold,
// are those of the plan's own check (game-plan/model/check_settings.py l.73 and l.191); every id is checked
// against src/data, so no land, level, mount, weapon, cosmetic, deed or setting is typed here.
//
// PICKS (GAME-PLAN-settings.md l.340 lists what the export holds and names no key but
// `account_schema_version`; check_settings.py l.73 names `gold`, `clears` and `settings`): the further keys
// are named here, each for one thing of that list, and each may be left out of a code (it is then empty):
// `unlocks` (levels, weapons, mounts, cosmetics, by id), `look` (the equipped cosmetic of each kind),
// `loadout` (the chosen starter and mount), `records` (longest survived a level, best lord health bar a
// land, Bestiary kills, achievement progress), `ranks` (permanent upgrades by id), `purchases` (single
// purchases by id), `receipts` (once paid, by run id), `pending` (earned presentations not yet seen),
// `first_ride` (the First Ride's flags, exact-rules l.143, I2) and `rides` (how many rides this profile
// has begun: the next run's id and seed are drawn from it, so a page opened again never gives the same
// run twice). The ids of `ranks` and `purchases` are those of src/data's tables `upgrades` and
// `upgradeSingles` (game-plan/BALANCE.md, "Permanent upgrades"), and a rank is no more than the row has
// prices (SAVES 4; before the data carried the tables they were checked for their form only).
//
// SAVES 2 (Dec 3, 2026: the holes the menu screens found, work/reports/screens_helper_2.md on
// agent/screens-2). Three keys more, each of which may be left out of a code, and a shape for `pending`:
// - `revealed`: the reveal flags of exact-rules l.71 (E3, "write the reveal flag"), one a found weapon, by
//   its id. Revealed is not bought: what is bought stands in `unlocks.weapons`.
// - `fresh`: the things that carry the NEW badge, by id (LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends
//   it: "a thing is NEW from the moment it is revealed, won or granted until it has stood whole in view
//   once in its own place"). The save keeps the list; who shows a thing takes its id out.
// - `last_land`: the code of the land of the last ride begun, null before the first. H1 (l.119) has the
//   profile store the "map", and SCREENS-menus.md l.603 speaks of "the current land" under the knight
//   marker (LR412); which land is current the plan does not say (UNKNOWN there). PICK: the land last ridden.
// - `pending` (H5, l.127: "Save the result navigation when earned reveals or the ending remain unseen";
//   F6, l.89: "Main shows View victory for an unfinished presentation; it points to that saved Victory ...
//   If several are deferred, show the oldest first"): a list, oldest first, of the Victories with something
//   unseen, each by its run's id with what is still unseen of F6's three: the mount's reveal, the land whose
//   fog lifts, the ending. PICK: the names `run_id`, `mount`, `land`, `ending`; the plan names none.
//   OLDEST FIRST IS KEPT BY THE SAVE (F6, l.89: "If several are deferred, show the oldest first"): the
//   first entry is the oldest presentation owed, and Main's View victory opens it. Who adds a Victory adds
//   it at the end; who has shown one takes it out.
//   OLDEST MEANS EARNED FIRST (the manager's ruling, BUILD-32 2 (e), Dec 3, 2026: "Where they ever differ,
//   earning wins: the list stays as it was earned, and no settle and no code is refused for its order
//   alone"). The list's own order is the order earned; a run's id holds no clock (run-id.ts) and is not
//   asked. So a stored account or a code is taken with its list as it stands, whatever the counts in its
//   ids. What is kept is that the list STAYS as earned: a change of this page (`pendingMoved` below) may
//   add at the end and take out, and may not put a Victory before one that was owed before it. Until
//   SAVES 12 the measure was the ride begun first, read from the id, and an account out of that order was
//   refused: that pick is undone by the ruling. A new ride's count is past every count the account holds
//   (`ridesBegun` below), so a code that names fewer rides than it holds gives no ride an id twice.
//
// SAVES 3 (Dec 3, 2026: the ask of the Main menu, work/reports/screens_helper_2.md on agent/screens-2). One
// key more, which may be left out of a code:
// - `doors`: the doors of Main earned for good (exact-rules l.145, I3: "Show Codex locked with the first
//   boss kill condition and Stable locked with the first mutation condition until earned"). No other key
//   tells either: `records.bestiary` is tallied when a ride is settled and does not say which entry is a
//   boss, and nothing of the account knows of a mutation. A door is named as src/data's text names its lock
//   line (`menu.main.<door>_lock`), and only a door with such a line is one: no door's name is typed here.
//   PICK (I3 says "until earned" and names no moment of the write): who hears the boss killed or the
//   mutation's stage writes the door then with `changeAccount` (H2, l.121: account changes commit at
//   once), so a ride closed or lost after it keeps the door open. The save writes none itself: it hears
//   no event of a ride.
// The saved ride is no key of the account: it is its own record (H1 "at most one active run"; the export
// holds the account only, GAME-PLAN-settings.md l.340). Whether one is saved: `Saves.hasRun()`.
import { catalogue, dataTable, dataTableIds, levels, strings } from '../../data/index';
import { copy, isObject } from './json';
import type { Json } from './json';
import type { SaveRules } from './numbers';
import { rideOf } from './run-id';
import { initialSettings, settingsFault } from './setting-rules';
import type { SettingValue } from './setting-rules';

/** One settled run (exact-rules l.127, H5): paid once, kept for good. */
export interface Receipt {
  run_id: string;
  /** The level ridden, as the rules name it. */
  level: string;
  /** How the run ended, as the rules name it. */
  route: string;
  /** The gold this receipt added to the wallet (after the wallet's bound). */
  gold: number;
  /** The mount ridden, from the saved ride, never the profile's equipment of the moment. */
  mount_used_id: string;
  /** The mount awarded; empty when none was. */
  mount_awarded_id: string;
  /** The run's end as the rules reported it, whole. */
  end: Json;
  /** The ride's evidence for the deeds (below); absent in a receipt of before the key, which is evidence of nothing. */
  evidence?: Evidence;
}

/**
 * What a settled ride tells the deeds that count different ids over all rides (OWED O2722;
 * game-plan/GAME-PLAN-catalogue.md l.156: "Treat an ID set as a distinct count, not the number of events. Add
 * committed run evidence at settlement, once per run receipt"). `evolved`: the weapons evolved in the ride,
 * each by its base weapon's id, once (Forge Master). `fused`: the fusions made, each once (Bound in Union).
 * `rises`: the rises of the ride by any source (the Unbroken Oath: "zero Revive uses in that run"). The save
 * keeps the names as the page told them; who counts a deed reads them against the data (src/app/deeds.ts).
 */
export interface Evidence { evolved: string[]; fused: string[]; rises: number }

/**
 * A Victory whose earned presentation is not seen to its end (exact-rules l.89, F6; l.127, H5). What has
 * been seen is emptied; an entry with nothing unseen is taken out of the list.
 */
export interface Pending {
  /** The settled run it points to: the id of its receipt (F6: "it points to that saved Victory"). */
  run_id: string;
  /** The mount whose reveal is unseen; empty when none is. */
  mount: string;
  /** The code of the land whose fog is to lift on the World Map; empty when none is. */
  land: string;
  /** True while the ending and the credits are unseen. */
  ending: boolean;
}

export interface Account {
  account_schema_version: number;
  gold: number;
  /** The levels cleared of each land, by the land's code. */
  clears: Record<string, number[]>;
  /** The settings that travel (the table's "Account save"). */
  settings: Record<string, SettingValue>;
  unlocks: { levels: string[]; weapons: string[]; mounts: string[]; cosmetics: string[] };
  look: Record<string, string>;
  loadout: { starter: string; mount: string } | null;
  records: { longest: Record<string, number>; lord_best: Record<string, number>; bestiary: Record<string, number>; escaped?: Record<string, number>; achievements: Record<string, number> };
  ranks: Record<string, number>;
  purchases: string[];
  receipts: Record<string, Receipt>;
  /** The Victories with something unseen, oldest first. */
  pending: Pending[];
  first_ride: string[];
  rides: number;
  /** The found weapons revealed (E3), by id. */
  revealed: string[];
  /** The things that carry the NEW badge, by id. */
  fresh: string[];
  /** The code of the land of the last ride begun; null before the first. */
  last_land: string | null;
  /** The doors of Main earned (I3), each by the name its lock line has in src/data's text. */
  doors: string[];
}

// ---------------------------------------------------------------------------------------------------
// The ids the data knows.

/** The headings of src/data's catalogue that this file reads. */
const GROUP = { mounts: 'Stable', starters: 'Armoury and build IDs', deeds: 'Achievements', store: 'Store and Outfitter / ', storeWeapons: 'Store and Outfitter / Weapons', bestiary: 'Bestiary / ' } as const;

export interface KnownIds {
  /** A land's code to the numbers of its levels. */
  lands: Map<string, number[]>;
  /** Every level as the rules name it (the land's code, a full stop, the level's number). */
  levels: Set<string>;
  mounts: Set<string>;
  weapons: Set<string>;
  starters: Set<string>;
  /** A kind of cosmetic (the heading's last words) to its ids. */
  cosmetics: Map<string, Set<string>>;
  bestiary: Set<string>;
  deeds: Set<string>;
  /** The permanent upgrades, each with how many ranks it has. */
  upgrades: Map<string, number>;
  /** The single purchases. */
  singles: Set<string>;
}

let ids: KnownIds | null = null;

function group(name: string): string[] {
  const g = catalogue[name];
  if (g === undefined) throw new Error(`The catalogue of src/data holds no group "${name}".`);
  return g.order;
}

/** The ids of src/data that a save may name. */
export function knownIds(): KnownIds {
  if (ids !== null) return ids;
  const lands = new Map<string, number[]>();
  const all = new Set<string>();
  for (const land of levels) {
    if (land.code === undefined) continue;
    lands.set(land.code, land.levels.map((l) => l.level));
    for (const l of land.levels) all.add(levelName(land.code, l.level));
  }
  const cosmetics = new Map<string, Set<string>>();
  const bestiary = new Set<string>();
  for (const name of Object.keys(catalogue)) {
    if (name.startsWith(GROUP.store) && name !== GROUP.storeWeapons) cosmetics.set(name.slice(GROUP.store.length), new Set(group(name)));
    // The Bestiary's entries are its lands' groups: a heading that goes on with a land's code.
    if (name.startsWith(GROUP.bestiary) && [...lands.keys()].some((code) => name.slice(GROUP.bestiary.length).startsWith(code))) {
      for (const id of group(name)) bestiary.add(id);
    }
  }
  // An upgrade has as many ranks as its row has prices: the one cell of the row that is a list.
  const upgrades = new Map<string, number>();
  for (const id of dataTableIds('upgrades')) {
    const lists = Object.values(dataTable('upgrades').rows[id].cells).filter((c) => c.kind === 'list' && Array.isArray(c.value));
    if (lists.length !== 1) throw new Error(`The row ${id} of the table upgrades holds ${lists.length} lists, and the save reads its ranks from the one list of prices.`);
    upgrades.set(id, (lists[0]!.value as unknown[]).length);
  }
  ids = {
    lands,
    levels: all,
    mounts: new Set(group(GROUP.mounts)),
    weapons: new Set([...group(GROUP.starters), ...group(GROUP.storeWeapons)]),
    starters: new Set(group(GROUP.starters)),
    cosmetics,
    bestiary,
    deeds: new Set(group(GROUP.deeds)),
    upgrades,
    singles: new Set<string>(dataTableIds('upgradeSingles')),
  };
  return ids;
}

/** A level as the rules name it. */
export function levelName(land: string, level: number): string {
  return `${land}.${level}`;
}

// ---------------------------------------------------------------------------------------------------
// A new account.

/** The account of a first launch: nothing earned, every travelling setting at the plan's default. */
export function newAccount(rules: SaveRules): Account {
  return {
    account_schema_version: rules.accountVersion,
    gold: 0,
    clears: {},
    settings: initialSettings(true),
    unlocks: { levels: [], weapons: [], mounts: [], cosmetics: [] },
    look: {},
    loadout: null,
    records: { longest: {}, lord_best: {}, bestiary: {}, achievements: {} },
    ranks: {},
    purchases: [],
    receipts: {},
    pending: [],
    first_ride: [],
    rides: 0,
    revealed: [],
    fresh: [],
    last_land: null,
    doors: [],
  };
}

// ---------------------------------------------------------------------------------------------------
// The check of every key and value (exact-rules l.133, H8; ruling LR85: before any preview).

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isAmount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isName = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/** The lock line of a door of Main in src/data's text (SCREENS-menus.md l.576). */
export const lockLine = (door: string): string => `menu.main.${door}_lock`;
/** A door of Main that is locked until earned: one whose lock line src/data's text holds. */
export const isDoor = (door: string): boolean => Object.prototype.hasOwnProperty.call(strings, lockLine(door));

/** A list of ids, each once and each known. */
function listFault(what: string, value: unknown, known: (id: string) => boolean): string | null {
  if (!Array.isArray(value)) return `${what} is not a list`;
  const seen = new Set<string>();
  for (const id of value) {
    if (typeof id !== 'string' || !known(id)) return `${what} names the unknown id ${JSON.stringify(id)}`;
    if (seen.has(id)) return `${what} names ${id} twice`;
    seen.add(id);
  }
  return null;
}

/** A map from a known id to a value. */
function mapFault(what: string, value: unknown, known: (id: string) => boolean, good: (v: unknown) => boolean): string | null {
  if (!isObject(value)) return `${what} is not an object`;
  for (const [id, v] of Object.entries(value)) {
    if (!known(id)) return `${what} names the unknown id ${JSON.stringify(id)}`;
    if (!good(v)) return `${what} holds ${JSON.stringify(v)} for ${id}`;
  }
  return null;
}

function shapeFault(what: string, value: unknown, parts: Record<string, (v: unknown) => string | null>): string | null {
  if (!isObject(value)) return `${what} is not an object`;
  for (const key of Object.keys(value)) if (!(key in parts)) return `${what} holds the unknown key ${key}`;
  for (const [key, check] of Object.entries(parts)) {
    if (!(key in value)) return `${what} lacks ${key}`;
    const fault = check(value[key]);
    if (fault !== null) return fault;
  }
  return null;
}

function evidenceFault(what: string, value: unknown): string | null {
  const names = (v: unknown): boolean => Array.isArray(v) && v.every(isName) && new Set(v).size === v.length;
  return shapeFault(`the evidence of ${what}`, value, {
    evolved: (v) => (names(v) ? null : `${what} holds no list of different weapons evolved`),
    fused: (v) => (names(v) ? null : `${what} holds no list of different fusions made`),
    rises: (v) => (isCount(v) ? null : `${what} holds no whole count of rises`),
  });
}

function receiptFault(id: string, value: unknown, known: KnownIds): string | null {
  const what = `the receipt ${id}`;
  return shapeFault(what, value, {
    // Left out in a receipt of before the key (the interface above).
    ...(isObject(value) && 'evidence' in value ? { evidence: (v: unknown) => evidenceFault(what, v) } : {}),
    run_id: (v) => (v === id ? null : `${what} is kept under another run's id`),
    level: (v) => (typeof v === 'string' && known.levels.has(v) ? null : `${what} names the unknown level ${JSON.stringify(v)}`),
    route: (v) => (isName(v) ? null : `${what} names no end`),
    gold: (v) => (isCount(v) ? null : `${what} holds no whole amount of gold`),
    mount_used_id: (v) => (typeof v === 'string' && known.mounts.has(v) ? null : `${what} names the unknown mount ${JSON.stringify(v)}`),
    mount_awarded_id: (v) => (v === '' || (typeof v === 'string' && known.mounts.has(v)) ? null : `${what} names the unknown mount ${JSON.stringify(v)}`),
    end: () => null,
  });
}

function pendingFault(value: unknown, known: KnownIds): string | null {
  if (!Array.isArray(value)) return 'pending is not a list';
  const seen = new Set<string>();
  for (const entry of value) {
    const fault = shapeFault('a pending presentation', entry, {
      run_id: (v) => (isName(v) && !seen.has(v) ? null : `pending names the run ${JSON.stringify(v)} twice, or names none`),
      mount: (v) => (v === '' || (typeof v === 'string' && known.mounts.has(v)) ? null : `pending names the unknown mount ${JSON.stringify(v)}`),
      land: (v) => (v === '' || (typeof v === 'string' && known.lands.has(v)) ? null : `pending names the unknown land ${JSON.stringify(v)}`),
      ending: (v) => (typeof v === 'boolean' ? null : 'pending holds no yes or no for the ending'),
    });
    if (fault !== null) return fault;
    const e = entry as Pending;
    if (e.mount === '' && e.land === '' && !e.ending) return `the pending presentation of ${e.run_id} has nothing unseen`;
    // The run named is a ride of the save's. Its count is not asked: the list's order is the order earned.
    if (rideOf(e.run_id) === null) return `pending names ${JSON.stringify(e.run_id)}, which is no id of a ride`;
    seen.add(e.run_id);
  }
  return null;
}

/** The check of each key. The first four are the plan's (check_settings.py l.191); the rest are this file's. */
function keyChecks(rules: SaveRules, known: KnownIds): Record<string, { required: boolean; fault(v: unknown): string | null }> {
  const anyCosmetic = (id: string): boolean => [...known.cosmetics.values()].some((set) => set.has(id));
  return {
    account_schema_version: { required: true, fault: (v) => (v === rules.accountVersion ? null : 'the version is not this build\'s') },
    // PICK (exact-rules l.137, H10, "The wallet stops there"; check_settings.py l.211 asks only a whole
    // amount from nothing): a code whose gold is past the wallet's bound is no account of this game.
    gold: { required: true, fault: (v) => (isCount(v) && v <= rules.walletMax ? null : 'gold is not a whole amount from nothing to the wallet\'s bound') },
    clears: {
      required: true,
      fault(v) {
        if (!isObject(v)) return 'clears is not an object';
        for (const [land, list] of Object.entries(v)) {
          const numbers = known.lands.get(land);
          if (numbers === undefined) return `clears names the unknown land ${land}`;
          if (!Array.isArray(list) || list.some((n) => typeof n !== 'number' || !numbers.includes(n))) return `clears holds a level that ${land} does not have`;
          if (new Set(list).size !== list.length) return `clears names a level of ${land} twice`;
        }
        return null;
      },
    },
    settings: { required: true, fault: (v) => settingsFault(v, true) },
    unlocks: {
      required: false,
      fault: (v) => shapeFault('unlocks', v, {
        levels: (x) => listFault('unlocks.levels', x, (id) => known.levels.has(id)),
        weapons: (x) => listFault('unlocks.weapons', x, (id) => known.weapons.has(id)),
        mounts: (x) => listFault('unlocks.mounts', x, (id) => known.mounts.has(id)),
        cosmetics: (x) => listFault('unlocks.cosmetics', x, anyCosmetic),
      }),
    },
    look: {
      required: false,
      fault(v) {
        if (!isObject(v)) return 'look is not an object';
        for (const [kind, id] of Object.entries(v)) {
          const set = known.cosmetics.get(kind);
          if (set === undefined) return `look names the unknown kind ${kind}`;
          if (typeof id !== 'string' || !set.has(id)) return `look names the unknown id ${JSON.stringify(id)} for ${kind}`;
        }
        return null;
      },
    },
    loadout: {
      required: false,
      fault: (v) => (v === null ? null : shapeFault('loadout', v, {
        starter: (x) => (typeof x === 'string' && known.starters.has(x) ? null : `loadout names the unknown starter ${JSON.stringify(x)}`),
        mount: (x) => (typeof x === 'string' && known.mounts.has(x) ? null : `loadout names the unknown mount ${JSON.stringify(x)}`),
      })),
    },
    records: {
      required: false,
      fault: (v) => shapeFault('records', v, {
        longest: (x) => mapFault('records.longest', x, (id) => known.levels.has(id), isAmount),
        lord_best: (x) => mapFault('records.lord_best', x, (id) => known.lands.has(id), isAmount),
        bestiary: (x) => mapFault('records.bestiary', x, (id) => known.bestiary.has(id), isCount),
        ...(isObject(v) && 'escaped' in v ? { escaped: (x: unknown) => mapFault('records.escaped', x, (id) => known.bestiary.has(id), isCount) } : {}),
        achievements: (x) => mapFault('records.achievements', x, (id) => known.deeds.has(id), isAmount),
      }),
    },
    ranks: {
      required: false,
      fault(v) {
        if (!isObject(v)) return 'ranks is not an object';
        for (const [id, rank] of Object.entries(v)) {
          const most = known.upgrades.get(id);
          if (most === undefined) return `ranks names the unknown upgrade ${JSON.stringify(id)}`;
          if (!isCount(rank) || rank > most) return `ranks holds ${JSON.stringify(rank)} for ${id}, which has ${most} ranks`;
        }
        return null;
      },
    },
    purchases: { required: false, fault: (v) => listFault('purchases', v, (id) => known.singles.has(id)) },
    receipts: {
      required: false,
      fault(v) {
        if (!isObject(v)) return 'receipts is not an object';
        for (const [id, receipt] of Object.entries(v)) {
          const fault = receiptFault(id, receipt, known);
          if (fault !== null) return fault;
        }
        return null;
      },
    },
    pending: { required: false, fault: (v) => pendingFault(v, known) },
    first_ride: { required: false, fault: (v) => listFault('first_ride', v, isName) },
    rides: { required: false, fault: (v) => (isCount(v) ? null : 'rides is not a whole count') },
    revealed: { required: false, fault: (v) => listFault('revealed', v, (id) => known.weapons.has(id)) },
    // PICK (LR430 names "a thing ... revealed, won or granted" and no list of kinds): every id the account
    // may hold of the data: a weapon, a mount, a cosmetic, a level, a Bestiary entry, a deed.
    fresh: { required: false, fault: (v) => listFault('fresh', v, (id) => known.weapons.has(id) || known.mounts.has(id) || anyCosmetic(id) || known.levels.has(id) || known.bestiary.has(id) || known.deeds.has(id)) },
    last_land: { required: false, fault: (v) => (v === null || (typeof v === 'string' && known.lands.has(v)) ? null : `last_land names the unknown land ${JSON.stringify(v)}`) },
    doors: { required: false, fault: (v) => listFault('doors', v, isDoor) },
  };
}

/** Why an object of this build's version is no account; null when it is one. Keys that may be left out may be absent. */
export function accountFault(value: unknown, rules: SaveRules): string | null {
  if (!isObject(value)) return 'the account is not an object';
  const checks = keyChecks(rules, knownIds());
  for (const key of Object.keys(value)) if (!(key in checks)) return `the unknown key ${key}`;
  for (const [key, check] of Object.entries(checks)) {
    if (!(key in value)) {
      if (check.required) return `the key ${key} is missing`;
      continue;
    }
    const fault = check.fault(value[key]);
    if (fault !== null) return fault;
  }
  // A pending presentation points to a Victory that is kept (F6): its run has a receipt here.
  const receipts = isObject(value['receipts']) ? value['receipts'] : {};
  for (const entry of (value['pending'] as unknown as Pending[] | undefined) ?? []) {
    if (!(entry.run_id in receipts)) return `the pending presentation of ${entry.run_id} points to no receipt`;
  }
  return null;
}

/**
 * How many rides the profile has begun, which is the count the next ride's id takes: `rides`, and never
 * under one past the highest count of a ride the account holds a receipt of.
 * WHY (SAVES 12, ordered by the lead Dec 3, 2026 over BUILD-32 2 (e)): `rides` of a code is held to a
 * whole count and no more, so a code may name fewer rides than it holds receipts of. Counted from `rides`
 * alone the next ride of the same seed would be given the id of a ride already paid, and its settle would
 * be answered by the old receipt and pay nothing (saves.ts, `settle`: a receipt is paid once).
 * PICK: the count is raised where it is read, not where the code is read. A code is no account the less
 * for a low `rides`, and its account goes out again as the code it came in as (M11 of
 * kit/07-QUALITY-BAR.md l.43, "the export code goes out and comes back equal"); the first ride begun
 * writes the raised count. A receipt whose key is no id of a ride (`rideOf` null) holds no count.
 */
export function ridesBegun(account: Pick<Account, 'rides' | 'receipts'>): number {
  let begun = account.rides;
  for (const runId of Object.keys(account.receipts)) {
    const ride = rideOf(runId);
    if (ride !== null && ride >= begun) begun = ride + 1;
  }
  return begun;
}

/**
 * THE TAKING OUT OF A NEW MARK (LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it: "a thing is NEW from
 * the moment it is revealed, won or granted until it has stood whole in view once in its own place"): the
 * marks left of `fresh` once the things of `shown` stood in view, in the order they were marked. A list of
 * its own; the list read is left as it was.
 * WHAT STOOD WHOLE IN VIEW, and when, is the screen's to say; the save's is this one reading, which the page
 * lays on the account by `changeAccount` (saves.ts) as it lays every other change.
 * PICK (LR430 (1), above, names no order and no count): a thing shown that carried no mark changes nothing,
 * so the marks left are as many as the marks read exactly where no mark went, and a page may read that
 * before it writes: a view that shows nothing new need not write the account again. To undo: take
 * `stillNew` and its test (tests/app/new-mark-taken-out.test.ts) out; nothing else reads it at this head.
 * PICK (LR430 (1) names no place for the taking out): one pure reading, no method of the save and no
 * mutator of a draft: the page writes the account by `changeAccount` already and the core keeps a form
 * with no save, so one reading serves both. To undo: the same, the function and its test taken out.
 */
export function stillNew(fresh: readonly string[], shown: readonly string[]): string[] {
  return fresh.filter((id) => !shown.includes(id));
}

/**
 * The list of the Victories owed stays as it was earned (F6, l.89; BUILD-32 2 (e)): why a change from one
 * list to the next moves a Victory, or null when it moves none. A Victory that was owed before keeps its
 * place among the others that were; one that is new stands after all of them. Taking one out, from the
 * front or from the middle, moves none.
 */
export function pendingMoved(before: readonly Pending[], after: readonly Pending[]): string | null {
  const was = new Map(before.map((e, i) => [e.run_id, i]));
  let last = -1;
  let added: string | null = null;
  for (const e of after) {
    const at = was.get(e.run_id);
    if (at === undefined) {
      added = e.run_id;
      continue;
    }
    if (added !== null) return `pending is not oldest first: ${added}, earned now, stands before ${e.run_id}, which was owed already`;
    if (at < last) return `pending is not oldest first: ${e.run_id} is moved behind a Victory earned after it`;
    last = at;
  }
  return null;
}

/** A land's code by its number, as the rules' state names a land; null for a number the data does not hold. */
export function landCode(land: number): string | null {
  return levels.find((l) => l.number === land)?.code ?? null;
}

export type AccountRead =
  | { ok: true; account: Account; migratedFrom: number | null }
  /** `newer`: a version above this build's. `invalid`: no version, one that cannot be, or a key, value or id that is not known. */
  | { ok: false; reason: 'newer' | 'invalid'; why: string };

/** The version marker of a saved object, judged before anything else of it is read (LR85's order; H9). */
export function versionOf(value: unknown, key: string, current: number): { version: number } | { reason: 'newer' | 'invalid'; why: string } {
  if (!isObject(value)) return { reason: 'invalid', why: 'it is not an object' };
  const version = value[key];
  if (typeof version !== 'number' || !Number.isInteger(version)) return { reason: 'invalid', why: `${key} is not a whole number` };
  if (version > current) return { reason: 'newer', why: `${key} is ${version}, and this build reads up to ${current}` };
  return { version };
}

/**
 * An object read as an account: its version first, then the migrators of every older version in order, then
 * every key, value and id; the result is a whole account of this build, the keys a code left out filled in
 * and every travelling setting present (a setting the object does not hold takes the plan's default, H9).
 * The object given is not changed. A version with no migrator up to this build's is invalid (in the first
 * build that is every version below it, GAME-PLAN-settings.md l.338).
 */
export function readAccount(value: unknown, rules: SaveRules): AccountRead {
  const marker = versionOf(value, 'account_schema_version', rules.accountVersion);
  if ('reason' in marker) return { ok: false, ...marker };
  let object = copy(value as { [key: string]: Json });
  const from = marker.version;
  for (let v = from; v < rules.accountVersion; v++) {
    const migrate = rules.accountMigrators[v];
    if (migrate === undefined) return { ok: false, reason: 'invalid', why: `account_schema_version ${from} is not one this build reads` };
    object = migrate(object);
    if (!isObject(object) || object['account_schema_version'] !== v + 1) return { ok: false, reason: 'invalid', why: `the account of version ${v} did not become one of version ${v + 1}` };
  }
  const fault = accountFault(object, rules);
  if (fault !== null) return { ok: false, reason: 'invalid', why: fault };
  const fresh = newAccount(rules);
  const account = { ...fresh, ...(object as unknown as Partial<Account>) };
  account.settings = { ...fresh.settings, ...account.settings };
  return { ok: true, account, migratedFrom: from === rules.accountVersion ? null : from };
}

/** What the import's preview shows (exact-rules l.133, H8): version, land and clear counts, gold, unlocked mounts and weapons. */
export interface Preview {
  version: number;
  lands: number;
  clears: number;
  /** The levels cleared in each land that has one, by the land's code (SCREENS-menus.md l.547: the preview names the furthest open land and its clears). */
  cleared: Record<string, number>;
  gold: number;
  mounts: string[];
  weapons: string[];
}

export function previewOf(account: Account): Preview {
  const lists = Object.values(account.clears);
  return {
    version: account.account_schema_version,
    lands: lists.filter((l) => l.length > 0).length,
    clears: lists.reduce((n, l) => n + l.length, 0),
    cleared: Object.fromEntries(Object.entries(account.clears).filter(([, l]) => l.length > 0).map(([land, l]) => [land, l.length])),
    gold: account.gold,
    mounts: [...account.unlocks.mounts],
    weapons: [...account.unlocks.weapons],
  };
}
