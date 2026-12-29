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
// THE ONE RECORD THAT STAYS with no ride under way (the keeper's row O2973; exact-rules l.141, I1: "If a
// result was left open with no active ride, reopening returns to the saved result"; l.127, H5: "reopen the
// committed result ... without replaying the payout"): the ENDED ride of a result that stands. A settlement
// that hands the rules' state at the end (`Settlement.state`) has it written in the ride's place in the
// settlement's own pass, after the account, where the removal was; a page opened again is given it by
// `result()` alone and never as a ride (no Resume, `run()` none); `leaveResult()`, a ride begun, an import,
// a delete, a reset and a Take over let it go. It is kept at a page's first reading of the store alone, and
// only where the newest whole record reads as a ride of this build, the account holds the receipt of its id,
// its state is an ended one and no torn place lies beside it; every other record with no ride under way is
// removed when next seen, as above. A page that ends between the two writes leaves the receipt and the ride
// before its end: the result is lost there, the pay never.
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
// PICK (H6: "atomic ownership token checked on every write"): the token is written by each new holder
// while it holds the browser's claim; the check and the write are two calls of the doorway with no turn of
// the page between them where the store answers at once (the browser's own storage does).
//
// The ride's own name (kit/addenda/015-the-save-at-the-hiding.md, rules 2 to 5 and 8). The store has no
// lock of its own, so a token read from it and the write that follows are two acts, and a page whose claim
// was taken can still write between them. What it writes of a ride is therefore kept under a name that
// carries its writer's token, `run.<token>`, and no page reads a ride under any name but the one the
// store's `claim` key names: a write of a page that lost the claim lands on a name no page reads.
// - The token (rule 3) is the count of the claim's holders and the page's own name in the browser
//   (./claim, `self`), `<count>-<name>`: two pages that read the same count from the store still differ.
//   PICK (rule 3: "How it is made unique is the Builder's"): that name, since nothing here may draw a
//   number (tests/no-clock.test.ts).
// - The taking (rule 4; `seize`), at a launch, a Take over or a Retry save: under the browser's claim the
//   page finds the last successful save, the newest whole record of the ride the account names under the
//   name of the holder before it (a build older than the addendum kept it under `run` alone), writes it
//   under its own name, THEN writes its token, THEN removes the names of the holders before it.
//   PICK (rule 4: "A taking cut short after any one of its writes leaves that save where the next page
//   finds it"): that order. Cut after the copy, the store still names the holder before; cut after the
//   token, the copy stands under the name the store names.
// - A name is of a holder before this page (rule 5) when its count is less than this page's own, or when
//   it is the old build's. A name with the same or a higher count is never removed by this page: it may be
//   a newer holder's.
// - At the hiding (rule 1; `leave`) the ride's record is written in the task that asked, ahead of this
//   file's queue, on the token alone: the ride alone, never the account's record and never a removal.
// - NOT STOPPED (told to the lead Dec 3, 2026, 12:55 PM MT, for the manager): the token's own write at a
//   taking can wait and stands under the guard of `holds`, and under that guard's one hole: a page that
//   falls silent in the middle of its own taking, after the browser's answer and before that one write,
//   while another page takes the claim, wakes and writes its token over the newer holder's. The store then
//   names the page that woke. The account's record keeps its one name under the same guard (rule 10).
//   Both are shown by test, each in a test named NOT STOPPED (tests/app/save/hiding.test.ts), the account's
//   with its measure: what a launch shows after none, one, or more account writes of the newer page.
//   (The account's half of that line is mended below; the token's own write stays, with its measure.)
//
// The account's own name (kit/addenda/021-the-account-at-a-taking.md; it replaces rule 10 of addendum 015).
// - Rule 1: the account's record stands under `account.<token>`, as the ride's under `run.<token>`, and no
//   page reads an account under any name but the one the store's `claim` key names. A write of the account
//   that an old tab makes after the taking lands on a name no page reads (rule 5).
// - Rule 2, the order of a taking (`seize`): the wait, the account brought whole as one record, the ride of
//   the brought account, the token, the removals. Cut after the account or the ride, the store still names
//   the holder before, whose names stand; cut after the token, both copies stand under the name it names.
// - Rule 3, the wait (`shown`): a page that lets the claim go, or finds it lost, says on the line the count
//   of its last write of the account, with its token (`WROTE`). The taker waits until its own store shows
//   that count under that name, on its own count of `take_over_reply_s` begun when the claim came.
//   PICK (rule 3: "How the old tab tells its number is the Builder's"): the line, since the store is what
//   lags. A page that wrote no account says so, and nothing is waited for.
//   PICK (rule 3: "The taker waits only where a number was said or a page can still say one"): a page can
//   still say one while the browser says the page the token names is alive (./claim, `lives`). Where no time
//   is handed in (./numbers) nothing is waited for, as a Take over then takes nothing either.
//   The taker looks at its store again on every turn of the page (a timer of no length): no number is made.
// - Rule 4, what is lost: at that count's end, and from a tab that is silent, crashed or frozen, a change of
//   the old tab that the taker's store did not show is lost, whole: the account is one record.
// - Rule 7, the old name. A record under the plain name `account` is of an older build: where the store
//   holds no account under a token name of a holder before, it is brought over as that holder's. Once the
//   token is written the plain name is given a record that is no account (`MOVED`). An older build reads it
//   as local data it may not read and writes nothing over it (H9), and it names no ride, so that page's
//   own taking brings the ride over instead of dropping it (its `rideNamed`: "does not say"). This build
//   never brings from the plain name where a token name of a holder before holds an account, so whatever
//   an older page writes there afterwards changes nothing.
//   PICK (rule 1 and rule 7 together): a page that reads only, beside a holder whose own name holds no
//   account while the store holds none under any token name, shows the plain name's: that holder is an
//   older build's page, and the plain name is where it writes. Where the store does hold one under a token
//   name (that older page took the claim from a page of this build), it shows the account a taking would
//   bring, and no first launch (`accountShown`; the lead's ruling of 9:01 AM MT, Dec 4).
// - With no claim between pages (one writer: rule 10 there, rule 11 of addendum 015) the name is `account`
//   alone, as it was.
//   PICK (rule 1: "No page reads an account under any name but the one that the store's token names";
//   rule 10 asks nothing new of one writer and has no line on a store that names a holder; OWED O1110):
//   where the store's token names a holder whose own name holds an account, the one writer goes on as
//   that holder, under its names, and writes no token. Read from the plain name it found the record that
//   is no account: local data it may not read, and a reset by the player that the next page between pages
//   wrote over, with all that was earned since (`readStore`).
// - NOT STOPPED (rule 9): the token's own write, above. With the account under a token name it costs this:
//   the store names the page that woke, a launch shows the wallet and the ride as that page brought them
//   (one holder's, whole), and every change the newer page made since is lost. Shown by test with its measure.
import type { State } from '../../sim/contract/index';
import { accountFault, landCode, newAccount, pendingMoved, previewOf, readAccount, ridesBegun } from './account';
import { pageTimer } from './claim';
import type { PageTimer, TabLine, WriterClaim } from './claim';
import type { Account, Evidence, Preview, Receipt } from './account';
import type { SaveDoor } from './doorway';
import { exportCode, encodeCode, readCode } from './export-code';
import type { CodeFault } from './export-code';
import { canonical, copy, isObject, parseJson } from './json';
import type { Json } from './json';
import { readSaveRules } from './numbers';
import type { SaveRules } from './numbers';
import { keysOf, nameOfKey, placesOf, slot } from './record';
import type { Kept, Placed, Slot } from './record';
import { readRun, runBody, runIdIn, runIdOf } from './run-save';
import type { RideTallies, RunRead } from './run-save';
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
 * Why a Retry save did not save (O1130; exact-rules l.131, H7), for what the app says under the banner.
 * `shut`: the store still does not answer, or a write to it failed; the banner stays as it is. `moved`: the
 * store answers and the profile in it is not the one this page last knew ("If shared progress changed while
 * blocked, do not overwrite it automatically; offer export of temporary progress or return to the existing
 * saved profile"): nothing was written. `held`: the profile is not this page's to write: another page holds
 * the claim or has written it since (H6, l.129), this page's loop has stopped, or the store holds a record
 * this build may not replace (H9, l.135); a Retry save has nothing to do there.
 * PICK (exact-rules l.131, H7, names the offers and no word for the cases): three words, of the code alone;
 * no screen shows them.
 */
export type RetryWhy = 'shut' | 'moved' | 'held';

/** Retry save's answer: saved, or not saved and why. It is a Saved, so a caller that reads `saved` alone goes on. */
export type Retried = { saved: true } | { saved: false; why: RetryWhy };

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
  /** Keep the paid Victory or Defeat available until the player leaves it. */
  showsResult?: boolean;
  /** The gold the ride banked. The wallet takes it up to its bound (H10). */
  gold: number;
  /** The mount ridden, from the saved ride's loadout. */
  mountUsedId: string;
  /** A mount newly awarded; left out when none. */
  mountAwardedId?: string;
  /** The rules' report of the end, kept whole in the receipt. */
  end: Json;
  /**
   * The rules' state at the end, where the end leaves a result standing (exact-rules l.141, I1; l.127, H5; the
   * keeper's row O2973): written in the ride's place in this settlement's pass and kept there until the result
   * is left (`leaveResult`). Left out, the ride's record goes with the settlement.
   */
  state?: State;
  /** This result alone introduced the loan. Later rides can offer the same weapon. */
  revealedLoan?: boolean;
  /** Presentation only: achievement and cosmetic IDs moved by this settlement, filled by also. */
  resultIds?: string[];
  /** The ride's evidence for the deeds that count over all rides (src/app/save/account.ts, Evidence), kept in the receipt; left out where the settlement tells none. */
  evidence?: Evidence;
  /** The tallies, result, unlocks and pending presentations of the same commit (H5: "together"). */
  also?: (draft: Account, receipt: Receipt) => void;
}

export type ImportPreview = { ok: true; preview: Preview; migratedFrom: number | null } | { ok: false; reason: CodeFault; why: string };

export interface Saves {
  /** Test the store, load the settings and the account, and say whether a ride can be taken up. Before the first frame (exact-rules l.141, I1). */
  open(): Promise<Opened>;
  status(): SaveStatus;
  /** 'campaign' ignores ordinary ride checkpoints, device settings and identical account writes. */
  hasPendingWrites(scope?: 'campaign'): boolean;
  local(): LocalAccount;
  /** The account as it stands in memory. Read it; change it through changeAccount only. */
  account(): Readonly<Account>;
  /** Change the account. Memory has the change at once; the promise answers when the store has it (H2: account changes commit at once). */
  changeAccount(change: (draft: Account) => void): Promise<Saved>;
  /** A player setting by its name, from the account or from this device as the plan's table places it. */
  setting(name: string): SettingValue;
  setSetting(name: string, value: SettingValue): Promise<Saved>;
  /**
   * The ride the store holds, as a page opened again would read it (OWED O1360; exact-rules l.103, G6:
   * "Resume then shows on Title and Main"; l.125, H4): what open() read, and from then on the last
   * checkpoint the store took from this page. A checkpoint the store did not take is not offered (G6: "do
   * not claim the run is saved"). A ride that can be taken up is read anew from its record at every call:
   * the state handed is the caller's own (MEASURED: the rules' resumeSim steps the state it is given), and
   * a call costs a reading of the whole record. Ask it when a ride is taken up or shown, not at every
   * frame; `canResume` is the answer for every frame.
   */
  run(): RunRead;
  /**
   * Whether this page may take a ride up now (exact-rules l.141, I1: "Do not show Resume if no usable run
   * exists"): the store holds a record of the ride under way that this build reads. Read once for each
   * record.
   * PICK (l.129, H6: "starting, resuming ... is disabled there"): false on a page that reads only, and on
   * a page whose loop has thrown; `run()` still says what the store holds.
   */
  canResume(): boolean;
  /**
   * A mark that stands while what `run` answers stands, and has moved wherever that answer may have (OWED
   * O1360, the app's half: a ride begun, a checkpoint the store took, a settling, a discard, a store read
   * again). It reads no record: the app asks it at every frame and asks `run` where it has moved.
   */
  runMark(): number;
  /**
   * Whether a ride is saved: one under way in this page, or one the store holds, read or refused (a ride this
   * build may not read is kept whole until the player discards it, H9). The account holds no ride (H1).
   */
  hasRun(): boolean;
  /**
   * How many rides this profile has begun: the app draws the next ride's seed from it, and the next ride's
   * id takes it. Never under one past the highest count the account holds a receipt of (account.ts, `ridesBegun`).
   */
  rides(): number;
  /** A ride begins: count it, name it, and keep its first state before play unfreezes (I1). */
  beginRun(state: State): Promise<Saved & { runId: string }>;
  /**
   * What the page counted of the ride under way beside the rules' state (OWED O354; ./run-save, `RideTallies`),
   * as it stands with the state the page hands next: every write of the ride from now on carries it, and the
   * ride read back (`run`) hands it again. It is copied here; told for no ride, it is kept for none. A ride
   * begun, settled or discarded holds no count; a ride read from the store holds its record's until told another.
   */
  counted(tallies: RideTallies, revealedLoan?: boolean): void;
  /** Capture the checkpoint synchronously; the caller may advance the state before the write completes. */
  checkpoint(state: State, why: string): Promise<Saved>;
  /**
   * The checkpoint of a page that goes out of sight or away (kit/addenda/015-the-save-at-the-hiding.md,
   * rule 1: "The write is begun in that task and asks the browser nothing first"; game-plan/
   * GAME-PLAN-settings.md l.56: "backgrounding always saves and pauses"; ./page-hidden). The ride's record
   * is written in the task that asked, ahead of every write that waits its turn, on the token alone and
   * under this page's own name (rule 2); what else memory owes the store follows in its turn, under the
   * guard. A page that reads only, that holds no claim or that cannot save writes nothing (rule 1); a
   * hiding told twice with the same state writes once. A projected Collect can
   * supply its snapshot's recipe tallies without changing the live ride's counts.
   * MEASURED Dec 3, 2026, Chromium 159.0.8154.6: of a page that ends, a write made in the task of
   * `pagehide` or `visibilitychange` reached the storage 5 times of 5, and a write made after an answer of
   * the browser's locks 0 times of 5 (five ways to end a page).
   * An old tab whose claim was taken while it ran no task, and whose first task after is its own hiding,
   * still reads its old token and writes: to its own name, which no page reads (rule 6).
   */
  leave(state: State, why: string, snapshotTallies?: RideTallies): Promise<Saved>;
  /** The player's deliberate discard of the ride under way or of one that cannot be read. */
  discardRun(): Promise<Saved>;
  /** Settle the ride: one receipt for its id, paid once however often this is called. */
  settle(end: Settlement): Promise<Saved & { receipt: Receipt; paid: boolean }>;
  /**
   * The result left open (exact-rules l.141, I1; l.127, H5; O2973): the ended ride the store keeps of a
   * settlement that handed its state, with the id its receipt lies under; null where there is none. It is no
   * ride: `run()` says none of it, it is not resumed and nothing is paid for it again. Read anew from its
   * record at every call, so the state handed is the caller's own; ask it when the page opens, not at every
   * frame. Null on a page that reads only, whose loop has thrown, or that cannot save.
   */
  result(): { runId: string; state: State; revealedLoan?: true; resultIds?: string[] } | null;
  /**
   * The result is left: the ended ride goes from memory at the call and from the store with the next commit.
   * Nothing where none is kept. A write refused does not bring it back in this page.
   */
  leaveResult(): Promise<Saved>;
  /** The account as its export code (the account only, never the ride; allowed from Pause, H8). */
  exportCode(): string;
  /** When the local data is invalid or newer: what of it can be read, as a code; null when nothing can (H9). */
  readableExport(): string | null;
  /**
   * The temporary progress of a page that could not save and whose profile went to another page, as a code
   * (exact-rules l.131, H7: "offer export of temporary progress or return to the existing saved profile");
   * null on every other page, and where that page held nothing beyond the store. The page itself shows the
   * stored profile (l.129, H6: "the last saved menu and settings"; the lead's ruling of 11:44 PM MT, Dec 9,
   * 2026: "the stored wallet shows"). It is gone when the page opens the store again or takes over.
   */
  temporaryExport(): string | null;
  /** Check a code whole and say what Confirm would bring. Changes nothing. */
  previewCode(code: string): ImportPreview;
  /** Replace the profile by the code's account: no ride is kept, no receipt is paid again (H8). */
  confirmImport(code: string): Promise<Saved & { ok: boolean }>;
  /** Delete save, after its second confirmation: the profile, the ride and the receipts (H8). */
  deleteAll(): Promise<Saved>;
  /** The explicit reset of local data this build may not read (H9). */
  reset(): Promise<Saved>;
  /** Retry save (H7): commit everything of memory that the store lacks. Not saved, it says why (O1130). */
  retry(): Promise<Retried>;
  /**
   * True from a Retry save that found the stored profile changed while this page could not save (H7, l.131),
   * while the page is still one that cannot save: nothing was written, the page holds what it held, and
   * nothing of it is written until the return to the saved profile, which is `open()` (the store read again,
   * what the page held dropped). The lead's ruling sb47 of Dec 11, 2026, 1:06 AM MT (rows O2851 with O2978).
   */
  changed(): boolean;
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
  /**
   * The page's loop has thrown (the manager's BUILD-55, point 2, 9:44 AM MT, Dec 4, 2026: "From the throw
   * on, that page changes no record of the ride and none of the account"; game-plan/
   * GAME-PLAN-exact-rules.md l.121, H2: "An interrupted write keeps the last valid commit"). From this call
   * on, each door of this page that writes the ride or the account answers saved false, writes nothing and
   * leaves memory as it stood. Asked by another page, this page lets go of its claim as any page does
   * (addendum 021, rule 3: it says the count of its last write of the account), and nothing handed after
   * this call is written on the way: the checkpoint its listener gives is refused as every other. At a
   * close nothing is asked of it: the browser frees the claim.
   */
  halt(): void;
}

export interface SavesOptions {
  door: SaveDoor;
  /** The save's settings; read from src/data by name when not given (and that reader throws on a missing name). */
  rules?: SaveRules;
  /**
   * The claim the pages of one profile share and the line between them (H6; ./claim's `pageTabs`). Left out
   * where a profile has one page only (a store build: game-plan/STORES.md l.934, "an app has no second tab").
   */
  tabs?: {
    claim: WriterClaim;
    line: TabLine;
    /** The page's own timer, for the wait of a taking (addendum 021, rule 3); the browser's when left out. */
    timer?: PageTimer;
  };
}

const KEY = { account: 'account', run: 'run', device: 'device', probe: 'probe', claim: 'claim' } as const;
/**
 * How the device's settings lie in the store from rule 6 of
 * kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-weapons-from-the-first-ride.md on (the lead's
 * ruling of 12:13 AM MT, Dec 17, 2026, his point (1)): one record that names its form, the map of the
 * settings inside it. A record with no form is the first form: the bare map, which a build before this step
 * wrote whole the first time a player set any one of them, so it does not tell a chosen value from a kept
 * one. Where the start of a setting was turned since (./setting-rules, `planned`), the table's own default
 * in a record of the first form is read as kept, and the start stands; every other value of it stands as
 * stored. A value in a record of this form was chosen, or was the start when it was written, and stands. A
 * record of a form this build does not know is one that does not read. Nothing is written at a load: the
 * first form lies in the store until a player sets a setting of the device. The count is the form's own, no
 * number of the game. WIDER THAN THE RULING IN ONE POINT: the kept value is told by the data, not by a name,
 * so a later line of the overrides that turns another start of choices on the device is read so in every
 * record of the first form without a new ruling, and is not read at all in a record of this form, which
 * keeps the start of its day: such a line asks a ruling and a step of its own. A test holds the starts so
 * turned to the ONE the lead ruled for (his word of 12:38 AM MT, Dec 17, 2026, point (1)(b)): in
 * tests/app/save/device-form.test.ts, "ONE setting of the device has its start turned", which falls first
 * when a line turns a second; its fall is a question to him before that line lands. To undo: write the bare
 * map again and read it whole.
 */
const DEVICE_FORM = { form: 'form', settings: 'settings', now: 1 } as const;
/** The device's settings that a record of the store holds; null for one that does not read. */
function deviceSettingsIn(read: Json | undefined): Record<string, SettingValue> | null {
  if (!isObject(read)) return null;
  if (Object.hasOwn(read, DEVICE_FORM.form)) {
    const map = read[DEVICE_FORM.settings];
    return read[DEVICE_FORM.form] === DEVICE_FORM.now && isObject(map) && settingsFault(map, false) === null ? (map as Record<string, SettingValue>) : null;
  }
  if (settingsFault(read, false) !== null) return null;
  const kept = new Set(settingRules().filter((rule) => !rule.portable && rule.planned !== undefined && read[rule.name] === rule.planned).map((rule) => rule.name));
  return Object.fromEntries(Object.entries(read).filter(([name]) => !kept.has(name))) as Record<string, SettingValue>;
}
/** Between the count of a token and its page's own name, and between the ride's key and the token in a ride's name. */
const TOKEN_MARK = '-';
const NAME_MARK = '.';
/** The count of holders a token carries; null for a text that is no token. A build older than addendum 015 wrote the count alone. */
function countOf(token: string | null): number | null {
  if (token === null) return null;
  const end = token.indexOf(TOKEN_MARK);
  const text = end < 0 ? token : token.slice(0, end);
  const count = text === '' ? NaN : Number(text);
  return Number.isSafeInteger(count) && count >= 0 && String(count) === text ? count : null;
}
/**
 * The name a holder keeps its ride under (addendum 015, rule 2): the ride's key and the holder's token.
 * With no token (one writer: rule 11), and for a token of a build older than the addendum (rule 4), the
 * ride's key alone.
 */
const rideName = (token: string | null): string => (token === null || !token.includes(TOKEN_MARK) ? KEY.run : KEY.run + NAME_MARK + token);
/**
 * The name a holder keeps the account under (addendum 021, rule 1): the account's key and the holder's
 * token. With no token (one writer), and for a token of a build older than addendum 015, the key alone.
 */
const accountName = (token: string | null): string => (token === null || !token.includes(TOKEN_MARK) ? KEY.account : KEY.account + NAME_MARK + token);
/** The page a token names (./claim, `self`); empty where it names none. */
const pageOf = (token: string): string => (token.includes(TOKEN_MARK) ? token.slice(token.indexOf(TOKEN_MARK) + TOKEN_MARK.length) : '');
/** The token in a name of a thing kept under a token; null for the plain name and for every other name. */
const tokenIn = (name: string, key: string): string | null => (name.startsWith(key + NAME_MARK) ? name.slice(key.length + NAME_MARK.length) : null);
/**
 * What a page says on the line as it lets the claim go or finds it lost (addendum 021, rule 3): this word,
 * its token and the count of its last write of the account (nothing after the token: it wrote none).
 */
const WROTE = 'wrote';
/** What a taker says on the line with the token of the holder before it, when it heard no count of it: a page that said one says it again. */
const TELL = 'tell';
const WORD_MARK = ' ';
/** The page's next turn: a timer of no length. */
const NEXT_TURN = 0;
/**
 * What the plain name holds once the account stands under a token name (addendum 021, rule 7): a whole
 * record that is no account and names no ride.
 */
const MOVED = canonical('account under its holder\'s name');
/** What a page says on the line to ask the page that writes to checkpoint and let go. */
const ASK = 'release';

/** A write refused because the store's token is not this page's. */
class ClaimLost extends Error {}

export function createSaves(options: SavesOptions): Saves {
  const door = options.door;
  const rules = options.rules ?? readSaveRules();
  const tabs = options.tabs;

  /**
   * The token this page wrote into the store when it took the claim; null while it holds none. With one
   * writer: the token of the holder the store names, where that holder's name holds an account (the page
   * goes on as that holder, `readStore`); null everywhere else, as it was.
   */
  let token: string | null = null;
  /** The store is to be read again once the pass under way ends: the claim was found gone. */
  let rereadDue = false;
  const listeners: Array<(event: ClaimEvent) => void | Promise<void>> = [];

  /** The highest count a token of this page carried: its next token counts on from it, whatever the store says. */
  let counted = -1;
  /** A write of the ride's record is on its way to the store: a hiding then waits its turn. */
  let rideBusy = false;
  /** The text a hiding handed the store in its own task, until the store has answered. */
  let handed: string | null = null;
  /** The hidings' own writes, one after the other: a second telling in the same task writes after the first. */
  let hidings: Promise<void> = Promise.resolve();

  /**
   * The token checked on every write (H6). With no claim between pages there is nothing to check.
   * `atOnce`: the write may not wait for the browser (`leave`: addendum 015, rule 1).
   */
  async function owns(atOnce = false, isolatedAccount = false): Promise<void> {
    if (tabs === undefined) return;
    // A page whose store did not answer at launch asked for no claim: it writes nothing until Retry save has
    // taken one, and the banner of H7 stays.
    if (token === null) throw new Error('This page holds no claim on the profile.');
    // The guard at the write itself (addendum 012, rule 5: the old tab "writes nothing"): the browser is
    // asked who holds the claim, and only its answer lets the write through. The token read from the store
    // is not enough: a page that ran no task while its claim was taken may still read its old token there
    // (MEASURED, ./claim, `heard` and `holds`). After the answer the token is read, and the write follows in
    // the same task.
    if (!atOnce) {
      const check = tabs.claim.holds();
      if (isolatedAccount) {
        // Abandon only the browser query, never an issued store operation.
        // The late reply has no continuation that can touch either slot.
        const newer = new Promise<never>((_, reject) => { supersedeCheck = () => reject(superseded); });
        try { if (!(await Promise.race([check, newer]))) throw new ClaimLost(); }
        finally { supersedeCheck = null; }
      } else if (!(await check)) throw new ClaimLost();
    }
    if ((await door.read(KEY.claim)) !== token) throw new ClaimLost();
  }
  /** The doorway as this file writes through it: a write or a removal only under this page's token. */
  const guarded: SaveDoor = {
    read: (key) => door.read(key),
    write: async (key, text) => { await owns(); await door.write(key, text); },
    remove: async (key) => { await owns(); await door.remove(key); },
  };
  const superseded = Symbol('confirmed account change');
  let confirmation = 0;
  let supersedeCheck: (() => void) | null = null;
  /**
   * The account's record under this page's own name (addendum 021, rule 1), through the guarded doorway. A
   * page of a shared profile that holds no token has no name to write: the guard refuses it first.
   */
  function ownAccount(atOnce = false): Slot {
    if (tabs !== undefined && token === null) throw new Error('This page holds no claim on the profile.');
    const name = accountName(token);
    // An immediate account write may use the same-task token check only on the holder's
    // isolated account. A late write to a former holder cannot replace a new one.
    const isolated = tabs !== undefined && name !== KEY.account;
    const holder = token;
    const beforeRead = confirmation;
    return slot({ ...guarded, write: async (key, text) => {
      // Even without Web Locks, a superseded purchase must not become
      // the last good record if the replacement import fails.
      if (beforeRead !== confirmation) throw superseded;
      await owns(atOnce && isolated, isolated);
      if (holder !== token || (atOnce && (refuses() || movedAway))) throw new ClaimLost();
      // The claim-token read can itself finish after a confirmed import.
      if (beforeRead !== confirmation) throw superseded;
      await door.write(key, text);
    } }, name);
  }
  /** What the line said of each holder's last write of the account (rule 3), by its token; null: it wrote none. */
  const said = new Map<string, number | null>();
  /** Whoever waits for a word of the line or for the end of a count. */
  let stir: (() => void) | null = null;

  /** What this page last said of its own last write of the account, and under which token. */
  let lastSaid: { of: string; word: string } | null = null;

  /** Say the count of this page's last write of the account, as it lets the claim go or finds it lost (rule 3). */
  function sayWrote(): void {
    if (tabs === undefined || token === null) return;
    lastSaid = { of: token, word: [WROTE, token, accountKept === null ? '' : String(accountKept.count)].join(WORD_MARK) };
    tabs.line.say(lastSaid.word);
  }

  /** Every token under which the store keeps an account, in the store's order; none where the store cannot list its keys. */
  async function accountTokens(): Promise<string[]> {
    const found = new Set<string>();
    for (const key of (await door.names?.()) ?? []) {
      const name = nameOfKey(key);
      const of = name === null ? null : tokenIn(name, KEY.account);
      if (of !== null) found.add(of);
    }
    return [...found];
  }

  /** What a name holds of an account: its newest whole record and the texts of its places; the plain name's `MOVED` is nothing. */
  async function accountUnder(name: string): Promise<{ kept: Kept | null; torn: Placed[] }> {
    const places = await placesOf(door, name);
    let kept: Kept | null = null;
    for (const at of places) if (at.kept !== null && (kept === null || at.kept.count > kept.count)) kept = at.kept;
    if (tabs !== undefined && name === KEY.account && kept !== null && kept.body === MOVED) return { kept: null, torn: [] };
    return { kept, torn: places.filter((at) => at.kept === null) };
  }

  /**
   * The account a page shows (addendum 021, rule 1): the one under the name the store's token names. This
   * page's own name where it holds the claim. Beside another holder whose name holds nothing (an older
   * build's page: it writes no account under its token's name): the account a taking by this page would
   * bring (`accountBefore`), so that a page that reads shows what its Take over gives, and no first launch
   * while the store holds an account. Nothing is written here.
   * PICK (kit/addenda/021-the-account-at-a-taking.md, rule 1, names the account "that counts" by the
   * store's token alone and has no line on a holder whose name holds none; the lead's ruling of 9:01 AM MT,
   * Dec 4, on A7 of tests/app/save/old-build-check.mjs): the taking's own choice, by the taking's own code.
   */
  async function accountShown(holder: string | null): Promise<{ kept: Kept | null; torn: Placed[] }> {
    const at = await accountUnder(accountName(holder));
    const none = at.kept === null && at.torn.length === 0;
    if (!none || tabs === undefined || holder === token || accountName(holder) === KEY.account) return at;
    return accountBefore(holder, takingCount(holder));
  }

  // A browser without tab coordination may still have a named profile from a
  // previous session. Retry must check the same slot as Open, without taking it.
  async function storedHolder(): Promise<string | null> {
    const named = await door.read(KEY.claim);
    if (tabs !== undefined) return named;
    if (accountName(named) === KEY.account) return null;
    const previous = await accountUnder(accountName(named));
    return previous.kept !== null || previous.torn.length > 0 ? named : null;
  }

  /**
   * The wait of a taking (addendum 021, rule 3): until this page's own store shows the count the holder
   * before said of its last write of the account, or that holder said it wrote none, or no page can still
   * say one, or the count of `take_over_reply_s` is up. The count is begun here, when the claim has come and
   * there is something to wait for: a launch with no holder alive asks no timer.
   */
  async function shown(before: string | null): Promise<void> {
    const replyS = rules.takeOverReplyS;
    if (tabs === undefined || before === null || replyS === null) return;
    const page = pageOf(before);
    if (page === '') return;
    let up = false;
    let stopCount: (() => void) | null = null;
    try {
      for (;;) {
        const count = said.get(before);
        if (count === null) return;
        if (count !== undefined) {
          const at = await accountUnder(accountName(before));
          if (at.kept !== null && at.kept.count >= count) return;
        } else {
          // No number yet: a page can still say one while the browser says it is alive, and it is not this page.
          let alive = false;
          try {
            alive = page !== (await tabs.claim.self()) && (await tabs.claim.lives(page));
          } catch {
            alive = false;
          }
          if (!alive && said.get(before) === undefined) return;
        }
        if (up) return;
        if (stopCount === null) {
          // A page that said its count before this page listened says it again.
          if (count === undefined) tabs.line.say([TELL, before].join(WORD_MARK));
          stopCount = (tabs.timer ?? pageTimer)(replyS, () => {
            up = true;
            stir?.();
          });
        }
        // A number said and not yet shown: the store is looked at again on the page's next turn.
        const looks = said.get(before) !== undefined;
        await new Promise<void>((wake) => {
          const stopLook = looks ? (tabs.timer ?? pageTimer)(NEXT_TURN, wake) : null;
          stir = () => {
            stopLook?.();
            wake();
          };
        });
        stir = null;
      }
    } finally {
      stir = null;
      stopCount?.();
    }
  }
  /**
   * The ride's record under this page's own name (addendum 015, rule 2: "to a name that carries its
   * writer's own token, and to no other name"), through a doorway. A page of a shared profile that holds no
   * token has no name to write.
   */
  function ownRide(through: SaveDoor): Slot {
    if (tabs !== undefined && token === null) throw new Error('This page holds no claim on the profile.');
    return slot(through, rideName(token));
  }

  /**
   * What a name holds of a ride (addendum 015, rule 8): the newest whole record of the ride `id` (null: of
   * any ride); `torn`: a place held a text that does not read whole; `strays`: the keys of whole records of
   * another ride, which are passed over.
   */
  async function rideUnder(name: string, id: string | null): Promise<{ kept: Kept | null; torn: Placed[]; strays: string[] }> {
    let kept: Kept | null = null;
    const torn: Placed[] = [];
    const strays: string[] = [];
    for (const at of await placesOf(door, name)) {
      if (at.kept === null) {
        torn.push(at);
        continue;
      }
      const of = id === null ? null : runIdIn(at.kept.body);
      if (of !== null && of !== id) strays.push(at.key);
      else if (kept === null || at.kept.count > kept.count) kept = at.kept;
    }
    return { kept, torn, strays };
  }

  /** The ride an account's record names; null when it names none (or there is no record); undefined when the record does not say. */
  function rideNamed(found: { kept: Kept | null; torn: Placed[] }): string | null | undefined {
    if (found.kept === null) return found.torn.length > 0 ? undefined : null;
    const wrapper = parseJson(found.kept.body);
    if (!isObject(wrapper)) return undefined;
    const ride = wrapper['active_run'];
    return typeof ride === 'string' ? ride : null;
  }

  /**
   * The account a taking brings (addendum 021, rules 2 and 7), and the token it stood under (null: the
   * plain name). The holder before's own name first. Where that holds nothing: the name of the holder
   * with the highest count before this page's (an older build's page held the claim in between and left it
   * standing). The plain name only where the store holds no account under a token name of a holder before.
   */
  async function accountBefore(before: string | null, count: number): Promise<{ kept: Kept | null; torn: Placed[]; under: string | null }> {
    const first = await accountUnder(accountName(before));
    if (first.kept !== null || first.torn.length > 0) return { ...first, under: before };
    // Of the holders before with the highest count (a taking cut short leaves a name with the count of the
    // taking that followed it), the name that was written most often: the cut one holds the copy alone.
    let best: { kept: Kept | null; torn: Placed[]; under: string; count: number } | null = null;
    for (const of of await accountTokens()) {
      const at = countOf(of);
      if (at === null || at >= count || of === before || (best !== null && at < best.count)) continue;
      const found = await accountUnder(accountName(of));
      if (found.kept === null && found.torn.length === 0) continue;
      if (best === null || at > best.count || (found.kept !== null && (best.kept === null || found.kept.count > best.kept.count))) best = { ...found, under: of, count: at };
    }
    if (best !== null) return { kept: best.kept, torn: best.torn, under: best.under };
    if (accountName(before) === KEY.account) return { ...first, under: before };
    return { ...(await accountUnder(KEY.account)), under: null };
  }

  /**
   * Whether the profile the store names now is another than the one this page last knew it to hold (H7,
   * l.131: "If shared progress changed while blocked"): the account's record, or the record of the ride
   * that account names. Read as a launch reads them; nothing is written.
   * PICK (exact-rules l.131, H7, names no way to tell "changed"): by the body of each record, letter for
   * letter, and not by its count: a taking gives a record another count and the same body.
   */
  async function profileConflict(): Promise<'moved' | 'held' | null> {
    const holder = await storedHolder();
    // Without a tab claim we cannot take a new holder's name, even if it
    // contains a copy of the same wallet. Writing the old name would be lost.
    if (tabs === undefined && holder !== token) return 'moved';
    const found = await accountShown(holder);
    if (found.kept?.body !== accountKept?.body) {
      // The browser can keep a write but fail its readback. Let writeAccount
      // adopt that exact record, not another writer's new or replaced wallet.
      if (tabs !== undefined || !accountDirty || found.kept?.body !== accountBody()) {
        if (tabs === undefined && accountKept && found.kept && found.kept.count > accountKept.count) return 'held';
        return 'moved';
      }
    }
    // A confirmed repair releases the write hold but only for the damage
    // the player saw. A takeover can move the copies, preserving their order.
    if (found.kept === null && (found.torn.length !== accountFragments.length ||
      found.torn.some((at, i) => at.text !== accountFragments[i]))) return 'moved';
    // PICK (exact-rules l.131, H7, with addendum 015, rule 8): the ride that account names, as a taking
    // asks for it (`seize`): a record of another ride that lies beside it is no change of the profile.
    const ride = await rideUnder(rideName(holder), rideNamed({ kept: found.kept, torn: [] }) ?? null);
    if (ride.kept?.body === runKept?.body || (tabs === undefined && ride.kept?.body === runPending)) return null;
    return 'moved';
  }

  /** The count of this page's token at a taking from `before`: one more than the highest it knows. */
  const takingCount = (before: string | null): number => Math.max(countOf(before) ?? -1, counted) + 1;

  /**
   * The taking (addendum 015, rules 3 to 5; addendum 021, rules 1 to 3 and 7; addendum 012, rule 5: "writes
   * the new token"): the browser's claim was just given to this page. First the wait for the holder
   * before's last write of the account. Then the account is brought under this page's own name, whole and
   * as one record; then the ride that account names; then the token is written; then the names of the
   * holders before are removed. False, and no token written, when the browser says the claim is not this
   * page's, or the store names another holder than the one this taking began with. `brought`, `account`:
   * the ride's and the account's record this page's name then holds.
   */
  async function seize(): Promise<{ brought: Kept | null; account: Kept | null } | null> {
    const claim = tabs!.claim;
    if (!(await claim.holds())) return null;
    const before = await door.read(KEY.claim);
    const count = takingCount(before);
    const mine = String(count) + TOKEN_MARK + (await claim.self());
    // 0. The wait (addendum 021, rule 3).
    await shown(before);
    // 1. The account, under this page's name (addendum 021, rule 2: "whole and as one record"). A text that
    // does not read whole goes with it when no record does: it stays the player's to reset (H9).
    const last = await accountBefore(before, count);
    const ownA = slot(door, accountName(mine));
    let account: Kept | null = (await ownA.read()).kept;
    if (last.kept !== null) account = await ownA.write(last.kept.body, account);
    else if (account === null) for (const [i, at] of last.torn.entries()) await door.write(keysOf(accountName(mine))[i]!, at.text);
    // 2. The last successful save of the ride, under this page's name (addendum 015, rule 4). Of the ride
    // the brought account names; where that record does not say which, the newest whole record there is.
    // A text that does not read whole goes with it when no record does: the ride that cannot be read stays
    // the player's to discard (H9). It is looked for under the name of the holder before: a page of an
    // older build that held the claim in between brought the ride under its own name and left the account.
    const named = rideNamed(last);
    const own = slot(door, rideName(mine));
    let brought: Kept | null = (await own.read()).kept;
    if (named !== null) {
      const ride = await rideUnder(rideName(before), named ?? null);
      if (ride.kept !== null) brought = await own.write(ride.kept.body, brought);
      else if (brought === null) for (const [i, at] of ride.torn.entries()) await door.write(keysOf(rideName(mine))[i]!, at.text);
    } else if (!readBefore && last.kept && last.under === before) {
      // A fresh page (never Take over) also brings a result left open.
      // Require the same holder's intact record and its already-paid receipt.
      const ride = await rideUnder(rideName(before), null);
      if (ride.kept && !ride.torn.length) {
        const wrapper = parseJson(last.kept.body);
        const saved = readAccount(isObject(wrapper) ? wrapper['account'] : undefined, rules);
        if (saved.ok && endedIn(ride.kept.body, saved.account)) brought = await own.write(ride.kept.body, brought);
      }
    }
    // 3. The token. It is the one write of a taking that names this page to every other, and it can wait:
    // the browser is asked again, and the store must still name the holder this taking began with.
    if (!(await claim.holds())) return null;
    if ((await door.read(KEY.claim)) !== before) return null;
    await door.write(KEY.claim, mine);
    token = mine;
    counted = count;
    // 4. The names of the holders before this page (addendum 015, rule 5; addendum 021, rule 1), and of
    // them only (`sweep`). A removal that fails leaves a name no page reads while this page's name holds
    // the account; the next taking removes it, and so does Delete save. Last, the plain name of the
    // account is given the record that is no account (rule 7).
    try {
      await sweep([...keysOf(rideName(before)), ...keysOf(KEY.run), ...keysOf(accountName(before)), ...keysOf(accountName(last.under))]);
      await move();
    } catch (e) {
      if (e instanceof ClaimLost) lose();
    }
    return { brought, account };
  }

  /**
   * Remove the names of the holders before this page, and of them only (addendum 015, rule 5; addendum
   * 021, rule 1): a ride or an account under a token of a lesser count than this page's, or the old
   * build's name of a ride. Never this page's own names, never the plain name of the account. `known`:
   * the keys to try where the store cannot list its own.
   */
  async function sweep(known: string[]): Promise<void> {
    const keys = (await door.names?.()) ?? known;
    const lesser = (of: string | null): boolean => {
      const at = of === null ? null : countOf(of);
      return at !== null && at < counted;
    };
    const gone = [...new Set(keys)].filter((key) => {
      const name = nameOfKey(key);
      if (name === null || name === rideName(token) || name === accountName(token) || name === KEY.account) return false;
      if (name === KEY.run) return true;
      return lesser(tokenIn(name, KEY.run)) || lesser(tokenIn(name, KEY.account));
    });
    if (gone.length === 0) return;
    await owns();
    for (const key of gone) await door.remove(key);
  }

  /**
   * The plain name of the account holds the record that is no account (addendum 021, rule 7), and nothing
   * else: written where the name holds anything else, or where an account stands under this page's name.
   */
  async function move(): Promise<void> {
    const places = await placesOf(door, KEY.account);
    if (places.length === [MOVED].length && places[0]!.kept?.body === MOVED) return;
    if (places.length === 0 && (await accountUnder(accountName(token))).kept === null) return;
    const newest = places.reduce<Kept | null>((best, at) => (at.kept !== null && (best === null || at.kept.count > best.count) ? at.kept : best), null);
    await owns();
    const kept = await slot(door, KEY.account).write(MOVED, newest);
    for (const at of await placesOf(door, KEY.account)) if (at.kept === null || at.kept.count !== kept.count) await door.remove(at.key);
  }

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
  let accountFragments: string[] = [];
  let runKept: Kept | null = null;
  /** What memory holds and the store does not yet. */
  let accountDirty = false;
  let runPending: string | null = null;
  let runClearPending = false;
  /** What the page counted of the ride under way (`counted`); undefined where it told none. */
  let tallies: (RideTallies & { revealedLoan?: boolean }) | undefined;
  /** Keys under this page's name that hold a record of another ride than the account's: removed with the next commit (addendum 015, rule 8). */
  let runStrays: string[] = [];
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

  /**
   * The page's loop has thrown (`halt`). From then on no door of this page hands the store anything: each
   * answers as it answers a page that reads only, before memory is touched.
   * PICK (the manager's BUILD-55, point 2, names "the throw" and no write that was on its way at it;
   * exact-rules l.121, H2: "Save a whole consistent update"): a write handed BEFORE the call is finished. It
   * is a whole state of before the throw, and memory cannot move after the call, so what the queue still
   * commits is that state and no other.
   */
  let halted = false;
  // A hide during Load saved must not checkpoint the old ride under the new claim.
  const refuses = (): boolean => readsOnly() || halted || returning;

  /**
   * Retry save has found the store answering again and writes memory: until that write is through, the page
   * is still the one that could not save, and what it holds beyond the store is temporary progress (`lose`).
   */
  let retrying = false;
  /**
   * The temporary progress of a page that could not save when its profile went to another page, as a code
   * (`temporaryExport`); null on every other page.
   */
  let temporaryCode: string | null = null;
  /** Memory as it stands is kept as a code, before the store is read over it (`lose`, `handOver`). */
  function keepTemporary(): void {
    temporaryCode = exportCode(account, rules);
  }
  /** The store was read: a code that says no more than the store holds is no temporary progress. */
  function onlyBeyondStore(): void {
    if (temporaryCode !== null && temporaryCode === exportCode(account, rules)) temporaryCode = null;
  }

  /**
   * The profile is another page's from here on: nothing more is written, and the store is read again.
   * OWED O1131 (exact-rules l.131, H7: "If shared progress changed while blocked, do not overwrite it
   * automatically; offer export of temporary progress or return to the existing saved profile"; l.129, H6:
   * a page that reads only can "view the last saved menu and settings"; the lead's ruling of 11:44 PM MT,
   * Dec 9, 2026: "the stored wallet shows"): a page that stood under the banner when its claim went shows
   * the stored profile as every page that reads only, and what it held beyond the store is kept as a code
   * for the export. `open()` or a Take over is the return to the saved profile, and the code is then gone.
   * `handOver` does the same for the page that could not save when asked.
   * PICK (H7 names the offer and no place for what is offered): a code, made when the claim goes.
   */
  function lose(): void {
    if (status === 'elsewhere') return;
    // The count of this page's last write of the account, for the page that took the claim (addendum 021, rule 3).
    sayWrote();
    // A purchase queued behind a claim check can still be marked saved.
    // Capture it before rereading; onlyBeyondStore drops an identical copy.
    if (accountDirty || status === 'cannotSave' || retrying) keepTemporary();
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

  // A pending ride checkpoint may be waiting for a later browser task when
  // a ride ends. Share the receipt write with the queue, never race two slots.
  let accountWrite: Promise<boolean> | null = null;
  async function commitAccount(atOnce = false): Promise<boolean> {
    while (accountWrite) if (!(await accountWrite)) return false;
    if (held || readsOnly() || movedAway) return false;
    if (!accountDirty) return true;
    accountWrite = writeAccount(atOnce).finally(() => { accountWrite = null; });
    return accountWrite;
  }

  /** Write the account's record when memory is ahead of the store. True when the store now holds it. */
  async function writeAccount(atOnce: boolean): Promise<boolean> {
    const body = accountBody();
    const holder = token;
    let first = false;
    try {
      const mine = ownAccount(atOnce);
      const now = await mine.read();
      const expected = accountKept === null ? null : accountKept.count;
      if (now.kept !== null && now.kept.count !== expected) {
        // The store moved under this page. If it is this page's own last write, take it; else another writer has the profile.
        if (now.kept.body !== body) {
          lose();
          return false;
        }
        accountKept = now.kept;
      } else {
        first = now.kept === null;
        // Until our first account sticks, a client without Web Locks can
        // still save under the plain name. Don't let move() retire its wallet
        // when Retry or an ordinary checkpoint gets write access back.
        if (first && tabs !== undefined && status === 'cannotSave' && local === 'new') {
          const plain = await accountUnder(KEY.account);
          if (plain.kept !== null || plain.torn.length > 0) {
            standChanged();
            return false;
          }
        }
        accountKept = await mine.write(body, now.kept === null ? null : accountKept);
        wrote = true;
      }
      accountFragments = [];
      if (body === accountBody()) accountDirty = false;
      // The first account under a token name: the plain name says so from here on (addendum 021, rule 7).
      if (first && tabs !== undefined) await move();
      return true;
    } catch (e) {
      // Keep accountWrite occupied. Re-read the slot and pack the latest
      // wallet, purchase and settings together under the immediate guard.
      if (e === superseded) {
        if (holder !== token || status !== 'saved' || held || refuses() || movedAway) return false;
        return writeAccount(true);
      }
      failed(e);
      return false;
    }
  }

  /** Keep a start or result after its account record, unless another
   * checkpoint has superseded it or the writer has lost its claim. */
  function keepAfterAccount(body: string, recorded: Promise<boolean>): void {
    const holder = token;
    hidings = hidings.then(async () => {
      try {
        if (!(await recorded) || runPending !== body || rideBusy || runStrays.length) return;
        await owns(true);
        if (holder !== token || runPending !== body || refuses() || held || movedAway || rideBusy) return;
        await writeRide(body);
      } catch (e) {
        failed(e);
      }
    });
  }

  async function writeRide(body: string): Promise<void> {
    rideBusy = true;
    try {
      runKept = await ownRide(door).write(body, runKept);
    } finally {
      rideBusy = false;
    }
    wrote = true;
    if (runPending === body) runPending = null;
  }

  /** Write or remove the ride's record as memory asks. True when the store now agrees. */
  async function commitRun(): Promise<boolean> {
    if (runClearPending) await hidings;
    if (held || readsOnly() || movedAway) return false;
    try {
      if (runClearPending) {
        await ownRide(guarded).clear();
        runKept = null;
        runClearPending = false;
        runStrays = [];
      }
      while (runStrays.length > 0) {
        await guarded.remove(runStrays[0]!);
        runStrays.shift();
      }
      if (runPending !== null) {
        // The guard first, the text after it: a hiding that came while the browser answered has written a
        // newer text already (`leave`), and the text taken up before the answer would be written over it.
        await owns();
        await hidings;
        const body = runPending;
        if (body !== null) await writeRide(body);
      }
      return true;
    } catch (e) {
      failed(e);
      return false;
    }
  }

  /** The device's settings as the store holds them: the record of DEVICE_FORM. */
  const deviceRecord = (): string => canonical({ [DEVICE_FORM.form]: DEVICE_FORM.now, [DEVICE_FORM.settings]: device as Json });

  async function commitDevice(): Promise<boolean> {
    if (readsOnly() || movedAway) return false;
    if (!devicePending) return true;
    try {
      const text = deviceRecord();
      await guarded.write(KEY.device, text);
      wrote = true;
      if (text === deviceRecord()) devicePending = false;
      return true;
    } catch (e) {
      failed(e);
      return false;
    }
  }

  /** The account first, then the ride, then the device's settings; the status says whether all of memory is kept. */
  async function commitAll(): Promise<Saved> {
    wrote = false;
    // With no Web Locks, the first successful write can be an ordinary
    // checkpoint, not just Retry. Check both records before clearing either.
    if (tabs === undefined && status === 'cannotSave' && !held && !movedAway) {
      try {
        const conflict = await profileConflict();
        if (conflict === 'moved') standChanged();
        if (conflict === 'held') await standAside('held');
        if (conflict) return { saved: false };
      } catch {
        return { saved: false };
      }
    }
    const saved = (await commitAccount()) && (await commitRun()) && (await commitDevice());
    // Neither a successful Retry probe nor a real write clears the warning while
    // anything is still owed, including a hiding that arrived during the write.
    const recovered = (retrying || wrote) && !accountDirty && runPending === null && !runClearPending && !devicePending;
    if (saved && recovered && status === 'cannotSave') status = 'saved';
    // The claim was found gone: this page shows what the store holds (H6: "the last saved menu and
    // settings"), and its ride is paused by whoever hears.
    if (rereadDue) await showStore();
    return { saved: saved && status === 'saved' };
  }

  /** The store is read over memory, a code that says no more than it is dropped, and whoever hears is told the profile is not this page's. */
  async function showStore(): Promise<void> {
    rereadDue = false;
    await readStore();
    onlyBeyondStore();
    for (const listener of listeners) void Promise.resolve().then(() => listener('lost')).catch(() => undefined);
  }

  /**
   * A Retry found the stored profile changed while this page could not save: until the return to it (`load`)
   * every Retry of this page answers `moved`, and no commit of this page writes (`commitAccount`,
   * `commitRun`, `commitDevice`).
   */
  let movedAway = false;
  /**
   * RETRY SAVE FOUND THE STORED PROFILE CHANGED WHILE THIS PAGE COULD NOT SAVE, AND NO OTHER PAGE HOLDS THE
   * CLAIM (exact-rules l.131, H7: "keep playing in memory"; "If shared progress changed while blocked, do not
   * overwrite it automatically; offer export of temporary progress or return to the existing saved profile").
   * RULED by the lead, sb47 of Dec 11, 2026, 1:06 AM MT (the rows O2851 with O2978): "The page is NOT stood
   * aside as a second tab: no other tab need be alive ... It stays a page that cannot save and keeps what it
   * holds in memory." So: nothing is written and nothing is read over memory; the claim the look was made
   * under is let go and no token is written; the page is told nothing, for no claim was lost; `changed()` says
   * it from here on, for the banner's changed state. The export of what the page holds is its plain export
   * (`exportCode`); the return to the saved profile is `open()`.
   * (Between the ruling of fault 3a, Dec 10, 2026, 2:39 PM MT, and this one the page was made read only here,
   * as below: it then said another tab was open where none was, the keeper's row O2978.)
   */
  function standChanged(): void {
    movedAway = true;
    token = null;
    tabs?.claim.release();
    status = 'cannotSave';
  }
  /**
   * THE SAME WHERE ANOTHER PAGE HOLDS THE CLAIM (exact-rules l.129, H6; the lead's ruling of fault 3a, Dec 10,
   * 2026, 2:39 PM MT, kept by sb47 (4): "Where another tab is alive and holds the claim, H6 stands as built"):
   * this page is the page beside the one that writes, as O1131's page is (`lose`): it reads only and shows the
   * stored profile, what it held beyond the store is kept as the code of `temporaryExport`, and whoever hears
   * is told once. Take over is the return, the Settings' Export hands the code. Nothing is written.
   */
  async function standAside(why: 'moved' | 'held'): Promise<void> {
    movedAway = why === 'moved';
    lose();
    await showStore();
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
      if ((await seize()) === null) {
        token = null;
        tabs.claim.release();
        status = 'elsewhere';
      }
    } catch {
      tabs.claim.release();
      token = null;
      status = 'cannotSave';
    }
  }

  /**
   * THE RETURN FROM THE CHANGED STATE IS ON ITS WAY (`standChanged`; `load`): the claim is taken and the store
   * is read over several answers of the browser. Until memory is the store's the page is, to whoever asks, the
   * page it was: one that cannot save, in the changed state (`Saves.status`, `Saves.changed`). So it never says
   * that it saves, or that it reads only, while it still holds the wallet it held in memory alone. What the
   * save itself goes by (the claim, a claim lost meanwhile) is the true standing all the while.
   */
  let returning = false;

  async function load(got = false): Promise<Opened> {
    returning = movedAway && status === 'cannotSave';
    movedAway = false;
    try {
      await stand(got);
      if (!(await readStore())) return { status, local: 'unreachable', run };
      temporaryCode = null;
    } finally {
      returning = false;
    }
    if (!held) await commitAll();
    return { status, local, run };
  }

  /** The store was read by this page before: an ended ride is kept as a result at the first reading alone (`readStore`). */
  let readBefore = false;
  /**
   * The ended ride a record's body holds (O2973): a ride of this build whose receipt the account holds and
   * whose state the rules ended; null for every other body. No notice is made of a body that does not read.
   */
  function endedIn(body: string, owner = account): ReturnType<Saves['result']> {
    const read = readRun(body, rules);
    if (read.kind !== 'ready' || owner.receipts[read.runId] === undefined) return null;
    const run = (read.state as { run?: { end?: unknown } | null }).run;
    if (run?.end == null) return null;
    return { runId: read.runId, state: read.state, ...(read.revealedLoan ? { revealedLoan: true } : {}), ...(read.resultIds ? { resultIds: read.resultIds } : {}) };
  }

  /** Read through the last ride slot before replacing a temporary profile (H7). */
  async function readStore(): Promise<boolean> {
    let nextAccount = newAccount(rules);
    let nextDevice = initialSettings(false);
    let holder = token;
    let nextActive: string | null = null;
    let nextLocal: LocalAccount = 'new';
    let nextUnread: Json | undefined;
    let nextAccountKept: Kept | null = null;
    let nextFragments: string[] = [];
    let nextRideKept: Kept | null = null;
    let nextRun: RunRead = { kind: 'none' };
    let dirty = false;
    let clear = false;
    let strays: string[] = [];
    try {
      // A normal launch may fall back to read-only storage. An explicit return
      // must not discard temporary earnings when acquiring the profile failed.
      if (returning && status !== 'saved') throw new ClaimLost();
      const deviceText = await door.read(KEY.device);
      const deviceRead = deviceText === null ? undefined : parseJson(deviceText);
      // A device's settings that do not read are the plan's defaults again: nothing earned rides on them.
      const deviceKept = deviceSettingsIn(deviceRead);
      if (deviceKept !== null) nextDevice = { ...nextDevice, ...deviceKept };

      // The account that counts (addendum 021, rule 1): the one under the name of the holder the store names.
      holder = await storedHolder();
      const found = await accountShown(holder);
      nextAccountKept = found.kept;
      if (found.kept === null) {
        nextFragments = found.torn.map(at => at.text);
        nextLocal = nextFragments.length > 0 ? 'invalid' : 'new';
      } else {
        const wrapper = parseJson(found.kept.body);
        const inner = isObject(wrapper) ? wrapper['account'] : undefined;
        const read = readAccount(inner, rules);
        if (read.ok) {
          nextAccount = read.account;
          const ride = isObject(wrapper) ? wrapper['active_run'] : null;
          nextActive = typeof ride === 'string' ? ride : null;
          nextLocal = read.migratedFrom === null ? 'loaded' : 'migrated';
          // A migrated account is committed only after it was checked whole (readAccount) and is read back (the record's write).
          dirty = read.migratedFrom !== null;
        } else {
          nextLocal = read.reason;
          nextUnread = inner;
        }
      }
      const protectedAccount = nextLocal === 'invalid' || nextLocal === 'newer';

      // The ride that counts (addendum 015, rule 5): the one under the name of the holder the store names.
      const ride = await rideUnder(rideName(holder), protectedAccount ? null : nextActive);
      nextRideKept = ride.kept;
      if (!protectedAccount) {
        if (nextActive === null || (ride.kept === null && ride.torn.length === 0)) {
          // No ride under way, or no record of it: nothing to offer. A settled record goes, but for the ended
          // ride of a result left open (`result`): that one stays, at this page's first reading alone, where it
          // is the newest whole record and no torn place lies beside it.
          const stays = !readBefore && nextActive === null && ride.kept !== null && ride.torn.length === 0 && endedIn(ride.kept.body, nextAccount) !== null;
          clear = !stays && (ride.kept !== null || ride.torn.length > 0 || ride.strays.length > 0);
          if (nextActive !== null) { nextActive = null; dirty = true; }
        } else {
          // Rule 8: a whole record of the ride the account names is offered whatever else the name holds; a
          // record of another ride is passed over and removed.
          nextRun = ride.kept === null ? { kind: 'corrupt', why: 'the ride\'s record does not read whole' } : readRun(ride.kept.body, rules);
          strays = ride.strays;
        }
      }
      // A takeover during the reads can leave a coherent but obsolete snapshot.
      if (returning) await owns();
    } catch {
      if (returning) {
        // Keep both the playable ride and every pending write. Only another
        // explicit Load saved may replace them; Retry must not write them back.
        rereadDue = false;
        standChanged();
        return false;
      }
      if (!readsOnly()) status = 'cannotSave';
      nextLocal = 'unreachable';
    }
    if (tabs === undefined) {
      token = holder;
      counted = countOf(token) ?? counted;
    }
    account = nextAccount;
    device = nextDevice;
    activeRun = nextActive;
    run = nextRun;
    tallies = run.kind !== 'ready' ? undefined : run.revealedLoan ? { ...run.tallies, revealedLoan: true } : run.tallies;
    local = nextLocal;
    held = local === 'invalid' || local === 'newer' || local === 'unreachable';
    unread = nextUnread;
    accountKept = nextAccountKept;
    accountFragments = local === 'unreachable' ? [] : nextFragments;
    runKept = nextRideKept;
    accountDirty = dirty;
    runPending = null;
    runClearPending = clear;
    runStrays = strays;
    devicePending = false;
    readBefore = true;
    return local !== 'unreachable';
  }

  /**
   * The record the store holds of the ride under way, where this page knows it whole: what `readStore`
   * found, and from then on the last record the store took from this page. Null where no ride is under
   * way, where the record did not read whole or was never taken, and on a page whose account this build
   * may not read: `run` then stands as `readStore` left it.
   */
  const rideRecord = (): string | null => (held || activeRun === null || runKept === null ? null : runKept.body);
  /**
   * The ride as a page opened again would read it (OWED O1360; `Saves.run`). A record of another ride than
   * the one under way is no record of it: a new ride begun over a saved one offers nothing until the store
   * took its start.
   */
  function offered(): RunRead {
    const record = rideRecord();
    if (record === null) return run;
    const read = readRun(record, rules);
    return read.kind === 'ready' && read.runId !== activeRun ? { kind: 'none' } : read;
  }
  /** The last answer of `canResume`, for the record and the ride it was given of. */
  let asked: { body: string; ride: string | null; can: boolean } | null = null;
  /** What `offered` stood on at the last asking of `runMark`, and the mark it was given. */
  let marked: { body: string | null; ride: string | null; read: RunRead; mark: number } | null = null;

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
      // Addendum 021, rule 3: "The old tab, as it lets go, says the number of its last write of the account."
      sayWrote();
      const shut = status === 'cannotSave';
      status = 'elsewhere';
      token = null;
      // PICK (H6 names no case of an old tab that cannot save when asked; H7, l.131: "offer export of
      // temporary progress"): the claim goes all the same. A page that could not save shows the store as
      // every page that reads only (the lead's ruling of 11:44 PM MT, Dec 9, 2026: "the stored wallet
      // shows"), and what it held beyond the store is kept as a code for the export (`lose`); when
      // everything was kept, the page shows the store. A page that holds a record this build may not
      // replace, or whose loop has thrown, stays as it stood.
      if (shut) keepTemporary();
      if (done.saved || shut) {
        await readStore();
        onlyBeyondStore();
      }
      tabs?.claim.release();
    });
  }

  tabs?.line.hear((word) => {
    if (word === ASK && token !== null) void handOver();
    // A holder's last write of the account, by its token (addendum 021, rule 3).
    const [what, of, count, ...more] = word.split(WORD_MARK);
    if (what === TELL && count === undefined && token === null && lastSaid !== null && lastSaid.of === of) tabs.line.say(lastSaid.word);
    if (what !== WROTE || of === undefined || count === undefined || more.length > 0) return;
    const at = count === '' ? null : countOf(count);
    if (count !== '' && at === null) return;
    said.set(of, at);
    stir?.();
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

  /**
   * A change of this page to the account it holds (a settle, changeAccount): the draft is an account, and
   * the Victories owed stay in the order they were earned (account.ts, `pendingMoved`). An import and a
   * delete put a whole account in place and are not held to the list they replace.
   */
  function mustBeAccount(draft: Account): void {
    const fault = accountFault(draft, rules) ?? pendingMoved(account.pending, draft.pending);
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
    tallies = undefined;
    lastRun = null;
    run = { kind: 'none' };
    // Replacing an in-memory profile is not consent to replace a profile
    // we couldn't show. Only Retry can establish that the store is empty.
    held = local === 'unreachable';
    unread = undefined;
    if (!held && local !== 'new') local = 'loaded';
    accountDirty = true;
    runPending = null;
    runClearPending = true;
  }

  function shopChanged(before: Account, after: Account): boolean {
    // A Store or Stable tile can be the first write before Buy, Equip and
    // Ride Out. Don't queue them behind a browser lock reply for its NEW tag.
    if (after.fresh.length < before.fresh.length && before.fresh.some(id =>
      !after.fresh.includes(id) && (before.revealed.includes(id) ||
        before.unlocks.mounts.includes(id) || before.unlocks.cosmetics.includes(id)))) return true;

    if (before.loadout?.starter !== after.loadout?.starter || before.loadout?.mount !== after.loadout?.mount ||
        Object.keys(after.look).some(kind => after.look[kind] !== before.look[kind])) return true;

    // A refund can clear the forge without adding gold at the wallet cap.
    if (after.purchases.length < before.purchases.length ||
        Object.keys(before.ranks).length > Object.keys(after.ranks).length) return true;

    // An achievement can grant a cosmetic without a shop purchase.
    return after.gold < before.gold && (
      after.unlocks.weapons.length > before.unlocks.weapons.length ||
      after.unlocks.cosmetics.length > before.unlocks.cosmetics.length ||
      after.purchases.length > before.purchases.length ||
      Object.entries(after.ranks).some(([id, rank]) => rank > (before.ranks[id] ?? 0))
    );
  }

  function bankConfirmation(): void {
    confirmation++;
    supersedeCheck?.();
    void commitAccount(true);
  }

  function changeAccount(change: (draft: Account) => void): Promise<Saved> {
    if (refuses()) return Promise.resolve({ saved: false });
    const draft = copy(account);
    change(draft);
    // The wallet stops at its bound: gold past it is not added (exact-rules l.137, H10).
    if (typeof draft.gold === 'number') draft.gold = Math.min(draft.gold, rules.walletMax);
    mustBeAccount(draft);
    // Continue can finish a lord reveal and retire the result in the same
    // turn. A close on the map must not offer that presentation again.
    // Gryphon's Continue clears the mount but keeps the same Victory pending
    // through the credits. Save that step before the player can close the page.
    const confirmed = shopChanged(account, draft) || draft.pending.length < account.pending.length ||
      draft.pending.some((entry, i) => entry.ending && entry.mount === '' &&
        account.pending[i]?.run_id === entry.run_id && account.pending[i]!.mount !== '');
    account = draft;
    accountDirty = true;
    // A tab can close before the next lock reply. Bank the choice and any
    // wallet change together under the same holder guard as a receipt.
    if (confirmed && status === 'saved' && !held) bankConfirmation();
    return queued(commitAll);
  }

  return {
    open: () => queued(() => load()),
    status: () => (returning ? 'cannotSave' : status),
    hasPendingWrites(scope) {
      if (scope === 'campaign') return accountDirty && accountKept?.body !== accountBody();
      return accountDirty || accountWrite !== null || runPending !== null ||
        runClearPending || rideBusy || devicePending;
    },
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
      // After a fault of the loop the device's settings are not written either (the lead, 9:56 AM MT, Dec 4:
      // "NOTHING IS WRITTEN AFTER THE FAULT"): a press that reached a stilled screen changes nothing.
      if (refuses()) return Promise.resolve({ saved: false });
      if (rule.portable) return changeAccount((draft) => { draft.settings[name] = value; });
      device = { ...device, [name]: value };
      devicePending = true;
      return queued(commitAll);
    },

    run: offered,
    canResume() {
      if (refuses()) return false;
      const record = rideRecord();
      if (record === null) return false;
      if (asked === null || asked.body !== record || asked.ride !== activeRun) asked = { body: record, ride: activeRun, can: offered().kind === 'ready' };
      return asked.can;
    },
    runMark() {
      const body = rideRecord();
      if (marked === null || marked.body !== body || marked.ride !== activeRun || marked.read !== run) marked = { body, ride: activeRun, read: run, mark: (marked?.mark ?? 0) + 1 };
      return marked.mark;
    },
    hasRun: () => activeRun !== null,
    rides: () => ridesBegun(account),

    beginRun(state) {
      // The count is past every count the account holds a receipt of (account.ts, `ridesBegun`): a code
      // with a low `rides` gives no new ride the id of a ride already paid.
      const begun = ridesBegun(account);
      const runId = runIdOf(begun, state.meta.seed);
      // A page that reads only begins no ride of the profile (H6: "starting ... is disabled there").
      if (refuses()) return Promise.resolve({ saved: false, runId });
      // The land last ridden (account.ts, `last_land`): written with the ride's count, in the same commit.
      account = { ...account, rides: begun + 1, last_land: landCode(state.meta.level.land) ?? account.last_land };
      activeRun = runId;
      accountDirty = true;
      tallies = undefined;
      runPending = runBody(runId, 'rideStart', state, rules);
      runClearPending = false;
      run = { kind: 'none' };
      // A hide on the first frame can save the ride before the queue gets
      // a lock reply. Without the matching active ID, open drops that ride.
      if (status === 'saved' && !held && token !== null) keepAfterAccount(runPending, commitAccount(true));
      return queued(async () => ({ ...(await commitAll()), runId }));
    },

    counted(told, revealedLoan = false) {
      if (activeRun === null || refuses()) return;
      tallies = {
        slain: { ...told.slain },
        ...(told.escaped && Object.keys(told.escaped).length ? { escaped: { ...told.escaped } } : {}),
        revealedLoan,
        ...(told.kills !== undefined && told.kills > 0 ? { kills: told.kills } : {}),
        ...(told.evolved !== undefined && told.evolved.length > 0 ? { evolved: [...told.evolved] } : {}),
        ...(told.fused !== undefined && told.fused.length > 0 ? { fused: [...told.fused] } : {}),
      };
    },

    checkpoint(state, why) {
      if (activeRun === null || refuses()) return Promise.resolve({ saved: false });
      // The text is made now: the state given may move on before a slow store answers.
      runPending = runBody(activeRun, why, state, rules, tallies, tallies?.revealedLoan);
      return queued(commitAll);
    },

    leave(state, why, snapshotTallies) {
      if (activeRun === null || refuses()) return Promise.resolve({ saved: false });
      const body = runBody(activeRun, why, state, rules, snapshotTallies ?? tallies, tallies?.revealedLoan);
      // Told twice (by the document and by the window) with the same state: the store has it, or a hiding
      // of this task is handing it over. (The same text waiting in the queue for the browser's answer is
      // not that: it is written here, now.)
      if (body === handed || (runPending === null && !runClearPending && runKept !== null && runKept.body === body)) return queued(commitAll);
      runPending = body;
      // Rule 1: "A page that does not hold the claim, or that cannot save, pauses and writes nothing." What
      // memory holds waits for Retry save.
      if (held || status !== 'saved' || (tabs !== undefined && token === null)) return Promise.resolve({ saved: false });
      // A removal owed, or a write of the ride on its way to a store that answers later: this one takes its turn.
      if (runClearPending || rideBusy) return queued(commitAll);
      handed = body;
      const now = hidings.then(async (): Promise<void> => {
        try {
          await owns(true);
          rideBusy = true;
          try {
            runKept = await ownRide(door).write(body, runKept);
          } finally {
            rideBusy = false;
          }
          if (runPending === body) runPending = null;
        } catch (e) {
          failed(e);
        } finally {
          if (handed === body) handed = null;
        }
      });
      hidings = now;
      // What else memory owes the store (the account, the device's settings) follows in its turn, under the guard.
      return queued(async () => {
        await now;
        await hidings;
        return commitAll();
      });
    },

    discardRun() {
      if (refuses()) return Promise.resolve({ saved: false });
      activeRun = null;
      tallies = undefined;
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
      const receipt: Receipt = { run_id: runId, level: end.level, route: end.route, gold, mount_used_id: end.mountUsedId, mount_awarded_id: end.mountAwardedId ?? '', end: copy(end.end), ...(end.evidence === undefined ? {} : { evidence: { evolved: [...end.evidence.evolved], fused: [...end.evidence.fused], rises: end.evidence.rises } }) };
      // A page that reads only pays nothing (H6: "including a second settlement"): the receipt answered is
      // not kept, the wallet does not move, and `paid` is false.
      if (refuses()) return Promise.resolve({ saved: false, receipt, paid: false });
      draft.gold += gold;
      draft.receipts[runId] = receipt;
      end.also?.(draft, receipt);
      mustBeAccount(draft);
      account = draft;
      activeRun = null;
      tallies = undefined;
      lastRun = runId;
      run = { kind: 'none' };
      accountDirty = true;
      // The ended ride of a result that stands takes the ride's place in this pass, where the removal was
      // (O2973); with no state handed the record goes, as before.
      runPending = end.state === undefined ? null : runBody(runId, end.route, end.state, rules, undefined, end.revealedLoan, end.resultIds);
      runClearPending = end.state === undefined;
      // An exit can be the last action before the tab closes, even if there
      // is no result screen. Bank the receipt and retire the old ride in the
      // same account write, before Restart or Ride Out can replace its ID.
      let paid: Promise<boolean> | undefined;
      if (status === 'saved' && !held) {
        paid = commitAccount(true);
      }
      if (end.showsResult && paid && runPending !== null) keepAfterAccount(runPending, paid);
      return queued(async () => ({ ...(await commitAll()), receipt, paid: true }));
    },

    result() {
      // What stands with no ride under way and no removal owed: the ended record the store took, or the one on its way.
      if (refuses() || status !== 'saved' || held || activeRun !== null || runClearPending) return null;
      const body = runPending ?? (runKept === null ? null : runKept.body);
      return body === null ? null : endedIn(body);
    },

    leaveResult() {
      if (refuses()) return Promise.resolve({ saved: false });
      if (activeRun === null && !held && (runPending !== null || runKept !== null)) {
        runPending = null;
        runClearPending = true;
        // Main can be the last frame before close. Remove only this holder's
        // paid result, after any result write and without touching reveals.
        const holder = token;
        if (holder !== null && status === 'saved') {
          hidings = hidings.then(async () => {
            try {
              if (!runClearPending || rideBusy || !runKept || !endedIn(runKept.body)) return;
              await owns(true);
              if (token !== holder || !runClearPending || activeRun !== null || refuses() || held || movedAway || rideBusy) return;
              await ownRide(door).clear();
              runKept = null;
              runClearPending = false;
            } catch (e) {
              failed(e);
            }
          });
        }
      }
      return queued(commitAll);
    },

    exportCode: () => exportCode(account, rules),

    readableExport() {
      if (!held || !isObject(unread)) return null;
      return encodeCode(unread, rules);
    },

    temporaryExport: () => temporaryCode,

    previewCode(code) {
      const read = readCode(code, rules);
      return read.ok ? { ok: true, preview: previewOf(read.account), migratedFrom: read.migratedFrom } : read;
    },

    confirmImport(code) {
      const read = readCode(code, rules);
      if (!read.ok || refuses()) return Promise.resolve({ saved: false, ok: false });
      // PICK (exact-rules l.135, H9: local data this build may not read "is not auto-replaced"): the player's
      // Confirm of an import is a replacement on purpose, as the explicit reset is, and takes its place.
      replaceProfile(read.account);
      // Title can be the last frame before a tab freezes. Commit the imported
      // account and its null active_run together before waiting for a lock reply.
      if (status === 'saved') bankConfirmation();
      return queued(async () => ({ ...(await commitAll()), ok: true }));
    },

    deleteAll() {
      // PICK (exact-rules l.133, H8: Delete "clears the local profile, active ride and receipts";
      // GAME-PLAN-settings.md l.22: device-local settings belong to the device): the device's settings stay.
      if (refuses()) return Promise.resolve({ saved: false });
      replaceProfile(newAccount(rules));
      // A close on Title may freeze the queue before the next lock reply.
      // Commit the wipe now; removing old slots still requires the full guard.
      if (status === 'saved') void commitAccount(true);
      return queued(async () => {
        const done = await commitAll();
        if (!done.saved) return done;
        // The wiped account was the commit; with its record gone too, the next launch is a first launch.
        try {
          // PICK (GAME-PLAN-settings.md l.70: Delete "clears local profile, active run and receipts";
          // addendum 021, rule 7, has a launch look for the account under the name of a holder before
          // where its holder's own name holds none): a name of a holder before that a taking could not
          // remove goes with the Delete, or the launch after it brings the deleted profile back. FIRST,
          // while the wiped account still stands under this page's name: if a removal fails here, Delete
          // answers "not saved" and the next launch finds the wiped account, not the one before it.
          if (token !== null) await sweep([]);
          await ownAccount().clear();
          // With no account under a token name the plain name says nothing either (addendum 021, rule 7).
          if (accountName(token) !== KEY.account) await slot(guarded, KEY.account).clear();
          accountKept = null;
          accountFragments = [];
          local = 'new';
          return done;
        } catch (e) {
          failed(e);
          return { saved: false };
        }
      });
    },

    reset() {
      if (refuses()) return Promise.resolve({ saved: false });
      replaceProfile(newAccount(rules));
      return queued(commitAll);
    },

    retry() {
      return queued(async (): Promise<Retried> => {
        const not = (why: RetryWhy): Retried => ({ saved: false, why });
        // A page that a Retry made read only says why it is (`standAside`), each time it is asked.
        if (refuses()) return not(movedAway && !halted ? 'moved' : 'held');
        // A page that a Retry found beside a changed profile answers the same until the return (`standChanged`).
        if (movedAway) return not('moved');
        if (local === 'unreachable') {
          // The store could not be read at launch. If it now answers and holds a profile, that profile is not
          // overwritten by what the page holds in memory (H7). Where another page holds the claim, this page
          // is the one beside it and reads only on that profile (`standAside`, H6); where none does, it stays
          // a page that cannot save and offers a return to the stored profile. A damaged record also
          // needs that choice so Open can offer recovery rather than an endless Retry.
          try {
            const found = await accountShown(await storedHolder());
            if (found.kept !== null || found.torn.length > 0) {
              if (tabs !== undefined && !(await tabs.claim.take())) await standAside('moved');
              else standChanged();
              return not('moved');
            }
          } catch {
            return not('shut');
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
            // export of temporary progress"). Where another page holds the claim, this page is the page beside
            // the one that writes (H6, l.129): it reads only on the stored profile, with what it held kept as a
            // code and Take over the return (`standAside`; fault 3a with the other page still open, MEASURED on
            // a built page by the tools builder, Dec 10, 2026, 4:02 PM MT: until then the banner stayed, over a
            // Retry that could not save while that page lived).
            try {
              if (!(await tabs.claim.take())) {
                await standAside('held');
                return not('held');
              }
              // "If shared progress changed while blocked, do not overwrite it automatically" (H7, l.131):
              // under the browser's claim and before anything is written, the store is compared with what
              // this page last knew it to hold. Where it moved, nothing is written and the claim is let go:
              // no other page holds it, so the page stays one that cannot save, with what it holds, and says
              // that the stored profile changed (`standChanged`).
              if (await profileConflict()) {
                standChanged();
                return not('moved');
              }
              const taken = await seize();
              if (taken === null) {
                token = null;
                tabs.claim.release();
                return not('held');
              }
              // What the store held stands under this page's name now, the account and the ride: memory's
              // are written after them, each on the record the taking brought.
              runKept = taken.brought;
              accountKept = taken.account;
            } catch {
              token = null;
              tabs.claim.release();
              return not('shut');
            }
          }
          retrying = true;
        }
        try {
          if ((await commitAll()).saved) return { saved: true };
        } finally {
          retrying = false;
        }
        // Memory is not all in the store. The profile went to another page at a write (`lose`), or it holds a
        // record that is not replaced (`held`): held. Else the store did not answer or a write failed: shut.
        return not(movedAway ? 'moved' : refuses() || held ? 'held' : 'shut');
      });
    },

    changed() {
      return returning || (movedAway && status === 'cannotSave');
    },

    takeOver() {
      const asIs = (): Promise<Opened> => queued(async () => ({ status, local, run: offered() }));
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

    halt() {
      halted = true;
    },
  };
}
