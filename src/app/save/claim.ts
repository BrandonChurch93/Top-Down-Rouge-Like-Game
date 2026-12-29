// The writer's claim between the pages of one profile (game-plan/GAME-PLAN-exact-rules.md l.129, H6:
// "One browser tab can write and run against the profile ... Use a shared, exclusive writer claim and an
// atomic ownership token checked on every write"). Two things stand here: the claim, which one page holds
// and the browser takes back when that page is gone, and the line on which a page asks the holder to let
// go. The token of H6 is kept in the store and is ./saves' own (its `claim` key).
//
// PICK (H6 names the outcome, "a shared, exclusive writer claim", and no way): the browser's own locks
// between the pages of one origin hold the claim, and its broadcast channel is the line. Both are parts
// of the browser: nothing is loaded for them, and no clock is read (tests/no-clock.test.ts), so the claim
// needs no number of the game: whether it "is no longer live" (H6) is the browser's own knowledge of
// whether the page that held it is still there.
// The old tab's time to reply (kit/addenda/012-sizes-and-lengths.md, rules 5 and 6; H6: "if it cannot reply
// and the writer claim is no longer live, fall back to the last successful save", "a suspended old tab
// cannot write after loss of its claim"). A Take over waits for the claim for `take_over_reply_s`, counted
// by the page's own timer (rule 5: "It is no clock of the game, and nothing of a run depends on it"). When
// the claim has not come by then, this page takes it from the page that holds it, by the browser's own way
// for a holder that no longer responds (W3C, Web Locks API: a request with `steal`). The page it was taken
// from hears of it when it next runs (`onTaken`), and ./saves has it write nothing more.
// Until that time is up the claim comes as before: when the old tab has checkpointed and let go, or when
// the old tab is gone; and the player may leave the wait (`stopWaiting`).
// PICK (rule 5 names the setting; the data's set that holds it is not on main yet, the lead's mail of Dec 3,
// 2026, 9:30 AM MT): where no time is handed in, a Take over waits for the claim itself and takes nothing,
// as it did before the addendum. To undo: ./numbers' one line that reads the name when the data holds it.
//
// The guard at the write (`holds`; rule 5: the old tab "writes nothing"; H6: "a suspended old tab cannot
// write after loss of its claim"). The token in the store is read through the page's own view of the store,
// and a page that ran no task while its claim was taken may still read its old token there (MEASURED, see
// `heard`). So before every write ./saves asks the browser itself who holds the claim: one answer of its
// locks (`query`) names, for every lock held, the page that holds it. This page knows itself in that answer
// by a lock of its own (`<name>.page.<k>`, the first free k, held for as long as the page lives and never
// taken by another): the claim is this page's when the answer names one holder for both. Nothing of this is
// read from the store, and no order of the browser's words to the page is relied on.
// What it cannot stop is written at `holds`.

/** The claim, as ./saves asks for it. A store build with one page hands in none (game-plan/STORES.md l.934). */
export interface WriterClaim {
  /** False means another page holds it. A browser that denies the request rejects instead. */
  take(): Promise<boolean>;
  /**
   * Wait until no page holds the claim and take it. With a time to reply in seconds (addendum 012, rule 5):
   * when the claim has not come in that time, take it from the page that holds it. True when this page now
   * holds the claim; false when the wait was left, or the browser gave the claim in neither way.
   */
  wait(replyS?: number | null): Promise<boolean>;
  /** Leave a wait under way. A wait whose time is up has taken the claim already and is not left. */
  stopWaiting(): void;
  /** Let the claim go. */
  release(): void;
  /** Hear when the claim was taken from this page while it held it (another page's Take over, rule 5). */
  onTaken(listener: () => void): void;
  /**
   * One answer of the browser to this page. A page that ran no task while another took its claim reads the
   * store, in the tasks that waited for it (the asking on the line, the word of the taking), as it stood
   * before it fell silent; by the time the browser has answered it once, it was told of the taking and reads
   * the store as it is.
   * MEASURED Dec 3, 2026, Chromium 159.0.8154.6 (tests/app/save/page-check.mjs, section 6): in the task that
   * heard the asking the page read its own old token and its checkpoint was written over the new writer's
   * profile; in the task that told of the taking it read the old account; after this answer, the new. No rule
   * of the browser promises that order.
   */
  heard(): Promise<void>;
  /**
   * The guard at the write: whether the browser, asked now, says this page holds the claim. One answer of
   * the browser's locks; no word of the store and no order of the browser's words is relied on. True where
   * the browser's locks cannot be asked (`query` not there): the token in the store is then the only check.
   * Rejects when the browser does not answer the question: the caller then writes nothing.
   * NOT STOPPED, and no check made by a page can stop it: a page that falls silent between the browser's
   * answer and its own write (the answer waits for it, and says what was true when it was given), while
   * another page takes the claim in that silence. The store has no write that is refused by the store itself.
   */
  holds(): Promise<boolean>;
  /**
   * This page's own name among the pages of the browser (kit/addenda/015-the-save-at-the-hiding.md, rule 3:
   * the token "is unique to one holder of the claim ... whatever each of them read from the store"): the
   * name the browser's locks give the page (its client id), found by the page's own lock as `holds` finds
   * it. Nothing of it is read from the store, and no number is drawn (tests/no-clock.test.ts). Rejects when
   * the browser does not say.
   * PICK (rule 3: "How it is made unique is the Builder's"): where the browser's locks answer no question
   * at all (`query` not there), the name is empty: the token is then
   * the count of holders alone, as unique as that count is, and `holds` is no guard there either.
   */
  self(): Promise<string>;
  /**
   * Whether a page of that name (another page's `self`, as a token carries it) is still there, asked of the
   * browser now: the page's own lock is held for as long as the page lives, frozen or not, and is gone
   * with it (kit/addenda/021-the-account-at-a-taking.md, rule 3: "The taker waits only where a number was
   * said or a page can still say one: a launch with no holder alive waits for nothing"). False where the
   * browser's locks answer no question, and for the empty name. Rejects when the browser does not answer.
   */
  lives(page: string): Promise<boolean>;
}

/** The line between the pages of one profile: what one says, every other hears. */
export interface TabLine {
  say(word: string): void;
  hear(listener: (word: string) => void): void;
}

/** The part of the browser's locks the claim uses. */
export interface WebLocks {
  request(
    name: string,
    options: { ifAvailable?: boolean; signal?: AbortSignal; steal?: boolean },
    callback: (lock: object | null) => Promise<void>,
  ): Promise<unknown>;
  /** What the browser's locks hold, asked of the browser itself. */
  query?(): Promise<unknown>;
}

/** The part of the browser's answer `holds` reads: of every lock held, its name and the page that holds it. */
function holdersIn(answer: unknown): Map<string, string> | null {
  const rows = (answer as { held?: unknown } | null)?.held;
  if (!Array.isArray(rows)) return null;
  const holders = new Map<string, string>();
  for (const row of rows as Array<{ name?: unknown; clientId?: unknown } | null>) {
    if (typeof row?.name === 'string' && typeof row.clientId === 'string') holders.set(row.name, row.clientId);
  }
  return holders;
}

/** The part of the browser's broadcast channel the line uses. */
export interface WebChannel {
  postMessage(message: string): void;
  addEventListener(type: 'message', listener: (event: { data: unknown }) => void): void;
}

/**
 * The page's own timer (addendum 012, rule 5): `then` is called once, `seconds` later. What it gives back
 * stops it. It is no clock of the game: nothing of a run reads it.
 */
export type PageTimer = (seconds: number, then: () => void) => () => void;

const MS_PER_S = 1000;

// Neither ifAvailable nor an ownership snapshot should wait for another
// writer. Silence is a storage failure, not proof of contention or ownership.
const LOCK_REPLY_MS = 5_000;
function lockReply<T>(start: (inTime: () => boolean) => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let expired = false;
    const alarm = setTimeout(() => {
      expired = true;
      reject(new Error('The browser did not answer the storage lock request.'));
    }, LOCK_REPLY_MS);
    const inTime = () => { clearTimeout(alarm); return !expired; };
    try {
      start(inTime).then(value => { if (inTime()) resolve(value); }, error => { if (inTime()) reject(error); });
    } catch (error) { clearTimeout(alarm); reject(error); }
  });
}

/** The browser's timer. */
export const pageTimer: PageTimer = (seconds, then) => {
  const id = setTimeout(then, seconds * MS_PER_S);
  return () => clearTimeout(id);
};

/**
 * The claim on the browser's locks. The lock is held for as long as its callback's promise is open. A lock
 * the browser ends while that promise is open was taken by another page: the request then ends in a fault.
 */
export function webClaim(locks: WebLocks, name: string, timer: PageTimer = pageTimer): WriterClaim {
  // Bound only the grant, never the lifetime of a granted lock. The browser
  // forbids a signal with ifAvailable; return a late grant unused instead.
  const request: WebLocks['request'] = (key, options, grant) => options.ifAvailable
    ? lockReply(inTime => locks.request(key, options, lock => inTime() ? grant(lock) : Promise.resolve()))
    : locks.request(key, options, grant);
  const snapshot = () => lockReply(() => locks.query!());
  /** The hold under way, by what lets it go; null while this page holds no claim. */
  let held: { letGo: () => void } | null = null;
  let stop: (() => void) | null = null;
  let waiting: Promise<boolean> | null = null;
  /** True while this page takes the claim from its holder: what ends then is this page's own doing. */
  let seizing = false;
  const takenListeners: Array<() => void> = [];
  /** The name of this page's own lock, by which it knows itself in the browser's answer; asked for once. */
  let self: Promise<string> | null = null;

  /** Take this page's own lock: the first name of the row no page holds. It is held until the page is gone. */
  function own(): Promise<string> {
    const tryAt = (k: number): Promise<string> => {
      const mine = `${name}.page.${k}`;
      return new Promise<boolean>((answer, refuse) => {
        request(mine, { ifAvailable: true }, (lock) => {
          if (lock === null) {
            answer(false);
            return Promise.resolve();
          }
          answer(true);
          return new Promise<void>(() => undefined);
        }).then(() => undefined, refuse);
      }).then((got) => (got ? mine : tryAt(k + 1)));
    };
    if (self === null) {
      const asked = tryAt(0);
      self = asked;
      // A browser that refused is asked again at the next write.
      asked.catch(() => { if (self === asked) self = null; });
    }
    return self;
  }

  /** Ask the browser for the lock. `answer` hears once whether this page now holds it. */
  function ask(
    options: { ifAvailable?: boolean; signal?: AbortSignal; steal?: boolean },
    answer: (got: boolean) => void,
    refused: (error: unknown) => void = () => answer(false),
  ): void {
    let mine: { letGo: () => void } | null = null;
    const grant = (lock: object | null) => {
      if (lock === null) {
        answer(false);
        return Promise.resolve();
      }
      return new Promise<void>((done) => {
        mine = { letGo: done };
        held = mine;
        answer(true);
      });
    };
    let pending: Promise<unknown>;
    try { pending = request(name, options, grant); }
    catch (error) { pending = Promise.reject(error); }
    pending.catch((error: unknown) => {
      // Only a null grant proves contention. A refusal on launch means
      // temporary play; a cancelled or refused Take over still answers false.
      if (mine === null) return refused(error);
      if (held !== mine || seizing) return;
      held = null;
      for (const listener of takenListeners) listener();
    });
  }

  return {
    take: () => new Promise<boolean>((answer, reject) => ask({ ifAvailable: true }, answer, reject)),
    wait(replyS = null) {
      if (waiting !== null) return waiting;
      const controller = new AbortController();
      let stopTimer: (() => void) | null = null;
      const asked = new Promise<boolean>((answer) => {
        const end = (got: boolean): void => {
          stopTimer?.();
          stopTimer = null;
          answer(got);
        };
        ask({ signal: controller.signal }, (got) => {
          if (!seizing) end(got);
        });
        // Once the time is up the queue is left already: leaving it again is nothing.
        stop = () => controller.abort();
        if (replyS === null) return;
        stopTimer = timer(replyS, () => {
          stopTimer = null;
          // The old page did not let go in its time: this page leaves the queue and takes the claim from it.
          seizing = true;
          controller.abort();
          ask({ steal: true }, (got) => {
            seizing = false;
            end(got);
          });
        });
      }).finally(() => {
        stop = null;
        waiting = null;
      });
      waiting = asked;
      return asked;
    },
    stopWaiting() {
      stop?.();
    },
    release() {
      held?.letGo();
      held = null;
    },
    onTaken(listener) {
      takenListeners.push(listener);
    },
    heard() {
      // What the browser holds is not read: its answer, in its turn, is the whole of it.
      if (locks.query === undefined) return Promise.resolve();
      return locks.query().then(() => undefined, () => undefined);
    },
    async holds() {
      if (held === null) return false;
      if (locks.query === undefined) return true;
      const mine = await own();
      const holders = holdersIn(await snapshot());
      const me = holders?.get(mine);
      if (holders === null || me === undefined) throw new Error('The browser did not say which page holds the claim.');
      return held !== null && holders.get(name) === me;
    },
    async lives(page) {
      if (locks.query === undefined || page === '') return false;
      const holders = holdersIn(await snapshot());
      if (holders === null) throw new Error('The browser did not say which pages are there.');
      for (const [lock, client] of holders) if (client === page && lock.startsWith(`${name}.page.`)) return true;
      return false;
    },
    async self() {
      if (locks.query === undefined) return '';
      const mine = await own();
      const me = holdersIn(await snapshot())?.get(mine);
      if (me === undefined) throw new Error('The browser did not say which page this is.');
      return me;
    },
  };
}

/** The line on a broadcast channel. Only words are heard. */
export function webLine(channel: WebChannel): TabLine {
  return {
    say(word) {
      // Navigation can close the channel before a request or reply. Treat
      // that like silence: the lock and token, not the message, decide ownership.
      try { channel.postMessage(word); } catch { /* No delivery. */ }
    },
    hear: (listener) => channel.addEventListener('message', (event) => {
      if (typeof event.data === 'string') listener(event.data);
    }),
  };
}

/**
 * The claim and the line of this page under a name; null where the browser has no locks or no channel
 * (then ./saves is given none, and a profile another page wrote is still never overwritten: ./saves counts
 * its writes). `close` lets the claim go and leaves the line: for a page that makes its save anew.
 */
export function pageTabs(name: string): { claim: WriterClaim; line: TabLine; timer: PageTimer; close(): void } | null {
  try {
    if (typeof navigator === 'undefined' || navigator.locks === undefined || typeof BroadcastChannel === 'undefined') return null;
    const locks = navigator.locks;
    const web: WebLocks = {
      request: (lockName, options, callback) => locks.request(lockName, options, callback),
      // Keep webClaim's token guard when query is absent. A rejected query must still fail.
      ...(typeof locks.query === 'function' ? { query: () => locks.query() } : {}),
    };
    const channel = new BroadcastChannel(name);
    const claim = webClaim(web, name);
    return {
      claim,
      line: webLine(channel),
      timer: pageTimer,
      close() {
        claim.stopWaiting();
        claim.release();
        channel.close();
      },
    };
  } catch {
    return null;
  }
}
