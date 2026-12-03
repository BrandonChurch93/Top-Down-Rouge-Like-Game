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
// PICK (H6: "if it cannot reply and the writer claim is no longer live, fall back to the last successful
// save" names no time after which an old tab "cannot reply"): there is no such time. A Take over waits
// for the claim itself: it comes when the old tab has checkpointed and let go, or when the old tab is
// gone, and the player may leave the wait (`stopWaiting`).

/** The claim, as ./saves asks for it. A store build with one page hands in none (game-plan/STORES.md l.934). */
export interface WriterClaim {
  /** Take the claim if no page holds it. True when this page now holds it. */
  take(): Promise<boolean>;
  /** Wait until no page holds the claim and take it. False when the wait was left. */
  wait(): Promise<boolean>;
  /** Leave a wait under way. */
  stopWaiting(): void;
  /** Let the claim go. */
  release(): void;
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
    options: { ifAvailable?: boolean; signal?: AbortSignal },
    callback: (lock: object | null) => Promise<void>,
  ): Promise<unknown>;
}

/** The part of the browser's broadcast channel the line uses. */
export interface WebChannel {
  postMessage(message: string): void;
  addEventListener(type: 'message', listener: (event: { data: unknown }) => void): void;
}

/** The claim on the browser's locks. The lock is held for as long as its callback's promise is open. */
export function webClaim(locks: WebLocks, name: string): WriterClaim {
  let letGo: (() => void) | null = null;
  let stop: (() => void) | null = null;
  let waiting: Promise<boolean> | null = null;
  const hold = (): Promise<void> => new Promise<void>((done) => { letGo = done; });
  return {
    take: () =>
      new Promise<boolean>((answer) => {
        locks
          .request(name, { ifAvailable: true }, (lock) => {
            if (lock === null) {
              answer(false);
              return Promise.resolve();
            }
            answer(true);
            return hold();
          })
          .catch(() => answer(false));
      }),
    wait() {
      if (waiting !== null) return waiting;
      const controller = new AbortController();
      stop = () => controller.abort();
      const asked = new Promise<boolean>((answer) => {
        locks
          .request(name, { signal: controller.signal }, () => {
            answer(true);
            return hold();
          })
          .catch(() => answer(false));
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
      letGo?.();
      letGo = null;
    },
  };
}

/** The line on a broadcast channel. Only words are heard. */
export function webLine(channel: WebChannel): TabLine {
  return {
    say: (word) => channel.postMessage(word),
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
export function pageTabs(name: string): { claim: WriterClaim; line: TabLine; close(): void } | null {
  try {
    if (typeof navigator === 'undefined' || navigator.locks === undefined || typeof BroadcastChannel === 'undefined') return null;
    const locks = navigator.locks;
    const web: WebLocks = { request: (lockName, options, callback) => locks.request(lockName, options, callback) };
    const channel = new BroadcastChannel(name);
    const claim = webClaim(web, name);
    return {
      claim,
      line: webLine(channel),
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
