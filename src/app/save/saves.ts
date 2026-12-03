// The save of the game: one profile and at most one ride under way (game-plan/GAME-PLAN-exact-rules.md
// l.119 to l.137, H1 to H10), behind the one doorway that waits for an answer (./doorway). The app holds
// one of these; nothing else of the game touches a store.
//
// What is kept, and where the commit falls. The account's record holds the account and the id of the ride
// under way; the ride's record holds the rules' state at its last checkpoint. One write of the account's
// record is the commit of everything that must fall together (H2, H5): a ride begun (the count of rides
// and the ride's id), a ride settled (the receipt, the wallet, the tallies, and no ride under way), an
// import confirmed, a profile deleted. The ride's record is written or removed after it; a ride's record
// whose id is not the account's ride under way is not offered and is removed when next seen, so a page
// that ends between the two writes never pays twice and never offers a settled ride.
// PICK (H2 and H5 name the outcome, "together", and no way): that order, on stores that keep one key at a
// time.
import type { State } from '../../sim/contract/index';
import { accountFault, landCode, newAccount, previewOf, readAccount } from './account';
import type { Account, Preview, Receipt } from './account';
import type { SaveDoor } from './doorway';
import { exportCode, encodeCode, readCode } from './export-code';
import type { CodeFault } from './export-code';
import { canonical, copy, isObject, parseJson } from './json';
import type { Json } from './json';
import { readSaveRules } from './numbers';
import type { SaveRules } from './numbers';
import { slot } from './record';
import type { Kept } from './record';
import { readRun, runBody, runIdIn, runIdOf } from './run-save';
import type { RunRead } from './run-save';
import { initialSettings, settingRules, settingsFault } from './setting-rules';
import type { SettingValue } from './setting-rules';

/**
 * `saved`: the store holds everything. `cannotSave`: a read or a write failed; the game plays on in memory,
 * the last good save stands, and the banner `Progress cannot be saved` stays until a save succeeds
 * (exact-rules l.131, H7). `elsewhere`: the store holds a newer account than this page wrote (another tab
 * writes the profile, H6): this page writes nothing more.
 */
export type SaveStatus = 'saved' | 'cannotSave' | 'elsewhere';

/**
 * What the store held of the account at launch. `new`: nothing (a first launch). `loaded`, `migrated`: an
 * account of this build, or an older one brought up to it. `invalid`, `newer`: data this build may not
 * read; it is not replaced (exact-rules l.135, H9): the game plays in memory until reset() or an import.
 * `unreachable`: the store could not be read at all.
 */
export type LocalAccount = 'new' | 'loaded' | 'migrated' | 'invalid' | 'newer' | 'unreachable';

export interface Opened {
  status: SaveStatus;
  local: LocalAccount;
  run: RunRead;
}

export interface Saved {
  saved: boolean;
}

/** The end of a ride, for its one receipt (exact-rules l.127, H5). */
export interface Settlement {
  /** The level ridden and how the ride ended, as the rules name them. */
  level: string;
  route: string;
  /** The gold the ride banked. The wallet takes it up to its bound (H10). */
  gold: number;
  /** The mount ridden, from the saved ride's loadout. */
  mountUsedId: string;
  /** A mount newly awarded; left out when none. */
  mountAwardedId?: string;
  /** The rules' report of the end, kept whole in the receipt. */
  end: Json;
  /** The tallies, result, unlocks and pending presentations of the same commit (H5: "together"). */
  also?: (draft: Account, receipt: Receipt) => void;
}

export type ImportPreview = { ok: true; preview: Preview; migratedFrom: number | null } | { ok: false; reason: CodeFault; why: string };

export interface Saves {
  /** Test the store, load the settings and the account, and say whether a ride can be taken up. Before the first frame (exact-rules l.141, I1). */
  open(): Promise<Opened>;
  status(): SaveStatus;
  local(): LocalAccount;
  /** The account as it stands in memory. Read it; change it through changeAccount only. */
  account(): Readonly<Account>;
  /** Change the account. Memory has the change at once; the promise answers when the store has it (H2: account changes commit at once). */
  changeAccount(change: (draft: Account) => void): Promise<Saved>;
  /** A player setting by its name, from the account or from this device as the plan's table places it. */
  setting(name: string): SettingValue;
  setSetting(name: string, value: SettingValue): Promise<Saved>;
  /** The ride the store holds, as open() or the last change left it. */
  run(): RunRead;
  /**
   * Whether a ride is saved: one under way in this page, or one the store holds, read or refused (a ride this
   * build may not read is kept whole until the player discards it, H9). The account holds no ride (H1).
   */
  hasRun(): boolean;
  /** How many rides this profile has begun: the app draws the next ride's seed from it. */
  rides(): number;
  /** A ride begins: count it, name it, and keep its first state before play unfreezes (I1). */
  beginRun(state: State): Promise<Saved & { runId: string }>;
  /** Keep the rules' state of a checkpoint (the rules' Sim.saved()), with the reason the rules gave. */
  checkpoint(state: State, why: string): Promise<Saved>;
  /** The player's deliberate discard of the ride under way or of one that cannot be read. */
  discardRun(): Promise<Saved>;
  /** Settle the ride: one receipt for its id, paid once however often this is called. */
  settle(end: Settlement): Promise<Saved & { receipt: Receipt; paid: boolean }>;
  /** The account as its export code (the account only, never the ride; allowed from Pause, H8). */
  exportCode(): string;
  /** When the local data is invalid or newer: what of it can be read, as a code; null when nothing can (H9). */
  readableExport(): string | null;
  /** Check a code whole and say what Confirm would bring. Changes nothing. */
  previewCode(code: string): ImportPreview;
  /** Replace the profile by the code's account: no ride is kept, no receipt is paid again (H8). */
  confirmImport(code: string): Promise<Saved & { ok: boolean }>;
  /** Delete save, after its second confirmation: the profile, the ride and the receipts (H8). */
  deleteAll(): Promise<Saved>;
  /** The explicit reset of local data this build may not read (H9). */
  reset(): Promise<Saved>;
  /** Retry save (H7): commit everything of memory that the store lacks. */
  retry(): Promise<Saved>;
}

export interface SavesOptions {
  door: SaveDoor;
  /** The save's settings; read from src/data by name when not given (and that reader throws on a missing name). */
  rules?: SaveRules;
}

const KEY = { account: 'account', run: 'run', device: 'device', probe: 'probe' } as const;

export function createSaves(options: SavesOptions): Saves {
  const door = options.door;
  const rules = options.rules ?? readSaveRules();
  const accountSlot = slot(door, KEY.account);
  const runSlot = slot(door, KEY.run);

  let status: SaveStatus = 'saved';
  let local: LocalAccount = 'new';
  let account = newAccount(rules);
  let device = initialSettings(false);
  /** The id of the ride under way; null when there is none. */
  let activeRun: string | null = null;
  let run: RunRead = { kind: 'none' };
  /** Local data this build may not read stands in the store: nothing of the account is written until the player says so. */
  let held = false;
  let unread: Json | undefined;
  let accountKept: Kept | null = null;
  let runKept: Kept | null = null;
  /** What memory holds and the store does not yet. */
  let accountDirty = false;
  let runPending: string | null = null;
  let runClearPending = false;
  let devicePending = false;
  /** Whether a write of the pass under way reached the store: only a save that succeeded takes the banner away (H7). */
  let wrote = false;
  /** The last ride settled in this page, so that a second call for it finds its receipt. */
  let lastRun: string | null = null;

  // Every write waits for the one before it: a slow store keeps the order of the game.
  let tail: Promise<unknown> = Promise.resolve();
  function queued<T>(work: () => Promise<T>): Promise<T> {
    const next = tail.then(work, work);
    tail = next.catch(() => undefined);
    return next;
  }

  const accountBody = (): string => canonical({ active_run: activeRun, account: account as unknown as Json });

  /** Write the account's record when memory is ahead of the store. True when the store now holds it. */
  async function commitAccount(): Promise<boolean> {
    if (held || status === 'elsewhere') return false;
    if (!accountDirty) return true;
    const body = accountBody();
    try {
      const now = await accountSlot.read();
      const expected = accountKept === null ? null : accountKept.count;
      if (now.kept !== null && now.kept.count !== expected) {
        // The store moved under this page. If it is this page's own last write, take it; else another writer has the profile.
        if (now.kept.body !== body) {
          status = 'elsewhere';
          return false;
        }
        accountKept = now.kept;
      } else {
        accountKept = await accountSlot.write(body, now.kept === null ? null : accountKept);
        wrote = true;
      }
      if (body === accountBody()) accountDirty = false;
      return true;
    } catch {
      status = 'cannotSave';
      return false;
    }
  }

  /** Write or remove the ride's record as memory asks. True when the store now agrees. */
  async function commitRun(): Promise<boolean> {
    if (held || status === 'elsewhere') return false;
    try {
      if (runClearPending) {
        await runSlot.clear();
        runKept = null;
        runClearPending = false;
      }
      const body = runPending;
      if (body !== null) {
        runKept = await runSlot.write(body, runKept);
        wrote = true;
        if (runPending === body) runPending = null;
      }
      return true;
    } catch {
      status = 'cannotSave';
      return false;
    }
  }

  async function commitDevice(): Promise<boolean> {
    if (!devicePending) return true;
    try {
      const text = canonical(device as Json);
      await door.write(KEY.device, text);
      wrote = true;
      if (text === canonical(device as Json)) devicePending = false;
      return true;
    } catch {
      status = 'cannotSave';
      return false;
    }
  }

  /** The account first, then the ride, then the device's settings; the status says whether all of memory is kept. */
  async function commitAll(): Promise<Saved> {
    wrote = false;
    const saved = (await commitAccount()) && (await commitRun()) && (await commitDevice());
    if (saved && wrote && status === 'cannotSave') status = 'saved';
    return { saved: saved && status === 'saved' };
  }

  /** The store answers a write and a read (H7: "Test storage on launch"). */
  async function probe(): Promise<boolean> {
    try {
      await door.write(KEY.probe, rules.codePrefix);
      const back = await door.read(KEY.probe);
      await door.remove(KEY.probe);
      return back === rules.codePrefix;
    } catch {
      return false;
    }
  }

  async function load(): Promise<Opened> {
    status = (await probe()) ? 'saved' : 'cannotSave';
    account = newAccount(rules);
    device = initialSettings(false);
    activeRun = null;
    run = { kind: 'none' };
    held = false;
    unread = undefined;
    accountKept = null;
    runKept = null;
    accountDirty = false;
    runPending = null;
    runClearPending = false;
    devicePending = false;
    try {
      const deviceText = await door.read(KEY.device);
      const deviceRead = deviceText === null ? undefined : parseJson(deviceText);
      // A device's settings that do not read are the plan's defaults again: nothing earned rides on them.
      if (isObject(deviceRead) && settingsFault(deviceRead, false) === null) device = { ...device, ...(deviceRead as Record<string, SettingValue>) };

      const found = await accountSlot.read();
      accountKept = found.kept;
      if (found.kept === null) {
        local = found.torn ? 'invalid' : 'new';
      } else {
        const wrapper = parseJson(found.kept.body);
        const inner = isObject(wrapper) ? wrapper['account'] : undefined;
        const read = readAccount(inner, rules);
        if (read.ok) {
          account = read.account;
          const ride = isObject(wrapper) ? wrapper['active_run'] : null;
          activeRun = typeof ride === 'string' ? ride : null;
          local = read.migratedFrom === null ? 'loaded' : 'migrated';
          // A migrated account is committed only after it was checked whole (readAccount) and is read back (the record's write).
          accountDirty = read.migratedFrom !== null;
        } else {
          local = read.reason;
          unread = inner;
        }
      }
      held = local === 'invalid' || local === 'newer';

      const ride = await runSlot.read();
      runKept = ride.kept;
      if (!held) {
        const id = ride.kept === null ? null : runIdIn(ride.kept.body);
        if (activeRun === null || (ride.kept === null && !ride.torn) || (id !== null && id !== activeRun)) {
          // No ride under way, or a record that is not its: nothing to offer. A settled or strayed record goes.
          if (ride.kept !== null || ride.torn) runClearPending = true;
          if (activeRun !== null) { activeRun = null; accountDirty = true; }
        } else {
          run = ride.kept === null ? { kind: 'corrupt', why: 'the ride\'s record does not read whole' } : readRun(ride.kept.body, rules);
        }
        await commitAll();
      }
    } catch {
      status = 'cannotSave';
      local = 'unreachable';
      held = true;
    }
    return { status, local, run };
  }

  function mustBeAccount(draft: Account): void {
    const fault = accountFault(draft, rules);
    if (fault !== null) throw new Error(`The account may not be changed so: ${fault}.`);
  }

  function ruleOf(name: string) {
    const rule = settingRules().find((r) => r.name === name);
    if (rule === undefined) throw new Error(`The plan's settings table holds no setting ${name}.`);
    return rule;
  }

  /** Put a whole account in the profile's place: no ride under way, the old ride's record removed after the commit. */
  function replaceProfile(next: Account): void {
    account = next;
    activeRun = null;
    lastRun = null;
    run = { kind: 'none' };
    held = false;
    unread = undefined;
    if (local !== 'new') local = 'loaded';
    accountDirty = true;
    runPending = null;
    runClearPending = true;
  }

  function changeAccount(change: (draft: Account) => void): Promise<Saved> {
    const draft = copy(account);
    change(draft);
    // The wallet stops at its bound: gold past it is not added (exact-rules l.137, H10).
    if (typeof draft.gold === 'number') draft.gold = Math.min(draft.gold, rules.walletMax);
    mustBeAccount(draft);
    account = draft;
    accountDirty = true;
    return queued(commitAll);
  }

  return {
    open: () => queued(load),
    status: () => status,
    local: () => local,
    account: () => account,

    changeAccount,

    setting(name) {
      const rule = ruleOf(name);
      return (rule.portable ? account.settings[name] : device[name]) ?? rule.initial;
    },

    setSetting(name, value) {
      const rule = ruleOf(name);
      if (!rule.allows(value)) throw new Error(`The setting ${name} may not hold ${JSON.stringify(value)}.`);
      if (rule.portable) return changeAccount((draft) => { draft.settings[name] = value; });
      device = { ...device, [name]: value };
      devicePending = true;
      return queued(commitAll);
    },

    run: () => run,
    hasRun: () => activeRun !== null,
    rides: () => account.rides,

    beginRun(state) {
      const runId = runIdOf(account.rides, state.meta.seed);
      // The land last ridden (account.ts, `last_land`): written with the ride's count, in the same commit.
      account = { ...account, rides: account.rides + 1, last_land: landCode(state.meta.level.land) ?? account.last_land };
      activeRun = runId;
      accountDirty = true;
      runPending = runBody(runId, 'rideStart', state, rules);
      runClearPending = false;
      run = { kind: 'none' };
      return queued(async () => ({ ...(await commitAll()), runId }));
    },

    checkpoint(state, why) {
      if (activeRun === null) return Promise.resolve({ saved: false });
      // The text is made now: the state given may move on before a slow store answers.
      runPending = runBody(activeRun, why, state, rules);
      return queued(commitAll);
    },

    discardRun() {
      activeRun = null;
      run = { kind: 'none' };
      accountDirty = true;
      runPending = null;
      runClearPending = true;
      return queued(commitAll);
    },

    settle(end) {
      const runId = activeRun ?? lastRun;
      if (runId === null) throw new Error('There is no ride to settle.');
      const paidBefore = account.receipts[runId];
      if (paidBefore !== undefined) return queued(async () => ({ ...(await commitAll()), receipt: paidBefore, paid: false }));
      const draft = copy(account);
      const gold = Math.max(0, Math.min(end.gold, rules.walletMax - draft.gold));
      const receipt: Receipt = { run_id: runId, level: end.level, route: end.route, gold, mount_used_id: end.mountUsedId, mount_awarded_id: end.mountAwardedId ?? '', end: copy(end.end) };
      draft.gold += gold;
      draft.receipts[runId] = receipt;
      end.also?.(draft, receipt);
      mustBeAccount(draft);
      account = draft;
      activeRun = null;
      lastRun = runId;
      run = { kind: 'none' };
      accountDirty = true;
      runPending = null;
      runClearPending = true;
      return queued(async () => ({ ...(await commitAll()), receipt, paid: true }));
    },

    exportCode: () => exportCode(account, rules),

    readableExport() {
      if (!held || !isObject(unread)) return null;
      return encodeCode(unread, rules);
    },

    previewCode(code) {
      const read = readCode(code, rules);
      return read.ok ? { ok: true, preview: previewOf(read.account), migratedFrom: read.migratedFrom } : read;
    },

    confirmImport(code) {
      const read = readCode(code, rules);
      if (!read.ok) return Promise.resolve({ saved: false, ok: false });
      // PICK (exact-rules l.135, H9: local data this build may not read "is not auto-replaced"): the player's
      // Confirm of an import is a replacement on purpose, as the explicit reset is, and takes its place.
      replaceProfile(read.account);
      return queued(async () => ({ ...(await commitAll()), ok: true }));
    },

    deleteAll() {
      // PICK (exact-rules l.133, H8: Delete "clears the local profile, active ride and receipts";
      // GAME-PLAN-settings.md l.22: device-local settings belong to the device): the device's settings stay.
      replaceProfile(newAccount(rules));
      return queued(async () => {
        const done = await commitAll();
        if (!done.saved) return done;
        // The wiped account was the commit; with its record gone too, the next launch is a first launch.
        try {
          await accountSlot.clear();
          accountKept = null;
          local = 'new';
          return done;
        } catch {
          status = 'cannotSave';
          return { saved: false };
        }
      });
    },

    reset() {
      replaceProfile(newAccount(rules));
      return queued(commitAll);
    },

    retry() {
      return queued(async () => {
        if (local === 'unreachable') {
          // The store could not be read at launch. If it now answers and holds a profile, that profile is not
          // overwritten by the ride in memory (H7): the caller offers the export or opens the stored profile again.
          try {
            const found = await accountSlot.read();
            if (found.kept !== null || found.torn) return { saved: false };
          } catch {
            return { saved: false };
          }
          held = false;
          local = 'new';
          accountDirty = true;
        }
        // The store is tried again; the banner goes only when it answers and holds all of memory.
        if (status === 'cannotSave' && (await probe())) status = 'saved';
        return commitAll();
      });
    },
  };
}
