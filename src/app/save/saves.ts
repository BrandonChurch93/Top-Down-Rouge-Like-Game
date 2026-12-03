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
//
// One page writes (exact-rules l.129, H6). Where the pages of a profile share a claim (./claim), the page
// that holds it writes its token into the store, and every write and every removal of this file reads the
// token first and is refused when it is not this page's: a page that lost the claim, asked or not, writes
// nothing more, pays nothing and changes nothing, and shows what the store last held. A page that never
// had the claim reads the store and changes nothing. With no store to reach there is no claim: each page
// rides in memory on its own (H6's last sentence), under the banner of H7.
// A Take over (H6; kit/addenda/012-sizes-and-lengths.md, rules 5 and 6): this page asks the page that
// writes to checkpoint and let go and waits `take_over_reply_s` for the claim (./claim, by the page's own
// timer); when it has not come, the claim is taken from the page that holds it. Either way this page then
// writes the new token, reads the store again and stands on the last successful save. The page the claim
// was taken from hears of it when it next runs: it writes nothing more, shows what the store holds, and
// whoever hears `lost` pauses its ride.
// PICK (H6: "atomic ownership token checked on every write"): the token is the count of the claim's
// holders, written by each new holder while it holds the browser's claim; the check and the write are two
// calls of the doorway with no turn of the page between them where the store answers at once (the
// browser's own storage does).
import type { State } from '../../sim/contract/index';
import { accountFault, landCode, newAccount, previewOf, readAccount } from './account';
import type { TabLine, WriterClaim } from './claim';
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
 * (exact-rules l.131, H7). `elsewhere`: another page writes the profile (exact-rules l.129, H6): it holds
 * the claim, or the store holds a newer account than this page wrote. This page shows what the store last
 * held, changes nothing and writes nothing, until a Take over gives it the claim.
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

/**
 * What a page that writes the profile is told when the profile goes to another page (H6). `asked`: another
 * page's Take over asks this one to checkpoint and let go; the page may still write: the listener pauses
 * the ride and gives its checkpoint, and when it has answered everything is committed and the claim is let
 * go. `lost`: the claim was found gone at a write; nothing more is written: the listener pauses the ride.
 */
export type ClaimEvent = 'asked' | 'lost';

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
  /**
   * The checkpoint of a page that goes out of sight or away (game-plan/GAME-PLAN-settings.md l.56:
   * "backgrounding always saves and pauses"; ./page-hidden): the ride's record is in the store before the
   * task that asked ends, when no write is under way before it.
   * It is the one write that does not wait for the browser's answer on who holds the claim (./claim,
   * `holds`); the token in the store is its only check. MEASURED Dec 3, 2026, Chromium 159.0.8154.6: of a
   * page that ends, a write made in the task of `pagehide` or `visibilitychange` reached the storage 5 times
   * of 5, and a write made after an answer of the browser's locks 0 times of 5 (five ways to end a page);
   * with the guard before this write too, tests/app/save/page-check.mjs lost the save of a page put away.
   * NOT STOPPED here: an old tab whose claim was taken while it ran no task, and whose first task after is
   * its own going out of sight, may still read its old token and write its ride's record. Only that record:
   * the account and the device's settings wait for the browser's answer in this pass as in any other.
   */
  leave(state: State, why: string): Promise<Saved>;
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
  /**
   * The deliberate Take over of a page that reads only (H6): ask the page that writes to checkpoint and
   * let go, wait for the claim, then read the store again; no ride of this page is kept beside the store's.
   * When the claim has not come in the rules' `takeOverReplyS` it is taken from the page that holds it
   * (addendum 012, rule 5). Answers when the claim is this page's, or when the wait was left (the status is
   * then still `elsewhere`).
   */
  takeOver(): Promise<Opened>;
  /** Leave a Take over that still waits for the old page's answer. */
  stopTakeOver(): void;
  /** Hear when the profile goes to another page. */
  onClaim(listener: (event: ClaimEvent) => void | Promise<void>): void;
}

export interface SavesOptions {
  door: SaveDoor;
  /** The save's settings; read from src/data by name when not given (and that reader throws on a missing name). */
  rules?: SaveRules;
  /**
   * The claim the pages of one profile share and the line between them (H6; ./claim's `pageTabs`). Left out
   * where a profile has one page only (a store build: game-plan/STORES.md l.934, "an app has no second tab").
   */
  tabs?: { claim: WriterClaim; line: TabLine };
}

const KEY = { account: 'account', run: 'run', device: 'device', probe: 'probe', claim: 'claim' } as const;
/** What a page says on the line to ask the page that writes to checkpoint and let go. */
const ASK = 'release';

/** A write refused because the store's token is not this page's. */
class ClaimLost extends Error {}

export function createSaves(options: SavesOptions): Saves {
  const door = options.door;
  const rules = options.rules ?? readSaveRules();
  const tabs = options.tabs;

  /** The token this page wrote into the store when it took the claim; null while it holds none. */
  let token: string | null = null;
  /** The store is to be read again once the pass under way ends: the claim was found gone. */
  let rereadDue = false;
  const listeners: Array<(event: ClaimEvent) => void | Promise<void>> = [];

  /**
   * True through the one pass that writes the ride's record of a page going out of sight (`leave`): that
   * record is written in the task that asked, on the token alone.
   */
  let leaving = false;

  /**
   * The token checked on every write (H6). With no claim between pages there is nothing to check.
   * `atOnce`: the write may not wait for the browser (`leave`).
   */
  async function owns(atOnce = false): Promise<void> {
    if (tabs === undefined) return;
    // A page whose store did not answer at launch asked for no claim: it writes nothing until Retry save has
    // taken one, and the banner of H7 stays.
    if (token === null) throw new Error('This page holds no claim on the profile.');
    // The guard at the write itself (addendum 012, rule 5: the old tab "writes nothing"): the browser is
    // asked who holds the claim, and only its answer lets the write through. The token read from the store
    // is not enough: a page that ran no task while its claim was taken may still read its old token there
    // (MEASURED, ./claim, `heard` and `holds`). After the answer the token is read, and the write follows in
    // the same task.
    if (!atOnce && !(await tabs.claim.holds())) throw new ClaimLost();
    if ((await door.read(KEY.claim)) !== token) throw new ClaimLost();
  }
  /**
   * Write this page's token over the store's: the claim was just given to this page (H6; addendum 012, rule
   * 5: "writes the new token"). The same guard stands before this write as before every other: false, and
   * nothing written, when the browser says the claim is not this page's.
   */
  async function mark(): Promise<boolean> {
    if (!(await tabs!.claim.holds())) return false;
    const text = await door.read(KEY.claim);
    const before = text === null ? NaN : Number(text);
    const mine = String(Number.isSafeInteger(before) && before >= 0 ? before + 1 : 0);
    await door.write(KEY.claim, mine);
    token = mine;
    return true;
  }
  /** The doorway as this file writes through it: a write or a removal only under this page's token. */
  const guarded: SaveDoor = {
    read: (key) => door.read(key),
    write: async (key, text) => { await owns(); await door.write(key, text); },
    remove: async (key) => { await owns(); await door.remove(key); },
  };
  /** The same for the ride's record, which alone a page going out of sight writes without the browser's answer. */
  const guardedRide: SaveDoor = {
    read: (key) => door.read(key),
    write: async (key, text) => { await owns(leaving); await door.write(key, text); },
    remove: async (key) => { await owns(leaving); await door.remove(key); },
  };
  const accountSlot = slot(guarded, KEY.account);
  const runSlot = slot(guardedRide, KEY.run);

  let status = 'saved' as SaveStatus;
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

  /** This page reads and does not change: another page writes the profile. */
  const readsOnly = (): boolean => status === 'elsewhere';

  /** The profile is another page's from here on: nothing more is written, and the store is read again. */
  function lose(): void {
    if (status === 'elsewhere') return;
    status = 'elsewhere';
    token = null;
    tabs?.claim.release();
    rereadDue = true;
  }

  /** A write did not reach the store: the claim is gone, or the store failed. */
  function failed(e: unknown): void {
    if (e instanceof ClaimLost) lose();
    else status = 'cannotSave';
  }

  /** Write the account's record when memory is ahead of the store. True when the store now holds it. */
  async function commitAccount(): Promise<boolean> {
    if (held || readsOnly()) return false;
    if (!accountDirty) return true;
    const body = accountBody();
    try {
      const now = await accountSlot.read();
      const expected = accountKept === null ? null : accountKept.count;
      if (now.kept !== null && now.kept.count !== expected) {
        // The store moved under this page. If it is this page's own last write, take it; else another writer has the profile.
        if (now.kept.body !== body) {
          lose();
          return false;
        }
        accountKept = now.kept;
      } else {
        accountKept = await accountSlot.write(body, now.kept === null ? null : accountKept);
        wrote = true;
      }
      if (body === accountBody()) accountDirty = false;
      return true;
    } catch (e) {
      failed(e);
      return false;
    }
  }

  /** Write or remove the ride's record as memory asks. True when the store now agrees. */
  async function commitRun(): Promise<boolean> {
    if (held || readsOnly()) return false;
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
    } catch (e) {
      failed(e);
      return false;
    }
  }

  async function commitDevice(): Promise<boolean> {
    if (readsOnly()) return false;
    if (!devicePending) return true;
    try {
      const text = canonical(device as Json);
      await guarded.write(KEY.device, text);
      wrote = true;
      if (text === canonical(device as Json)) devicePending = false;
      return true;
    } catch (e) {
      failed(e);
      return false;
    }
  }

  /** The account first, then the ride, then the device's settings; the status says whether all of memory is kept. */
  async function commitAll(): Promise<Saved> {
    wrote = false;
    const saved = (await commitAccount()) && (await commitRun()) && (await commitDevice());
    if (saved && wrote && status === 'cannotSave') status = 'saved';
    if (rereadDue) {
      // The claim was found gone: this page shows what the store holds (H6: "the last saved menu and
      // settings"), and its ride is paused by whoever hears.
      rereadDue = false;
      await readStore();
      for (const listener of listeners) void Promise.resolve().then(() => listener('lost')).catch(() => undefined);
    }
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

  /**
   * Where this page stands before it reads: whether the store answers, and whether the profile is this
   * page's to write. `got`: the browser's claim was just given to this page (a Take over).
   */
  async function stand(got: boolean): Promise<void> {
    status = (await probe()) ? 'saved' : 'cannotSave';
    if (tabs === undefined) return;
    if (status === 'cannotSave') {
      // No store, no claim (H6: "independent temporary rides in each tab without any shared wallet or claim").
      if (got || token !== null) tabs.claim.release();
      token = null;
      return;
    }
    try {
      if (token !== null) {
        // Opened again by the page that writes: still under its own token, or the profile is another's.
        if ((await door.read(KEY.claim)) === token) return;
        token = null;
        tabs.claim.release();
        status = 'elsewhere';
        return;
      }
      if (!got && !(await tabs.claim.take())) {
        status = 'elsewhere';
        return;
      }
      if (!(await mark())) {
        tabs.claim.release();
        status = 'elsewhere';
      }
    } catch {
      tabs.claim.release();
      token = null;
      status = 'cannotSave';
    }
  }

  async function load(got = false): Promise<Opened> {
    await stand(got);
    await readStore();
    if (!held) await commitAll();
    return { status, local, run };
  }

  /** Memory is what the store holds. Nothing is written here. */
  async function readStore(): Promise<void> {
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
      }
    } catch {
      if (!readsOnly()) status = 'cannotSave';
      local = 'unreachable';
      held = true;
    }
  }

  /** Another page asks for the profile (H6: "asks the old tab to checkpoint and release"). */
  async function handOver(): Promise<void> {
    // An asking may have waited on the line while this page ran no task and its claim was taken (addendum
    // 012, rule 5: "when it wakes it writes nothing"). In the task that hears it the page still reads the old
    // token in the store (MEASURED, ./claim, `heard`): a checkpoint given now would be written over the new
    // writer's profile. So the browser answers first; a claim taken before has then been told.
    await tabs!.claim.heard();
    if (token === null) return;
    for (const listener of listeners) {
      try {
        await listener('asked');
      } catch {
        // The page lets go all the same.
      }
    }
    await queued(async () => {
      if (token === null) return;
      const done = await commitAll();
      if (token === null) return;
      status = 'elsewhere';
      token = null;
      // PICK (H6 names no case of an old tab that cannot save when asked; H7, l.131: "offer export of
      // temporary progress"): the claim goes all the same, and what this page holds beyond the store stays
      // in its memory for the export; when everything was kept, the page shows the store.
      if (done.saved) await readStore();
      tabs?.claim.release();
    });
  }

  tabs?.line.hear((word) => {
    if (word === ASK && token !== null) void handOver();
  });

  // The claim was taken from this page (addendum 012, rule 5: "The old tab has then lost its claim: when it
  // wakes it writes nothing, its run is paused, and it shows the notice"): nothing waits for a write of this
  // page to find the token gone. From this turn on it writes nothing. The store is read again once the
  // browser has answered the page (MEASURED, ./claim, `heard`: in the task that tells of the taking a page
  // that ran no task still reads the old store), and whoever hears `lost` pauses the ride.
  tabs?.claim.onTaken(() => {
    void queued(async () => {
      if (token === null) return;
      lose();
      await tabs.claim.heard();
      await commitAll();
    });
  });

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
    if (readsOnly()) return Promise.resolve({ saved: false });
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
    open: () => queued(() => load()),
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
      if (readsOnly()) return Promise.resolve({ saved: false });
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
      // A page that reads only begins no ride of the profile (H6: "starting ... is disabled there").
      if (readsOnly()) return Promise.resolve({ saved: false, runId });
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
      if (activeRun === null || readsOnly()) return Promise.resolve({ saved: false });
      // The text is made now: the state given may move on before a slow store answers.
      runPending = runBody(activeRun, why, state, rules);
      return queued(commitAll);
    },

    leave(state, why) {
      if (activeRun === null || readsOnly()) return Promise.resolve({ saved: false });
      runPending = runBody(activeRun, why, state, rules);
      return queued(async () => {
        leaving = true;
        try {
          return await commitAll();
        } finally {
          leaving = false;
        }
      });
    },

    discardRun() {
      if (readsOnly()) return Promise.resolve({ saved: false });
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
      // A page that reads only pays nothing (H6: "including a second settlement"): the receipt answered is
      // not kept, the wallet does not move, and `paid` is false.
      if (readsOnly()) return Promise.resolve({ saved: false, receipt, paid: false });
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
      if (!read.ok || readsOnly()) return Promise.resolve({ saved: false, ok: false });
      // PICK (exact-rules l.135, H9: local data this build may not read "is not auto-replaced"): the player's
      // Confirm of an import is a replacement on purpose, as the explicit reset is, and takes its place.
      replaceProfile(read.account);
      return queued(async () => ({ ...(await commitAll()), ok: true }));
    },

    deleteAll() {
      // PICK (exact-rules l.133, H8: Delete "clears the local profile, active ride and receipts";
      // GAME-PLAN-settings.md l.22: device-local settings belong to the device): the device's settings stay.
      if (readsOnly()) return Promise.resolve({ saved: false });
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
        } catch (e) {
          failed(e);
          return { saved: false };
        }
      });
    },

    reset() {
      if (readsOnly()) return Promise.resolve({ saved: false });
      replaceProfile(newAccount(rules));
      return queued(commitAll);
    },

    retry() {
      return queued(async () => {
        if (readsOnly()) return { saved: false };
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
        if (status === 'cannotSave' && (await probe())) {
          if (tabs !== undefined && token === null) {
            // The store answers again and the profile may be another page's by now. What this page holds is not
            // written over it and is not thrown away (H7, l.131: "do not overwrite it automatically; offer
            // export of temporary progress"): without the claim the banner stays.
            if (!(await tabs.claim.take())) return { saved: false };
            try {
              if (!(await mark())) {
                tabs.claim.release();
                return { saved: false };
              }
            } catch {
              tabs.claim.release();
              return { saved: false };
            }
          }
          status = 'saved';
        }
        return commitAll();
      });
    },

    takeOver() {
      const asIs = (): Promise<Opened> => queued(async () => ({ status, local, run }));
      if (tabs === undefined || !readsOnly()) return asIs();
      tabs.line.say(ASK);
      return tabs.claim.wait(rules.takeOverReplyS).then((got) => (got ? queued(() => load(true)) : asIs()));
    },

    stopTakeOver() {
      tabs?.claim.stopWaiting();
    },

    onClaim(listener) {
      listeners.push(listener);
    },
  };
}
